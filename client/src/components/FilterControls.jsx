import './FilterControls.css'

function FilterControls({ sortBy, onSortChange, filterSettings, onFilterChange }) {
  return (
    <div className="filter-controls">
      <div className="control-group">
        <label htmlFor="sortBy">Sort by:</label>
        <select
          id="sortBy"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="control-select"
        >
          <option value="recency">Most Recent</option>
          <option value="popularity">Most Popular</option>
        </select>
      </div>

      <div className="control-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={filterSettings.filterSpam}
            onChange={(e) =>
              onFilterChange({
                ...filterSettings,
                filterSpam: e.target.checked,
              })
            }
          />
          <span>Filter spam</span>
        </label>
      </div>

      {filterSettings.filterSpam && (
        <div className="control-group">
          <label htmlFor="spamThreshold">
            Spam threshold: {filterSettings.spamThreshold}
          </label>
          <input
            id="spamThreshold"
            type="range"
            min="0"
            max="100"
            step="10"
            value={filterSettings.spamThreshold}
            onChange={(e) =>
              onFilterChange({
                ...filterSettings,
                spamThreshold: parseInt(e.target.value),
              })
            }
            className="threshold-slider"
          />
          <small className="threshold-hint">
            {filterSettings.spamThreshold < 30 && 'Lenient (more tweets)'}
            {filterSettings.spamThreshold >= 30 && filterSettings.spamThreshold < 70 && 'Balanced'}
            {filterSettings.spamThreshold >= 70 && 'Strict (fewer tweets)'}
          </small>
        </div>
      )}
    </div>
  )
}

export default FilterControls
