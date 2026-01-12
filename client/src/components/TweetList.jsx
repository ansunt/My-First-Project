import TweetCard from './TweetCard'
import './TweetList.css'

function TweetList({ tweets, loading }) {
  if (loading) {
    return (
      <div className="tweet-list-loading">
        <div className="loading-spinner"></div>
        <p>Searching for tweets...</p>
      </div>
    )
  }

  if (!tweets || tweets.length === 0) {
    return (
      <div className="tweet-list-empty">
        <div className="empty-icon">🔍</div>
        <h3>No tweets yet</h3>
        <p>Enter keywords above and click "Search Tweets" to get started</p>
      </div>
    )
  }

  return (
    <div className="tweet-list">
      <h2 className="tweet-list-title">
        Results ({tweets.length} {tweets.length === 1 ? 'tweet' : 'tweets'})
      </h2>
      <div className="tweet-grid">
        {tweets.map((tweet) => (
          <TweetCard key={tweet.id} tweet={tweet} />
        ))}
      </div>
    </div>
  )
}

export default TweetList
