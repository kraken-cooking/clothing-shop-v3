import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { CategoryForm } from '@/features/categories/components/category-form'
import { adminRequest, categorySchema, PageHeader } from '@/shared/admin'
import type { Category, CategoryFormValues } from '@/shared/admin'

export function CategoryFormPage({ token }: { token: string }) {
  const navigate = useNavigate()
  const { id } = useParams()
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      isActive: true,
    },
  })

  useEffect(() => {
    if (!id) {
      return
    }

    async function load() {
      try {
        const category = await adminRequest<Category>(`/api/admin/categories/${id}`, token)
        form.reset(category)
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load category')
      }
    }

    void load()
  }, [form, id, token])

  async function submit(values: CategoryFormValues) {
    setIsSaving(true)
    setError('')

    try {
      await adminRequest(id ? `/api/admin/categories/${id}` : '/api/admin/categories', token, {
        method: id ? 'PATCH' : 'POST',
        body: JSON.stringify(values),
      })
      navigate('/categories')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to save category')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        description="Create or update a category name, short description, slug, and active state."
        eyebrow="Catalog"
        title={id ? 'Edit category' : 'Add category'}
      />
      {error ? <div className="alert">{error}</div> : null}
      <CategoryForm form={form} isSaving={isSaving} onSubmit={submit} />
    </>
  )
}
