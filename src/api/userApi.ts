import { users } from "../data";
import { User, ApiError } from "../models";
import { delay } from "./delay";
import { addUser, getUserById, withErrorHandling} from "../services";

let userDB = [...users]; // simulate DB

const errorMessage: ApiError = {
    message: "Failed to retrieve user list from the server.",
    code: 500
};

// 🟢 Fetch All Users (Simulated API call)
export async function fetchUsers(): Promise<User[]> {
    return withErrorHandling(async () => {
        // Simulate network latency
        await delay(500);

        // Return a copy to maintain immutability
        return [...userDB];
    }, errorMessage);
}

export async function fetchUserById(id: number): Promise<User> {
    return withErrorHandling(async () => {
        await delay(300);
        return getUserById(userDB, id);
    });
}

export async function createUser(
    currentUser: User,
    newUser: User
): Promise<User[]> {
    return withErrorHandling(async () => {
        await delay(500);
        userDB = addUser(userDB, currentUser, newUser);
        return userDB;
    });
}
