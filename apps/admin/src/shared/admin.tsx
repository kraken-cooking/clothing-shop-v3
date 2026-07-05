import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bold, ImagePlus, Italic, Link as LinkIcon, List, Pencil, Search, Trash2, Underline as UnderlineIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { Badge as ShadcnBadge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/shared/components/ui/input-group'
import { TableCell, TableHead } from '@/shared/components/ui/table'
import { cn } from '@/shared/lib/utils'
import { adminRequest, resolveMediaUrl, uploadFile } from '@/shared/services/api-client'

export { adminRequest } from '@/shared/services/api-client'

export const NO_CATEGORY_VALUE = '__none__'

export type BannerPlacement = 'home' | 'category'
export type CommunityPostType = 'news' | 'notice' | 'qa'
export type OrderStatus =
  | 'pending'
  | 'contacted'
  | 'confirmed'
  | 'completed'
  | 'cancelled'

export type Paginated<T> = {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type Category = {
  id: string
  slug: string
  name: string
  description: string
  isActive: boolean
}

export type Banner = {
  id: string
  title: string
  placement: BannerPlacement
  images: string[]
  category: Category | null
  isActive: boolean
  priority: number
}

export type CommunityPost = {
  id: string
  title: string
  body: string
  type: CommunityPostType
  isActive: boolean
  priority: number
  createdAt: string
  updatedAt: string
}

export type Product = {
  id: string
  title: string
  sku: string
  categories: Category[]
  images: string[]
  description: string
  colors: string[]
  sizes: string[]
  price: number
  discountPercent: number
  stock: number
  isActive: boolean
}

export type OrderItem = {
  id: string
  productId: string
  title: string
  sku: string
  quantity: number
  color: string
  size: string
  unitPrice: number
}

export type Order = {
  id: string
  customerName: string
  customerPhone: string
  customerAddress: string
  status: OrderStatus
  items: OrderItem[]
  totalPrice: number
  note: string
  createdAt: string
}

export type Dashboard = {
  sales: number
  orders: number
}

export type UploadResponse = {
  hashId: string
  name: string
  extension: string
  url: string
}

export const categorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  slug: z.string().optional(),
  description: z.string().max(180, 'Description must be 180 characters or less').optional(),
  isActive: z.boolean(),
})

export const bannerSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  placement: z.enum(['home', 'category']),
  images: z.string().min(1, 'Add at least one image'),
  categoryId: z.string().optional(),
  isActive: z.boolean(),
  priority: z.number().int().min(0),
})

export const communitySchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  body: z.string().min(2, 'Body must be at least 2 characters'),
  type: z.enum(['news', 'notice', 'qa']),
  isActive: z.boolean(),
  priority: z.number().int().min(0),
})

export const productSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, 'Title must be at least 2 characters'),
  sku: z.string().min(2, 'SKU is required'),
  categoryIds: z.array(z.string()),
  images: z.string().min(1, 'Add at least one image'),
  description: z.string().min(1, 'Description is required'),
  colors: z.string().optional(),
  sizes: z.string().optional(),
  price: z.number().min(0),
  discountPercent: z.number().int().min(0).max(100),
  stock: z.number().int().min(0),
  isActive: z.boolean(),
})

export const orderSchema = z.object({
  status: z.enum(['pending', 'contacted', 'confirmed', 'completed', 'cancelled']),
  note: z.string().optional(),
})

export type CategoryFormValues = z.infer<typeof categorySchema>
export type BannerFormValues = z.infer<typeof bannerSchema>
export type CommunityFormValues = z.infer<typeof communitySchema>
export type ProductFormValues = z.infer<typeof productSchema>
export type OrderFormValues = z.infer<typeof orderSchema>

