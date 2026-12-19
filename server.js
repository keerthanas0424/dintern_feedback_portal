const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
const db = new Database("feedback.db");

app.use(cors());
app.use(express.json());

db.exec(`
    CREATE TABLE IF NOT EXISTS feedback (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        studentName TEXT NOT NULL,
        subject TEXT NOT NULL,
        rating INTEGER NOT NULL,
        comments TEXT NOT NULL
    )
`);

function validateFeedback(data) {
    return data &&
        typeof data.studentName === "string" &&
        data.studentName.trim() &&
        typeof data.subject === "string" &&
        data.subject.trim() &&
        Number.isInteger(data.rating) &&
        data.rating >= 1 &&
        data.rating <= 5 &&
        typeof data.comments === "string" &&
        data.comments.trim();
}

// Get all feedback
app.get("/api/feedback", (req, res) => {
    const feedback = db.prepare(
        "SELECT * FROM feedback ORDER BY id DESC"
    ).all();

    res.json(feedback);
});

// Submit feedback
app.post("/api/feedback", (req, res) => {
    if (!validateFeedback(req.body)) {
        return res.status(400).json({
            error: "Please enter valid feedback details."
        });
    }

    const { studentName, subject, rating, comments } = req.body;

    const result = db.prepare(`
        INSERT INTO feedback
        (studentName, subject, rating, comments)
        VALUES (?, ?, ?, ?)
    `).run(
        studentName.trim(),
        subject.trim(),
        rating,
        comments.trim()
    );

    res.status(201).json({
        message: "Feedback submitted successfully",
        id: result.lastInsertRowid
    });
});

// Update feedback
app.put("/api/feedback/:id", (req, res) => {
    if (!validateFeedback(req.body)) {
        return res.status(400).json({
            error: "Please enter valid feedback details."
        });
    }

    const { studentName, subject, rating, comments } = req.body;

    const result = db.prepare(`
        UPDATE feedback
        SET studentName = ?, subject = ?, rating = ?, comments = ?
        WHERE id = ?
    `).run(
        studentName.trim(),
        subject.trim(),
        rating,
        comments.trim(),
        req.params.id
    );

    if (result.changes === 0) {
        return res.status(404).json({ error: "Feedback not found" });
    }

    res.json({ message: "Feedback updated successfully" });
});

// Delete feedback
app.delete("/api/feedback/:id", (req, res) => {
    const result = db.prepare(
        "DELETE FROM feedback WHERE id = ?"
    ).run(req.params.id);

    if (result.changes === 0) {
        return res.status(404).json({ error: "Feedback not found" });
    }

    res.json({ message: "Feedback deleted successfully" });
});

app.listen(3000, () => {
    console.log("Feedback server running at http://localhost:3000");
});