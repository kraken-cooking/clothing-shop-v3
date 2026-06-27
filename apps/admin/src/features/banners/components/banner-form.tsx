import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import {
  appendLine,
  FieldError,
  FormActions,
  NO_CATEGORY_VALUE,
  toLines,
  UploadField,
} from '@/shared/admin'
import type { BannerFormValues, Category } from '@/shared/admin'
import { Input } from '@/shared/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'

export type BannerPayload = Omit<BannerFormValues, 'categoryId' | 'images'> & {
  categoryId: string | null
  images: string[]
}

type BannerFormProps = {
  categories: Category[]
  form: UseFormReturn<BannerFormValues>
  isSaving: boolean
  onSubmit: (payload: BannerPayload) => Promise<void>
  token: string
}

export function BannerForm({ categories, form, isSaving, onSubmit, token }: BannerFormProps) {
  async function submit(values: BannerFormValues) {
    await onSubmit({
      ...values,
      categoryId: values.categoryId || null,
      images: toLines(values.images),
    })
  }

  return (
    <form className="panel form-page compact-form" onSubmit={form.handleSubmit(submit)}>
      <label>
        Title
        <Input {...form.register('title')} />
        <FieldError message={form.formState.errors.title?.message} />
      </label>
      <div className="inline-fields">
        <label>
          Placement
          <Controller
            control={form.control}
            name="placement"
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select placement" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="home">Home</SelectItem>
                  <SelectItem value="category">Category</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </label>
        <label>
          Priority
          <Input min="0" type="number" {...form.register('priority', { valueAsNumber: true })} />
        </label>
      </div>
      <label>
        Category
        <Controller
          control={form.control}
          name="categoryId"
          render={({ field }) => (
            <Select
              onValueChange={(nextValue) => {
                field.onChange(nextValue === NO_CATEGORY_VALUE ? '' : nextValue)
              }}
              value={field.value || NO_CATEGORY_VALUE}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_CATEGORY_VALUE}>No category</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </label>
      <Controller
        control={form.control}
        name="images"
        render={({ field }) => (
          <UploadField
            label="Banner images"
            onChange={field.onChange}
            onUploaded={(url) => field.onChange(appendLine(field.value, url))}
            previewMode="banner"
            token={token}
            value={field.value}
          />
        )}
      />
      <FieldError message={form.formState.errors.images?.message} />
      <label className="checkbox-row">
        <input type="checkbox" {...form.register('isActive')} />
        Active banner
      </label>
      <FormActions isSaving={isSaving} to="/banners" />
    </form>
  )
}
