import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { appendLine, FieldError, FormActions, RichTextEditor, toCsv, toLines, UploadField } from '@/shared/admin'
import type { Category, ProductFormValues } from '@/shared/admin'
import { ComboboxMultiple } from '@/shared/components/custom/ComboboxMultiple'
import { Input } from '@/shared/components/ui/input'

export type ProductPayload = {
  categoryIds: string[]
  colors: string[]
  description: string
  id?: string
  images: string[]
  isActive: boolean
  price: number
  sizes: string[]
  sku: string
  stock: number
  title: string
}

type ProductFormProps = {
  categories: Category[]
  form: UseFormReturn<ProductFormValues>
  isEditing: boolean
  isSaving: boolean
  onSubmit: (payload: ProductPayload) => Promise<void>
  token: string
}

export function ProductForm({
  categories,
  form,
  isEditing,
  isSaving,
  onSubmit,
  token,
}: ProductFormProps) {
  async function submit(values: ProductFormValues) {
    await onSubmit({
      id: values.id || undefined,
      title: values.title,
      sku: values.sku,
      categoryIds: values.categoryIds,
      images: toLines(values.images),
      description: values.description,
      colors: toCsv(values.colors || ''),
      sizes: toCsv(values.sizes || ''),
      price: values.price,
      stock: values.stock,
      isActive: values.isActive,
    })
  }

  return (
    <form className="panel form-page" onSubmit={form.handleSubmit(submit)}>
      <FieldError message={form.formState.errors.id?.message} />
      <label>
        Readable ID
        <Input {...form.register('id')} disabled={isEditing} placeholder="linen-shirt" />
      </label>
      <label>
        Title
        <Input {...form.register('title')} />
        <FieldError message={form.formState.errors.title?.message} />
      </label>
      <label>
        SKU
        <Input {...form.register('sku')} />
        <FieldError message={form.formState.errors.sku?.message} />
      </label>
      <div className="inline-fields">
        <label>
          Price
          <Input min="0" step="0.01" type="number" {...form.register('price', { valueAsNumber: true })} />
          <FieldError message={form.formState.errors.price?.message} />
        </label>
        <label>
          Stock
          <Input min="0" type="number" {...form.register('stock', { valueAsNumber: true })} />
          <FieldError message={form.formState.errors.stock?.message} />
        </label>
      </div>
      <label>
        Categories
        <Controller
          control={form.control}
          name="categoryIds"
          render={({ field }) => (
            <ComboboxMultiple
              emptyText="No categories found."
              onChange={field.onChange}
              options={categories.map((category) => ({
                label: category.name,
                value: category.id,
              }))}
              placeholder="Select categories"
              value={field.value}
            />
          )}
        />
      </label>
      <Controller
        control={form.control}
        name="images"
        render={({ field }) => (
          <UploadField
            label="Product images"
            onChange={field.onChange}
            onUploaded={(url) => field.onChange(appendLine(field.value, url))}
            previewMode="product"
            token={token}
            value={field.value}
          />
        )}
      />
      <div className="inline-fields">
        <label>
          Colors
          <Input {...form.register('colors')} placeholder="Black, White" />
        </label>
        <label>
          Sizes
          <Input {...form.register('sizes')} placeholder="S, M, L" />
        </label>
      </div>
      <Controller
        control={form.control}
        name="description"
        render={({ field }) => (
          <RichTextEditor
            label="Description"
            onChange={field.onChange}
            token={token}
            value={field.value}
          />
        )}
      />
      <FieldError message={form.formState.errors.description?.message} />
      <label className="checkbox-row">
        <input type="checkbox" {...form.register('isActive')} />
        Active product
      </label>
      <FormActions isSaving={isSaving} to="/products" />
    </form>
  )
}
