import { Link } from "react-router-dom";

const defaultBadges = [
  { label: "Hostaway + Google" },
  { label: "Sandbox", tone: "neutral" },
];

export function AppLayout({
  eyebrow = "Flex Living",
  title = "Reviews Intelligence",
  description = "Track guest sentiment, prioritize fixes, and control which stories appear on the site.",
  badges = defaultBadges,
  children,
  showHomeLink = false,
}) {
  const currentYear = new Date().getFullYear();
  return (
    <>
      <header className="hero">
        <div className="hero__inner">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            <p className="subheading">{description}</p>
            {showHomeLink && (
              <Link to="/" className="btn link" aria-label="Back to dashboard">
                Back to dashboard
              </Link>
            )}
          </div>
          <div className="hero__meta">
            {badges.map((badge) => (
              <span
                key={badge.label}
                className={`badge ${
                  badge.tone === "neutral"
                    ? "badge--neutral"
                    : badge.tone === "success"
                    ? "badge--success"
                    : ""
                }`}
              >
                {badge.label}
              </span>
            ))}
          </div>
        </div>
      </header>
      <main className="page">{children}</main>
      <footer className="footer">
        <p>&copy; {currentYear} Flex Living · Internal tooling demo</p>
      </footer>
    </>
  );
}

