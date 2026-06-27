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
  statusTone,
  TableActionCell,
  TableActionHead,
  TableToolbar,
  titleCase,
  usePagedList,
} from '@/shared/admin'
import type { Order } from '@/shared/admin'

export function OrdersPage({ token }: { token: string }) {
  const list = usePagedList<Order>('/api/admin/orders', token)

  return (
    <>
      <PageHeader
        description="Review customer requests, order totals, creation dates, and fulfillment status."
        eyebrow="Fulfillment"
        title="Orders"
      />
      <TableToolbar search={list.search} setSearch={list.setSearch} />
      <DataPanel error={list.error}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Created</TableHead>
              <TableActionHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.data.items.map((order) => (
              <TableRow key={order.id}>
                <TableCell><IdentifierValue value={order.id} /></TableCell>
                <TableCell>
                  <strong>{order.customerName}</strong>
                  <span> - {order.customerPhone}</span>
                </TableCell>
                <TableCell><StatusBadge tone={statusTone(order.status)}>{titleCase(order.status)}</StatusBadge></TableCell>
                <TableCell>{money(order.totalPrice)}</TableCell>
                <TableCell>{new Date(order.createdAt).toLocaleString()}</TableCell>
                <TableActionCell><Button asChild size="sm" variant="secondary"><Link to={`/orders/edit/${order.id}`}>Manage</Link></Button></TableActionCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <PaginationControls data={list.data} setPage={list.setPage} />
      </DataPanel>
    </>
  )
}
