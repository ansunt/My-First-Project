# X Keyword Search App 🔍

A powerful web application for searching tweets on X (formerly Twitter) with intelligent spam filtering. This app helps you find relevant tweets by keywords while automatically filtering out spam and bot posts.

## Features ✨

- **Multi-Keyword Search**: Search for tweets containing any of your specified keywords
- **Intelligent Spam Filtering**: Advanced algorithm that detects and filters spam based on:
  - Account age and follower metrics
  - Following/follower ratios
  - Hashtag and URL spam patterns
  - Suspicious content patterns
  - Verified status consideration
- **Flexible Sorting**: Sort results by recency or popularity (engagement metrics)
- **Customizable Filters**: Adjust spam sensitivity with a threshold slider
- **Real-time Results**: Fast search with caching for improved performance
- **Clean UI**: Modern, responsive interface built with React

## Tech Stack 🛠️

### Backend
- Node.js + Express
- Twitter API v2 (twitter-api-v2)
- Node-cache for result caching
- CORS enabled

### Frontend
- React 18 with Vite
- Modern CSS with responsive design
- date-fns for time formatting
- Axios for HTTP requests

## Prerequisites 📋

Before you begin, ensure you have:

1. **Node.js** (v18 or higher) installed
2. **npm** or **yarn** package manager
3. **X/Twitter Developer Account** with API access:
   - Go to [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard)
   - Create a new project and app
   - Generate API credentials (Bearer Token required)
   - Note: Free tier has limited API calls (500k tweets/month for Basic tier)

## Installation 🚀

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd My-First-Project
```

### 2. Install dependencies

Install root dependencies:
```bash
npm install
```

Install client dependencies:
```bash
cd client
npm install
cd ..
```

### 3. Configure environment variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your Twitter API credentials:

```env
# Required
TWITTER_BEARER_TOKEN=your_bearer_token_here

# Optional (for higher rate limits with user context)
TWITTER_API_KEY=your_api_key_here
TWITTER_API_SECRET=your_api_secret_here
TWITTER_ACCESS_TOKEN=your_access_token_here
TWITTER_ACCESS_SECRET=your_access_secret_here

