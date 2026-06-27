import { Mail, Search } from "lucide-react";
import { useState } from "react";
import {
  DataPanel,
  FormActions,
  PageHeader,
  PaginationControls,
  RichTextEditor,
  StatusBadge,
  TableActionCell,
  TableActionHead,
  TableActions,
  TableToolbar,
  UploadField,
} from "@/shared/admin";
import { ComboboxMultiple } from "@/shared/components/custom/ComboboxMultiple";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/shared/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { Textarea } from "@/shared/components/ui/textarea";

const categoryOptions = [
  { label: "Outerwear", value: "outerwear" },
  { label: "Shirts", value: "shirts" },
  { label: "Accessories", value: "accessories" },
];

export function ShadcnPreviewPage() {
  const [selectedCategories, setSelectedCategories] = useState(["outerwear"]);
  const [search, setSearch] = useState("");
  const [images, setImages] = useState("");
  const [description, setDescription] = useState("<p>Soft cotton shirt with a relaxed fit.</p>");

  return (
    <div className="components-page">
      <header className="components-hero">
        <span className="eyebrow">Design System</span>
        <h1>Components</h1>
        <p>
          Reusable shadcn/ui primitives and shop-specific controls used across
          the admin app.
        </p>
      </header>

      <section className="components-layout">
        <aside className="components-nav">
          <a href="#buttons">Buttons</a>
          <a href="#inputs">Inputs</a>
          <a href="#selects">Selects</a>
          <a href="#admin-patterns">Admin patterns</a>
          <a href="#forms">Forms</a>
          <a href="#identity">Badges and avatars</a>
          <a href="#tables">Tables</a>
        </aside>

        <div className="component-sections">
          <article className="component-section" id="buttons">
            <div className="component-section-heading">
              <h2>Buttons</h2>
              <p>
                Command controls for primary, secondary, quiet, and destructive
                actions.
              </p>
            </div>
            <div className="component-example">
              <div className="preview-row">
                <Button>Default</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Delete</Button>
              </div>
            </div>
          </article>

          <article className="component-section" id="inputs">
            <div className="component-section-heading">
              <h2>Inputs</h2>
              <p>
                Text entry surfaces for catalog management and customer
                follow-up workflows.
              </p>
            </div>
            <div className="component-example">
              <div className="preview-stack">
                <Input placeholder="Product title" />
                <Textarea placeholder="Product description" rows={4} />
                <InputGroup>
                  <InputGroupAddon>
                    <Search />
                  </InputGroupAddon>
                  <InputGroupInput placeholder="Search catalog" />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton>Go</InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                <InputGroup>
                  <InputGroupAddon>
                    <InputGroupText>
                      <Mail /> Email
                    </InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput placeholder="buyer@example.com" />
                </InputGroup>
              </div>
            </div>
          </article>

          <article className="component-section" id="selects">
            <div className="component-section-heading">
              <h2>Selects</h2>
              <p>
                Single and multiple selection controls, including the product
                category combobox.
              </p>
            </div>
            <div className="component-example">
              <div className="preview-stack">
                <Select defaultValue="active">
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="hidden">Hidden</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
                <ComboboxMultiple
                  onChange={setSelectedCategories}
                  options={categoryOptions}
                  placeholder="Select categories"
                  value={selectedCategories}
                />
              </div>
            </div>
          </article>

          <article className="component-section" id="admin-patterns">
            <div className="component-section-heading">
              <h2>Admin patterns</h2>
              <p>Shared page, list, action, and status components used by feature routes.</p>
            </div>
            <div className="component-example">
              <div className="preview-stack preview-stack-wide">
                <PageHeader
                  action={<Button variant="secondary">Refresh</Button>}
                  description="Use this header pattern for every admin route."
                  eyebrow="Catalog"
                  title="Products"
                />
                <TableToolbar search={search} setSearch={setSearch} />
                <DataPanel error="">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Status</TableHead>
                        <TableActionHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell>Classic linen shirt</TableCell>
                        <TableCell><StatusBadge tone="green">Active</StatusBadge></TableCell>
                        <TableActionCell>
                          <TableActions
                            deleteLabel="Delete Classic linen shirt?"
                            onDelete={async () => undefined}
                            to="/products/edit/example"
                          />
                        </TableActionCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                  <PaginationControls
                    data={{
                      items: [],
                      limit: 10,
                      page: 1,
                      total: 24,
                      totalPages: 3,
                    }}
                    setPage={() => undefined}
                  />
                </DataPanel>
              </div>
            </div>
          </article>

          <article className="component-section" id="forms">
            <div className="component-section-heading">
              <h2>Forms</h2>
              <p>Use this structure for create and edit workflows across catalog and merchandising.</p>
            </div>
            <div className="component-example">
              <form className="panel form-page preview-form">
                <label>
                  Title
                  <Input placeholder="Classic linen shirt" />
                </label>
                <div className="inline-fields">
                  <label>
                    Price
                    <Input min="0" step="0.01" type="number" />
                  </label>
                  <label>
                    Status
                    <Select defaultValue="active">
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="hidden">Hidden</SelectItem>
                      </SelectContent>
                    </Select>
                  </label>
                </div>
                <label>
                  Categories
                  <ComboboxMultiple
                    onChange={setSelectedCategories}
                    options={categoryOptions}
                    placeholder="Select categories"
                    value={selectedCategories}
                  />
                </label>
                <UploadField
                  label="Product images"
                  onChange={setImages}
                  onUploaded={(url) => setImages([images.trim(), url].filter(Boolean).join("\n"))}
                  previewMode="product"
                  token="preview-token"
                  value={images}
                />
                <RichTextEditor
                  label="Description"
                  onChange={setDescription}
                  token="preview-token"
                  value={description}
                />
                <label className="checkbox-row">
                  <input type="checkbox" defaultChecked />
                  Active product
                </label>
                <FormActions isSaving={false} to="/components" />
              </form>
            </div>
          </article>

          <article className="component-section" id="identity">
            <div className="component-section-heading">
              <h2>Badges and avatars</h2>
              <p>
                Compact visual labels and identity elements for tables and
                detail views.
              </p>
            </div>
            <div className="component-example">
              <div className="preview-stack">
                <div className="preview-row">
                  <Badge>Default</Badge>
                  <Badge variant="secondary">Secondary</Badge>
                  <Badge variant="destructive">Destructive</Badge>
                </div>
                <div className="preview-row">
                  <Avatar>
                    <AvatarFallback>SA</AvatarFallback>
                    <AvatarBadge />
                  </Avatar>
                  <AvatarGroup>
                    <Avatar>
                      <AvatarFallback>AD</AvatarFallback>
                    </Avatar>
                    <Avatar>
                      <AvatarFallback>MG</AvatarFallback>
                    </Avatar>
                    <AvatarGroupCount>+3</AvatarGroupCount>
                  </AvatarGroup>
                </div>
              </div>
            </div>
          </article>

          <article className="component-section" id="tables">
            <div className="component-section-heading">
              <h2>Tables</h2>
              <p>Dense list presentation for repeated admin workflows.</p>
            </div>
            <div className="component-example">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Total</TableHead>
                    <TableActionHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Classic linen shirt</TableCell>
                    <TableCell>
                      <Badge variant="secondary">Active</Badge>
                    </TableCell>
                    <TableCell>$58.00</TableCell>
                    <TableActionCell>
                      <Button asChild size="sm" variant="secondary">
                        <a href="#forms">Manage</a>
                      </Button>
                    </TableActionCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Relaxed wool coat</TableCell>
                    <TableCell>
                      <Badge variant="secondary">Draft</Badge>
                    </TableCell>
                    <TableCell>$168.00</TableCell>
                    <TableActionCell>
                      <TableActions
                        deleteLabel="Delete Relaxed wool coat?"
                        onDelete={async () => undefined}
                        to="/products/edit/example"
                      />
                    </TableActionCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
