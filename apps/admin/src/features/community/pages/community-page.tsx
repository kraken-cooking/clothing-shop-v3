import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  DataPanel,
  IdentifierValue,
  PageHeader,
  PaginationControls,
  StatusBadge,
  TableActionCell,
  TableActionHead,
  TableActions,
  TableToolbar,
  usePagedList,
} from '@/shared/admin'
import type { CommunityPost } from '@/shared/admin'
import { Button } from '@/shared/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table'

function formatType(type: CommunityPost['type']) {
  return type === 'qa' ? 'Q&A' : type.toUpperCase()
}

export function CommunityPage({ token }: { token: string }) {
  const list = usePagedList<CommunityPost>('/api/admin/community', token)

  return (
    <>
      <PageHeader
        action={<Button asChild><Link to="/community/add"><Plus data-icon="inline-start" size={16} />Add post</Link></Button>}
        description="Manage storefront community content for news, notices, and Q&A."
        eyebrow="Community"
        title="Community"
      />
      <TableToolbar search={list.search} setSearch={list.setSearch} />
      <DataPanel error={list.error}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Post</TableHead>
              <TableHead>ID</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableActionHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.data.items.map((post) => (
              <TableRow key={post.id}>
                <TableCell>
                  <strong>{post.title}</strong>
                </TableCell>
                <TableCell><IdentifierValue value={post.id} /></TableCell>
                <TableCell>{formatType(post.type)}</TableCell>
                <TableCell>{post.priority}</TableCell>
                <TableCell><StatusBadge tone={post.isActive ? 'green' : 'muted'}>{post.isActive ? 'Active' : 'Hidden'}</StatusBadge></TableCell>
                <TableActionCell>
                  <TableActions
                    deleteLabel={`Delete ${post.title}?`}
                    onDelete={() => list.remove(`/api/admin/community/${post.id}`)}
                    to={`/community/edit/${post.id}`}
                  />
                </TableActionCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <PaginationControls data={list.data} setPage={list.setPage} />
      </DataPanel>
    </>
  )
}
