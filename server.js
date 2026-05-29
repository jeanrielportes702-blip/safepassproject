// backend/server.js

const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Test Route
app.get("/", (req, res) => {
    res.send("🚀 SafePass Backend Server is Running");
});

// Example API Route - Get all users
app.get("/users", (req, res) => {
    const sql = "SELECT * FROM users";

    db.query(sql, (err, result) => {
        if (err) {
            console.log("❌ Error fetching users:", err);
            res.status(500).json({
                success: false,
                message: "Database query failed"
            });
        } else {
            res.json({
                success: true,
                data: result
            });
        }
    });
});

// Example API Route - Add user
app.post("/users", (req, res) => {
    const { username, password } = req.body;

    const sql = "INSERT INTO users (username, password) VALUES (?, ?)";

    db.query(sql, [username, password], (err, result) => {
        if (err) {
            console.log("❌ Error adding user:", err);
            res.status(500).json({
                success: false,
                message: "Failed to add user"
            });
        } else {
            res.json({
                success: true,
                message: "✅ User added successfully",
                userId: result.insertId
            });
        }
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});