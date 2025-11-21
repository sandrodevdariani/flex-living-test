export function GooglePanel({
  query,
  onQueryChange,
  onSubmit,
  isLoading,
  result,
  error,
}) {
  return (
    <div>
      <h3>Google Reviews (beta)</h3>
      <p className="helper">
        Provide a listing name to see whether Google Places has public sentiment data.
      </p>
      <label htmlFor="google-query" className="visually-hidden">
        Google Places query
      </label>
      <input
        id="google-query"
        type="text"
        placeholder="e.g. Flex Living Shoreditch"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <button className="btn" onClick={onSubmit} disabled={isLoading}>
        {isLoading ? "Checking…" : "Check Google"}
      </button>
      <pre className="google-response">
        {error
          ? error
          : result
          ? JSON.stringify(result, null, 2)
          : "No query yet."}
      </pre>
    </div>
  );
}

