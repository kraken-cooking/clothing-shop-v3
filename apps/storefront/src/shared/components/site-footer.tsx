import { Link } from 'react-router-dom'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-service-bar" aria-label="Store services">
        <div>
          <strong>Free Shipping</strong>
          <span>Orders from $80</span>
        </div>
        <div>
          <strong>Easy Exchange</strong>
          <span>Within 7 days</span>
        </div>
        <div>
          <strong>Customer Care</strong>
          <span>Mon-Fri 10:00-17:00</span>
        </div>
      </div>

      <div className="footer-main">
        <div className="footer-brand">
          <strong>SLOW SHOP</strong>
          <p>
            Daily pieces, practical details, and a calmer way to shop for
            everyday dressing.
          </p>
          <span>Seoul inspired essentials, curated for repeat wear.</span>
        </div>

        <nav className="footer-column" aria-label="Footer shop links">
          <strong>Shop</strong>
          <Link to="/products">All Products</Link>
          <Link to="/category/new">New Arrivals</Link>
          <Link to="/category/made">Made Collection</Link>
          <Link to="/category/bottom">Bottom</Link>
        </nav>

        <nav className="footer-column" aria-label="Footer community links">
          <strong>Community</strong>
          <Link to="/company">About Slow Shop</Link>
          <Link to="/community">News</Link>
          <Link to="/community?section=notice">Notice</Link>
          <Link to="/community?section=qa">Q&amp;A</Link>
        </nav>

        <div className="footer-column">
          <strong>Help</strong>
          <span>Order tracking</span>
          <span>Shipping guide</span>
          <span>Exchange and returns</span>
          <span>Size help</span>
        </div>

        <div className="footer-column">
          <strong>Contact</strong>
          <span>support@slowshop.local</span>
          <span>12 Seongsu-ro, Seoul</span>
          <span>@slowshop.daily</span>
        </div>
      </div>

      <div className="footer-newsletter">
        <div>
          <strong>Join the Daily Edit</strong>
          <span>New arrivals, restocks, and quiet styling notes.</span>
        </div>
        <form>
          <input
            aria-label="Email address"
            name="email"
            placeholder="Email address"
          />
          <button type="button">Join</button>
        </form>
      </div>

      <div className="footer-bottom">
        <span>Copyright 2026 Slow Shop. All rights reserved.</span>
        <span>Privacy Policy / Terms / Business Info</span>
      </div>
    </footer>
  )
}
