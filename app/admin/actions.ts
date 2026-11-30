"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/dal";
import {
  ALLOWED_IMAGE_LABEL,
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_LABEL,
} from "@/lib/image-constraints";
import {
  deleteStoredImage,
  uploadProductImage,
  uploadStoreLogo,
} from "@/lib/storage";
import { createClient } from "@/lib/supabase/server";

export type ActionState =
  | { error?: string; success?: string }
  | undefined;

type ProductFields = {
  name: string;
  description: string;
  price: number;
};

function readProductFields(
  formData: FormData,
): { data: ProductFields } | { error: string } {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const rawPrice = String(formData.get("price") ?? "").trim();
  const price = Math.trunc(Number(rawPrice));

  if (!name) {
    return { error: "Le nom du produit est obligatoire." };
  }

  if (name.length > 120) {
    return { error: "Le nom du produit ne doit pas dépasser 120 caractères." };
  }

  if (!description) {
    return { error: "La description du produit est obligatoire." };
  }

  if (description.length > 2000) {
    return {
      error: "La description ne doit pas dépasser 2000 caractères.",
    };
  }

  if (!rawPrice || !Number.isFinite(price) || price < 0) {
    return { error: "Le prix doit être un nombre entier positif en FCFA." };
  }

  return { data: { name, description, price } };
}

function getImageFile(formData: FormData, field = "image"): File | null {
  const value = formData.get(field);

  if (!value || typeof value === "string" || value.size === 0) {
    return null;
  }

  return value;
}

function validateImage(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `Choisissez une image ${ALLOWED_IMAGE_LABEL}.`;
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return `L'image ne doit pas dépasser ${MAX_IMAGE_LABEL}.`;
  }

  return null;
}

function revalidateCatalog() {
  updateTag("products");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/produit/[id]", "page");
}

export async function createProduct(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  const fields = readProductFields(formData);

  if ("error" in fields) {
    return { error: fields.error };
  }

  const image = getImageFile(formData);

  if (!image) {
    return { error: "Une image de couverture est obligatoire." };
  }

  const imageError = validateImage(image);

  if (imageError) {
    return { error: imageError };
  }

  const supabase = await createClient();
  let imageUrl: string;

  try {
    imageUrl = await uploadProductImage(supabase, admin.id, image);
  } catch {
    return { error: "Impossible d'envoyer l'image. Réessayez." };
  }

  const { error } = await supabase.from("products").insert({
    owner_id: admin.id,
    ...fields.data,
    image_url: imageUrl,
  });

  if (error) {
    await deleteStoredImage(supabase, imageUrl);
    return { error: "Impossible d'enregistrer le produit." };
  }

  revalidateCatalog();
  redirect("/admin");
}

export async function updateProduct(
  id: string,
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();

  if (!id) {
    return { error: "Produit introuvable." };
  }

  const supabase = await createClient();
  const { data: existing, error: fetchError } = await supabase
    .from("products")
    .select("id, image_url")
    .eq("id", id)
    .eq("owner_id", admin.id)
    .maybeSingle();

  if (fetchError) {
    return { error: "Impossible de charger ce produit." };
  }

  if (!existing) {
    return { error: "Produit introuvable." };
  }

  const fields = readProductFields(formData);

  if ("error" in fields) {
    return { error: fields.error };
  }

  const image = getImageFile(formData);
  let imageUrl = existing.image_url as string;

  if (image) {
    const imageError = validateImage(image);

    if (imageError) {
      return { error: imageError };
    }

    try {
      imageUrl = await uploadProductImage(supabase, admin.id, image);
    } catch {
      return { error: "Impossible d'envoyer la nouvelle image." };
    }
  }

  const { error } = await supabase
    .from("products")
    .update({ ...fields.data, image_url: imageUrl })
    .eq("id", id)
    .eq("owner_id", admin.id);

  if (error) {
    if (image) {
      await deleteStoredImage(supabase, imageUrl);
    }

    return { error: "Impossible d'enregistrer les modifications." };
  }

  if (image) {
    await deleteStoredImage(supabase, existing.image_url as string);
  }

  revalidateCatalog();
  redirect("/admin");
}

export async function deleteProduct(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    return { error: "Produit introuvable." };
  }

  const supabase = await createClient();
  const { data: existing, error: fetchError } = await supabase
    .from("products")
    .select("id, image_url")
    .eq("id", id)
    .eq("owner_id", admin.id)
    .maybeSingle();

  if (fetchError) {
    return { error: "Impossible de charger ce produit." };
  }

  if (!existing) {
    return { error: "Produit introuvable." };
  }

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .eq("owner_id", admin.id);

  if (error) {
    return { error: "Impossible de supprimer le produit." };
  }

  await deleteStoredImage(supabase, existing.image_url as string);
  revalidateCatalog();

  return { success: "Produit supprimé." };
}

export async function updateStoreSettings(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  const storeName = String(formData.get("store_name") ?? "").trim();
  const rawWhatsapp = String(formData.get("whatsapp_number") ?? "").trim();
  const removeLogo = formData.get("remove_logo") === "on";
  const logoFile = getImageFile(formData, "logo");

  if (!storeName) {
    return { error: "Le nom de la boutique est obligatoire." };
  }

  if (storeName.length > 80) {
    return { error: "Le nom de la boutique ne doit pas dépasser 80 caractères." };
  }

  if (!rawWhatsapp) {
    return { error: "Le numéro WhatsApp est obligatoire." };
  }

  const whatsappNumber = rawWhatsapp.replace(/\D/g, "");

  if (whatsappNumber.length < 8 || whatsappNumber.length > 15) {
    return {
      error:
        "Numéro WhatsApp invalide : indiquez 8 à 15 chiffres, indicatif pays inclus.",
    };
  }

  const supabase = await createClient();
  const { data: existingSettings, error: readError } = await supabase
    .from("store_settings")
    .select("id, logo_url")
    .eq("owner_id", admin.id)
    .maybeSingle();

  if (readError) {
    return { error: "Impossible de vérifier les paramètres existants." };
  }

  const previousLogoUrl =
    (existingSettings?.logo_url as string | null) ?? null;
  let logoUrl = previousLogoUrl;
  let uploadedLogoUrl: string | null = null;

  if (removeLogo) {
    logoUrl = null;
  } else if (logoFile) {
    const logoError = validateImage(logoFile);

    if (logoError) {
      return { error: logoError };
    }

    try {
      uploadedLogoUrl = await uploadStoreLogo(supabase, admin.id, logoFile);
      logoUrl = uploadedLogoUrl;
    } catch {
      return { error: "Impossible d'envoyer le logo. Réessayez." };
    }
  }

  const values = {
    store_name: storeName,
    whatsapp_number: whatsappNumber,
    logo_url: logoUrl,
  };

  const { error } = existingSettings
    ? await supabase
        .from("store_settings")
        .update(values)
        .eq("id", existingSettings.id)
    : await supabase
        .from("store_settings")
        .insert({ owner_id: admin.id, ...values });

  if (error) {
    console.error("Enregistrement des paramètres impossible:", error);

    if (uploadedLogoUrl) {
      await deleteStoredImage(supabase, uploadedLogoUrl);
    }

    return { error: "Impossible d'enregistrer les paramètres." };
  }

  if (previousLogoUrl && previousLogoUrl !== logoUrl) {
    await deleteStoredImage(supabase, previousLogoUrl);
  }

  updateTag("store-settings");
  revalidatePath("/admin/parametres");
  revalidatePath("/");
  revalidatePath("/produit/[id]", "page");

  return { success: "Paramètres enregistrés." };
}
