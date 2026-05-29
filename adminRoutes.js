// backend/routes/adminRoutes.js

const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcryptjs");

// ==========================
// ADMIN SIGNUP
// ==========================
router.post("/signup", async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Missing fields" });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            "INSERT INTO admins (username, password) VALUES (?, ?)",
            [username, hashedPassword],
            (err) => {
                if (err) {
                    return res.status(500).json({ message: "Error creating admin", err });
                }

                res.json({ message: "Admin created successfully" });
            }
        );
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// ==========================
// ADMIN LOGIN
// ==========================
router.post("/login", (req, res) => {
    const { username, password } = req.body;

    db.query(
        "SELECT * FROM admins WHERE username = ?",
        [username],
        async (err, results) => {
            if (err) return res.status(500).json(err);

            if (results.length === 0) {
                return res.status(401).json({ message: "Invalid credentials" });
            }

            const admin = results[0];

            const isMatch = await bcrypt.compare(password, admin.password);

            if (!isMatch) {
                return res.status(401).json({ message: "Invalid credentials" });
            }

            res.json({ message: "Login successful" });
        }
    );
});

module.exports = router;