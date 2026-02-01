export type User = {
  id: string;
  email: string;
  role: "user" | "admin";
};

export type Category = {
  id: string;
  name: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url?: string | null;
  stock?: number | null;
  is_active: boolean;
  category: Category | null;
};

export type ProductsResponse = {
  items: Product[];
  page: number;
  page_size: number;
  total: number;
};

export type CartItem = {
  id: string;
  product: {
    id: string;
    name: string;
    price: number;
    image_url?: string | null;
  };
  quantity: number;
  line_total: number;
};

export type Cart = {
  id: string;
  items: CartItem[];
  total: number;
};

export type OrderItem = {
  id: string;
  product: {
    id: string;
    name: string;
  };
  quantity: number;
  unit_price: number;
};

export type Order = {
  id: string;
  total: number;
  created_at: string;
  items: OrderItem[];
};
