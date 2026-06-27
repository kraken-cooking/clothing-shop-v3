import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { FormActions, money } from '@/shared/admin'
import type { Order, OrderFormValues } from '@/shared/admin'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Textarea } from '@/shared/components/ui/textarea'

type OrderFormProps = {
  form: UseFormReturn<OrderFormValues>
  isSaving: boolean
  onSubmit: (values: OrderFormValues) => Promise<void>
  order: Order | null
}

export function OrderForm({ form, isSaving, onSubmit, order }: OrderFormProps) {
  return (
    <section className="form-detail-grid">
      <form className="panel form-page compact-form" onSubmit={form.handleSubmit(onSubmit)}>
        <label>
          Status
          <Controller
            control={form.control}
            name="status"
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="contacted">Contacted</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </label>
        <label>
          Note
          <Textarea rows={5} {...form.register('note')} />
        </label>
        <FormActions isSaving={isSaving} to="/orders" />
      </form>
      {order ? (
        <article className="panel order-detail">
          <h2>{order.customerName}</h2>
          <p>{order.customerPhone}</p>
          <p>{order.customerAddress}</p>
          <div className="line-items">
            {order.items.map((item) => (
              <div className="line-item" key={item.id}>
                <span>{item.title} x {item.quantity}</span>
                <strong>{money(item.unitPrice * item.quantity)}</strong>
              </div>
            ))}
          </div>
          <strong className="order-total">{money(order.totalPrice)}</strong>
        </article>
      ) : null}
    </section>
  )
}
