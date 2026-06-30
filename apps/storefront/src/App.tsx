import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { CartProvider } from './features/cart/cart-context'
import { CartPage } from './features/cart/cart-page'
import { CatalogPage } from './features/catalog/catalog-page'
import { CategoryPage } from './features/catalog/category-page'
import { CheckoutPage } from './features/checkout/checkout-page'
import { OrderConfirmationPage } from './features/checkout/order-confirmation-page'
import { CompanyPage } from './features/company/company-page'
import { CommunityPage } from './features/community/community-page'
import { HomePage } from './features/home/home-page'
import { ProductDetailPage } from './features/product/product-detail-page'
import { SiteFooter } from './shared/components/site-footer'
import { SiteHeader } from './shared/components/site-header'

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <SiteHeader />
        <main className="site-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<CatalogPage />} />
            <Route path="/category/:slug" element={<CategoryPage />} />
            <Route path="/company" element={<CompanyPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route
              path="/order-confirmation"
              element={<OrderConfirmationPage />}
            />
          </Routes>
        </main>
        <SiteFooter />
      </CartProvider>
    </BrowserRouter>
  )
}
