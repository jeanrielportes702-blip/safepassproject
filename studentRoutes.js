// backend/routes/studentRoutes.js

const express = require("express");
const router = express.Router();
const db = require("../db");

// ==========================
// ADD STUDENT
// ==========================
router.post("/", (req, res) => {
    const { student_id, name, course, year_level } = req.body;

    if (!student_id || !name || !course || !year_level) {
        return res.status(400).json({ message: "Missing fields" });
    }

    db.query(
        `INSERT INTO students (student_id, name, course, year_level)
         VALUES (?, ?, ?, ?)`,
        [student_id, name, course, year_level],
        (err) => {
            if (err) {
                return res.status(500).json({ message: "Error adding student", err });
            }

            res.json({ message: "Student added successfully" });
        }
    );
});

// ==========================
// GET ALL STUDENTS
// ==========================
router.get("/", (req, res) => {
    db.query("SELECT * FROM students", (err, results) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.json(results);
    });
});

// ==========================
// DELETE STUDENT
// ==========================
router.delete("/:id", (req, res) => {
    const studentId = req.params.id;

    db.query(
        "DELETE FROM students WHERE student_id = ?",
        [studentId],
        (err) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json({ message: "Student deleted successfully" });
        }
    );
});

module.exports = router;