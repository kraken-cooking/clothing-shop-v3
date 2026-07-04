import { Link, useLocation } from "react-router-dom";

export function CommunityNav() {
  const location = useLocation();
  const section = new URLSearchParams(location.search).get("section");

  return (
    <nav className="community-nav" aria-label="Community pages">
      <Link
        className={location.pathname === "/company" ? "active" : ""}
        to="/company"
      >
        About
      </Link>
      <Link
        className={
          location.pathname === "/community" && !section ? "active" : ""
        }
        to="/community"
      >
        News
      </Link>
      <Link
        className={section === "notice" ? "active" : ""}
        to="/community?section=notice"
      >
        Notice
      </Link>
      <Link
        className={section === "qa" ? "active" : ""}
        to="/community?section=qa"
      >
        Q&amp;A
      </Link>
    </nav>
  );
}
