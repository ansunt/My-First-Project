import { TwitterApi } from 'twitter-api-v2';
import dotenv from 'dotenv';

dotenv.config();

class TwitterClient {
  constructor() {
    if (!process.env.TWITTER_BEARER_TOKEN) {
      throw new Error('TWITTER_BEARER_TOKEN is required in .env file');
    }

    this.client = new TwitterApi(process.env.TWITTER_BEARER_TOKEN);
    this.readOnlyClient = this.client.readOnly;
  }

  /**
   * Search for tweets by keywords
   * @param {string} query - Search query
   * @param {object} options - Search options
   * @returns {Promise<object>} - Search results
   */
  async searchTweets(query, options = {}) {
    const {
      maxResults = 100,
      sortOrder = 'recency', // 'recency' or 'relevancy'
      startTime = null,
      endTime = null,
    } = options;

    try {
      const searchParams = {
        query,
        max_results: Math.min(maxResults, 100), // API limit is 100
        'tweet.fields': [
          'created_at',
          'public_metrics',
          'author_id',
          'conversation_id',
          'entities',
          'referenced_tweets',
        ],
        'user.fields': [
          'created_at',
          'description',
          'public_metrics',
          'verified',
          'verified_type',
          'profile_image_url',
          'username',
        ],
        expansions: ['author_id', 'referenced_tweets.id'],
        sort_order: sortOrder,
      };

      if (startTime) {
        searchParams.start_time = startTime;
      }

      if (endTime) {
        searchParams.end_time = endTime;
      }

      const response = await this.readOnlyClient.v2.search(query, searchParams);

      return {
        tweets: response.data.data || [],
        users: response.data.includes?.users || [],
        meta: response.data.meta,
      };
    } catch (error) {
      console.error('Twitter API Error:', error);
      throw new Error(`Failed to search tweets: ${error.message}`);
    }
  }

  /**
   * Get recent tweets for multiple keywords
   * @param {string[]} keywords - Array of keywords to search
   * @param {object} options - Search options
   * @returns {Promise<object>} - Combined search results
   */
  async searchMultipleKeywords(keywords, options = {}) {
    try {
      // Build query with OR operator
      const query = keywords.map(k => `"${k}"`).join(' OR ');
      return await this.searchTweets(query, options);
    } catch (error) {
      throw new Error(`Failed to search multiple keywords: ${error.message}`);
    }
  }
}

export default new TwitterClient();
