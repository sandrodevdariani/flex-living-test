export function ReviewList({ reviews, loading, onToggle }) {
  if (loading) {
    return <p className="helper">Loading reviews…</p>;
  }
  if (!reviews.length) {
    return <p className="helper">No reviews match the filters.</p>;
  }
  return (
    <div className="review-list">
      {reviews.map((review) => {
        const date = new Date(review.submitted_at).toLocaleDateString();
        return (
          <article key={review.review_id} className="review-card">
            <div className="review-card__meta">
              <span className="badge">{review.channel}</span>
              <span className="badge badge--neutral">{review.review_type}</span>
              <span className="helper">
                {review.reviewer_name} · {date}
              </span>
            </div>
            <p className="review-card__text">{review.review_text}</p>
            <div className="review-card__actions">
              {review.rating && (
                <span className="pill">
                  Rating {Number(review.rating).toFixed(1)}
                </span>
              )}
              <label className="approval-toggle">
                <input
                  type="checkbox"
                  checked={review.approved}
                  onChange={(event) =>
                    onToggle(review.review_id, event.target.checked)
                  }
                />
                Approve for property page
              </label>
            </div>
          </article>
        );
      })}
    </div>
  );
}

