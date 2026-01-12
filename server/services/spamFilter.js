/**
 * Spam detection and filtering service
 * Analyzes tweets and user profiles to identify potential spam
 */

class SpamFilter {
  constructor(config = {}) {
    // Default spam detection thresholds (can be customized)
    this.config = {
      minAccountAgeDays: config.minAccountAgeDays || 30,
      minFollowerCount: config.minFollowerCount || 10,
      maxFollowingFollowerRatio: config.maxFollowingFollowerRatio || 10,
      maxHashtagCount: config.maxHashtagCount || 5,
      maxUrlCount: config.maxUrlCount || 3,
      minTextLength: config.minTextLength || 10,
      suspiciousPatterns: config.suspiciousPatterns || [
        /\b(click here|follow me|dm me|check out|buy now)\b/i,
        /\b(crypto|forex|bitcoin|profit|money)\b.*\b(guaranteed|profit|earn)\b/i,
        /(🔥|💰|💸|🚀|⚡){3,}/,
      ],
      ...config,
    };
  }

  /**
   * Calculate spam score for a tweet
   * @param {object} tweet - Tweet object
   * @param {object} user - User object
   * @returns {object} - Spam analysis result
   */
  analyzeTweet(tweet, user) {
    const flags = [];
    let spamScore = 0;

    // Check account age
    const accountAge = this.getAccountAgeDays(user.created_at);
    if (accountAge < this.config.minAccountAgeDays) {
      flags.push({
        type: 'new_account',
        severity: 'medium',
        message: `Account is only ${accountAge} days old`,
      });
      spamScore += 20;
    }

    // Check follower count
    const followerCount = user.public_metrics?.followers_count || 0;
    if (followerCount < this.config.minFollowerCount) {
      flags.push({
        type: 'low_followers',
        severity: 'low',
        message: `Only ${followerCount} followers`,
      });
      spamScore += 10;
    }

    // Check following/follower ratio
    const followingCount = user.public_metrics?.following_count || 0;
    const ratio = followerCount > 0 ? followingCount / followerCount : followingCount;
    if (ratio > this.config.maxFollowingFollowerRatio && followingCount > 100) {
      flags.push({
        type: 'suspicious_ratio',
        severity: 'high',
        message: `Following ${followingCount} but only ${followerCount} followers`,
      });
      spamScore += 30;
    }

    // Check verified status (verified accounts are less likely to be spam)
    if (user.verified || user.verified_type) {
      spamScore -= 20;
    }

    // Analyze tweet content
    const text = tweet.text || '';

    // Check hashtag spam
    const hashtagCount = (text.match(/#/g) || []).length;
    if (hashtagCount > this.config.maxHashtagCount) {
      flags.push({
        type: 'hashtag_spam',
        severity: 'medium',
        message: `Contains ${hashtagCount} hashtags`,
      });
      spamScore += 15;
    }

    // Check URL spam
    const urlCount = tweet.entities?.urls?.length || 0;
    if (urlCount > this.config.maxUrlCount) {
      flags.push({
        type: 'url_spam',
        severity: 'medium',
        message: `Contains ${urlCount} URLs`,
      });
      spamScore += 15;
    }

    // Check for suspicious patterns
    for (const pattern of this.config.suspiciousPatterns) {
      if (pattern.test(text)) {
        flags.push({
          type: 'suspicious_content',
          severity: 'high',
          message: 'Contains suspicious keywords or patterns',
        });
        spamScore += 25;
        break;
      }
    }

    // Check for repetitive content (all caps)
    if (text.length > 20 && text === text.toUpperCase()) {
      flags.push({
        type: 'all_caps',
        severity: 'low',
        message: 'Tweet is in all caps',
      });
      spamScore += 10;
    }

    // Check minimum text length
    const textWithoutUrls = text.replace(/https?:\/\/\S+/g, '').trim();
    if (textWithoutUrls.length < this.config.minTextLength) {
      flags.push({
        type: 'low_effort',
        severity: 'low',
        message: 'Very short content',
      });
      spamScore += 5;
    }

    // Ensure score is between 0-100
    spamScore = Math.max(0, Math.min(100, spamScore));

    return {
      isLikelySpam: spamScore >= 50,
      spamScore,
      flags,
      classification: this.classifySpamLevel(spamScore),
    };
  }

  /**
   * Filter tweets based on spam analysis
   * @param {array} tweets - Array of tweets
   * @param {array} users - Array of users
   * @param {object} options - Filter options
   * @returns {array} - Filtered tweets with spam metadata
   */
  filterTweets(tweets, users, options = {}) {
    const {
      excludeSpam = true,
      spamThreshold = 50,
      includeSpamScore = true,
    } = options;

    // Create user lookup map
    const userMap = new Map(users.map(user => [user.id, user]));

    // Analyze each tweet
    const analyzedTweets = tweets.map(tweet => {
      const user = userMap.get(tweet.author_id);
      const spamAnalysis = user ? this.analyzeTweet(tweet, user) : {
        isLikelySpam: false,
        spamScore: 0,
        flags: [],
        classification: 'unknown'
      };

      return {
        ...tweet,
        user,
        spamAnalysis: includeSpamScore ? spamAnalysis : undefined,
        isSpam: spamAnalysis.isLikelySpam,
      };
    });

    // Filter out spam if requested
    if (excludeSpam) {
      return analyzedTweets.filter(tweet =>
        !tweet.spamAnalysis || tweet.spamAnalysis.spamScore < spamThreshold
      );
    }

    return analyzedTweets;
  }

  /**
   * Calculate account age in days
   * @param {string} createdAt - ISO date string
   * @returns {number} - Age in days
   */
  getAccountAgeDays(createdAt) {
    const created = new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now - created);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Classify spam level based on score
   * @param {number} score - Spam score (0-100)
   * @returns {string} - Classification
   */
  classifySpamLevel(score) {
    if (score >= 70) return 'high';
    if (score >= 50) return 'medium';
    if (score >= 30) return 'low';
    return 'none';
  }

  /**
   * Update configuration
   * @param {object} newConfig - New configuration object
   */
  updateConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
  }
}

export default SpamFilter;
