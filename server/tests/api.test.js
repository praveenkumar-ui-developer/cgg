
import request from "supertest";
import { app, resetUsers } from "../server.js";

describe("User API Integration Tests", () => {

    // Runs before every test
    beforeEach(() => {
        resetUsers();
    });

    // Test 1: Health API
    test("GET /api/health should return server status", async () => {

        const response = await request(app)
            .get("/api/health");

        expect(response.status).toBe(200);

        expect(response.body).toEqual({
            message: "Server is running"
        });
    });

    // Test 2: Get all users
    test("GET /api/users should return all users", async () => {

        const response = await request(app)
            .get("/api/users");

        expect(response.status).toBe(200);

        expect(response.body).toHaveLength(2);

        expect(response.body[0].name).toBe("Praveen");
    });

    // Test 3: Get single user
    test("GET /api/users/1 should return one user", async () => {

        const response = await request(app)
            .get("/api/users/1");

        expect(response.status).toBe(200);

        expect(response.body).toMatchObject({
            id: 1,
            name: "Praveen"
        });
    });

    // Test 4: User not found
    test("GET invalid user should return 404", async () => {

        const response = await request(app)
            .get("/api/users/100");

        expect(response.status).toBe(404);

        expect(response.body.message).toBe("User not found");
    });

    // Test 5: Create user
    test("POST /api/users should create a user", async () => {

        const response = await request(app)
            .post("/api/users")
            .send({
                name: "Arun",
                email: "arun@gmail.com"
            });

        expect(response.status).toBe(201);

        expect(response.body.user).toMatchObject({
            name: "Arun",
            email: "arun@gmail.com"
        });
    });

    // Test 6: Missing fields
    test("POST should return 400 when fields are missing", async () => {

        const response = await request(app)
            .post("/api/users")
            .send({
                name: "Arun"
            });

        expect(response.status).toBe(400);

        expect(response.body.message).toBe(
            "Name and email are required"
        );
    });

    // Test 7: Update user
    test("PUT /api/users/1 should update user", async () => {

        const response = await request(app)
            .put("/api/users/1")
            .send({
                name: "Updated Praveen",
                email: "updated@gmail.com"
            });

        expect(response.status).toBe(200);

        expect(response.body.user.name).toBe("Updated Praveen");
    });

    // Test 8: Update invalid user
    test("PUT invalid user should return 404", async () => {

        const response = await request(app)
            .put("/api/users/100")
            .send({
                name: "Test",
                email: "test@gmail.com"
            });

        expect(response.status).toBe(404);
    });

    // Test 9: Delete user
    test("DELETE /api/users/1 should delete user", async () => {

        const response = await request(app)
            .delete("/api/users/1");

        expect(response.status).toBe(200);

        expect(response.body.message).toBe(
            "User deleted successfully"
        );

        // Confirm user is deleted
        const usersResponse = await request(app)
            .get("/api/users");

        expect(usersResponse.body).toHaveLength(1);
    });

    // Test 10: Delete invalid user
    test("DELETE invalid user should return 404", async () => {

        const response = await request(app)
            .delete("/api/users/100");

        expect(response.status).toBe(404);
    });

});
