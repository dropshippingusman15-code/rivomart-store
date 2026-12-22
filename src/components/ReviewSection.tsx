"use client";

import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { ArrowUpDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Filter, Star, X } from "lucide-react";

type Review = {
  id: string;
  rating: number;
  author_name: string;
  comment: string;
  created_at: string;
  images?: string[];
};

type ReviewRow = {
  id: string | number;
  rating: number | string | null;
  author_name: string | null;
  comment: string | null;
  created_at: string | null;
  images?: string[] | string | null;
};

type SortMode = "newest" | "highest";

type ActiveReviewImage = {
  review: Review;
  imageIndex: number;
};

type ReviewFormState = {
  authorName: string;
  rating: number;
  comment: string;
};

const REVIEW_IMAGE_BUCKET = "review-images";
const MAX_REVIEW_IMAGES = 4;
const MAX_REVIEW_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_REVIEW_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function parseImages(images: ReviewRow["images"]) {
  if (!images) return [];
  if (Array.isArray(images)) return images.filter(Boolean);

  try {
    const parsed = JSON.parse(images);
    return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
  } catch {
    return [];
  }
}

function formatReviewDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

function getLocalReviewIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem("rivomart_submitted_reviews");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export default function ReviewSection({
  productId,
  productImages = [],
}: {
  productId: string;
  productImages?: string[];
}) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFiveStarOnly, setShowFiveStarOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [activeImage, setActiveImage] = useState<ActiveReviewImage | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState<ReviewFormState>({
    authorName: "",
    rating: 5,
    comment: "",
  });
  const [selectedReviewFiles, setSelectedReviewFiles] = useState<File[]>([]);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSubmitError, setReviewSubmitError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const REVIEWS_PER_PAGE = 10;
  const [totalCount, setTotalCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [filteredCount, setFilteredCount] = useState(0);
  const [galleryImages, setGalleryImages] = useState<Review[]>([]);

  useEffect(() => {
    setCurrentPage(1);
  }, [productId]);

  const scrollToReviews = () => {
    const element = document.getElementById("reviews-section");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const fetchStatsAndGallery = useCallback(async () => {
    try {
      const supabase = createClient();
      const localReviewIds = getLocalReviewIds();
      
      // 1. Fetch ratings for stats
      let statsQuery = supabase
        .from("reviews")
        .select("rating")
        .eq("product_id", productId);

      if (localReviewIds.length > 0) {
        statsQuery = statsQuery.or(`status.eq.published,id.in.(${localReviewIds.map((id) => `"${id}"`).join(",")})`);
      } else {
        statsQuery = statsQuery.eq("status", "published");
      }
        
      const { data: statsData } = await statsQuery;
        
      if (statsData) {
        const count = statsData.length;
        const avg = count > 0 ? statsData.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / count : 0;
        setTotalCount(count);
        setAverageRating(Number(avg.toFixed(1)));
      } else {
        setTotalCount(0);
        setAverageRating(0);
      }

      // 2. Fetch up to 7 reviews with images for the gallery
      let galleryQuery = supabase
        .from("reviews")
        .select("id, rating, author_name, comment, created_at, images")
        .eq("product_id", productId)
        .not("images", "is", null);

      if (localReviewIds.length > 0) {
        galleryQuery = galleryQuery.or(`status.eq.published,id.in.(${localReviewIds.map((id) => `"${id}"`).join(",")})`);
      } else {
        galleryQuery = galleryQuery.eq("status", "published");
      }

      const { data: galleryData } = await galleryQuery
        .order("created_at", { ascending: false })
        .limit(7);

      if (galleryData) {
        const formattedGallery = (galleryData as ReviewRow[]).map((item) => ({
          id: String(item.id),
          rating: Number(item.rating) || 5,
          author_name: item.author_name || "Anonymous",
          comment: item.comment || "No comment provided.",
          created_at: item.created_at || new Date().toISOString(),
          images: parseImages(item.images),
        }));
        setGalleryImages(formattedGallery);
      } else {
        setGalleryImages([]);
      }
    } catch (err) {
      console.warn("Failed to fetch reviews stats or gallery", err);
    }
  }, [productId]);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const localReviewIds = getLocalReviewIds();
      
      let query = supabase
        .from("reviews")
        .select("*", { count: "exact" })
        .eq("product_id", productId);

      if (localReviewIds.length > 0) {
        query = query.or(`status.eq.published,id.in.(${localReviewIds.map((id) => `"${id}"`).join(",")})`);
      } else {
        query = query.eq("status", "published");
      }

      if (showFiveStarOnly) {
        query = query.eq("rating", 5);
      }

      if (sortMode === "highest") {
        query = query.order("rating", { ascending: false }).order("created_at", { ascending: false });
      } else {
        query = query.order("created_at", { ascending: false });
      }

      const from = (currentPage - 1) * REVIEWS_PER_PAGE;
      const to = from + REVIEWS_PER_PAGE - 1;

      const { data, count, error: fetchError } = await query.range(from, to);

      if (fetchError) {
        setError(fetchError.message);
        setReviews([]);
        setFilteredCount(0);
        return;
      }

      const formatted = ((data || []) as ReviewRow[]).map((item) => ({
        id: String(item.id),
        rating: Number(item.rating) || 5,
        author_name: item.author_name || "Anonymous",
        comment: item.comment || "No comment provided.",
        created_at: item.created_at || new Date().toISOString(),
        images: parseImages(item.images),
      }));

      setReviews(formatted);
      setFilteredCount(count || 0);
    } catch (err) {
      console.warn("Review fetch failed", err);
      setError("Unable to load reviews right now.");
      setReviews([]);
      setFilteredCount(0);
    } finally {
      setLoading(false);
    }
  }, [productId, currentPage, showFiveStarOnly, sortMode]);

  useEffect(() => {
    const statsTimer = window.setTimeout(() => {
      void fetchStatsAndGallery();
    }, 0);

    return () => window.clearTimeout(statsTimer);
  }, [fetchStatsAndGallery]);

  useEffect(() => {
    const reviewLoadTimer = window.setTimeout(() => {
      void fetchReviews();
    }, 0);

    return () => window.clearTimeout(reviewLoadTimer);
  }, [fetchReviews]);

  const imageGallery = useMemo(() => {
    const reviewImages = galleryImages.flatMap((review) =>
      (review.images || []).map((src, imageIndex) => ({ src, review, imageIndex }))
    );

    if (reviewImages.length > 0) {
      return reviewImages.slice(0, 7);
    }

    return productImages.slice(0, 7).map((src, imageIndex) => ({
      src,
      review: null,
      imageIndex,
    }));
  }, [productImages, galleryImages]);

  const totalPages = Math.ceil(filteredCount / REVIEWS_PER_PAGE);
  const startIndex = (currentPage - 1) * REVIEWS_PER_PAGE;

  const activeImageSrc = activeImage?.review.images?.[activeImage.imageIndex] || "";

  useEffect(() => {
    if (!activeImage) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveImage(null);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeImage]);

  const moveActiveImage = (direction: -1 | 1) => {
    setActiveImage((current) => {
      if (!current) return current;

      const images = current.review.images || [];
      const nextIndex = (current.imageIndex + direction + images.length) % images.length;

      return {
        review: current.review,
        imageIndex: nextIndex,
      };
    });
  };

  const handleReviewSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittingReview(true);
    setReviewSubmitError(null);

    const authorName = reviewForm.authorName.trim();
    const comment = reviewForm.comment.trim();

    if (!authorName) {
      setReviewSubmitError("Please enter your name.");
      setSubmittingReview(false);
      return;
    }

    if (!comment) {
      setReviewSubmitError("Please write your review.");
      setSubmittingReview(false);
      return;
    }

    if (selectedReviewFiles.length > MAX_REVIEW_IMAGES) {
      setReviewSubmitError(`Please upload up to ${MAX_REVIEW_IMAGES} images.`);
      setSubmittingReview(false);
      return;
    }

    const invalidFile = selectedReviewFiles.find(
      (file) => !ALLOWED_REVIEW_IMAGE_TYPES.includes(file.type) || file.size > MAX_REVIEW_IMAGE_SIZE
    );

    if (invalidFile) {
      setReviewSubmitError("Images must be JPG, PNG, WEBP, or GIF and 5MB or smaller.");
      setSubmittingReview(false);
      return;
    }

    try {
      const supabase = createClient();
      const uploadedImageUrls: string[] = [];

      for (const file of selectedReviewFiles) {
        const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `reviews/${productId}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from(REVIEW_IMAGE_BUCKET)
          .upload(path, file, {
            cacheControl: "31536000",
            upsert: false,
          });

        if (uploadError) {
          setReviewSubmitError(uploadError.message);
          return;
        }

        const { data: publicUrlData } = supabase.storage
          .from(REVIEW_IMAGE_BUCKET)
          .getPublicUrl(path);

        if (publicUrlData.publicUrl) {
          uploadedImageUrls.push(publicUrlData.publicUrl);
        }
      }

      const { data, error: insertError } = await supabase
        .from("reviews")
        .insert({
          product_id: productId,
          rating: reviewForm.rating,
          author_name: authorName,
          comment,
          images: uploadedImageUrls.length > 0 ? uploadedImageUrls : null,
        })
        .select("*")
        .single();

      if (insertError) {
        setReviewSubmitError(insertError.message);
        return;
      }

      if (data) {
        // Save the newly created review's ID to localStorage
        try {
          const stored = localStorage.getItem("rivomart_submitted_reviews");
          const localIds = stored ? JSON.parse(stored) : [];
          if (!localIds.includes(data.id)) {
            localStorage.setItem("rivomart_submitted_reviews", JSON.stringify([...localIds, data.id]));
          }
        } catch (e) {
          console.error("Failed to save local review id to localStorage", e);
        }

        setCurrentPage(1);
        void fetchReviews();
        void fetchStatsAndGallery();
      } else {
        setCurrentPage(1);
        await fetchReviews();
        void fetchStatsAndGallery();
      }

      setReviewForm({ authorName: "", rating: 5, comment: "" });
      setSelectedReviewFiles([]);
      setShowReviewForm(false);
    } catch (err) {
      console.warn("Review submit failed", err);
      setReviewSubmitError("Unable to save your review right now.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <section className="bg-[#f7f7f7] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-8">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-6 flex flex-col gap-4 sm:mb-7 sm:gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="mb-2 text-xl font-medium tracking-normal text-[#111111] sm:text-2xl">
              Customer Reviews
            </h2>
            <div className="flex items-baseline gap-3 text-[#111111]">
              <span className="text-xl font-bold sm:text-2xl">{averageRating.toFixed(1)}</span>
              <span className="text-sm">{totalCount} reviews</span>
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
            <button
              type="button"
              onClick={() => {
                setShowReviewForm(true);
                setReviewSubmitError(null);
                setSelectedReviewFiles([]);
              }}
              className="h-10 w-full rounded-lg bg-[#128b7b] px-6 text-sm font-semibold text-white hover:bg-[#0f7669] sm:w-auto sm:min-w-[200px] sm:px-8 sm:text-base lg:min-w-[300px]"
            >
              Write a review
            </button>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowFiveStarOnly((current) => !current);
                  setCurrentPage(1);
                }}
                className={`flex h-10 w-12 items-center justify-center rounded-lg border border-[#111111] ${
                  showFiveStarOnly ? "bg-[#111111] text-white" : "bg-transparent text-[#111111]"
                }`}
                aria-label="Show five star reviews"
                aria-pressed={showFiveStarOnly}
                title="Show five star reviews"
              >
                <Filter className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setSortMode((current) => (current === "newest" ? "highest" : "newest"));
                  setCurrentPage(1);
                }}
                className="flex h-10 w-12 items-center justify-center rounded-lg border border-[#111111] bg-transparent text-[#111111]"
                aria-label={`Sort reviews by ${sortMode === "newest" ? "highest rating" : "newest"}`}
                title={`Sort by ${sortMode === "newest" ? "highest rating" : "newest"}`}
              >
                <ArrowUpDown className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {imageGallery.length > 0 && (
          <div className="mb-6 flex gap-2 overflow-x-auto pb-1 sm:mb-9 sm:gap-3">
            {imageGallery.map((item, index) => (
              <button
                type="button"
                key={`${item.src}-${index}`}
                onClick={() => {
                  if (item.review) {
                    setActiveImage({ review: item.review, imageIndex: item.imageIndex });
                  }
                }}
                className="h-[100px] w-[100px] flex-none overflow-hidden rounded-lg bg-white sm:h-[120px] sm:w-[120px]"
                aria-label={`Open review photo ${index + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={`Customer review photo ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-gray-500">
            Loading reviews...
          </div>
        ) : error ? (
          <div className="py-12 text-center text-sm text-red-600">{error}</div>
        ) : reviews.length > 0 && (
          <div className="space-y-6 sm:space-y-7">
            {reviews.map((review) => (
              <article key={review.id} className="border-b border-[#d8d8d8] pb-6 last:border-0 sm:pb-8">
                <div className="mb-3 flex items-center gap-0.5 text-[#108b7d] sm:mb-4">
                  {[...Array(5)].map((_, starIndex) => (
                    <Star
                      key={starIndex}
                      className={`h-6 w-6 sm:h-8 sm:w-8 ${
                        starIndex < review.rating
                          ? "fill-current"
                          : "fill-transparent text-gray-300"
                      }`}
                    />
                  ))}
                </div>

                <div className="mb-3 flex items-center gap-3 sm:mb-4">
                  <div className="flex h-[44px] w-[44px] flex-none items-center justify-center rounded-full bg-[#e4eeee] text-sm font-bold text-[#111111] sm:h-[52px] sm:w-[52px] sm:text-base">
                    {review.author_name.charAt(0).toLowerCase()}
                  </div>
                  <div>
                    <p className="text-base font-bold leading-tight text-[#111111] sm:text-lg">
                      {review.author_name}
                    </p>
                    <p className="text-sm leading-tight text-[#7b7b7b] sm:text-base">
                      {formatReviewDate(review.created_at)}
                    </p>
                  </div>
                </div>

                <p className="max-w-none text-base leading-relaxed text-[#111111] sm:text-lg">
                  {review.comment}
                </p>

                {review.images && review.images.length > 0 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto sm:mt-4 sm:gap-3">
                    {review.images.slice(0, 4).map((src, index) => (
                      <button
                        type="button"
                        key={`${review.id}-${src}-${index}`}
                        onClick={() => setActiveImage({ review, imageIndex: index })}
                        className="h-36 w-36 flex-none overflow-hidden rounded-lg bg-white sm:h-48 sm:w-48"
                        aria-label={`Open ${review.author_name} review photo ${index + 1}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`Review photo ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </article>
            ))}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#d8d8d8] pt-6 sm:flex-row">
                <p className="text-sm text-gray-600">
                  Showing <span className="font-semibold">{filteredCount > 0 ? startIndex + 1 : 0}</span> to{" "}
                  <span className="font-semibold">{Math.min(startIndex + reviews.length, filteredCount)}</span> of{" "}
                  <span className="font-semibold">{filteredCount}</span> reviews
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => {
                      setCurrentPage(1);
                      scrollToReviews();
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="First Page"
                    aria-label="First Page"
                  >
                    <ChevronsLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => {
                      setCurrentPage((prev) => Math.max(prev - 1, 1));
                      scrollToReviews();
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Previous Page"
                    aria-label="Previous Page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      const maxVisible = 5;
                      if (totalPages <= maxVisible) return true;
                      
                      let start = Math.max(1, currentPage - 2);
                      let end = Math.min(totalPages, currentPage + 2);
                      
                      if (currentPage <= 3) {
                        end = 5;
                      } else if (currentPage >= totalPages - 2) {
                        start = totalPages - 4;
                      }
                      
                      return page >= start && page <= end;
                    })
                    .map((page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => {
                          setCurrentPage(page);
                          scrollToReviews();
                        }}
                        className={`flex h-9 w-9 items-center justify-center rounded-md border text-sm font-semibold transition ${
                          page === currentPage
                            ? "border-[#128b7b] bg-[#128b7b] text-white"
                            : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                        }`}
                        aria-label={`Page ${page}`}
                        aria-current={page === currentPage ? "page" : undefined}
                      >
                        {page}
                      </button>
                    ))}

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages));
                      scrollToReviews();
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Next Page"
                    aria-label="Next Page"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setCurrentPage(totalPages);
                      scrollToReviews();
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Last Page"
                    aria-label="Last Page"
                  >
                    <ChevronsRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {showReviewForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Write a review"
        >
          <form
            onSubmit={handleReviewSubmit}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#108b7d]">
                  Customer review
                </p>
                <h3 className="mt-1 text-xl font-bold leading-tight text-[#111111]">Write a review</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="flex h-8 w-8 items-center justify-center rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200"
                aria-label="Close review form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Rating
                </label>
                <div className="flex gap-0.5 text-[#108b7d]">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setReviewForm((current) => ({ ...current, rating }))}
                      className="rounded p-0.5 hover:bg-[#108b7d]/10"
                      aria-label={`Rate ${rating} star${rating === 1 ? "" : "s"}`}
                    >
                      <Star
                        className={`h-6 w-6 ${
                          rating <= reviewForm.rating
                            ? "fill-current"
                            : "fill-transparent text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="review-author" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Your name
                </label>
                <input
                  id="review-author"
                  type="text"
                  value={reviewForm.authorName}
                  onChange={(event) =>
                    setReviewForm((current) => ({ ...current, authorName: event.target.value }))
                  }
                  className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-[#108b7d] focus:ring-2 focus:ring-[#108b7d]/15"
                  required
                />
              </div>

              <div>
                <label htmlFor="review-comment" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Review
                </label>
                <textarea
                  id="review-comment"
                  value={reviewForm.comment}
                  onChange={(event) =>
                    setReviewForm((current) => ({ ...current, comment: event.target.value }))
                  }
                  rows={4}
                  className="w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#108b7d] focus:ring-2 focus:ring-[#108b7d]/15"
                  required
                />
              </div>

              <div>
                <label htmlFor="review-images" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Photos <span className="font-normal text-gray-500">(optional)</span>
                </label>
                <input
                  id="review-images"
                  type="file"
                  accept={ALLOWED_REVIEW_IMAGE_TYPES.join(",")}
                  multiple
                  onChange={(event) =>
                    setSelectedReviewFiles(Array.from(event.target.files || []).slice(0, MAX_REVIEW_IMAGES))
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-[#108b7d]/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#108b7d] hover:file:bg-[#108b7d]/15"
                />
                <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
                  Upload up to {MAX_REVIEW_IMAGES} images. JPG, PNG, WEBP, or GIF. Max 5MB each.
                </p>
                {selectedReviewFiles.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {selectedReviewFiles.map((file) => (
                      <div
                        key={`${file.name}-${file.size}`}
                        className="flex items-center justify-between gap-3 rounded bg-gray-50 px-2 py-1.5 text-xs text-gray-600"
                      >
                        <span className="truncate">{file.name}</span>
                        <span className="flex-none">{Math.ceil(file.size / 1024)} KB</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {reviewSubmitError && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {reviewSubmitError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="h-10 rounded-md border border-gray-200 px-4 text-sm font-semibold text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="h-10 rounded-md bg-[#128b7b] px-5 text-sm font-semibold text-white hover:bg-[#0f7669] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submittingReview ? "Saving..." : "Submit"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-4 sm:py-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeImage.review.author_name} review image`}
        >
          <button
            type="button"
            onClick={() => setActiveImage(null)}
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-lg bg-[#333333] text-white hover:bg-black"
            aria-label="Close review image"
          >
            <X className="h-7 w-7" />
          </button>

          <div className="max-h-[90vh] w-full max-w-[960px] overflow-hidden rounded-lg bg-white shadow-2xl lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(320px,0.92fr)] lg:overflow-hidden">
            <div className="relative flex min-h-[300px] items-center justify-center bg-black sm:min-h-[420px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImageSrc}
                alt={`${activeImage.review.author_name} review selected photo`}
                className="max-h-[50vh] w-full object-contain sm:max-h-[88vh]"
              />

              {(activeImage.review.images?.length || 0) > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => moveActiveImage(-1)}
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white hover:bg-black/70"
                    aria-label="Previous review image"
                  >
                    <ChevronLeft className="h-7 w-7" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveActiveImage(1)}
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white hover:bg-black/70"
                    aria-label="Next review image"
                  >
                    <ChevronRight className="h-7 w-7" />
                  </button>
                </>
              )}

              <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2 sm:bottom-7">
                {activeImage.review.images?.map((src, index) => (
                  <button
                    type="button"
                    key={`${activeImage.review.id}-modal-${src}-${index}`}
                    onClick={() => setActiveImage({ review: activeImage.review, imageIndex: index })}
                    className={`h-12 w-12 overflow-hidden rounded-lg border sm:h-14 sm:w-14 ${
                      index === activeImage.imageIndex ? "border-white" : "border-white/30 opacity-70"
                    }`}
                    aria-label={`View review image ${index + 1}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-y-auto p-5 text-[#111111] sm:p-7">
              <div className="mb-3 flex items-center gap-0.5 text-[#108b7d] sm:mb-4">
                {[...Array(5)].map((_, starIndex) => (
                  <Star
                    key={starIndex}
                    className={`h-6 w-6 sm:h-8 sm:w-8 ${
                      starIndex < activeImage.review.rating
                        ? "fill-current"
                        : "fill-transparent text-gray-300"
                    }`}
                  />
                ))}
              </div>

              <div className="mb-4 flex items-center gap-3 sm:mb-6">
                <div className="flex h-[44px] w-[44px] flex-none items-center justify-center rounded-full bg-[#e4eeee] text-sm font-bold sm:h-[52px] sm:w-[52px] sm:text-base">
                  {activeImage.review.author_name.charAt(0).toLowerCase()}
                </div>
                <div>
                  <p className="text-base font-bold leading-tight sm:text-lg">{activeImage.review.author_name}</p>
                  <p className="text-sm leading-tight text-[#7b7b7b] sm:text-base">
                    {formatReviewDate(activeImage.review.created_at)}
                  </p>
                </div>
              </div>

              <p className="text-base leading-snug sm:text-xl">{activeImage.review.comment}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
