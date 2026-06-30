import { Link } from 'react-router-dom'

import { CommunityNav } from '../community/community-nav'

const policies = [
  {
    title: 'Shipping',
    items: [
      'Standard delivery ships within 2-5 business days after payment.',
      'Free shipping is applied to orders from $80 before gift card balance.',
      'Split shipping may happen when one item needs extra preparation time.',
    ],
  },
  {
    title: 'Exchange & Returns',
    items: [
      'Request exchange or return within 7 days of delivery.',
      'Items must be unworn, unwashed, and returned with tags and packaging.',
      'Final sale items, intimate goods, and damaged packaging are not eligible.',
    ],
  },
]

export function CompanyPage() {
  return (
    <div className="company-page">
      <CommunityNav />

      <h1 className="community-title">ABOUT</h1>

      <section className="company-hero">
        <img
          src="/images/showroom-about.png"
          alt="Warm clothing showroom with neutral garments and wood rails"
        />
        <div>
          <span>About Slow Shop</span>
          <h1>Everyday clothes with quiet detail.</h1>
          <p>
            Slow Shop curates easy layers, clean silhouettes, and practical
            pieces made for repeat wear. Our edit is calm, useful, and built
            around the small routines of getting dressed.
          </p>
          <Link className="button button-dark" to="/products">
            Shop the edit
          </Link>
        </div>
      </section>

      <section className="company-info-grid">
        <article>
          <span>Showroom</span>
          <h2>Slow Shop Seongsu</h2>
          <p>
            25-6 Seongsuil-ro 12ga-gil, Seongdong-gu, Seoul, Republic of
            Korea
          </p>
        </article>
        <article>
          <span>Open Hour</span>
          <h2>By appointment</h2>
          <p>Mon-Fri 10:00-17:00, lunch break 12:00-13:00.</p>
        </article>
        <article>
          <span>Customer Care</span>
          <h2>support@slowshop.local</h2>
          <p>Chat replies within 1 business day.</p>
        </article>
      </section>

      <section className="company-policy-list">
        {policies.map((policy) => (
          <article key={policy.title}>
            <h2>{policy.title}</h2>
            <ul>
              {policy.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </div>
  )
}
