// ----------------- CONFIG & UTILS ----------------
const STORAGE_PREFIX = "safepass_";

// Prevent collision with other apps
const get = (k) =>
    JSON.parse(localStorage.getItem(STORAGE_PREFIX + k)) ||
    (k === "attendance" ? [] : {});

const set = (k, v) =>
    localStorage.setItem(STORAGE_PREFIX + k, JSON.stringify(v));

// ----------------- AUTHENTICATION ----------------
function adminSignup() {
    const user = document.getElementById("adminUser").value.trim();
    const pass = document.getElementById("adminPass").value.trim();

    if (!user || !pass) {
        return alert("Please enter both username and password.");
    }

    let admins = get("admins");

    if (admins[user]) {
        return alert("Username already exists.");
    }

    admins[user] = pass;
    set("admins", admins);

    alert("Admin registered! You can now login.");
}

function adminLogin() {
    const user = document.getElementById("adminUser").value.trim();
    const pass = document.getElementById("adminPass").value.trim();

    let admins = get("admins");

    if (admins[user] && admins[user] === pass) {
        document.getElementById("authCard").classList.add("hidden");
        document.getElementById("adminPanel").classList.remove("hidden");

        initSystem();
    } else {
        alert("Invalid Credentials");
    }
}

function logoutAdmin() {
    location.reload();
}

// ----------------- SYSTEM LOGIC ----------------
let students = {};
let attendanceLogs = [];
let html5QrcodeScanner = null;

function initSystem() {
    students = get("students");
    attendanceLogs = get("attendance");

    loadStudentsTable();
    loadAttendanceTable();
    startScanner();
}

// ----------------- STUDENT MANAGEMENT ----------------
function addStudent() {
    const name = document.getElementById("name").value.trim();
    const idno = document.getElementById("idno").value.trim();
    const course = document.getElementById("course").value.trim();
    const year = document.getElementById("year").value.trim();

    // Validation
    if (!name || !idno || !course || !year) {
        return alert("Fill all fields.");
    }

    // Prevent invalid QR separator
    if (
        name.includes("|") ||
        idno.includes("|") ||
        course.includes("|")
    ) {
        return alert("Inputs cannot contain the '|' symbol.");
    }

    if (students[idno]) {
        return alert("Student ID already exists.");
    }

    // Save student
    students[idno] = {
        name,
        course,
        year
    };

    set("students", students);

    // Generate QR preview
    generateQRPreview(name, idno, course);

    loadStudentsTable();

    alert("Student Added.");
}

function generateQRPreview(name, id, course) {
    const box = document.getElementById("generatedQrBox");
    const canvas = document.getElementById("qrcode");
    const txt = document.getElementById("generatedName");

    box.classList.remove("hidden");

    txt.innerText = `${name} (${id})`;

    // QR stores only ID
    const qrString = `SafePass|${id}`;

    QRCode.toCanvas(canvas, qrString, { width: 200 }, (err) => {
        if (err) {
            console.error(err);
        }
    });
}

function loadStudentsTable() {
    const tbody = document.querySelector("#studentsTable tbody");

    tbody.innerHTML = "";

    Object.keys(students).forEach((id) => {
        const s = students[id];

        const row = `
            <tr>
                <td>${id}</td>
                <td>${s.name}</td>
                <td>${s.course}</td>
                <td>
                    <button onclick="printStudentQR('${id}')">
                        Print QR
                    </button>
                </td>
            </tr>
        `;

        tbody.insertAdjacentHTML("beforeend", row);
    });
}

// ----------------- PRINTING LOGIC ----------------
function printStudentQR(id) {
    const s = students[id];

    const canvas = document.createElement("canvas");

    const qrData = `SafePass|${id}`;

    QRCode.toCanvas(
        canvas,
        qrData,
        {
            width: 300,
            margin: 2
        },
        (err) => {
            if (err) {
                return alert("Error generating QR");
            }

            const imgUrl = canvas.toDataURL("image/png");

            const win = window.open("", "", "width=600,height=600");

            win.document.write(`
                <html>
                <head>
                    <title>Print QR - ${s.name}</title>
                </head>

                <body style="text-align:center; font-family:sans-serif; padding-top:50px;">
                    <h2 style="margin-bottom:5px;">
                        ${s.name}
                    </h2>

                    <p style="margin-top:0;">
                        ${s.course} - ${id}
                    </p>

                    <img 
                        src="${imgUrl}" 
                        style="border:1px solid #ccc; padding:10px;"
                        onload="window.print(); window.close();"
                    />

                    <p>
                        <em>System generated QR</em>
                    </p>
                </body>
                </html>
            `);

            win.document.close();
        }
    );
}

// ----------------- SCANNER LOGIC ----------------
function startScanner() {
    if (html5QrcodeScanner) {
        return;
    }

    html5QrcodeScanner = new Html5QrcodeScanner(
        "reader",
        {
            fps: 10,
            qrbox: 250
        }
    );

    function onScanSuccess(decodedText) {

        // Validate QR format
        const parts = decodedText.split("|");

        if (parts.length < 2 || parts[0] !== "SafePass") {

            document.getElementById("scanStatus").innerText =
                "Invalid QR Code format.";

            document.getElementById("scanStatus").style.color = "red";

            return;
        }

        const id = parts[1];

        const student = students[id];

        // Check student exists
        if (!student) {

            document.getElementById("scanStatus").innerText =
                `Unknown ID: ${id}`;

            document.getElementById("scanStatus").style.color = "red";

            return;
        }

        // Duplicate check
        const today = new Date().toDateString();

        const alreadyScanned = attendanceLogs.some((log) =>
            log.id === id &&
            new Date(log.rawTime).toDateString() === today
        );

        if (alreadyScanned) {

            document.getElementById("scanStatus").innerText =
                `Already scanned today: ${student.name}`;

            document.getElementById("scanStatus").style.color = "orange";

            return;
        }

        // Save attendance
        const newLog = {
            id: id,
            name: student.name,
            course: student.course,
            rawTime: new Date().toISOString(),
            displayTime: new Date().toLocaleString()
        };

        attendanceLogs.unshift(newLog);

        set("attendance", attendanceLogs);

        document.getElementById("scanStatus").innerText =
            `Success: ${student.name}`;

        document.getElementById("scanStatus").style.color = "green";

        loadAttendanceTable();
    }

    html5QrcodeScanner.render(onScanSuccess);
}

// ----------------- ATTENDANCE TABLE ----------------
function loadAttendanceTable() {
    const tbody = document.querySelector("#attendanceTable tbody");

    tbody.innerHTML = "";

    attendanceLogs.slice(0, 50).forEach((log) => {

        const row = `
            <tr>
                <td>${log.displayTime}</td>
                <td>${log.id}</td>
                <td>${log.name}</td>
                <td>${log.course}</td>
                <td style="color:green; font-weight:bold;">
                    Present
                </td>
            </tr>
        `;

        tbody.insertAdjacentHTML("beforeend", row);
    });
}

// ----------------- CLEAR LOGS ----------------
function clearLogs() {

    if (confirm("Are you sure you want to clear all attendance history?")) {

        attendanceLogs = [];

        set("attendance", []);

        loadAttendanceTable();
    }
}