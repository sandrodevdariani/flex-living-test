import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AppLayout } from "../components/AppLayout";
import { fetchReviews } from "../api/client";

export function PropertyPage() {
  const { listingId } = useParams();
  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchReviews({ listing_id: listingId });
        const propertyMatch = data.properties.find(
          (prop) => String(prop.listing_id) === String(listingId)
        );
        if (!propertyMatch) {
          setError("Property not found.");
          setProperty(null);
          setReviews([]);
          return;
        }
        setProperty(propertyMatch);
        setReviews(
          (data.reviews || []).filter((review) => review.approved === true)
        );
      } catch (err) {
        setError("Unable to load property details.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [listingId]);

  const heroTitle = property
    ? property.listing_name
    : "Property details unavailable";
  const heroDescription = property
    ? "Approved testimonials and performance indicators for this Flex Living home."
    : "We couldn't find any data for this listing.";

  return (
    <AppLayout
      title={heroTitle}
      description={heroDescription}
      eyebrow="Property spotlight"
      badges={[{ label: `Listing ${listingId}` }]}
      showHomeLink
    >
      <section className="panel property-shell">
        {loading ? (
          <p className="helper">Loading property details…</p>
        ) : error ? (
          <p className="helper">{error}</p>
        ) : (
          <>
            <div className="panel__header">
              <div>
                <p className="eyebrow">Performance summary</p>
                <h2>{property.listing_name}</h2>
              </div>
              <div className="property-meta">
                <span className="badge">Reviews: {property.review_count}</span>
                {property.average_rating && (
                  <span className="badge badge--success">
                    Avg rating: {property.average_rating.toFixed(1)}
                  </span>
                )}
              </div>
            </div>
            <section className="property-stats">
              <div>
                <p className="helper">Published</p>
                <p className="stat">{property.published_count}</p>
              </div>
              <div>
                <p className="helper">Pending</p>
                <p className="stat">{property.pending_count}</p>
              </div>
              <div>
                <p className="helper">Latest review</p>
                <p className="stat">
                  {property.latest_review_date
                    ? new Date(property.latest_review_date).toLocaleDateString(
                        undefined,
                        { month: "short", day: "numeric", year: "numeric" }
                      )
                    : "—"}
                </p>
              </div>
            </section>
            <section className="property-categories">
              <h3>Category averages</h3>
              <ul>
                {Object.entries(property.category_averages || {}).length ? (
                  Object.entries(property.category_averages).map(([key, value]) => (
                    <li key={key}>
                      <span>{formatCategory(key)}</span>
                      <span>{value.toFixed(1)}</span>
                    </li>
                  ))
                ) : (
                  <li>No category ratings yet.</li>
                )}
              </ul>
            </section>
          </>
        )}
      </section>
      <section className="panel reviews">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Approved testimonials</p>
            <h2>Guest stories</h2>
          </div>
        </div>
        {loading ? (
          <p className="helper">Loading reviews…</p>
        ) : error ? (
          <p className="helper">{error}</p>
        ) : reviews.length ? (
          <div className="review-list">
            {reviews.map((review) => (
              <article key={review.review_id} className="review-card">
                <div className="review-card__meta">
                  <span className="badge">{review.channel}</span>
                  <span className="badge badge--neutral">{review.review_type}</span>
                  <span className="helper">
                    {review.reviewer_name} ·{" "}
                    {new Date(review.submitted_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <p className="review-card__text">{review.review_text}</p>
                {review.rating && (
                  <span className="pill">
                    Rating {Number(review.rating).toFixed(1)}
                  </span>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="helper">
            No reviews have been approved for display. Return to the dashboard to
            curate testimonials.
          </p>
        )}
      </section>
    </AppLayout>
  );
}

function formatCategory(value) {
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

