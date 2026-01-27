export interface OrderItemModel {
    id?: number;              
    order_id?: number;        
    product_id: number;
    product_name_snapshot: string;
    quantity: number;
    price_at_purchase: number;
    line_total: number;
}

export interface OrderModel {
    id: number;
    user_id: number;
    status: string;
    total: number;
    payment_status: string;
    payment_method: string | null;
    created_at: string;
    items: OrderItemModel[];
}
