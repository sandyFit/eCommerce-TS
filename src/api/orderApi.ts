import { CartItem, Order, OrderStatus, Stock } from "../models";
import { delay } from "./delay";
import { checkout, updateStockAfterCheckout, withErrorHandling } from "../services";
import { products } from "../data";

let stockDB: Stock[] = products.map(p => ({
    product: p,
    quantity: p.stock
}));

const createOrderError = {
    message: "Failed to create order",
    code: 500
}

export async function createOrder(
    cart: CartItem[]
): Promise<Order> {
    return withErrorHandling(async () => {
        await delay(700);

        // 1. Validate stock and create the initial order
        const order = checkout(cart, stockDB);

        // 2. Simulate payment success → move to Completed status
        const completedOrder: Order = {
            ...order,
            status: OrderStatus.Completed
        };

        // 3. Update the "Database" (Stock)
        stockDB = updateStockAfterCheckout(stockDB, completedOrder);

        return completedOrder;
    }, createOrderError);

}
