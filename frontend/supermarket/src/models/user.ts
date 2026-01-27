export interface User {
    id: number;
    full_name: string;
    email: string;
    password_hash: string;           
    role: "customer" | "admin";
    is_active: 0 | 1;              
    created_at: string;
    updated_at: string;
  }
  