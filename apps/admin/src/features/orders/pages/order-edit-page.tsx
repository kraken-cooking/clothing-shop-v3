import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { OrderForm } from '@/features/orders/components/order-form'
import { adminRequest, orderSchema, PageHeader } from '@/shared/admin'
import type { Order, OrderFormValues } from '@/shared/admin'

export function OrderEditPage({ token }: { token: string }) {
  const navigate = useNavigate()
  const { id } = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      status: 'pending',
      note: '',
    },
  })

  useEffect(() => {
    async function load() {
      if (!id) {
        return
      }

      try {
        const orderData = await adminRequest<Order>(`/api/admin/orders/${id}`, token)
        setOrder(orderData)
        form.reset({ status: orderData.status, note: orderData.note })
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load order')
      }
    }

    void load()
  }, [form, id, token])

  async function submit(values: OrderFormValues) {
    setIsSaving(true)
    setError('')

    try {
      await adminRequest(`/api/admin/orders/${id}`, token, {
        method: 'PATCH',
        body: JSON.stringify(values),
      })
      navigate('/orders')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to update order')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        description="Update fulfillment status, internal notes, and review customer order details."
        eyebrow="Fulfillment"
        title="Manage order"
      />
      {error ? <div className="alert">{error}</div> : null}
      <OrderForm form={form} isSaving={isSaving} onSubmit={submit} order={order} />
    </>
  )
}
