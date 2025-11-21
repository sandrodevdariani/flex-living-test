const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

// Debug: Log the API base URL (remove in production if needed)
console.log("API_BASE_URL:", API_BASE_URL);

const jsonFetch = async (path, options = {}) => {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Request failed");
  }
  return response.json();
};

export const mapFiltersToQuery = (filters) => {
  const params = {};
  if (filters.listingId) params.listing_id = filters.listingId;
  if (filters.channel) params.channel = filters.channel;
  if (filters.status) params.status = filters.status;
  if (filters.category) params.category = filters.category;
  if (filters.minRating && Number(filters.minRating) > 0) {
    params.min_rating = filters.minRating;
  }
  if (filters.startDate) params.start_date = filters.startDate;
  if (filters.endDate) params.end_date = filters.endDate;
  if (filters.sortBy) params.sort_by = filters.sortBy;
  return params;
};

export const fetchReviews = async (query = {}) => {
  const search = new URLSearchParams(query);
  const qs = search.toString();
  const payload = await jsonFetch(`/api/reviews/hostaway${qs ? `?${qs}` : ""}`);
  return payload.data;
};

export const updateReviewApproval = async (reviewId, approved) => {
  return jsonFetch(`/api/reviews/${reviewId}/approval`, {
    method: "POST",
    body: JSON.stringify({ approved }),
  });
};

export const fetchGoogleReviews = async (listingName) => {
  const payload = await jsonFetch(
    `/api/google/reviews?listing_name=${encodeURIComponent(listingName)}`
  );
  return payload.data;
};

export { API_BASE_URL };

