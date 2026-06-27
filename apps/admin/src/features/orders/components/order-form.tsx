import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { money } from '@/shared/admin'
import type { Order, OrderFormValues } from '@/shared/admin'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Textarea } from '@/shared/components/ui/textarea'

type OrderFormProps = {
  form: UseFormReturn<OrderFormValues>
  isSaving: boolean
  onSubmit: (values: OrderFormValues) => Promise<void>
  order: Order | null
}

export function OrderForm({ form, isSaving, onSubmit, order }: OrderFormProps) {
  const formId = 'order-form'

  return (
    <section className="form-detail-grid">
      <Card className="form-card compact-form-card">
        <CardHeader>
          <CardTitle>Order follow-up</CardTitle>
          <CardDescription>
            Update fulfillment status and internal customer follow-up notes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <Controller
                control={form.control}
                name="status"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Status</FieldLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger aria-invalid={fieldState.invalid} className="w-full">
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
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="note"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="order-form-note">Note</FieldLabel>
                    <Textarea
                      {...field}
                      aria-invalid={fieldState.invalid}
                      id="order-form-note"
                      placeholder="Add a note for the next follow-up."
                      rows={5}
                    />
                    <FieldDescription>
                      Keep customer contact history and fulfillment context here.
                    </FieldDescription>
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Field orientation="horizontal">
            <Button asChild variant="outline">
              <Link to="/orders">Cancel</Link>
            </Button>
            <Button disabled={isSaving} form={formId} type="submit">
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </Field>
        </CardFooter>
      </Card>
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
