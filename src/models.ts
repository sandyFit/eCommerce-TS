// ENUMS
export enum Category {
    Electronics = "ELECTRONICS",
    Clothing = "CLOTHING",
    Food = "FOOD"
}

export enum UserRole {
    Admin = "ADMIN",
    User = "USER"
}

export enum OrderStatus {
    Pending,
    Completed,
    Cancelled
}

// TYPES
export type Status = "active" | "inactive";
export type ApiError = {
    message: string;
    code: number;
}
export type Result<T> =
    | { success: true; data: T }
    | { success: false; error: string };
    

// INTERFACES
export interface Product {
    id: number;
    name: string;
    price: number;
    category: Category;
    stock: number;
}

export interface User {
    id: number;
    name: string;
    role: UserRole;
    status: Status;
}

export interface CartItem {
    product: Product;
    quantity: number;
}

export interface Stock {
    product: Product;
    quantity: number;
}

export interface Order {
    id: number;
    items: CartItem[];
    totalPrice: number;
    status: OrderStatus;
}
