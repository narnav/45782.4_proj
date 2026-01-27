export interface CartItemModel {
    product_id: number;
    quantity: number;
    name?: string;
    price?: number;
    image_url?: string;
}

export interface CartModel {
    cart_id: number;
    items: CartItemModel[];
}
