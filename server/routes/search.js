import express from 'express';
import twitterClient from '../services/twitterClient.js';
import SpamFilter from '../services/spamFilter.js';
import NodeCache from 'node-cache';

const router = express.Router();
const cache = new NodeCache({ stdTTL: 300 }); // 5 minute cache

/**
 * POST /api/search/tweets
 * Search for tweets by keywords
 */
router.post('/tweets', async (req, res) => {
  try {
    const {
      keywords,
      maxResults = 50,
      sortBy = 'recency', // 'recency' or 'relevancy'
      filterSpam = true,
      spamThreshold = 50,
      spamFilterConfig = {},
      startTime = null,
      endTime = null,
    } = req.body;

    if (!keywords || keywords.length === 0) {
      return res.status(400).json({
        error: 'Keywords are required',
        message: 'Please provide at least one keyword to search'
      });
    }

    // Create cache key
    const cacheKey = JSON.stringify({ keywords, maxResults, sortBy, startTime, endTime });
    const cachedResult = cache.get(cacheKey);

    if (cachedResult) {
      console.log('Returning cached results');
      return res.json({ ...cachedResult, cached: true });
    }

    // Search tweets
    console.log(`Searching for keywords: ${keywords.join(', ')}`);
    const searchResults = await twitterClient.searchMultipleKeywords(keywords, {
      maxResults,
      sortOrder: sortBy === 'recency' ? 'recency' : 'relevancy',
      startTime,
      endTime,
    });

    if (!searchResults.tweets || searchResults.tweets.length === 0) {
      return res.json({
        tweets: [],
        total: 0,
        filtered: 0,
        message: 'No tweets found for the given keywords',
      });
    }

    // Apply spam filtering
    const spamFilter = new SpamFilter(spamFilterConfig);
    const filteredTweets = spamFilter.filterTweets(
      searchResults.tweets,
      searchResults.users,
      {
        excludeSpam: filterSpam,
        spamThreshold,
        includeSpamScore: true,
      }
    );

    // Sort by popularity if requested
    let sortedTweets = filteredTweets;
    if (sortBy === 'popularity') {
      sortedTweets = filteredTweets.sort((a, b) => {
        const scoreA = (a.public_metrics?.like_count || 0) +
                      (a.public_metrics?.retweet_count || 0) +
                      (a.public_metrics?.reply_count || 0);
        const scoreB = (b.public_metrics?.like_count || 0) +
                      (b.public_metrics?.retweet_count || 0) +
                      (b.public_metrics?.reply_count || 0);
        return scoreB - scoreA;
      });
    }

    const result = {
      tweets: sortedTweets,
      total: searchResults.tweets.length,
      filtered: sortedTweets.length,
      spamRemoved: searchResults.tweets.length - sortedTweets.length,
      meta: searchResults.meta,
      cached: false,
    };

    // Cache the result
    cache.set(cacheKey, result);

    res.json(result);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      error: 'Failed to search tweets',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

/**
 * GET /api/search/test
 * Test Twitter API connection
 */
router.get('/test', async (req, res) => {
  try {
    const result = await twitterClient.searchTweets('twitter', { maxResults: 10 });
    res.json({
      status: 'success',
      message: 'Twitter API connection successful',
      sampleTweets: result.tweets.length,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

export default router;
