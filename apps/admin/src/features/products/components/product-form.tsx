import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { appendLine, RichTextEditor, toCsv, toLines, UploadField } from '@/shared/admin'
import type { Category, ProductFormValues } from '@/shared/admin'
import { ComboboxMultiple } from '@/shared/components/custom/ComboboxMultiple'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'

export type ProductPayload = {
  categoryIds: string[]
  colors: string[]
  description: string
  id?: string
  images: string[]
  isActive: boolean
  price: number
  discountPercent: number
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
  const formId = 'product-form'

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
      discountPercent: values.discountPercent,
      stock: values.stock,
      isActive: values.isActive,
    })
  }

  return (
    <Card className="product-form-card">
      <CardHeader>
        <CardTitle>{isEditing ? 'Product details' : 'New product'}</CardTitle>
        <CardDescription>
          Manage catalog identity, pricing, inventory, media, and storefront content.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id={formId} onSubmit={form.handleSubmit(submit)}>
          <FieldGroup>
            <Controller
              control={form.control}
              name="id"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="product-form-id">Readable ID</FieldLabel>
                  <Input
                    {...field}
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                    disabled={isEditing}
                    id="product-form-id"
                    placeholder="linen-shirt"
                  />
                  <FieldDescription>
                    Optional public product code. Leave blank to let the API create one.
                  </FieldDescription>
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="title"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="product-form-title">Title</FieldLabel>
                  <Input
                    {...field}
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                    id="product-form-title"
                    placeholder="Classic linen shirt"
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="sku"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="product-form-sku">SKU</FieldLabel>
                  <Input
                    {...field}
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                    id="product-form-sku"
                    placeholder="SKU-LINEN-001"
                  />
                  <FieldDescription>
                    Internal stock keeping unit shown in product tables.
                  </FieldDescription>
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
            <div className="inline-fields">
              <Controller
                control={form.control}
                name="price"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-form-price">Price</FieldLabel>
                    <Input
                      aria-invalid={fieldState.invalid}
                      id="product-form-price"
                      min="0"
                      onBlur={field.onBlur}
                      onChange={(event) => field.onChange(event.target.valueAsNumber)}
                      ref={field.ref}
                      step="0.01"
                      type="number"
                      value={field.value}
                    />
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="stock"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-form-stock">Stock</FieldLabel>
                    <Input
                      aria-invalid={fieldState.invalid}
                      id="product-form-stock"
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
              <Controller
                control={form.control}
                name="discountPercent"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-form-discount">Sale discount</FieldLabel>
                    <Input
                      aria-invalid={fieldState.invalid}
                      id="product-form-discount"
                      max="100"
                      min="0"
                      onBlur={field.onBlur}
                      onChange={(event) => field.onChange(event.target.valueAsNumber)}
                      ref={field.ref}
                      type="number"
                      value={field.value}
                    />
                    <FieldDescription>
                      Percent off for the Sale collection. Use 0 for no sale.
                    </FieldDescription>
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
            </div>
            <Controller
              control={form.control}
              name="categoryIds"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Categories</FieldLabel>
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
                  <FieldDescription>
                    Assign one or more storefront browsing categories.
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
                    label="Product images"
                    onChange={field.onChange}
                    onUploaded={(url) => field.onChange(appendLine(field.value, url))}
                    previewMode="product"
                    token={token}
                    value={field.value}
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
            <div className="inline-fields">
              <Controller
                control={form.control}
                name="colors"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-form-colors">Colors</FieldLabel>
                    <Input
                      {...field}
                      aria-invalid={fieldState.invalid}
                      autoComplete="off"
                      id="product-form-colors"
                      placeholder="Black, White"
                    />
                    <FieldDescription>Separate color values with commas.</FieldDescription>
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="sizes"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-form-sizes">Sizes</FieldLabel>
                    <Input
                      {...field}
                      aria-invalid={fieldState.invalid}
                      autoComplete="off"
                      id="product-form-sizes"
                      placeholder="S, M, L"
                    />
                    <FieldDescription>Separate size values with commas.</FieldDescription>
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
            </div>
            <Controller
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <RichTextEditor
                    label="Description"
                    onChange={field.onChange}
                    token={token}
                    value={field.value}
                  />
                  <FieldDescription>
                    Use this for product benefits, fit, materials, and care notes.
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
                    id="product-form-is-active"
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.checked)}
                    ref={field.ref}
                    type="checkbox"
                  />
                  <FieldLabel htmlFor="product-form-is-active">Active product</FieldLabel>
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button asChild type="button" variant="outline">
            <Link to="/products">Cancel</Link>
          </Button>
          <Button disabled={isSaving} form={formId} type="submit">
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}
