import { products } from "../data";
import { Product, Category } from "../models";
import { delay } from "./delay";
import { getProductsByCategory, withErrorHandling } from "../services";

let productDB = [...products];

const fetchProductsError = {
    message: "Failed to fetch products",
    code: 500
}
export async function fetchProducts(): Promise<Product[]> {
    return withErrorHandling(async () => {
        await delay(400);
        // Don't expose the database by returning productDB
        // ✔ Prevents accidental mutations
        // ✔ Matches what real APIs do return a shallow copy [...productDB]
        return [...productDB];
    }, fetchProductsError)    
}

const categoryFetchError = {
    message: "Failed to fetch products by category",
    code: 500
}

export async function fetchProductsByCategory(category: Category): Promise<Product[]> {
    return withErrorHandling(async () => {
        await delay(400);
        return getProductsByCategory(productDB, category);
    }, categoryFetchError)
}
