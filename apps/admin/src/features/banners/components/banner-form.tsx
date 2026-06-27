import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { Link } from 'react-router-dom'
import {
  appendLine,
  NO_CATEGORY_VALUE,
  toLines,
  UploadField,
} from '@/shared/admin'
import type { BannerFormValues, Category } from '@/shared/admin'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/components/ui/field'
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
  const formId = 'banner-form'

  async function submit(values: BannerFormValues) {
    await onSubmit({
      ...values,
      categoryId: values.categoryId || null,
      images: toLines(values.images),
    })
  }

  return (
    <Card className="form-card compact-form-card">
      <CardHeader>
        <CardTitle>Banner details</CardTitle>
        <CardDescription>
          Manage banner placement, category targeting, priority, imagery, and visibility.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id={formId} onSubmit={form.handleSubmit(submit)}>
          <FieldGroup>
            <Controller
              control={form.control}
              name="title"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="banner-form-title">Title</FieldLabel>
                  <Input
                    {...field}
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                    id="banner-form-title"
                    placeholder="Summer collection"
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
            <div className="inline-fields">
              <Controller
                control={form.control}
                name="placement"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Placement</FieldLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger aria-invalid={fieldState.invalid} className="w-full">
                        <SelectValue placeholder="Select placement" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="home">Home</SelectItem>
                        <SelectItem value="category">Category</SelectItem>
                      </SelectContent>
                    </Select>
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="priority"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="banner-form-priority">Priority</FieldLabel>
                    <Input
                      aria-invalid={fieldState.invalid}
                      id="banner-form-priority"
                      min="0"
                      onBlur={field.onBlur}
                      onChange={(event) => field.onChange(event.target.valueAsNumber)}
                      ref={field.ref}
                      type="number"
                      value={field.value}
                    />
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
            </div>
            <Controller
              control={form.control}
              name="categoryId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Category</FieldLabel>
                  <Select
                    onValueChange={(nextValue) => {
                      field.onChange(nextValue === NO_CATEGORY_VALUE ? '' : nextValue)
                    }}
                    value={field.value || NO_CATEGORY_VALUE}
                  >
                    <SelectTrigger aria-invalid={fieldState.invalid} className="w-full">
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
                  <FieldDescription>
                    Category banners appear only when browsing that category.
                  </FieldDescription>
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="images"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <UploadField
                    label="Banner images"
                    onChange={field.onChange}
                    onUploaded={(url) => field.onChange(appendLine(field.value, url))}
                    previewMode="banner"
                    token={token}
                    value={field.value}
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="isActive"
              render={({ field, fieldState }) => (
                <Field className="justify-start" data-invalid={fieldState.invalid} orientation="horizontal">
                  <input
                    checked={field.value}
                    id="banner-form-is-active"
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.checked)}
                    ref={field.ref}
                    type="checkbox"
                  />
                  <FieldLabel htmlFor="banner-form-is-active">Active banner</FieldLabel>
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
            <Link to="/banners">Cancel</Link>
          </Button>
          <Button disabled={isSaving} form={formId} type="submit">
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}
