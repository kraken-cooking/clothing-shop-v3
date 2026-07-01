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
import type { Category } from '@/shared/admin'

export function CategoriesPage({ token }: { token: string }) {
  const list = usePagedList<Category>('/api/admin/categories', token)

  return (
    <>
      <PageHeader
        action={<Button asChild><Link to="/categories/add"><Plus data-icon="inline-start" size={16} />Add category</Link></Button>}
        description="Organize storefront browsing groups and control whether each category is visible."
        eyebrow="Catalog"
        title="Categories"
      />
      <TableToolbar search={list.search} setSearch={list.setSearch} />
      <DataPanel error={list.error}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Status</TableHead>
              <TableActionHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.data.items.map((category) => (
              <TableRow key={category.id}>
                <TableCell><strong>{category.name}</strong></TableCell>
                <TableCell>{category.description || 'No description'}</TableCell>
                <TableCell><IdentifierValue value={category.slug} /></TableCell>
                <TableCell><StatusBadge tone={category.isActive ? 'green' : 'muted'}>{category.isActive ? 'Active' : 'Hidden'}</StatusBadge></TableCell>
                <TableActionCell>
                  <TableActions
                    deleteLabel={`Delete ${category.name}?`}
                    onDelete={() => list.remove(`/api/admin/categories/${category.id}`)}
                    to={`/categories/edit/${category.id}`}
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
