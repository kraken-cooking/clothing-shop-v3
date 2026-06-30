import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { CommunityNav } from './community-nav'

const filters = ['All', 'News', 'Notice', 'Q&A'] as const

type Filter = (typeof filters)[number]

const posts = [
  {
    id: 1,
    type: 'News',
    title: 'Summer linen edit is now live',
    date: '2026.06.30',
    body: 'A lighter edit of linen shirts, soft trousers, and easy tees has arrived for warmer days.',
  },
  {
    id: 2,
    type: 'News',
    title: 'Showroom styling notes for July',
    date: '2026.06.28',
    body: 'Our next showroom display focuses on pale denim, washed cotton, and low-maintenance travel layers.',
  },
  {
    id: 3,
    type: 'Notice',
    title: 'Holiday shipping schedule',
    date: '2026.06.25',
    body: 'Orders placed during holiday periods may need one extra business day before pickup.',
  },
  {
    id: 4,
    type: 'Notice',
    title: 'Member benefit reminder',
    date: '2026.06.21',
    body: 'Registered members can save favorite items, review order history, and receive early restock notes.',
  },
  {
    id: 5,
    type: 'Q&A',
    title: 'When are new products updated?',
    date: '2026.06.18',
    body: 'New arrivals are usually added on weekday mornings, with small restocks posted as soon as inventory is confirmed.',
  },
  {
    id: 6,
    type: 'Q&A',
    title: 'Can I change my address before shipping?',
    date: '2026.06.15',
    body: 'Address changes are possible before fulfillment starts. Contact customer care as early as possible after ordering.',
  },
] satisfies Array<{
  id: number
  type: Filter
  title: string
  date: string
  body: string
}>

function getInitialFilter(section: string | null): Filter {
  if (section === 'all') {
    return 'All'
  }

  if (section === 'notice') {
    return 'Notice'
  }

  if (section === 'qa') {
    return 'Q&A'
  }

  return 'News'
}

export function CommunityPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const section = searchParams.get('section')
  const activeFilter = getInitialFilter(section)
  const [search, setSearch] = useState('')
  const [openPostId, setOpenPostId] = useState(posts[0].id)

  function handleFilter(filter: Filter) {
    if (filter === 'News') {
      setSearchParams({})
      return
    }

    if (filter === 'All') {
      setSearchParams({ section: 'all' })
      return
    }

    setSearchParams({ section: filter === 'Notice' ? 'notice' : 'qa' })
  }

  const visiblePosts = useMemo(() => {
    const query = search.trim().toLowerCase()

    return posts.filter((post) => {
      const matchesFilter =
        activeFilter === 'All' || post.type === activeFilter
      const matchesSearch =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.body.toLowerCase().includes(query)

      return matchesFilter && matchesSearch
    })
  }, [activeFilter, search])

  return (
    <div className="community-page">
      <CommunityNav />

      <section className="community-heading">
        <h1>COMMUNITY</h1>
        <p>
          News, notices, and common customer questions.
        </p>
      </section>

      <section className="community-tools" aria-label="Community filters">
        <input
          aria-label="Search community posts"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search posts"
        />
        <div>
          {filters.map((filter) => (
            <button
              className={activeFilter === filter ? 'active' : ''}
              key={filter}
              type="button"
              onClick={() => handleFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </section>

      <section className="community-board" aria-label="Community board posts">
        {visiblePosts.map((post) => (
          <article key={post.id} className="community-post">
            <button
              type="button"
              onClick={() =>
                setOpenPostId((current) =>
                  current === post.id ? 0 : post.id,
                )
              }
            >
              <b>{post.type}</b>
              <span>{post.title}</span>
              <time dateTime={post.date.replaceAll('.', '-')}>{post.date}</time>
            </button>
            {openPostId === post.id ? <p>{post.body}</p> : null}
          </article>
        ))}
      </section>
    </div>
  )
}
