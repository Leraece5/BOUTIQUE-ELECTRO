import type { SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "product-images";
const PUBLIC_PATH_MARKER = `/storage/v1/object/public/${BUCKET}/`;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

async function uploadImage(
  supabase: SupabaseClient,
  ownerId: string,
  file: File,
  prefix = "",
): Promise<string> {
  const extension = EXTENSIONS[file.type];

  if (!extension) {
    throw new Error("Format d'image non pris en charge.");
  }

  const path = `${ownerId}/${prefix}${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });

  if (error) {
    throw new Error("Impossible d'envoyer l'image.");
  }

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function uploadProductImage(
  supabase: SupabaseClient,
  ownerId: string,
  file: File,
): Promise<string> {
  return uploadImage(supabase, ownerId, file);
}

export async function uploadStoreLogo(
  supabase: SupabaseClient,
  ownerId: string,
  file: File,
): Promise<string> {
  return uploadImage(supabase, ownerId, file, "logo-");
}

export async function deleteStoredImage(
  supabase: SupabaseClient,
  publicUrl: string,
): Promise<void> {
  const index = publicUrl.indexOf(PUBLIC_PATH_MARKER);

  if (index === -1) {
    return;
  }

  const path = decodeURIComponent(
    publicUrl.slice(index + PUBLIC_PATH_MARKER.length),
  );

  await supabase.storage.from(BUCKET).remove([path]);
}
