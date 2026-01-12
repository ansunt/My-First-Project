import { useState } from 'react'
import './SearchPanel.css'

function SearchPanel({ onSearch, loading }) {
  const [keywords, setKeywords] = useState('')
  const [maxResults, setMaxResults] = useState(50)

  const handleSubmit = (e) => {
    e.preventDefault()

    const keywordList = keywords
      .split(',')
      .map(k => k.trim())
      .filter(k => k.length > 0)

    if (keywordList.length === 0) {
      alert('Please enter at least one keyword')
      return
    }

    onSearch({
      keywords: keywordList,
      maxResults: parseInt(maxResults),
    })
  }

  return (
    <div className="search-panel">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="keywords">
            Keywords (comma-separated)
          </label>
          <input
            id="keywords"
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="e.g., AI, machine learning, ChatGPT"
            disabled={loading}
            className="keyword-input"
          />
          <small className="help-text">
            Enter multiple keywords separated by commas. The app will search for tweets containing any of these keywords.
          </small>
        </div>

        <div className="form-group">
          <label htmlFor="maxResults">
            Maximum results
          </label>
          <select
            id="maxResults"
            value={maxResults}
            onChange={(e) => setMaxResults(e.target.value)}
            disabled={loading}
            className="select-input"
          >
            <option value="10">10 tweets</option>
            <option value="25">25 tweets</option>
            <option value="50">50 tweets</option>
            <option value="100">100 tweets</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="search-button"
        >
          {loading ? (
            <>
              <span className="spinner"></span>
              Searching...
            </>
          ) : (
            <>
              🔍 Search Tweets
            </>
          )}
        </button>
      </form>
    </div>
  )
}

export default SearchPanel