# Server config
PORT=3001
NODE_ENV=development
```

### 4. Run the application

Development mode (runs both backend and frontend):
```bash
npm run dev
```

The app will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

Production build:
```bash
npm run build
npm start
```

## Usage Guide 📖

### Basic Search

1. **Enter Keywords**: Type one or more keywords separated by commas
   - Example: `AI, machine learning, ChatGPT`
   - The app searches for tweets containing ANY of these keywords

2. **Select Max Results**: Choose how many tweets to retrieve (10-100)

3. **Click Search**: The app will fetch and filter tweets

### Filtering Options

- **Sort By**:
  - Most Recent: Shows newest tweets first
  - Most Popular: Sorts by engagement (likes + retweets + replies)

- **Filter Spam**: Toggle to enable/disable spam filtering
  - Spam Threshold Slider: Adjust sensitivity
    - Low (0-30): Lenient filtering, more tweets shown
    - Medium (30-70): Balanced filtering
    - High (70-100): Strict filtering, fewer tweets shown

### Understanding Spam Scores

Each tweet is analyzed and given a spam score (0-100):
- **0-30**: Clean content (green indicator)
- **30-50**: Low risk (yellow indicator)
- **50-70**: Medium risk (orange indicator)
- **70-100**: High spam probability (red indicator)

Expand "Spam indicators" on any tweet to see why it was flagged.

## API Endpoints 🌐

### POST `/api/search/tweets`
Search for tweets by keywords

**Request Body:**
```json
{
  "keywords": ["AI", "machine learning"],
  "maxResults": 50,
  "sortBy": "recency",
  "filterSpam": true,
  "spamThreshold": 50,
  "spamFilterConfig": {
    "minAccountAgeDays": 30,
    "minFollowerCount": 10
  }
}
```

**Response:**
```json
{
  "tweets": [...],
  "total": 50,
  "filtered": 45,
  "spamRemoved": 5,
  "meta": {...}
}
```

### GET `/api/search/test`
Test Twitter API connection

## Spam Detection Algorithm 🤖

The app uses multiple signals to detect spam:

### Account-Based Signals
- **Account Age**: New accounts (< 30 days) flagged
- **Follower Count**: Low followers (< 10) flagged
- **Following/Follower Ratio**: High ratio (> 10:1) indicates spam behavior
- **Verified Status**: Verified accounts receive bonus points

### Content-Based Signals
- **Hashtag Spam**: Excessive hashtags (> 5) flagged
- **URL Spam**: Too many links (> 3) flagged
- **Suspicious Patterns**: Keywords like "click here", "buy now", crypto scams
- **All Caps**: Tweets in all capitals flagged
- **Low Effort**: Very short content flagged

### Customization

You can customize spam detection by modifying `server/services/spamFilter.js` or passing configuration:

```javascript
{
  minAccountAgeDays: 30,        // Minimum account age
  minFollowerCount: 10,          // Minimum followers
  maxFollowingFollowerRatio: 10, // Max following/follower ratio
  maxHashtagCount: 5,            // Max hashtags allowed
  maxUrlCount: 3,                // Max URLs allowed
  minTextLength: 10              // Minimum text length
}
```

## Project Structure 📁

```
My-First-Project/
├── client/                    # Frontend React app
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── SearchPanel.jsx
│   │   │   ├── FilterControls.jsx
│   │   │   ├── TweetList.jsx
│   │   │   └── TweetCard.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── server/                   # Backend Express server
│   ├── services/
│   │   ├── twitterClient.js  # Twitter API wrapper
│   │   └── spamFilter.js     # Spam detection logic
│   ├── routes/
│   │   └── search.js         # Search API routes
│   └── index.js              # Server entry point
├── .env.example              # Environment template
├── .gitignore
├── package.json
└── README.md
```

## Troubleshooting 🔧

### Twitter API Errors

**Error: "TWITTER_BEARER_TOKEN is required"**
- Make sure you've created a `.env` file with your Bearer Token

**Error: "Rate limit exceeded"**
- Twitter API has rate limits. Wait a few minutes and try again
- Consider upgrading to a higher tier plan

**Error: "Failed to search tweets"**
- Check your API credentials are correct
- Ensure your Twitter app has "Read" permissions
- Verify your bearer token is active

### Common Issues

**Port already in use**
- Change the PORT in `.env` file
- Or kill the process using the port: `lsof -ti:3001 | xargs kill`

**Dependencies not installing**
- Try deleting `node_modules` and `package-lock.json`
- Run `npm install` again
- Ensure you're using Node.js v18+

## API Rate Limits ⚠️

Twitter API v2 rate limits (as of 2024):

| Plan | Monthly Tweet Cap | Rate Limits |
|------|------------------|-------------|
| Free | 1,500 tweets/month | Very limited |
| Basic | 500,000 tweets/month | 10,000 per month |
| Pro | 2M tweets/month | Higher limits |

**Tips:**
- Results are cached for 5 minutes to reduce API calls
- Use specific keywords to get more relevant results
- Consider implementing pagination for large result sets

## Future Enhancements 🚀

Potential features to add:
- [ ] Real-time streaming of tweets
- [ ] Save and manage keyword lists
- [ ] Export results to CSV/JSON
- [ ] Advanced sentiment analysis
- [ ] Tweet thread detection
- [ ] User authentication
- [ ] Multiple language support
- [ ] Mobile app version

## Contributing 🤝

Contributions are welcome! Please feel free to submit a Pull Request.

## License 📄

MIT License - feel free to use this project for personal or commercial purposes.

## Support 💬

If you encounter any issues or have questions:
1. Check the Troubleshooting section above
2. Review [Twitter API documentation](https://developer.twitter.com/en/docs/twitter-api)
3. Open an issue in the repository

## Acknowledgments 🙏

- Built with [Twitter API v2](https://developer.twitter.com/en/docs/twitter-api)
- Powered by [React](https://react.dev/) and [Express](https://expressjs.com/)
- Spam detection inspired by common anti-spam techniques

---

**Happy tweet hunting!** 🐦🔍