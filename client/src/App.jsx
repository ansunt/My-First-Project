import { useState } from 'react'
import SearchPanel from './components/SearchPanel'
import TweetList from './components/TweetList'
import FilterControls from './components/FilterControls'
import './App.css'

function App() {
  const [tweets, setTweets] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchMeta, setSearchMeta] = useState(null)
  const [sortBy, setSortBy] = useState('recency')
  const [filterSettings, setFilterSettings] = useState({
    filterSpam: true,
    spamThreshold: 50,
  })

  const handleSearch = async (searchData) => {
    setLoading(true)
    setTweets([])
    setSearchMeta(null)

    try {
      const response = await fetch('/api/search/tweets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...searchData,
          sortBy,
          ...filterSettings,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to search tweets')
      }

      setTweets(data.tweets || [])
      setSearchMeta({
        total: data.total,
        filtered: data.filtered,
        spamRemoved: data.spamRemoved,
        cached: data.cached,
      })
    } catch (error) {
      console.error('Search failed:', error)
      alert(`Search failed: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🔍 X Keyword Search</h1>
        <p>Find tweets by keywords with intelligent spam filtering</p>
      </header>

      <div className="app-container">
        <SearchPanel onSearch={handleSearch} loading={loading} />

        <FilterControls
          sortBy={sortBy}
          onSortChange={setSortBy}
          filterSettings={filterSettings}
          onFilterChange={setFilterSettings}
        />

        {searchMeta && (
          <div className="search-meta">
            <span>Found: {searchMeta.total} tweets</span>
            <span>Showing: {searchMeta.filtered} tweets</span>
            {searchMeta.spamRemoved > 0 && (
              <span className="spam-removed">
                Filtered out: {searchMeta.spamRemoved} spam tweets
              </span>
            )}
            {searchMeta.cached && (
              <span className="cached">📦 Cached results</span>
            )}
          </div>
        )}

        <TweetList tweets={tweets} loading={loading} />
      </div>
    </div>
  )
}

export default App
