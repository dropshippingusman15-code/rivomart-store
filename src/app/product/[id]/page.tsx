import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import Link from 'next/link'
import ProductDetails from '@/components/ProductDetails'
import ProductGallery from '@/components/ProductGallery'
import ReviewSection from '@/components/ReviewSection'
import ProductCard from '@/components/ProductCard'
import { Metadata } from 'next'
import { brand } from '@/lib/brand'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params;
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: product } = await supabase
    .from('products')
    .select('title, description')
    .or(`slug.eq.${id}`)
    .maybeSingle();

  if (!product) {
    return {
      title: `Product Not Found — ${brand.name}`,
    }
  }

  const cleanDescription = product.description
    ? product.description.replace(/<[^>]*>/g, '').substring(0, 160)
    : `Buy this amazing product at ${brand.name}`;

  return {
    title: `${brand.name} — ${product.title}`,
    description: cleanDescription,
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params;
  console.log('Fetching product with ID:', id);
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  // Fetch product from Supabase by UUID or slug
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .or(`slug.eq.${id}`)
    .maybeSingle();

  if (error) {
    console.error('Error fetching product:', error);
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-black mb-4 text-[#1A1A1A]">Product Not Found</h1>
        <p className="text-gray-500 mb-8">The product you are looking for does not exist or has been moved.</p>
        <Link href="/catalog" className="btn-brand inline-block text-sm">
          Return to Catalog
        </Link>
      </div>
    );
  }

  // Get multi-images from Supabase
  const productImages = product.images && product.images.length > 0
    ? product.images
    : product.image_url
    ? [product.image_url]
    : [];

  const relatedColumns = 'id, title, price, compare_at_price, image_url, images, description, featured, slug, vendor, product_type';
  const relatedByTypeQuery = supabase
    .from('products')
    .select(relatedColumns)
    .neq('id', product.id)
    .limit(4);

  if (product.product_type) {
    relatedByTypeQuery.eq('product_type', product.product_type);
  }

  const { data: relatedByType } = await relatedByTypeQuery;
  let relatedProducts = relatedByType || [];

  if (relatedProducts.length < 4) {
    const existingIds = new Set([product.id, ...relatedProducts.map((item) => item.id)]);
    const { data: fallbackProducts } = await supabase
      .from('products')
      .select(relatedColumns)
      .neq('id', product.id)
      .order('created_at', { ascending: false })
      .limit(8);

    relatedProducts = [
      ...relatedProducts,
      ...((fallbackProducts || []).filter((item) => !existingIds.has(item.id))),
    ].slice(0, 4);
  }

  return (
    <div className="bg-[#fcfcfa] min-h-screen py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">


        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start mb-16">
          
          {/* Dynamic Image Gallery - Sticky */}
          <div className="lg:sticky lg:top-24">
            <ProductGallery images={productImages} title={product.title} />
          </div>

          {/* Product Details - Scrollable */}
          <ProductDetails
            product={{
              id: product.id,
              title: product.title,
              price: product.price,
              compare_at_price: product.compare_at_price,
              image_url: product.image_url,
              slug: product.slug,
              description: product.description,
              vendor: product.vendor,
              product_type: product.product_type,
            }}
          />
        </div>

        <div id="reviews-section" className="pt-12 border-t border-gray-100">
          <ReviewSection productId={product.id.toString()} productImages={productImages} />
        </div>

        {relatedProducts.length > 0 && (
          <div className="mt-8 pt-8 border-t border-gray-100">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="text-lg font-black text-[#1A1A1A]">Related Products</h3>
              <Link href="/catalog" className="text-sm font-bold text-brand hover:text-brand-hover">
                View all
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {relatedProducts.map((relatedProduct, index: number) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} index={index} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
