
import { isValidUser, findUserById} from "../Server";

describe("User Utility Functions", () => {
    // Test 1: Valid user
    test("should return true for valid user", () => {
        const result = isValidUser({
            name: "Praveen",
            email: "praveen@gmail.com"
        });

        expect(result).toBe(true);
    });

    // Test 2: Missing name
    test("should return false when name is missing", () => {
        const result = isValidUser({
            name: "",
            email: "praveen@gmail.com"
        });

        expect(result).toBe(false);
    });

    // Test 3: Missing email
    test("should return false when email is missing", () => {
        const result = isValidUser({
            name: "Praveen",
            email: ""
        });

        expect(result).toBe(false);
    });

    // Test 4: Find existing user
    test("should find user by ID", () => {
        const users = [
            { id: 1, name: "Praveen" },
            { id: 2, name: "Rahul" }
        ];

        const result = findUserById(users, 1);

        expect(result).toEqual({
            id: 1,
            name: "Praveen"
        });
    });

    // Test 5: Find non-existing user
    test("should return undefined for invalid ID", () => {
        const users = [
            { id: 1, name: "Praveen" }
        ];

        const result = findUserById(users, 10);

        expect(result).toBeUndefined();
    });

});
