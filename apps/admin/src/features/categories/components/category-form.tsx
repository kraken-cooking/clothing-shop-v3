import type { UseFormReturn } from 'react-hook-form'
import { FieldError, FormActions } from '@/shared/admin'
import type { CategoryFormValues } from '@/shared/admin'
import { Input } from '@/shared/components/ui/input'

type CategoryFormProps = {
  form: UseFormReturn<CategoryFormValues>
  isSaving: boolean
  onSubmit: (values: CategoryFormValues) => Promise<void>
}

export function CategoryForm({ form, isSaving, onSubmit }: CategoryFormProps) {
  return (
    <form className="panel form-page compact-form" onSubmit={form.handleSubmit(onSubmit)}>
      <label>
        Name
        <Input {...form.register('name')} />
        <FieldError message={form.formState.errors.name?.message} />
      </label>
      <label>
        Slug
        <Input {...form.register('slug')} placeholder="auto-generated if empty" />
      </label>
      <label className="checkbox-row">
        <input type="checkbox" {...form.register('isActive')} />
        Active category
      </label>
      <FormActions isSaving={isSaving} to="/categories" />
    </form>
  )
}
