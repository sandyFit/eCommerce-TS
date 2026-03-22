import { CartItem } from "./models";
import { fetchUsers } from "./api/userApi";
import { fetchProducts } from "./api/productApi";
import { createOrder } from "./api/orderApi";

async function runApp() {
    const users = await fetchUsers();
    console.log("Users:", users);

    const products = await fetchProducts();
    console.log("Products:", products);

    let cart: CartItem[] = [];

    cart.push({ product: products[0], quantity: 1 });
    cart.push({ product: products[1], quantity: 2 });

    const order = await createOrder(cart);

    console.log("Order created:", order);
}

runApp();
