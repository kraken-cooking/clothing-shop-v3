# AGENTS.md

## Project Architecture Rules

This project uses:

* React 19+
* TypeScript
* React Router
* Tailwind CSS
* shadcn/ui
* TanStack Query
* Feature-based architecture

All generated code must follow the rules below.

---

# 1. Folder Structure

Always organize code by feature/domain.

```text
src/
├── app/
│   ├── providers/
│   ├── routes/
│   ├── store/
│   └── index.tsx
│
├── features/
│   ├── auth/
│   ├── products/
│   ├── orders/
│   ├── cart/
│   └── profile/
│
├── shared/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── utils/
│   ├── constants/
│   ├── types/
│   └── services/
│
├── assets/
├── styles/
└── main.tsx
```

---

# 2. Feature Structure

Each feature must follow:

```text
feature-name/
├── api/
├── components/
├── hooks/
├── pages/
├── types/
├── schemas/
├── constants/
└── index.ts
```

Example:

```text
products/
├── api/
├── components/
├── hooks/
├── pages/
├── types/
├── schemas/
└── index.ts
```

Rules:

* Feature-specific code stays inside its feature.
* Shared code goes into `shared/`.
* Never place feature code in `shared/`.
* Route page components stay in `feature-name/pages/`.
* Feature form/detail/table subcomponents stay in `feature-name/components/`.
* `pages/index.ts` is a barrel export only; do not put JSX in it.

---

# 3. Component Creation Policy

Before creating a new component:

## Step 1

Check whether shadcn/ui already provides it.

Examples:

* Button
* Input
* Select
* Dialog
* Drawer
* Sheet
* Tabs
* Accordion
* Calendar
* Popover
* Tooltip
* Table
* Form

If available:

DO NOT create a custom version.

Install and reuse:

```bash
npx shadcn@latest add button
```

```bash
npx shadcn@latest add dialog
```

```bash
npx shadcn@latest add form
```

Use the generated component.

---

## Step 2

Only create a new component when:

* shadcn does not provide it
* It contains business logic specific to the project

Examples:

Good:

```text
ProductCard
OrderSummary
CheckoutSteps
UserProfileCard
```

Bad:

```text
CustomButton
CustomInput
CustomDialog
CustomSelect
```

---

# 4. Routing

Use React Router Data Router configuration.

Structure:

```text
app/routes/
├── index.tsx
├── protected.tsx
└── public.tsx
```

Example:

```tsx
export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "products",
        element: <ProductsPage />,
      },
    ],
  },
]);
```

Rules:

* Lazy load page routes.
* Use route-based code splitting.
* Keep route definitions centralized.
* Do not define routes inside components.
* `src/app/routes/index.tsx` is the only place that defines browser routes.
* Each routed page lives in its own named file, for example:

```text
products/pages/
├── index.ts
├── products-page.tsx
└── product-form-page.tsx
```

* List/table routes use `<domain>-page.tsx`.
* Create/edit/detail routes use `<domain>-form-page.tsx` or `<domain>-detail-page.tsx`.
* Route files may load data, read params, navigate, and pass props down.
* Large forms must be split into `features/<domain>/components/<domain>-form.tsx`.
* Do not define large forms, tables, or route arrays inside `app/routes/index.tsx`.
* Export routed pages as named exports and re-export them from `pages/index.ts`.

---

# 5. Imports

Use aliases.

```json
{
  "@/*": ["src/*"]
}
```

Example:

```tsx
import { Button } from "@/shared/components/ui/button";
```

Avoid:

```tsx
import Button from "../../../../components/Button";
```

---

# 6. API Layer

All API requests must live in:

```text
feature/api/
```

Example:

```text
products/api/
├── getProducts.ts
├── getProduct.ts
└── updateProduct.ts
```

Rules:

* No fetch calls inside components.
* No axios calls inside pages.
* API logic must be reusable.

---

# 7. Data Fetching

Use TanStack Query.

Example:

```tsx
export const useProducts = () =>
  useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });
```

Rules:

* Queries in hooks.
* Mutations in hooks.
* Components should not directly call APIs.

---

# 8. Forms

Use:

* React Hook Form
* Zod
* shadcn Form

Example:

```tsx
const form = useForm<FormValues>({
  resolver: zodResolver(schema),
});
```

Rules:

* Every form must have validation.
* No uncontrolled business forms.

---

# 9. TypeScript Rules

Always:

```json
{
  "strict": true
}
```

Required:

* Explicit types for public APIs
* Avoid `any`
* Prefer `unknown`
* Use type inference where obvious

Avoid:

```ts
const data: any = ...
```

---

# 10. State Management

Priority:

1. Local state
2. URL state
3. TanStack Query cache
4. Global store

Do not put server state into Zustand/Redux.

Use Zustand only for:

* Theme
* Sidebar state
* UI preferences
* Temporary client state

---

# 11. Styling

Use:

* Tailwind CSS
* shadcn/ui

Rules:

* Prefer utility classes.
* Use `cn()` helper.
* Avoid inline styles.
* Avoid CSS files unless truly global.
* Treat `/components` as the admin UI reference page.
* Keep shared shadcn primitives in `src/shared/components/ui`.
* Keep project-specific controls in `src/shared/components/custom`.
* Before changing UI patterns, update the `/components` preview route first.
* Use the same controls shown in `/components` across feature pages: `Button`, `Input`, `Textarea`, `Select`, `Table`, `Badge`, `InputGroup`, and `ComboboxMultiple`.
* Do not use raw text inputs, textareas, or selects in admin forms when a shared component exists.
* Page headers use `PageHeader` with `eyebrow`, `title`, and `description`.
* List pages use `TableToolbar`, `DataPanel`, shared `Table` components, and `PaginationControls`.
* Forms use shared form controls plus React Hook Form and Zod.
* Global layout, theme tokens, page chrome, and preview styles belong in `src/styles/global.css`; feature-specific styling should be avoided unless there is a strong reason.

---

# 12. Component Guidelines

Prefer:

```tsx
ProductCard.tsx
```

over:

```tsx
ProductCard/index.tsx
```

Component structure:

```tsx
type Props = {
  product: Product;
};

export function ProductCard({ product }: Props) {
  return ...
}
```

Rules:

* Named exports only.
* One responsibility per component.
* Keep components under ~200 lines.

---

# 13. Performance

Use:

* React.lazy
* Route code splitting
* Memoization only when necessary
* Virtualization for large lists

Avoid premature optimization.

---

# 14. Testing

Use:

* Vitest
* React Testing Library

Test:

* User behavior
* Business logic
* Critical flows

Avoid implementation-detail testing.

---

# 15. Code Quality

Before completing any task:

* Run TypeScript checks.
* Run ESLint.
* Run tests.
* Remove unused imports.
* Remove console.log.
* Ensure accessibility.

---

# 16. Accessibility

Required:

* Semantic HTML
* Label every form field
* Keyboard navigation
* Proper ARIA usage

Never sacrifice accessibility for styling.

---

# 17. Agent Decision Flow

When asked to create UI:

1. Check shadcn/ui component library.
2. Install existing component if available.
3. Reuse existing shared components.
4. Create new component only if necessary.
5. Place component in correct feature folder.
6. Use TypeScript.
7. Use React Router patterns.
8. Use TanStack Query for server state.
9. Follow feature-based architecture.
10. Do not introduce duplicate components.

```
```
