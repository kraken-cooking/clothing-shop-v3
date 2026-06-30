import { Link } from 'react-router-dom'

type EmptyStateProps = {
  title: string
  message: string
  actionLabel?: string
  actionTo?: string
}

export function EmptyState({
  title,
  message,
  actionLabel,
  actionTo,
}: EmptyStateProps) {
  return (
    <section className="empty-state">
      <h1>{title}</h1>
      <p>{message}</p>
      {actionLabel && actionTo ? (
        <Link className="button button-dark" to={actionTo}>
          {actionLabel}
        </Link>
      ) : null}
    </section>
  )
}
