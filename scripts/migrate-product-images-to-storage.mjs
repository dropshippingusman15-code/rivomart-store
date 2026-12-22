import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = "product-images";

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running this script.");
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

function extensionFromUrl(url) {
  const pathname = new URL(url).pathname;
  const extension = pathname.split(".").pop()?.toLowerCase();
  if (!extension) return "jpg";
  if (extension === "jpeg" || extension === "jpg" || extension === "png" || extension === "webp" || extension === "gif") {
    return extension;
  }
  return "jpg";
}

function contentTypeFor(extension) {
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  if (extension === "gif") return "image/gif";
  return "image/jpeg";
}

async function uploadImage(productId, sourceUrl, index) {
  if (!sourceUrl || sourceUrl.includes(`/storage/v1/object/public/${bucket}/`)) {
    return sourceUrl;
  }

  const extension = extensionFromUrl(sourceUrl);
  const path = `products/${productId}/${index}.${extension}`;
  const response = await fetch(sourceUrl);

  if (!response.ok) {
    throw new Error(`Failed to download ${sourceUrl}: ${response.status}`);
  }

  const bytes = await response.arrayBuffer();
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, bytes, {
      contentType: response.headers.get("content-type") || contentTypeFor(extension),
      cacheControl: "31536000",
      upsert: true,
    });

  if (error) {
    throw new Error(`Failed to upload ${path}: ${error.message}`);
  }

  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

const { data: products, error } = await supabase
  .from("products")
  .select("id,title,image_url,images")
  .order("created_at", { ascending: true });

if (error) {
  throw error;
}

for (const product of products || []) {
  const originalImages = Array.isArray(product.images)
    ? product.images
    : product.image_url
      ? [product.image_url]
      : [];

  if (originalImages.length === 0) continue;

  console.log(`Migrating ${product.title}`);
  const uploadedImages = [];

  for (const [index, sourceUrl] of originalImages.entries()) {
    uploadedImages.push(await uploadImage(product.id, sourceUrl, index + 1));
  }

  const { error: updateError } = await supabase
    .from("products")
    .update({
      image_url: uploadedImages[0] || product.image_url,
      images: uploadedImages,
    })
    .eq("id", product.id);

  if (updateError) {
    throw updateError;
  }
}

console.log("Product image migration complete.");
