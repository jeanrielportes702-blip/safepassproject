// backend/routes/attendanceRoutes.js

const express = require("express");
const router = express.Router();
const db = require("../db");

// ==========================
// MARK ATTENDANCE (QR SCAN)
// ==========================
router.post("/", (req, res) => {
    const { student_id } = req.body;

    if (!student_id) {
        return res.status(400).json({ message: "Missing student ID" });
    }

    // Check if student exists
    db.query(
        "SELECT * FROM students WHERE student_id = ?",
        [student_id],
        (err, results) => {
            if (err) return res.status(500).json(err);

            if (results.length === 0) {
                return res.status(404).json({ message: "Student not found" });
            }

            // Insert attendance
            db.query(
                "INSERT INTO attendance (student_id) VALUES (?)",
                [student_id],
                (err2) => {
                    if (err2) {
                        return res.status(500).json(err2);
                    }

                    res.json({
                        message: "Attendance recorded successfully"
                    });
                }
            );
        }
    );
});

// ==========================
// GET ATTENDANCE LOGS
// ==========================
router.get("/", (req, res) => {
    const query = `
        SELECT 
            a.time_in,
            s.student_id,
            s.name,
            s.course
        FROM attendance a
        JOIN students s ON a.student_id = s.student_id
        ORDER BY a.time_in DESC
    `;

    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.json(results);
    });
});

// ==========================
// CLEAR ATTENDANCE LOGS
// ==========================
router.delete("/clear", (req, res) => {
    db.query("DELETE FROM attendance", (err) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.json({ message: "Attendance cleared" });
    });
});

module.exports = router;