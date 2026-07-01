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
  money,
  PageHeader,
  PaginationControls,
  StatusBadge,
  TableActionCell,
  TableActionHead,
  TableActions,
  TableToolbar,
  usePagedList,
} from '@/shared/admin'
import type { Product } from '@/shared/admin'

export function ProductsPage({ token }: { token: string }) {
  const list = usePagedList<Product>('/api/admin/products', token)

  return (
    <>
      <PageHeader
        action={<Button asChild><Link to="/products/add"><Plus data-icon="inline-start" size={16} />Add product</Link></Button>}
        description="Manage product records, stock visibility, pricing, and storefront availability."
        eyebrow="Catalog"
        title="Products"
      />
      <TableToolbar search={list.search} setSearch={list.setSearch} />
      <DataPanel error={list.error}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableActionHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.data.items.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <strong>{product.title}</strong>
                </TableCell>
                <TableCell><IdentifierValue value={product.sku} /></TableCell>
                <TableCell>
                  {product.discountPercent > 0 ? (
                    <div className="stacked-cell">
                      <span>{money(product.price)}</span>
                      <StatusBadge tone="yellow">{product.discountPercent}% off</StatusBadge>
                    </div>
                  ) : (
                    money(product.price)
                  )}
                </TableCell>
                <TableCell>{product.stock}</TableCell>
                <TableCell><StatusBadge tone={product.isActive ? 'green' : 'muted'}>{product.isActive ? 'Active' : 'Hidden'}</StatusBadge></TableCell>
                <TableActionCell>
                  <TableActions
                    deleteLabel={`Delete ${product.title}?`}
                    onDelete={() => list.remove(`/api/admin/products/${product.id}`)}
                    to={`/products/edit/${product.id}`}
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
