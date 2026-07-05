import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { CommunityForm } from '@/features/community/components/community-form'
import { adminRequest, communitySchema, PageHeader } from '@/shared/admin'
import type { CommunityFormValues, CommunityPost } from '@/shared/admin'

export function CommunityFormPage({ token }: { token: string }) {
  const navigate = useNavigate()
  const { id } = useParams()
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const form = useForm<CommunityFormValues>({
    resolver: zodResolver(communitySchema),
    defaultValues: {
      title: '',
      body: '',
      type: 'news',
      isActive: true,
      priority: 0,
    },
  })

  useEffect(() => {
    if (!id) {
      return
    }

    async function load() {
      try {
        const post = await adminRequest<CommunityPost>(`/api/admin/community/${id}`, token)
        form.reset({
          title: post.title,
          body: post.body,
          type: post.type,
          isActive: post.isActive,
          priority: post.priority,
        })
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load community post')
      }
    }

    void load()
  }, [form, id, token])

  async function submit(values: CommunityFormValues) {
    setIsSaving(true)
    setError('')

    try {
      await adminRequest(id ? `/api/admin/community/${id}` : '/api/admin/community', token, {
        method: id ? 'PATCH' : 'POST',
        body: JSON.stringify(values),
      })
      navigate('/community')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to save community post')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        description="Create or update a community post for storefront news, notices, or Q&A."
        eyebrow="Community"
        title={id ? 'Edit community post' : 'Add community post'}
      />
      {error ? <div className="alert">{error}</div> : null}
      <CommunityForm form={form} isSaving={isSaving} onSubmit={submit} />
    </>
  )
}
