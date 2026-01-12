import { formatDistanceToNow } from 'date-fns'
import './TweetCard.css'

function TweetCard({ tweet }) {
  const user = tweet.user || {}
  const metrics = tweet.public_metrics || {}
  const spamAnalysis = tweet.spamAnalysis || {}

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num || 0
  }

  const getTweetUrl = () => {
    return `https://twitter.com/${user.username}/status/${tweet.id}`
  }

  const getTimeAgo = () => {
    try {
      return formatDistanceToNow(new Date(tweet.created_at), { addSuffix: true })
    } catch {
      return 'Recently'
    }
  }

  const getSpamBadge = () => {
    if (!spamAnalysis.spamScore) return null

    const score = spamAnalysis.spamScore
    const classification = spamAnalysis.classification

    if (score < 30) return null

    const colors = {
      low: '#ffc107',
      medium: '#ff9800',
      high: '#f44336',
    }

    return (
      <div
        className="spam-badge"
        style={{ backgroundColor: colors[classification] }}
        title={`Spam score: ${score}/100`}
      >
        ⚠️ {score}
      </div>
    )
  }

  return (
    <div className="tweet-card">
      <div className="tweet-header">
        <div className="user-info">
          {user.profile_image_url && (
            <img
              src={user.profile_image_url}
              alt={user.name}
              className="user-avatar"
            />
          )}
          <div className="user-details">
            <div className="user-name">
              {user.name || 'Unknown User'}
              {user.verified && <span className="verified-badge">✓</span>}
            </div>
            <div className="user-handle">
              @{user.username || 'unknown'}
            </div>
          </div>
        </div>
        {getSpamBadge()}
      </div>

      <div className="tweet-content">
        <p>{tweet.text}</p>
      </div>

      <div className="tweet-meta">
        <span className="tweet-time">{getTimeAgo()}</span>
        <span className="separator">•</span>
        <a
          href={getTweetUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="view-on-x"
        >
          View on X
        </a>
      </div>

      <div className="tweet-metrics">
        <div className="metric" title="Likes">
          ❤️ {formatNumber(metrics.like_count)}
        </div>
        <div className="metric" title="Retweets">
          🔄 {formatNumber(metrics.retweet_count)}
        </div>
        <div className="metric" title="Replies">
          💬 {formatNumber(metrics.reply_count)}
        </div>
        <div className="metric" title="Views">
          👁️ {formatNumber(metrics.impression_count)}
        </div>
      </div>

      {spamAnalysis.flags && spamAnalysis.flags.length > 0 && (
        <div className="spam-flags">
          <details>
            <summary>
              Spam indicators ({spamAnalysis.flags.length})
            </summary>
            <ul>
              {spamAnalysis.flags.map((flag, index) => (
                <li key={index} className={`flag-${flag.severity}`}>
                  <strong>{flag.type.replace(/_/g, ' ')}:</strong> {flag.message}
                </li>
              ))}
            </ul>
          </details>
        </div>
      )}
    </div>
  )
}

export default TweetCard
