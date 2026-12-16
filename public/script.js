
const saveButton = document.getElementById("saveBtn");

saveButton.addEventListener("click", function () {

    let topic = document.getElementById("topic").value;
    let notes = document.getElementById("notes").value;
saveButton.textContent = "Generating AI Summary...";
saveButton.disabled = true;
    fetch("/api/notes", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ topic, notes })
    })
    .then(response => response.json())
    .then(data => {
    loadNotes();
})
.catch(error => {
    alert("Something went wrong");
})
.finally(() => {
    saveButton.textContent = "Summarize & Save";
    saveButton.disabled = false;
});

});

function loadNotes() {
    fetch("/api/notes")
        .then(response => response.json())
        .then(data => {
            const container = document.getElementById("savedNotes");
            container.textContent = "";

            data.forEach(note => {
                const p = document.createElement("p");
                p.textContent = note.topic + ": " + note.notes;
                container.appendChild(p);
                const deleteButton = document.createElement("button");

deleteButton.textContent = "Delete";

deleteButton.addEventListener("click", function () {
    fetch("/api/notes/" + note._id, {
        method: "DELETE"
    })
    .then(response => {
        if (!response.ok) {
            throw new Error("Delete failed");
        }
        loadNotes();
    })
    .catch(error => alert(error.message));
});
const summary = document.createElement("p");

summary.textContent = "AI Summary: " +
    (note.summary || "Summary not available");

summary.style.whiteSpace = "pre-wrap";

container.appendChild(summary);
container.appendChild(deleteButton);
            });
        });
}

loadNotes();
