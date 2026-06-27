import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { BannerForm } from '@/features/banners/components/banner-form'
import type { BannerPayload } from '@/features/banners/components/banner-form'
import { adminRequest, bannerSchema, PageHeader } from '@/shared/admin'
import type { Banner, BannerFormValues, Category, Paginated } from '@/shared/admin'

export function BannerFormPage({ token }: { token: string }) {
  const navigate = useNavigate()
  const { id } = useParams()
  const [categories, setCategories] = useState<Category[]>([])
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const form = useForm<BannerFormValues>({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
      title: '',
      placement: 'home',
      images: '',
      categoryId: '',
      isActive: true,
      priority: 0,
    },
  })

  useEffect(() => {
    async function load() {
      try {
        const categoryPage = await adminRequest<Paginated<Category>>('/api/admin/categories?limit=100', token)
        setCategories(categoryPage.items)

        if (id) {
          const banner = await adminRequest<Banner>(`/api/admin/banners/${id}`, token)
          form.reset({
            title: banner.title,
            placement: banner.placement,
            images: banner.images.join('\n'),
            categoryId: banner.category?.id || '',
            isActive: banner.isActive,
            priority: banner.priority,
          })
        }
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load banner form')
      }
    }

    void load()
  }, [form, id, token])

  async function submit(payload: BannerPayload) {
    setIsSaving(true)
    setError('')

    try {
      await adminRequest(id ? `/api/admin/banners/${id}` : '/api/admin/banners', token, {
        method: id ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      })
      navigate('/banners')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to save banner')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        description="Configure banner placement, priority, related category, image set, and active state."
        eyebrow="Merchandising"
        title={id ? 'Edit banner' : 'Add banner'}
      />
      {error ? <div className="alert">{error}</div> : null}
      <BannerForm
        categories={categories}
        form={form}
        isSaving={isSaving}
        onSubmit={submit}
        token={token}
      />
    </>
  )
}
