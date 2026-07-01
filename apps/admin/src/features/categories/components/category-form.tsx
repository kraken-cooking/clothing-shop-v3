import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { Link } from 'react-router-dom'
import type { CategoryFormValues } from '@/shared/admin'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { Textarea } from '@/shared/components/ui/textarea'

type CategoryFormProps = {
  form: UseFormReturn<CategoryFormValues>
  isSaving: boolean
  onSubmit: (values: CategoryFormValues) => Promise<void>
}

export function CategoryForm({ form, isSaving, onSubmit }: CategoryFormProps) {
  const formId = 'category-form'

  return (
    <Card className="form-card compact-form-card">
      <CardHeader>
        <CardTitle>Category details</CardTitle>
        <CardDescription>
          Manage the category label, optional code, and storefront visibility.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="category-form-name">Name</FieldLabel>
                  <Input
                    {...field}
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                    id="category-form-name"
                    placeholder="Outerwear"
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="slug"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="category-form-slug">Code</FieldLabel>
                  <Input
                    {...field}
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                    id="category-form-slug"
                    placeholder="auto-generated if empty"
                  />
                  <FieldDescription>
                    Used as the category code in tables and storefront URLs.
                  </FieldDescription>
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="category-form-description">Description</FieldLabel>
                  <Textarea
                    {...field}
                    aria-invalid={fieldState.invalid}
                    id="category-form-description"
                    placeholder="A short line for the storefront category header."
                    rows={3}
                  />
                  <FieldDescription>
                    Keep this compact so it reads well on category pages.
                  </FieldDescription>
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
                    id="category-form-is-active"
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.checked)}
                    ref={field.ref}
                    type="checkbox"
                  />
                  <FieldLabel htmlFor="category-form-is-active">Active category</FieldLabel>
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
            <Link to="/categories">Cancel</Link>
          </Button>
          <Button disabled={isSaving} form={formId} type="submit">
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}
