import {
    Product,
    User,
    CartItem,
    UserRole,
    Stock,
    Order,
    OrderStatus,
    Category,
    ApiError
} from "./models";

// 🟢 Get active users
export function getActiveUsers(users: User[]): User[] {
    return users.filter(user => user.status === "active");
}

// 🟢 Check admin
export function isAdmin(user: User): boolean {
    return user.role === UserRole.Admin;
}

// 🟢 Add User
export function addUser(
    users: User[],
    currentUser: User,
    newUser: User
): User[] {
    if (!isAdmin(currentUser)) {
        throw new Error("Unauthorized: Admin role required to add a new user.")
    }
    const userExists = users.some(u => u.id === newUser.id);
    if (userExists) {
        throw new Error(`User with ID ${newUser.id} is already in the database.`);
    }
    return [
        ...users,
        newUser
    ]      
}

// 🟢 Get User by ID
export function getUserById(
    users: User[],
    id: number 
): User {
    // 1. Search the array for a user with a matching ID
    const foundUser = users.find(u => u.id === id);

    // 2. If .find() returns undefined, the user wasn't there
    if (!foundUser) {
        throw new Error(`User with ID ${id} doesn't exist.`);
    }
    return foundUser;
}

// 🟢 Update User
export function updateUser(
    users: User[],
    userId: number,
    updates: Partial<User>
): User[] {
    return users.map(user =>
        user.id === userId ? { ...user, ...updates } : user
    );
}

// 🟢 Delete User by ID
export function deleteUser(
    users: User[],
    userId: number,      // Just the ID is often safer
    actor: User          // Optional: ensure an Admin is doing the deleting
): User[] {
    // 🛡️ Security Check
    if (!isAdmin(actor)) {
        throw new Error("Unauthorized: Only admins can delete users.");
    }

    const userExists = users.some(u => u.id === userId);
    if (!userExists) {
        throw new Error(`User with ID ${userId} doesn't exist.`);
    }

    return users.filter(u => u.id !== userId);
}

// 🟢 Filter products by category
export function getProductsByCategory(products: Product[], category: Category): Product[] {
    return products.filter(p => p.category === category);
}

// 🟢 Add to cart
export function addToCart(
    cart: CartItem[],
    product: Product,
    quantity: number
): CartItem[] {
    if (product.stock < quantity) throw new Error("Out of stock");

    const existingItem = cart.find(item => item.product.id === product.id);

    if (existingItem) {
        return cart.map(item =>
            item.product.id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
        );
    }

    return [...cart, { product, quantity }];
}

// 🟢 Calculate total
export function calculateTotal(cart: CartItem[]): number {
    return cart.reduce((total, item) => {
        return total + item.product.price * item.quantity;
    }, 0);
}

// 🟢 Promote user
export function promoteToAdmin(user: User): User {
    if (user.role === UserRole.Admin) return user;

    return { ...user, role: UserRole.Admin };
}

// 🟢 Remove from cart
export function removeFromCart(cart: CartItem[], product: Product): CartItem[] {
    return cart.filter(item => item.product.id !== product.id)
}

// 🟢 Only admins can add products
export function addProductToStock(
    user: User,
    product: Product,
    quantity: number,
    currentStock: Stock[]
): Stock[] {
    // 🛡️ Security Guard
    if (!isAdmin(user)) {
        console.warn("Unauthorized: Admin role required to modify stock.");
        return currentStock;
    }

    const existingItemIndex = currentStock.findIndex(item => item.product.id === product.id);

    if (existingItemIndex > -1) {
        // Update existing stock quantity immutably
        return currentStock.map((item, index) =>
            index === existingItemIndex
                ? { ...item, quantity: item.quantity + quantity }
                : item
        );
    }

    // Add new product entry to stock
    return [...currentStock, { product, quantity }];
}


// 🟢 Add checkout function
export function checkout(
    cart: CartItem[],
    currentStock: Stock[]
): Order {
    if (cart.length === 0) {
        throw new Error("Cannot checkout with an empty cart.");
    }
    // 🛡️ Validate all items
    for (const item of cart) {
        const stockEntry = currentStock.find(
            s => s.product.id === item.product.id
        );

        if (!stockEntry || stockEntry.quantity < item.quantity) {
            throw new Error(
                `Item "${item.product.name}" is out of stock or insufficient quantity.`
            );
        }
    }

    return {
        id: Date.now(),
        items: cart,
        totalPrice: calculateTotal(cart),
        status: OrderStatus.Pending
    };
}

export function updateStockAfterCheckout(
    currentStock: Stock[],
    order: Order
): Stock[] {
    if (order.status !== OrderStatus.Completed) {
        return currentStock;
    }

    const orderMap = new Map(
        order.items.map(item => [item.product.id, item])
    );

    return currentStock.map(stockItem => {
        const orderedItem = orderMap.get(stockItem.product.id);

        if (orderedItem) {
            const newQuantity = stockItem.quantity - orderedItem.quantity;

            if (newQuantity < 0) {
                throw new Error(
                    `Stock inconsistency for product "${stockItem.product.name}"`
                );
            }

            return {
                ...stockItem,
                quantity: newQuantity
            };
        }

        return stockItem;
    });
}

export class ApiException extends Error {
    code: number;

    constructor(message: string, code: number) {
        super(message);
        this.code = code;
        this.name = "ApiException";
    }
}

export async function withErrorHandling<T>(
    fn: () => Promise<T>,
    fallbackError?: ApiError
): Promise<T> {
    try {
        return await fn();
    } catch (e: unknown) {
        const errorMessage =
            e instanceof Error ? e.message : fallbackError?.message || "Unexpected error";

        const errorCode =
            (e as any)?.code || fallbackError?.code || 500;

        console.error(`[Error ${errorCode}]: ${errorMessage}`, e);

        throw new ApiException(errorMessage, errorCode);
    }
}
