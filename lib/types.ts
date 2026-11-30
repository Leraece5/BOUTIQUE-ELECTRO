export type Product = {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  created_at: string;
  updated_at: string;
};

export type PublicProduct = Pick<
  Product,
  "id" | "name" | "description" | "price" | "image_url" | "created_at"
>;

export type StoreSettings = {
  id: string;
  owner_id: string;
  store_name: string;
  whatsapp_number: string | null;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
};

export type PublicStoreSettings = Pick<
  StoreSettings,
  "store_name" | "whatsapp_number" | "logo_url"
>;