export function RichTextEditor({
  label,
  onChange,
  token,
  value,
}: {
  label: string
  onChange: (value: string) => void
  token: string
  value: string
}) {
  const editor = useEditor(
    {
      extensions: [
        StarterKit.configure({
          link: {
            openOnClick: false,
          },
          underline: {},
        }),
        Image,
        Placeholder.configure({ placeholder: 'Write product details...' }),
      ],
      content: value,
      editorProps: {
        attributes: {
          class: 'editor-content',
        },
      },
      onUpdate: ({ editor: activeEditor }) => onChange(activeEditor.getHTML()),
    },
    [value],
  )

  async function uploadImage(file: File) {
    const result = await uploadFile(file, token)
    editor?.chain().focus().setImage({ src: result.url }).run()
  }

  return (
    <div className="editor-field">
      <span>{label}</span>
      <div className="editor-toolbar">
        <button onClick={() => editor?.chain().focus().toggleBold().run()} type="button"><Bold size={16} /></button>
        <button onClick={() => editor?.chain().focus().toggleItalic().run()} type="button"><Italic size={16} /></button>
        <button onClick={() => editor?.chain().focus().toggleUnderline().run()} type="button"><UnderlineIcon size={16} /></button>
        <button onClick={() => editor?.chain().focus().toggleBulletList().run()} type="button"><List size={16} /></button>
        <button
          onClick={() => {
            const url = window.prompt('Paste link URL')
            if (url) {
              editor?.chain().focus().setLink({ href: url }).run()
            }
          }}
          type="button"
        >
          <LinkIcon size={16} />
        </button>
        <label className="icon-upload" title="Upload image">
          <ImagePlus size={16} />
          <input
            accept="image/*"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) {
                void uploadImage(file)
              }
              event.target.value = ''
            }}
            type="file"
          />
        </label>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}

export function UploadField({
  label,
  onChange,
  onUploaded,
  previewMode,
  token,
  value,
}: {
  label: string
  onChange: (value: string) => void
  onUploaded: (url: string) => void
  previewMode: 'banner' | 'product'
  token: string
  value: string
}) {
  const [isUploading, setIsUploading] = useState(false)
  const imageUrls = toLines(value)

  async function upload(files: FileList | null) {
    const file = files?.[0]

    if (!file) {
      return
    }

    setIsUploading(true)
    try {
      const result = await uploadFile(file, token)
      onUploaded(result.url)
    } finally {
      setIsUploading(false)
    }
  }

  function removeImage(url: string) {
    onChange(imageUrls.filter((imageUrl) => imageUrl !== url).join('\n'))
  }

  return (
    <div className="upload-field">
      <div className="upload-heading">
        <span>{label}</span>
        <label className="button secondary upload-button">
          <ImagePlus size={16} />
          {isUploading ? 'Uploading...' : 'Upload image'}
          <input
            accept="image/*"
            hidden
            onChange={(event) => void upload(event.target.files)}
            type="file"
          />
        </label>
      </div>

      {imageUrls.length ? (
        <div className={`image-preview-grid ${previewMode}`}>
          {imageUrls.map((url) => (
            <figure className="image-preview" key={url}>
              <img alt="" src={resolveMediaUrl(url)} />
              <figcaption title={url}>{url}</figcaption>
              <button
                className="icon-button danger image-remove"
                onClick={() => removeImage(url)}
                title="Remove image"
                type="button"
              >
                <Trash2 size={15} />
              </button>
            </figure>
          ))}
        </div>
      ) : (
        <div className={`image-preview-empty ${previewMode}`}>
          <ImagePlus size={20} />
          No images yet
        </div>
      )}

      <span className="upload-row">
        Images are managed by upload only.
      </span>
    </div>
  )
}

export function TableActions({
  deleteLabel,
  onDelete,
  to,
}: {
  deleteLabel: string
  onDelete: () => Promise<void>
  to: string
}) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="row-actions">
      <Button asChild size="icon-sm" title="Edit" variant="outline"><Link to={to}><Pencil size={15} /></Link></Button>
      <Button onClick={() => setIsOpen(true)} size="icon-sm" title="Delete" type="button" variant="destructive">
        <Trash2 size={15} />
      </Button>
      {isOpen ? (
        <ConfirmModal
          message={deleteLabel}
          onCancel={() => setIsOpen(false)}
          onConfirm={async () => {
            await onDelete()
            setIsOpen(false)
          }}
        />
      ) : null}
    </div>
  )
}

export function TableActionHead({
  children,
  className,
  ...props
}: ComponentProps<typeof TableHead>) {
  return (
    <TableHead className={cn('table-action-head', className)} {...props}>
      {children ?? <span className="sr-only">Actions</span>}
    </TableHead>
  )
}

export function TableActionCell({
  className,
  ...props
}: ComponentProps<typeof TableCell>) {
  return <TableCell className={cn('table-action-cell', className)} {...props} />
}

export function IdentifierValue({ value }: { value: string }) {
  return (
    <code className="table-identifier" title={value}>
      {value}
    </code>
  )
}

