import { Product, Category, User, UserRole } from "./models";

export const products: Product[] = [
    { id: 1, name: "Laptop", price: 2000, category: Category.Electronics, stock: 5 },
    { id: 2, name: "T-Shirt", price: 20, category: Category.Clothing, stock: 50 },
    { id: 3, name: "Pizza", price: 10, category: Category.Food, stock: 100 }
];

export const users: User[] = [
    { id: 1, name: "Alice", role: UserRole.User, status: "active" },
    { id: 2, name: "Bob", role: UserRole.Admin, status: "active" },
    { id: 3, name: "Charlie", role: UserRole.User, status: "inactive" }
];
