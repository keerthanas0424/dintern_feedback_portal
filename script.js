const form = document.getElementById("feedbackForm");
const feedbackList = document.getElementById("feedbackList");
const averageRating = document.getElementById("averageRating");

const API_URL = "http://localhost:3000/api/feedback";

async function loadFeedback() {
    try {
        const response = await fetch(API_URL);
        const feedback = await response.json();

        feedbackList.innerHTML = "";
        const subjectFilter = document.getElementById("subjectFilter").value.toLowerCase();

const filteredFeedback = feedback.filter(item =>
    item.subject.toLowerCase().includes(subjectFilter)
);

        if (filteredFeedback.length === 0) {
            feedbackList.innerHTML = "<p>No feedback submitted yet.</p>";
        }

        let totalRating = 0;

        filteredFeedback.forEach(item => {
            totalRating += item.rating;

            const card = document.createElement("div");
            card.className = "feedback-card";

            card.innerHTML = `
                <h3>${escapeHTML(item.studentName)}</h3>
                <p>Subject: ${escapeHTML(item.subject)}</p>
                <p>Rating: ${item.rating}/5</p>
                <p>${escapeHTML(item.comments)}</p>
                <button onclick="editFeedback(${item.id})">Edit</button>
                <button onclick="deleteFeedback(${item.id})">Delete</button>
            `;

            feedbackList.appendChild(card);
        });

        const average = filteredFeedback.length
            ? (totalRating / feedback.length).toFixed(1)
            : 0;

        averageRating.textContent = "Average Rating: " + average;

    } catch (error) {
        feedbackList.textContent = "Unable to load feedback. Please check the server.";
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const feedback = {
        studentName: document.getElementById("studentName").value.trim(),
        subject: document.getElementById("subject").value.trim(),
        rating: Number(document.getElementById("rating").value),
        comments: document.getElementById("comments").value.trim()
    };

    if (!feedback.studentName || !feedback.subject ||
        !feedback.rating || !feedback.comments) {
        alert("Please fill all the fields.");
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(feedback)
        });

        if (!response.ok) throw new Error("Submission failed");

        alert("Feedback submitted successfully!");
        form.reset();
        loadFeedback();

    } catch (error) {
        alert("Unable to submit feedback. Please check the server.");
    }
});

async function deleteFeedback(id) {
    if (!confirm("Are you sure you want to delete this feedback?")) return;

    const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    if (response.ok) loadFeedback();
    else alert("Unable to delete feedback.");
}

async function editFeedback(id) {
    const response = await fetch(API_URL);
    const feedback = await response.json();
    const item = feedback.find(entry => entry.id === id);

    if (!item) return;

    const studentName = prompt("Student Name:", item.studentName);
    if (studentName === null) return;

    const subject = prompt("Subject:", item.subject);
    if (subject === null) return;

    const rating = prompt("Rating (1-5):", item.rating);
    if (rating === null) return;

    const comments = prompt("Comments:", item.comments);
    if (comments === null) return;

    if (!studentName.trim() || !subject.trim() ||
        !comments.trim() || !/^[1-5]$/.test(rating.trim())) {
        alert("Please enter valid details.");
        return;
    }

    const updated = {
        studentName: studentName.trim(),
        subject: subject.trim(),
        rating: Number(rating),
        comments: comments.trim()
    };

    const result = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
    });

    if (result.ok) loadFeedback();
    else alert("Unable to update feedback.");
}

loadFeedback();
document.getElementById("subjectFilter")
    .addEventListener("input", loadFeedback);