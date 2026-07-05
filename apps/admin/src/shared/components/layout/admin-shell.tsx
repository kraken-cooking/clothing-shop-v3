import { Boxes, Component, GalleryHorizontalEnd, LayoutDashboard, LogOut, Newspaper, PackagePlus, ShoppingBag, Tags } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Button } from '@/shared/components/ui/button'

type AdminShellProps = {
  onLogout: () => void
}

export function AdminShell({ onLogout }: AdminShellProps) {
  return (
    <main className="admin-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <ShoppingBag size={22} />
          </div>
          <div>
            <strong>Shop Admin</strong>
            <span>Management</span>
          </div>
        </div>
        <nav className="nav-list">
          <SidebarLink icon={<LayoutDashboard size={18} />} label="Dashboard" to="/dashboard" />
          <SidebarLink icon={<PackagePlus size={18} />} label="Products" to="/products" />
          <SidebarLink icon={<Tags size={18} />} label="Categories" to="/categories" />
          <SidebarLink icon={<GalleryHorizontalEnd size={18} />} label="Banners" to="/banners" />
          <SidebarLink icon={<Newspaper size={18} />} label="Community" to="/community" />
          <SidebarLink icon={<Boxes size={18} />} label="Orders" to="/orders" />
          <SidebarLink icon={<Component size={18} />} label="Components" to="/components" />
        </nav>
        <Button className="sidebar-action" onClick={onLogout} type="button" variant="ghost">
          <LogOut data-icon="inline-start" size={16} />
          Sign out
        </Button>
      </aside>

      <section className="workspace">
        <Outlet />
      </section>
    </main>
  )
}

function SidebarLink({ icon, label, to }: { icon: ReactNode; label: string; to: string }) {
  return (
    <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to={to}>
      {icon}
      {label}
    </NavLink>
  )
}
