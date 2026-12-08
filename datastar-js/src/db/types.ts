

export type Product = {
  slug: string;
  name: string;
  description: string;
  price: number;
  subcategory_slug: string;
  category_slug: string | null;
  image_url: string | null;
};

export type User = {
  id: number;
  username: string;
  password_hash: string;
  created_at: string;
  is_guest: boolean;
  tab_id: string | null;
};

export type CartLine = Product & {
  quantity: number;
};

