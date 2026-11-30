import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";
import { redirect } from "next/navigation";

import { createPublicClient } from "./supabase/public";
import { createClient } from "./supabase/server";
import type {
  PublicProduct,
  PublicStoreSettings,
  Product,
  StoreSettings,
} from "./types";

const PRODUCT_SELECT = "id, name, description, price, image_url, created_at";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const requireAdmin = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return { id: user.id, email: user.email ?? "" };
});

export const getPublicProducts = async (): Promise<PublicProduct[]> => {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Impossible de charger les produits.");
  }

  return (data ?? []) as PublicProduct[];
};

export const getPublicProduct = async (
  id: string,
): Promise<PublicProduct | null> => {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  if (!UUID_PATTERN.test(id)) {
    return null;
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Impossible de charger ce produit.");
  }

  return (data as PublicProduct | null) ?? null;
};

export const getPublicStoreSettings = async (): Promise<PublicStoreSettings | null> => {
  "use cache";
  cacheLife("hours");
  cacheTag("store-settings");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("store_settings")
    .select("store_name, whatsapp_number, logo_url")
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error("Impossible de charger les paramètres de la boutique.");
  }

  return (data as PublicStoreSettings | null) ?? null;
};

export const getAdminProducts = cache(async (): Promise<Product[]> => {
  const admin = await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("owner_id", admin.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Impossible de charger vos produits.");
  }

  return data as Product[];
});

export const getAdminProduct = cache(
  async (id: string): Promise<Product | null> => {
    const admin = await requireAdmin();
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .eq("owner_id", admin.id)
      .maybeSingle();

    if (error) {
      throw new Error("Impossible de charger ce produit.");
    }

    return data as Product | null;
  },
);

export const getAdminStoreSettings = cache(
  async (): Promise<StoreSettings | null> => {
    const admin = await requireAdmin();
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("owner_id", admin.id)
      .maybeSingle();

    if (error) {
      throw new Error("Impossible de charger les paramètres de la boutique.");
    }

    return data as StoreSettings | null;
  },
);
