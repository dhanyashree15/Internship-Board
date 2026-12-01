const express = require("express");
const Database = require("better-sqlite3");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());

// JSON middleware
app.use(express.json({ limit: "10kb" }));
// Request logging middleware
app.use((req, res, next) => {
    const startTime = Date.now();

    res.on("finish", () => {
        console.log("REQUEST:", req.method, req.originalUrl);
        console.log("STATUS:", res.statusCode);
        console.log("TIME:", Date.now() - startTime, "ms");
    });

    next();
});

// Static files
app.use(express.static(path.join(__dirname, "public")));

// Rate limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", apiLimiter);

// Database connection
const db = new Database(
    path.join(__dirname, "internships.db")
);

db.pragma("foreign_keys = ON");

// Create internships table
db.exec(`
    CREATE TABLE IF NOT EXISTS internships (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        location TEXT NOT NULL,
        type TEXT NOT NULL,
        description TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Open'
    )
`);

// Create applications table
db.exec(`
    CREATE TABLE IF NOT EXISTS applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        applicant_name TEXT NOT NULL,
        email TEXT NOT NULL,
        internship_id INTEGER NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (internship_id)
        REFERENCES internships(id)
    )
`);

// Insert sample internships if database is empty
const internshipCount = db
    .prepare("SELECT COUNT(*) AS count FROM internships")
    .get();

if (internshipCount.count === 0) {
    const insert = db.prepare(`
        INSERT INTO internships
        (title, company, location, type, description, status)
        VALUES (?, ?, ?, ?, ?, ?)
    `);

    const internships = [
        [
            "Web Developer Intern",
            "Tech Solutions",
            "Coimbatore",
            "Remote",
            "Frontend development internship",
            "Open"
        ],
        [
            "Python Developer Intern",
            "Code Labs",
            "Chennai",
            "On-site",
            "Python programming internship",
            "Open"
        ],
        [
            "Java Developer Intern",
            "Digital Systems",
            "Bangalore",
            "Hybrid",
            "Java application development",
            "Open"
        ],
        [
            "Data Analyst Intern",
            "Data World",
            "Coimbatore",
            "Remote",
            "Data analysis and visualization",
            "Open"
        ],
        [
            "UI/UX Designer Intern",
            "Creative Studio",
            "Chennai",
            "On-site",
            "UI and UX design internship",
            "Open"
        ],
        [
            "AI Intern",
            "Future Tech",
            "Bangalore",
            "Hybrid",
            "Artificial intelligence internship",
            "Open"
        ]
    ];

    const insertMany = db.transaction((records) => {
        for (const record of records) {
            insert.run(...record);
        }
    });

    insertMany(internships);
}

// Input validation helper
function isValidText(value) {
    return typeof value === "string" && value.trim().length > 0;
}
// Health check route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Internship Board API is healthy",
        timestamp: new Date().toISOString()
    });
});

// Homepage route
app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

// GET all internships with pagination
app.get("/api/internships", (req, res) => {
    const page = Number.parseInt(req.query.page) || 1;
    const limit = Number.parseInt(req.query.limit) || 5;

    if (page < 1 || limit < 1 || limit > 100) {
        return res.status(400).json({
            success: false,
            message: "Invalid page or limit"
        });
    }

    const offset = (page - 1) * limit;

    const total = db
        .prepare("SELECT COUNT(*) AS count FROM internships")
        .get().count;

    const data = db.prepare(`
        SELECT * FROM internships
        ORDER BY id
        LIMIT ? OFFSET ?
    `).all(limit, offset);

    res.json({
        success: true,
        page,
        limit,
        total,
        data
    });
});

// GET internship by ID
app.get("/api/internships/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            message: "Invalid internship ID"
        });
    }

    const internship = db
        .prepare("SELECT * FROM internships WHERE id = ?")
        .get(id);

    if (!internship) {
        return res.status(404).json({
            success: false,
            message: "Internship not found"
        });
    }

    res.json({
        success: true,
        data: internship
    });
});

