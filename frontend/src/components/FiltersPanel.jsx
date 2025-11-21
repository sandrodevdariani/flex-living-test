export function FiltersPanel({
  filters,
  options,
  onChange,
  onApply,
  onReset,
  isApplying,
}) {
  return (
    <>
      <h2>Insights Controls</h2>
      <FilterSelect
        label="Property"
        value={filters.listingId}
        onChange={(value) => onChange("listingId", value)}
        placeholder="All listings"
        options={options.listings.map((listing) => ({
          label: listing.name,
          value: listing.id,
        }))}
      />
      <FilterSelect
        label="Channel"
        value={filters.channel}
        onChange={(value) => onChange("channel", value)}
        placeholder="All channels"
        options={options.channels.map((channel) => ({
          label: channel,
          value: channel,
        }))}
      />
      <FilterSelect
        label="Status"
        value={filters.status}
        onChange={(value) => onChange("status", value)}
        placeholder="All statuses"
        options={options.statuses.map((status) => ({
          label: status,
          value: status,
        }))}
      />
      <FilterSelect
        label="Category"
        value={filters.category}
        onChange={(value) => onChange("category", value)}
        placeholder="All categories"
        options={options.categories.map((category) => ({
          label: category,
          value: category,
        }))}
      />
      <div className="filter-group">
        <label htmlFor="rating-filter">Min rating</label>
        <input
          id="rating-filter"
          type="range"
          min="0"
          max="10"
          step="0.5"
          value={filters.minRating}
          onChange={(event) => onChange("minRating", Number(event.target.value))}
        />
        <span className="value-pill">{filters.minRating}</span>
      </div>
      <div className="filter-grid">
        <div className="filter-group">
          <label htmlFor="start-date">From</label>
          <input
            id="start-date"
            type="date"
            value={filters.startDate}
            onChange={(event) => onChange("startDate", event.target.value)}
          />
        </div>
        <div className="filter-group">
          <label htmlFor="end-date">To</label>
          <input
            id="end-date"
            type="date"
            value={filters.endDate}
            onChange={(event) => onChange("endDate", event.target.value)}
          />
        </div>
      </div>
      <div className="filter-group">
        <label htmlFor="sort-by">Sort</label>
        <select
          id="sort-by"
          value={filters.sortBy}
          onChange={(event) => onChange("sortBy", event.target.value)}
        >
          <option value="date_desc">Newest</option>
          <option value="date_asc">Oldest</option>
          <option value="rating_desc">Highest rated</option>
          <option value="rating_asc">Lowest rated</option>
        </select>
      </div>
      <button className="btn primary" onClick={onApply} disabled={isApplying}>
        {isApplying ? "Filtering…" : "Apply"}
      </button>
      <button className="btn subtle" onClick={onReset} disabled={isApplying}>
        Reset
      </button>
    </>
  );
}

function FilterSelect({ label, value, placeholder, options, onChange }) {
  return (
    <div className="filter-group">
      <label>{label}</label>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

