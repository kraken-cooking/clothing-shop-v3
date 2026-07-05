import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { Link } from 'react-router-dom'
import type { CommunityFormValues } from '@/shared/admin'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Textarea } from '@/shared/components/ui/textarea'

type CommunityFormProps = {
  form: UseFormReturn<CommunityFormValues>
  isSaving: boolean
  onSubmit: (values: CommunityFormValues) => Promise<void>
}

export function CommunityForm({ form, isSaving, onSubmit }: CommunityFormProps) {
  const formId = 'community-form'

  return (
    <Card className="form-card compact-form-card">
      <CardHeader>
        <CardTitle>Community post details</CardTitle>
        <CardDescription>
          Manage the post type, title, body, display order, and storefront visibility.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              control={form.control}
              name="title"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="community-form-title">Title</FieldLabel>
                  <Input
                    {...field}
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                    id="community-form-title"
                    placeholder="Holiday shipping schedule"
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
            <div className="inline-fields">
              <Controller
                control={form.control}
                name="type"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Type</FieldLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger aria-invalid={fieldState.invalid} className="w-full">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="news">News</SelectItem>
                        <SelectItem value="notice">Notice</SelectItem>
                        <SelectItem value="qa">Q&amp;A</SelectItem>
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
                    <FieldLabel htmlFor="community-form-priority">Priority</FieldLabel>
                    <Input
                      aria-invalid={fieldState.invalid}
                      id="community-form-priority"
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
              name="body"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="community-form-body">Body</FieldLabel>
                  <Textarea
                    {...field}
                    aria-invalid={fieldState.invalid}
                    id="community-form-body"
                    placeholder="Write the visible storefront message."
                    rows={8}
                  />
                  <FieldDescription>
                    This content appears on the storefront community board.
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
                    id="community-form-is-active"
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.checked)}
                    ref={field.ref}
                    type="checkbox"
                  />
                  <FieldLabel htmlFor="community-form-is-active">Show on storefront</FieldLabel>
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
            <Link to="/community">Cancel</Link>
          </Button>
          <Button disabled={isSaving} form={formId} type="submit">
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}