export function ConfirmModal({
  message,
  onCancel,
  onConfirm,
}: {
  message: string
  onCancel: () => void
  onConfirm: () => Promise<void>
}) {
  const [isDeleting, setIsDeleting] = useState(false)

  return (
    <div className="modal-backdrop" role="presentation">
      <section aria-modal="true" className="modal" role="dialog">
        <h2>Confirm delete</h2>
        <p>{message}</p>
        <div className="modal-actions">
          <Button onClick={onCancel} type="button" variant="secondary">Cancel</Button>
          <Button
            disabled={isDeleting}
            onClick={async () => {
              setIsDeleting(true)
              await onConfirm()
            }}
            type="button"
            variant="destructive"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </section>
    </div>
  )
}

export function PageHeader({
  action,
  description,
  eyebrow,
  title,
}: {
  action?: ReactNode
  description?: string
  eyebrow: string
  title: string
}) {
  return (
    <header className="topbar">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {action}
    </header>
  )
}

export function TableToolbar({
  search,
  setSearch,
}: {
  search: string
  setSearch: (value: string) => void
}) {
  return (
    <div className="table-toolbar">
      <InputGroup className="search-field">
        <InputGroupAddon>
          <Search size={16} />
        </InputGroupAddon>
        <InputGroupInput
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search table"
          value={search}
        />
      </InputGroup>
    </div>
  )
}

export function DataPanel({
  children,
  error,
}: {
  children: ReactNode
  error: string
}) {
  return (
    <section className="panel list-panel">
      {error ? <div className="alert">{error}</div> : null}
      <div className="table-wrap">{children}</div>
    </section>
  )
}

export function PaginationControls<T>({
  data,
  setPage,
}: {
  data: Paginated<T>
  setPage: (page: number) => void
}) {
  return (
    <div className="pagination">
      <span>
        Page {data.page} of {data.totalPages} · {data.total} total
      </span>
      <div>
        <Button
          disabled={data.page <= 1}
          onClick={() => setPage(data.page - 1)}
          type="button"
          variant="secondary"
        >
          Previous
        </Button>
        <Button
          disabled={data.page >= data.totalPages}
          onClick={() => setPage(data.page + 1)}
          type="button"
          variant="secondary"
        >
          Next
        </Button>
      </div>
    </div>
  )
}

export function Metric({ label, value }: { label: string; value: string }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  )
}

export function StatusBadge({
  children,
  tone,
}: {
  children: ReactNode
  tone: 'green' | 'muted' | 'yellow' | 'red'
}) {
  const toneClasses = {
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    muted: 'bg-zinc-100 text-zinc-600 ring-zinc-200',
    red: 'bg-red-50 text-red-700 ring-red-200',
    yellow: 'bg-amber-50 text-amber-700 ring-amber-200',
  }

  return (
    <ShadcnBadge className={cn('ring-1', toneClasses[tone])} variant="secondary">
      {children}
    </ShadcnBadge>
  )
}

export function usePagedList<T>(path: string, token: string) {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearchValue] = useState('')
  const query = useQuery({
    queryKey: ['admin-list', path, page, search],
    queryFn: () => adminRequest<Paginated<T>>(`${path}?${createPageParams(page, search)}`, token),
  })
  const removeMutation = useMutation({
    mutationFn: (deletePath: string) => adminRequest(deletePath, token, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-list', path] }),
  })

  function setSearch(value: string) {
    setPage(1)
    setSearchValue(value)
  }

  async function remove(deletePath: string) {
    await removeMutation.mutateAsync(deletePath)
  }

  return {
    data: query.data ?? emptyPage<T>(page),
    error: query.error instanceof Error ? query.error.message : '',
    load: query.refetch,
    page,
    remove,
    search,
    setPage,
    setSearch,
  }
}

function createPageParams(page: number, search: string) {
  const params = new URLSearchParams({
    page: String(page),
    limit: '10',
  })

  if (search) {
    params.set('search', search)
  }

  return params.toString()
}

function emptyPage<T>(page: number): Paginated<T> {
  return {
    items: [],
    total: 0,
    page,
    limit: 10,
    totalPages: 1,
  }
}

export function appendLine(current: string, value: string) {
  return [current.trim(), value].filter(Boolean).join('\n')
}

export function toLines(value: string) {
  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function toCsv(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function money(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)
}

export function titleCase(value: string) {
  return value.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function statusTone(status: OrderStatus) {
  if (status === 'completed') {
    return 'green'
  }

  if (status === 'cancelled') {
    return 'red'
  }

  if (status === 'pending') {
    return 'yellow'
  }

  return 'muted'
}
