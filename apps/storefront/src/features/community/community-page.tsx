import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { getCommunityPosts } from '../../shared/api/storefront-api'
import type { CommunityPost } from '../../shared/api/types'
import { CommunityNav } from './community-nav'

const filters = ['All', 'News', 'Notice', 'Q&A'] as const

type Filter = (typeof filters)[number]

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

function getTypeParam(filter: Filter) {
  if (filter === 'Notice') {
    return 'notice'
  }

  if (filter === 'Q&A') {
    return 'qa'
  }

  if (filter === 'News') {
    return 'news'
  }

  return undefined
}

function getPostTypeLabel(type: CommunityPost['type']) {
  return type === 'qa' ? 'Q&A' : type.toUpperCase()
}

function formatPostDate(value: string) {
  return value.slice(0, 10).replaceAll('-', '.')
}

export function CommunityPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const section = searchParams.get('section')
  const activeFilter = getInitialFilter(section)
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [search, setSearch] = useState('')
  const [openPostId, setOpenPostId] = useState('')
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  )

  useEffect(() => {
    let ignore = false

    getCommunityPosts({
      search,
      type: getTypeParam(activeFilter),
    })
      .then((items) => {
        if (!ignore) {
          setPosts(items)
          setOpenPostId(items[0]?.id ?? '')
          setStatus('ready')
        }
      })
      .catch(() => {
        if (!ignore) {
          setPosts([])
          setStatus('error')
        }
      })

    return () => {
      ignore = true
    }
  }, [activeFilter, search])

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

  const boardMessage = useMemo(() => {
    if (status === 'loading') {
      return 'Loading community posts.'
    }

    if (status === 'error') {
      return 'Community posts could not be loaded.'
    }

    return posts.length ? '' : 'No community posts yet.'
  }, [posts.length, status])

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
        {boardMessage ? (
          <p className="community-board-message">{boardMessage}</p>
        ) : null}
        {posts.map((post) => (
          <article key={post.id} className="community-post">
            <button
              type="button"
              onClick={() =>
                setOpenPostId((current) =>
                  current === post.id ? '' : post.id,
                )
              }
            >
              <b>{getPostTypeLabel(post.type)}</b>
              <span>{post.title}</span>
              <time dateTime={post.publishedAt}>
                {formatPostDate(post.publishedAt)}
              </time>
            </button>
            {openPostId === post.id ? <p>{post.body}</p> : null}
          </article>
        ))}
      </section>
    </div>
  )
}
