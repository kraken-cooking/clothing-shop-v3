import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { ProductForm } from '@/features/products/components/product-form'
import type { ProductPayload } from '@/features/products/components/product-form'
import { adminRequest, PageHeader, productSchema } from '@/shared/admin'
import type { Category, Paginated, Product, ProductFormValues } from '@/shared/admin'

export function ProductFormPage({ token }: { token: string }) {
  const navigate = useNavigate()
  const { id } = useParams()
  const [categories, setCategories] = useState<Category[]>([])
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      id: '',
      title: '',
      sku: '',
      categoryIds: [],
      images: '',
      description: '',
      colors: '',
      sizes: '',
      price: 0,
      discountPercent: 0,
      stock: 0,
      isActive: true,
    },
  })

  useEffect(() => {
    async function load() {
      try {
        const categoryPage = await adminRequest<Paginated<Category>>('/api/admin/categories?limit=100', token)
        setCategories(categoryPage.items)

        if (id) {
          const product = await adminRequest<Product>(`/api/admin/products/${id}`, token)
          form.reset({
            id: product.id,
            title: product.title,
            sku: product.sku,
            categoryIds: product.categories.map((category) => category.id),
            images: product.images.join('\n'),
            description: product.description,
            colors: product.colors.join(', '),
            sizes: product.sizes.join(', '),
            price: product.price,
            discountPercent: product.discountPercent ?? 0,
            stock: product.stock,
            isActive: product.isActive,
          })
        }
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load product form')
      }
    }

    void load()
  }, [form, id, token])

  async function submit(payload: ProductPayload) {
    setIsSaving(true)
    setError('')

    try {
      await adminRequest(
        id ? `/api/admin/products/${id}` : '/api/admin/products',
        token,
        {
          method: id ? 'PATCH' : 'POST',
          body: JSON.stringify(payload),
        },
      )
      navigate('/products')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to save product')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        description="Create or update product details, categories, imagery, rich description, and inventory settings."
        eyebrow="Catalog"
        title={id ? 'Edit product' : 'Add product'}
      />
      {error ? <div className="alert">{error}</div> : null}
      <ProductForm
        categories={categories}
        form={form}
        isEditing={Boolean(id)}
        isSaving={isSaving}
        onSubmit={submit}
        token={token}
      />
    </>
  )
}
