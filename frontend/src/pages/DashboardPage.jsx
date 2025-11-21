import { useCallback, useEffect, useMemo, useState } from "react";
import { AppLayout } from "../components/AppLayout";
import { FiltersPanel } from "../components/FiltersPanel";
import { PropertyGrid } from "../components/PropertyGrid";
import { ReviewList } from "../components/ReviewList";
import { GooglePanel } from "../components/GooglePanel";
import {
  fetchGoogleReviews,
  fetchReviews,
  mapFiltersToQuery,
  updateReviewApproval,
} from "../api/client";

const defaultFilters = {
  listingId: "",
  channel: "",
  status: "",
  category: "",
  minRating: 0,
  startDate: "",
  endDate: "",
  sortBy: "date_desc",
};

const emptyOptions = {
  channels: [],
  listings: [],
  statuses: [],
  categories: [],
};

export function DashboardPage() {
  const [filters, setFilters] = useState(() => ({ ...defaultFilters }));
  const [appliedFilters, setAppliedFilters] = useState(() => ({ ...defaultFilters }));
  const [data, setData] = useState({
    reviews: [],
    properties: [],
    filters: emptyOptions,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [googleQuery, setGoogleQuery] = useState("");
  const [googleResult, setGoogleResult] = useState(null);
  const [googleError, setGoogleError] = useState(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const loadReviews = useCallback(async (activeFilters) => {
    setLoading(true);
    setError(null);
    try {
      const query = mapFiltersToQuery(activeFilters);
      const response = await fetchReviews(query);
      setData(response);
    } catch (err) {
      setError("Unable to load reviews at the moment.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews(appliedFilters);
  }, [appliedFilters, loadReviews]);

  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const applyFilters = () => {
    setAppliedFilters({ ...filters });
  };

  const resetFilters = () => {
    setFilters({ ...defaultFilters });
    setAppliedFilters({ ...defaultFilters });
  };

  const refreshData = () => {
    loadReviews(appliedFilters);
  };

  const handleApprovalToggle = async (reviewId, approved) => {
    setData((prev) => ({
      ...prev,
      reviews: prev.reviews.map((review) =>
        review.review_id === reviewId ? { ...review, approved } : review
      ),
    }));
    try {
      await updateReviewApproval(reviewId, approved);
    } catch (err) {
      setData((prev) => ({
        ...prev,
        reviews: prev.reviews.map((review) =>
          review.review_id === reviewId ? { ...review, approved: !approved } : review
        ),
      }));
    }
  };

  const handleGoogleLookup = async () => {
    if (!googleQuery.trim()) {
      setGoogleError("Enter a property or location name first.");
      return;
    }
    setGoogleLoading(true);
    setGoogleError(null);
    setGoogleResult(null);
    try {
      const result = await fetchGoogleReviews(googleQuery.trim());
      setGoogleResult(result);
    } catch (err) {
      setGoogleError("Unable to reach the Google endpoint.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const filterOptions = useMemo(
    () => data.filters || emptyOptions,
    [data.filters]
  );

  const reviewCount = data.reviews?.length || 0;

  return (
    <AppLayout>
      <section className="layout">
        <aside className="panel filters">
          <FiltersPanel
            filters={filters}
            options={filterOptions}
            onChange={handleFilterChange}
            onApply={applyFilters}
            onReset={resetFilters}
            isApplying={loading}
          />
          <div className="divider" />
          <GooglePanel
            query={googleQuery}
            onQueryChange={setGoogleQuery}
            onSubmit={handleGoogleLookup}
            isLoading={googleLoading}
            result={googleResult}
            error={googleError}
          />
        </aside>

        <section className="panel metrics">
          <div className="panel__header">
            <div>
              <p className="eyebrow">Portfolio Pulse</p>
              <h2>Per-property performance</h2>
            </div>
            <button className="btn link" onClick={refreshData}>
              Refresh data
            </button>
          </div>
          {error ? (
            <p className="helper">{error}</p>
          ) : (
            <PropertyGrid properties={data.properties || []} loading={loading} />
          )}
        </section>

        <section className="panel reviews">
          <div className="panel__header">
            <div>
              <p className="eyebrow">Guest perspective</p>
              <h2>Reviews stream</h2>
            </div>
            <p className="helper">{reviewCount} review(s)</p>
          </div>
          {error ? (
            <p className="helper">{error}</p>
          ) : (
            <ReviewList
              reviews={data.reviews || []}
              loading={loading}
              onToggle={handleApprovalToggle}
            />
          )}
        </section>
      </section>
    </AppLayout>
  );
}

