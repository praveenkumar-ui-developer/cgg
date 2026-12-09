
import express from "express";
import dotenv from 'dotenv'
const app = express();

app.use(express.json());
dotenv.config()
// Temporary database
let users = [
    { id: 1, name: "Praveen", email: "praveen@gmail.com" },
    { id: 2, name: "Rahul", email: "rahul@gmail.com" }
];
// Unit-testable validation function
export function isValidUser({ name, email }) {
    return Boolean(name && email);
}

// Unit-testable search function
export function findUserById(userList, id) {
    return userList.find(user => user.id === Number(id));
}

// Reset data before integration tests
export function resetUsers() {
    users = [
        { id: 1, name: "Praveen", email: "praveen@gmail.com" },
        { id: 2, name: "Rahul", email: "rahul@gmail.com" }
    ];
}
// Health API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        message: "Server is running"
    });
});

// Get all users
app.get("/api/users", (req, res) => {
    res.status(200).json(users);
});

// Get single user
app.get("/api/users/:id", (req, res) => {
    const user = users.find(
        u => u.id === Number(req.params.id)
    );

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json(user);
});

// Create user
app.post("/api/users", (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            message: "Name and email are required"
        });
    }

    const newUser = {
        id: users.length
            ? Math.max(...users.map(u => u.id)) + 1
            : 1,
        name,
        email
    };

    users.push(newUser);

    res.status(201).json({
        message: "User created successfully",
        user: newUser
    });
});

// Update user
app.put("/api/users/:id", (req, res) => {
    const user = users.find(
        u => u.id === Number(req.params.id)
    );

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            message: "Name and email are required"
        });
    }

    user.name = name;
    user.email = email;

    res.status(200).json({
        message: "User updated successfully",
        user
    });
});

// Delete user
app.delete("/api/users/:id", (req, res) => {
    const user = users.find(
        u => u.id === Number(req.params.id)
    );

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    users = users.filter(
        u => u.id !== Number(req.params.id)
    );

    res.status(200).json({
        message: "User deleted successfully"
    });
});

// Export app for Supertest
export { app };

// Start server only when executed directly
if (process.argv[1] &&
    import.meta.url === new URL(`file://${process.argv[1]}`).href) {
    app.listen(process.env.PORT, () => {
        console.log("Server running on port 5000");
    });
}
