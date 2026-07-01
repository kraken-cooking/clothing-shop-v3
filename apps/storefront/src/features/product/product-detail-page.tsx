import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { useCart } from '../cart/cart-state'
import { getProduct } from '../../shared/api/storefront-api'
import type { Product } from '../../shared/api/types'
import { EmptyState } from '../../shared/components/empty-state'
import { QuantityControl } from '../../shared/components/quantity-control'
import { formatCurrency } from '../../shared/lib/format'
import { imageUrl } from '../../shared/lib/images'

export function ProductDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  )
  const [selectedImage, setSelectedImage] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    let ignore = false
    getProduct(id)
      .then((item) => {
        if (!ignore) {
          setProduct(item)
          setSelectedImage(item.images[0] || '')
          setSelectedColor(item.colors[0] || '')
          setSelectedSize(item.sizes[0] || '')
          setStatus('ready')
        }
      })
      .catch(() => {
        if (!ignore) {
          setStatus('error')
        }
      })

    return () => {
      ignore = true
    }
  }, [id])

  const gallery = useMemo(
    () => product?.images.map((image) => imageUrl(image)).filter(Boolean) ?? [],
    [product],
  )

  if (status === 'loading') {
    return <EmptyState title="Loading product" message="Checking the details." />
  }

  if (status === 'error' || !product) {
    return (
      <EmptyState
        title="Product unavailable"
        message="This piece could not be loaded."
        actionLabel="Browse products"
        actionTo="/products"
      />
    )
  }

  function handleAddToCart() {
    if (!product) {
      return
    }

    addItem({
      productId: product.id,
      title: product.title,
      image: imageUrl(product.images[0]),
      price: product.price,
      color: selectedColor,
      size: selectedSize,
      quantity,
    })
    navigate('/cart')
  }

  return (
    <div className="product-detail-page">
      <div className="product-gallery">
        <div className="product-main-image">
          {selectedImage ? (
            <img src={imageUrl(selectedImage)} alt={product.title} />
          ) : (
            <span>No image</span>
          )}
        </div>
        {gallery.length > 1 ? (
          <div className="gallery-thumbs">
            {gallery.map((image) => (
              <button
                className={image === imageUrl(selectedImage) ? 'active' : ''}
                key={image}
                onClick={() => setSelectedImage(image)}
                type="button"
              >
                <img src={image} alt="" />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <section className="product-purchase-panel">
        <Link to="/products">Shop</Link>
        <h1>{product.title}</h1>
        <div className="product-detail-price">
          <strong>{formatCurrency(product.price)}</strong>
          {product.discountPercent > 0 ? (
            <>
              <s>{formatCurrency(product.originalPrice)}</s>
              <span>{product.discountPercent}% off</span>
            </>
          ) : null}
        </div>
        <p>{product.inStock ? 'Available for order' : 'Currently sold out'}</p>

        {product.colors.length ? (
          <fieldset className="option-group">
            <legend>Color</legend>
            <div className="option-row">
              {product.colors.map((color) => (
                <button
                  className={selectedColor === color ? 'active' : ''}
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  type="button"
                >
                  <span
                    className="swatch"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                  {color}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {product.sizes.length ? (
          <fieldset className="option-group">
            <legend>Size</legend>
            <div className="option-row">
              {product.sizes.map((size) => (
                <button
                  className={selectedSize === size ? 'active' : ''}
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  type="button"
                >
                  {size}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        <QuantityControl value={quantity} onChange={setQuantity} />
        <button
          className="button button-dark"
          disabled={!product.inStock}
          onClick={handleAddToCart}
          type="button"
        >
          Add to cart
        </button>

        {product.description ? (
          <div
            className="product-description"
            dangerouslySetInnerHTML={{ __html: product.description }}
          />
        ) : null}
      </section>
    </div>
  )
}
