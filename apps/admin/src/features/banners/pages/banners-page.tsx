import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/shared/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table'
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
import type { Banner } from '@/shared/admin'

export function BannersPage({ token }: { token: string }) {
  const list = usePagedList<Banner>('/api/admin/banners', token)

  return (
    <>
      <PageHeader
        action={<Button asChild><Link to="/banners/add"><Plus data-icon="inline-start" size={16} />Add banner</Link></Button>}
        description="Curate homepage and category banners with placement, priority, imagery, and visibility."
        eyebrow="Merchandising"
        title="Banners"
      />
      <TableToolbar search={list.search} setSearch={list.setSearch} />
      <DataPanel error={list.error}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Banner</TableHead>
              <TableHead>ID</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Placement</TableHead>
              <TableHead>Images</TableHead>
              <TableHead>Status</TableHead>
              <TableActionHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.data.items.map((banner) => (
              <TableRow key={banner.id}>
                <TableCell>
                  <strong>{banner.title}</strong>
                </TableCell>
                <TableCell><IdentifierValue value={banner.id} /></TableCell>
                <TableCell>{banner.category?.name || 'No category'}</TableCell>
                <TableCell>{banner.placement}</TableCell>
                <TableCell>{banner.images.length}</TableCell>
                <TableCell><StatusBadge tone={banner.isActive ? 'green' : 'muted'}>{banner.isActive ? 'Active' : 'Hidden'}</StatusBadge></TableCell>
                <TableActionCell>
                  <TableActions
                    deleteLabel={`Delete ${banner.title}?`}
                    onDelete={() => list.remove(`/api/admin/banners/${banner.id}`)}
                    to={`/banners/edit/${banner.id}`}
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
