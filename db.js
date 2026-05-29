// backend/db.js

const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "", // XAMPP default is empty
    database: "safepass_db"
});

// Connect to MySQL
db.connect((err) => {
    if (err) {
        console.log("❌ Database connection failed:");
        console.log(err);
    } else {
        console.log("✅ MySQL Connected Successfully");
    }
});

module.exports = db;