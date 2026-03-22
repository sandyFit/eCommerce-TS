import { products, users } from "./data";
import { CartItem } from "./models";
import {
    getActiveUsers,
    isAdmin,
    addToCart,
    calculateTotal
} from "./services";

console.log("Active users:");
console.log(getActiveUsers(users));

// simulate cart
let cart: CartItem[] = [];

cart = addToCart(cart, products[0], 1);
cart = addToCart(cart, products[2], 3);

console.log("Cart total:");
console.log(calculateTotal(cart));

// check admin
console.log("Is user admin?");
console.log(isAdmin(users[1]));
