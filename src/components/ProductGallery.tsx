"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ProductGalleryProps {
  images: string[];
  title: string;
}

export default function ProductGallery({ images, title }: ProductGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [touchEnd, setTouchEnd] = useState<{ x: number; y: number } | null>(null);
  
  // Desktop mouse-drag states
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragEnd, setDragEnd] = useState<{ x: number; y: number } | null>(null);

  // Minimum swipe/drag distance in pixels
  const minSwipeDistance = 50;

  useEffect(() => {
    if (images.length <= 1 || isHovered) return;

    const interval = setInterval(() => {
      setSelectedImage((prev) => (prev + 1) % images.length);
    }, 4000); // Auto-slide every 4 seconds

    return () => clearInterval(interval);
  }, [selectedImage, images.length, isHovered]);

  if (!images || images.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center bg-gray-100">
        <p className="text-gray-400">No images available</p>
      </div>
    );
  }

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedImage((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedImage((prev) => (prev + 1) % images.length);
  };

  // Touch Swipe Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    });
    setIsHovered(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    });
  };

  const handleTouchEnd = () => {
    setIsHovered(false);
    if (!touchStart || !touchEnd) return;

    const distX = touchStart.x - touchEnd.x;
    const distY = touchStart.y - touchEnd.y;

    // Trigger horizontal swipe only if horizontal movement is larger than vertical movement
    if (Math.abs(distX) > Math.abs(distY) && Math.abs(distX) > minSwipeDistance) {
      if (distX > 0) {
        // Swiped left -> Next image
        setSelectedImage((prev) => (prev + 1) % images.length);
      } else {
        // Swiped right -> Previous image
        setSelectedImage((prev) => (prev - 1 + images.length) % images.length);
      }
    }
  };

  // Desktop Mouse-Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent native image drag ghost overlay
    setIsMouseDown(true);
    setDragEnd(null);
    setDragStart({
      x: e.clientX,
      y: e.clientY,
    });
    setIsHovered(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDown) return;
    setDragEnd({
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleMouseUp = () => {
    if (!isMouseDown) return;
    setIsMouseDown(false);
    setIsHovered(false);

    if (!dragStart || !dragEnd) return;

    const distX = dragStart.x - dragEnd.x;
    const distY = dragStart.y - dragEnd.y;

    // Trigger swipe if horizontal movement is larger than vertical
    if (Math.abs(distX) > Math.abs(distY) && Math.abs(distX) > minSwipeDistance) {
      if (distX > 0) {
        // Dragged left -> Next image
        setSelectedImage((prev) => (prev + 1) % images.length);
      } else {
        // Dragged right -> Previous image
        setSelectedImage((prev) => (prev - 1 + images.length) % images.length);
      }
    }
  };

  const handleMouseLeave = () => {
    if (isMouseDown) {
      handleMouseUp();
    }
    setIsHovered(false);
  };

  return (
    <div className="space-y-4">
      {/* Main Image Container */}
      <div 
        className={`group relative mx-auto aspect-square w-full overflow-hidden rounded-3xl border border-gray-100 bg-[#f7f7f3] select-none cursor-grab ${
          isMouseDown ? "cursor-grabbing" : ""
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Images Cross-Fade */}
        {images.map((image, index) => (
          <img
            key={index}
            src={image}
            alt={`${title} - Image ${index + 1}`}
            draggable="false"
            className={`absolute inset-0 h-full w-full object-contain p-4 transition-all duration-700 ease-in-out select-none ${
              selectedImage === index 
                ? "opacity-100 scale-100 z-10" 
                : "opacity-0 scale-95 z-0 pointer-events-none"
            }`}
          />
        ))}

        {/* Navigation Arrows & Indicators */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="absolute left-4 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-gray-200/50 bg-white/70 shadow-lg backdrop-blur-md text-gray-800 transition-all duration-300 opacity-0 group-hover:opacity-100 hover:bg-white hover:scale-105 active:scale-95"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="absolute right-4 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-gray-200/50 bg-white/70 shadow-lg backdrop-blur-md text-gray-800 transition-all duration-300 opacity-0 group-hover:opacity-100 hover:bg-white hover:scale-105 active:scale-95"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>

            {/* Slide Indicator Dots */}
            <div className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 flex gap-1.5 bg-black/10 backdrop-blur-md px-2.5 py-1.5 rounded-full">
              {images.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  className={`h-1.5 transition-all duration-300 rounded-full ${
                    selectedImage === index 
                      ? "w-4 bg-white" 
                      : "w-1.5 bg-white/50 hover:bg-white/80"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:grid-cols-6 sm:overflow-visible sm:pb-0">
          {images.map((image, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setSelectedImage(index)}
              className={`aspect-square w-16 h-16 flex-shrink-0 overflow-hidden rounded-2xl border bg-[#f7f7f3] transition-all duration-300 sm:w-auto sm:h-auto ${
                selectedImage === index
                  ? "border-brand ring-2 ring-brand/10 scale-[0.97]"
                  : "border-gray-100 hover:border-gray-300 hover:scale-[1.02]"
              }`}
              aria-label={`View image ${index + 1}`}
            >
              <img
                src={image}
                alt={`${title} - Thumbnail ${index + 1}`}
                className="h-full w-full object-contain p-2"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
