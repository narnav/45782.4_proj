export interface Product {
    id: number;
    name: string;
    price: number;
    description: string | null;
    image_url: string | null;
    category_id: number | null;
    is_active: 0 | 1;
    created_at: string;
    updated_at: string;
    category?: string | null;
}
