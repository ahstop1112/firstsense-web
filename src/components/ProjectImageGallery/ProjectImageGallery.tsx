"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import type { ImageAsset } from "@/content";
import { t, type Locale } from "@/i18n";
import { Icon } from "@/components/ui/Icon";
import styles from "./ProjectImageGallery.module.scss";

interface Props {
  cover: ImageAsset;
  gallery: ImageAsset[];
  locale: Locale;
  labels: {
    previousImage: string;
    nextImage: string;
    close: string;
    fullscreen: string;
  };
}

export function ProjectImageGallery({ cover, gallery, locale, labels }: Props) {
  // Combine cover and gallery images
  const allImages = [cover, ...gallery];
  const totalImages = allImages.length;
  const hasManyImages = totalImages > 1;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const thumbnailContainerRef = useRef<HTMLDivElement>(null);

  // Scroll active thumbnail into view
  useEffect(() => {
    if (!hasManyImages || !thumbnailContainerRef.current) return;

    const thumbnails = thumbnailContainerRef.current.querySelectorAll("[data-index]");
    const activeThumbnail = thumbnails[currentIndex] as HTMLElement | undefined;

    if (activeThumbnail) {
      activeThumbnail.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [currentIndex, hasManyImages]);

  // Lock body scroll when lightbox open
  useEffect(() => {
    if (isLightboxOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isLightboxOpen]);

  // Handle keyboard navigation
  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsLightboxOpen(false);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPrevious();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen]);

  // Handle touch swipe
  const touchStartX = useRef(0);
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches[0]) {
      touchStartX.current = e.touches[0]!.clientX;
    }
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isLightboxOpen) return;
    if (!e.changedTouches[0]) return;
    const touchEndX = e.changedTouches[0]!.clientX;
    const diff = touchStartX.current - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }
  };

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
  }, [totalImages]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
  }, [totalImages]);

  const goToImage = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  const currentImage = allImages[currentIndex]!;

  return (
    <>
      {/* Main gallery container */}
      <div className={styles.gallery}>
        {/* Main image with lightbox trigger */}
        <div
          className={styles.mainContainer}
          onClick={() => setIsLightboxOpen(true)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          role="button"
          tabIndex={0}
          aria-label={labels.fullscreen}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              setIsLightboxOpen(true);
            }
          }}
        >
          <div className={styles.imageWrapper}>
            <Image
              key={currentImage.src}
              src={currentImage.src}
              alt={t(currentImage.alt, locale)}
              width={currentImage.width}
              height={currentImage.height}
              sizes="(max-width: 768px) 100vw, 50vw"
              unoptimized={currentImage.src.endsWith(".svg")}
              priority={currentIndex === 0}
              className={styles.mainImage}
            />
          </div>

          {/* Fullscreen icon overlay */}
          <div className={styles.fullscreenOverlay}>
            <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3H5a2 2 0 00-2 2v3m16 0V5a2 2 0 00-2-2h-3m0 16h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3" />
            </svg>
          </div>
        </div>

        {/* Navigation controls and counter */}
        {hasManyImages && (
          <div className={styles.controls}>
            <button
              onClick={goToPrevious}
              className={styles.navButton}
              aria-label={labels.previousImage}
              type="button"
            >
              <Icon name="chevron-left" size={20} />
            </button>

            <div className={styles.counter}>
              {String(currentIndex + 1).padStart(2, "0")} / {String(totalImages).padStart(2, "0")}
            </div>

            <button
              onClick={goToNext}
              className={styles.navButton}
              aria-label={labels.nextImage}
              type="button"
            >
              <Icon name="chevron-right" size={20} />
            </button>
          </div>
        )}

        {/* Desktop thumbnail navigation */}
        {hasManyImages && (
          <div className={styles.thumbnailsContainer} ref={thumbnailContainerRef}>
            {allImages.map((image, index) => (
              <button
                key={image.src}
                onClick={() => goToImage(index)}
                className={styles.thumbnail}
                data-index={index}
                aria-label={`${t(image.alt, locale)} (${index + 1} of ${totalImages})`}
                aria-current={currentIndex === index ? "true" : "false"}
                type="button"
              >
                <Image
                  src={image.src}
                  alt=""
                  width={80}
                  height={80}
                  sizes="80px"
                  unoptimized={image.src.endsWith(".svg")}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen lightbox */}
      {isLightboxOpen && (
        <div
          className={styles.lightbox}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            className={styles.lightboxClose}
            onClick={() => setIsLightboxOpen(false)}
            aria-label={labels.close}
            type="button"
          >
            <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          <div className={styles.lightboxContent}>
            <button
              className={styles.lightboxNav}
              onClick={goToPrevious}
              aria-label={labels.previousImage}
              type="button"
            >
              <Icon name="chevron-left" size={32} />
            </button>

            <div className={styles.lightboxImageContainer}>
              <Image
                key={currentImage.src}
                src={currentImage.src}
                alt={t(currentImage.alt, locale)}
                width={currentImage.width}
                height={currentImage.height}
                sizes="100vw"
                unoptimized={currentImage.src.endsWith(".svg")}
                className={styles.lightboxImage}
              />
            </div>

            <button
              className={styles.lightboxNav}
              onClick={goToNext}
              aria-label={labels.nextImage}
              type="button"
            >
              <Icon name="arrow-right" size={32} />
            </button>
          </div>

          {/* Lightbox counter and navigation */}
          {hasManyImages && (
            <div className={styles.lightboxFooter}>
              <div className={styles.lightboxCounter}>
                {String(currentIndex + 1).padStart(2, "0")} / {String(totalImages).padStart(2, "0")}
              </div>
              <div className={styles.lightboxThumbnails}>
                {allImages.map((image, index) => (
                  <button
                    key={image.src}
                    onClick={() => goToImage(index)}
                    className={styles.lightboxThumbnail}
                    aria-current={currentIndex === index ? "true" : "false"}
                    type="button"
                  >
                    <Image
                      src={image.src}
                      alt=""
                      width={40}
                      height={40}
                      sizes="40px"
                      unoptimized={image.src.endsWith(".svg")}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
