import { Link } from "react-router-dom";

export function PropertyGrid({ properties, loading }) {
  if (loading) {
    return <p className="helper">Loading property performance…</p>;
  }
  if (!properties.length) {
    return <p className="helper">No properties match the filters.</p>;
  }
  return (
    <div className="cards">
      {properties.map((property) => {
        const average = property.average_rating
          ? property.average_rating.toFixed(1)
          : "—";
        return (
          <article key={property.listing_id} className="card">
            <h3>{property.listing_name}</h3>
            <p className="helper">Listing ID {property.listing_id}</p>
            <p className="stat">{average}</p>
            <p className="helper">{property.review_count} total reviews</p>
            <div className="pill">
              Published {property.published_count} · Pending{" "}
              {property.pending_count}
            </div>
            <Link className="btn link" to={`/property/${property.listing_id}`}>
              View property page
            </Link>
          </article>
        );
      })}
    </div>
  );
}