// POST create internship
app.post("/api/internships", (req, res) => {
    const {
        title,
        company,
        location,
        type,
        description
    } = req.body;

    if (
        !isValidText(title) ||
        !isValidText(company) ||
        !isValidText(location) ||
        !isValidText(type) ||
        !isValidText(description)
    ) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    const result = db.prepare(`
        INSERT INTO internships
        (title, company, location, type, description, status)
        VALUES (?, ?, ?, ?, ?, 'Open')
    `).run(
        title.trim(),
        company.trim(),
        location.trim(),
        type.trim(),
        description.trim()
    );

    res.status(201).json({
        success: true,
        message: "Internship created successfully",
        id: result.lastInsertRowid
    });
});

// PUT update internship
app.put("/api/internships/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            message: "Invalid internship ID"
        });
    }

    const {
        title,
        company,
        location,
        type,
        description,
        status
    } = req.body;

    if (
        !isValidText(title) ||
        !isValidText(company) ||
        !isValidText(location) ||
        !isValidText(type) ||
        !isValidText(description) ||
        !["Open", "Closed"].includes(status)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid or missing fields"
        });
    }

    const result = db.prepare(`
        UPDATE internships
        SET title = ?,
            company = ?,
            location = ?,
            type = ?,
            description = ?,
            status = ?
        WHERE id = ?
    `).run(
        title.trim(),
        company.trim(),
        location.trim(),
        type.trim(),
        description.trim(),
        status,
        id
    );

    if (result.changes === 0) {
        return res.status(404).json({
            success: false,
            message: "Internship not found"
        });
    }

    res.json({
        success: true,
        message: "Internship updated successfully"
    });
});

// DELETE internship
app.delete("/api/internships/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            message: "Invalid internship ID"
        });
    }

    const internship = db
        .prepare("SELECT id FROM internships WHERE id = ?")
        .get(id);

    if (!internship) {
        return res.status(404).json({
            success: false,
            message: "Internship not found"
        });
    }

    const applications = db
        .prepare("SELECT COUNT(*) AS count FROM applications WHERE internship_id = ?")
        .get(id).count;

    if (applications > 0) {
        return res.status(409).json({
            success: false,
            message: "Cannot delete internship with existing applications"
        });
    }

    db.prepare("DELETE FROM internships WHERE id = ?").run(id);

    res.json({
        success: true,
        message: "Internship deleted successfully"
    });
});

// POST submit application
app.post("/api/applications", (req, res) => {
    console.log("APPLICATION ROUTE WORKING"); 
    
     const {
    applicant_name,
    email,
    internship_id,
    message
} = req.body;
     
    if (
        !isValidText(applicant_name) ||
        !isValidText(email) ||
        !isValidText(message) ||
        !Number.isInteger(Number(internship_id)) ||
        Number(internship_id) < 1
    ) {
        return res.status(400).json({
            success: false,
            message: "All fields are required and must be valid"
        });
    }

    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!validEmail.test(email.trim())) {
        return res.status(400).json({
            success: false,
            message: "Invalid email address"
        });
    }

    const internship = db
        .prepare("SELECT id FROM internships WHERE id = ?")
        .get(Number(internship_id));

    if (!internship) {
        return res.status(404).json({
            success: false,
            message: "Internship not found"
        });
    }

    const result = db.prepare(`
        INSERT INTO applications
        (applicant_name, email, internship_id, message)
        VALUES (?, ?, ?, ?)
    `).run(
        applicant_name.trim(),
        email.trim(),
        Number(internship_id),
        message.trim()
    );

    res.status(201).json({
        success: true,
        message: "Application submitted successfully",
        application_id: result.lastInsertRowid
    });
});
// GET all applications - Restricted for security
app.get("/api/applications", (req, res) => {
    return res.status(403).json({
        success: false,
        message: "Access denied. Application records are private."
    });
});

// 404 route
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err);

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON format"
        });
    }

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// Start server
if (require.main === module) {
    console.log("INTERNSHIP BOARD SERVER STARTED");

    const server = app.listen(PORT, () => {
        console.log("Server running on port " + PORT);
    });
}

module.exports = app;