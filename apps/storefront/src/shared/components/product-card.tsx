import { Link } from 'react-router-dom'

import type { Product } from '../api/types'
import { formatCurrency } from '../lib/format'
import { imageUrl } from '../lib/images'

type ProductCardProps = {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const image = imageUrl(product.images[0])
  const isSale = product.discountPercent > 0

  return (
    <article className="product-card">
      <Link className="product-card-image" to={`/products/${product.id}`}>
        {image ? (
          <img src={image} alt={product.title} loading="lazy" />
        ) : (
          <span>No image</span>
        )}
      </Link>
      <div className="product-card-meta">
        <div className="swatches" aria-label="Available colors">
          {product.colors.slice(0, 6).map((color) => (
            <span
              className="swatch"
              key={color}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
        <Link className="product-title" to={`/products/${product.id}`}>
          {product.title}
        </Link>
        <div className="product-price-row">
          <strong>{formatCurrency(product.price)}</strong>
          {isSale ? (
            <>
              <s>{formatCurrency(product.originalPrice)}</s>
              <span className="sale-label">{product.discountPercent}% off</span>
            </>
          ) : null}
          {!product.inStock ? <span>Sold out</span> : null}
        </div>
      </div>
    </article>
  )
}
