import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import type { Banner } from '../api/types'
import { imageUrl } from '../lib/images'

type PageBannerProps = {
  banners: Banner[]
}

type BannerSlide = {
  id: string
  title: string
  image: string
}

export function PageBanner({ banners }: PageBannerProps) {
  const slides = useMemo(
    () =>
      banners.flatMap((banner) =>
        banner.images
          .map((image, index) => {
            const source = imageUrl(image)

            if (!source) {
              return null
            }

            return {
              id: `${banner.id}-${index}`,
              title: banner.title,
              image: source,
            }
          })
          .filter((slide): slide is BannerSlide => Boolean(slide)),
      ),
    [banners],
  )
  const [activeIndex, setActiveIndex] = useState(0)
  const hasMultipleSlides = slides.length > 1
  const visibleIndex = slides[activeIndex] ? activeIndex : 0

  useEffect(() => {
    if (!hasMultipleSlides) {
      return
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length)
    }, 5500)

    return () => {
      window.clearInterval(timer)
    }
  }, [hasMultipleSlides, slides.length])

  if (!slides.length) {
    return <section className="page-banner page-banner-empty" aria-hidden="true" />
  }

  function showPrevious() {
    setActiveIndex((current) => (current - 1 + slides.length) % slides.length)
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % slides.length)
  }

  return (
    <section className="page-banner" aria-label="Storefront banner">
      <div
        className="page-banner-track"
        style={{ transform: `translateX(-${visibleIndex * 100}%)` }}
      >
        {slides.map((slide) => (
          <div className="page-banner-slide" key={slide.id}>
            <img src={slide.image} alt={slide.title} />
          </div>
        ))}
      </div>

      {hasMultipleSlides ? (
        <>
          <button
            className="page-banner-control page-banner-control-left"
            type="button"
            onClick={showPrevious}
            aria-label="Previous banner"
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
          <button
            className="page-banner-control page-banner-control-right"
            type="button"
            onClick={showNext}
            aria-label="Next banner"
          >
            <ChevronRight size={24} aria-hidden="true" />
          </button>
          <div className="page-banner-dots">
            {slides.map((slide, index) => (
              <button
                className={index === visibleIndex ? 'active' : undefined}
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show banner ${index + 1}`}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  )
}
