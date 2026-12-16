
// ACCESS HTML ELEMENTS

const saveButton = document.getElementById("saveBtn");
const notesInput = document.getElementById("notes");
const modeSelect = document.getElementById("studyMode");
const container = document.getElementById("savedNotes");
const searchInput = document.getElementById("searchNotes");
const recentNotes = document.getElementById("recentNotes");
const themeButton = document.getElementById("themeBtn");
const newNoteButton = document.getElementById("newNoteBtn");

let allNotes = [];

const modeLabels = {
    summary: "Summary",
    simple: "Simple Explanation",
    revision: "Exam Revision",
    flashcards: "Flashcards",
    quiz: "Practice Quiz"
};


// WORD COUNT

function countWords(text) {
    return text.trim()
        ? text.trim().split(/\s+/).length
        : 0;
}

function updateWordCount() {

    document.getElementById("wordCount").textContent =
        countWords(notesInput.value) + " words";
}

notesInput.addEventListener("input", updateWordCount);


// STATUS MESSAGES

function showStatus(message, isError = false) {

    const status = document.getElementById("statusMessage");

    status.textContent = message;
    status.classList.toggle("error", isError);
}


// API REQUEST HELPER

async function requestAPI(url, options = {}) {

    const response = await fetch(url, options);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Request failed."
        );
    }

    return data;
}


// GENERATE AI CONTENT

saveButton.addEventListener("click", async function () {

    const notes = notesInput.value.trim();
    const mode = modeSelect.value;

    if (!notes) {
        showStatus("Please enter study material.", true);
        notesInput.focus();
        return;
    }

    saveButton.disabled = true;
    notesInput.disabled = true;
    modeSelect.disabled = true;
    newNoteButton.disabled = true;

    saveButton.innerHTML =
        '<span class="spinner"></span>Generating...';

    showStatus("Preparing your study material...");

    try {

        const savedNote = await requestAPI("/api/notes", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                notes,
                mode
            })
        });

        notesInput.value = "";
        searchInput.value = "";

        updateWordCount();

        await loadNotes();

        showStatus("Your study note has been saved.");

        const newCard = document.getElementById(
            "note-" + savedNote._id
        );

        if (newCard) {

            newCard.scrollIntoView({
                behavior: "smooth"
            });
        }

    } catch (error) {

        showStatus(error.message, true);

    } finally {

        saveButton.disabled = false;
        notesInput.disabled = false;
        modeSelect.disabled = false;
        newNoteButton.disabled = false;

        saveButton.textContent = "Generate ↗";
    }
});


// LOAD SAVED NOTES

async function loadNotes() {

    allNotes = await requestAPI("/api/notes");

    if (!Array.isArray(allNotes)) {
        throw new Error("Invalid database response.");
    }

    renderNotes();
    renderRecentNotes();
}


// DISPLAY NOTE CARDS

function renderNotes() {

    const search = searchInput.value.toLowerCase().trim();

    const filteredNotes = allNotes.filter(note => {

        const content = [
            note.topic,
            note.notes,
            note.summary
        ].join(" ").toLowerCase();

        return content.includes(search);
    });

    container.textContent = "";

    document.getElementById("noteCount").textContent =
        filteredNotes.length + " notes";

    if (filteredNotes.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-state";

        empty.textContent = search
            ? "No matching notes found."
            : "Your library is empty. Create your first note.";

        container.appendChild(empty);

        return;
    }

    filteredNotes.forEach(note => {

        // CREATE CARD

        const card = document.createElement("article");

        card.className = "note-card";
        card.id = "note-" + note._id;


        // STUDY MODE

        const mode = document.createElement("div");

        mode.className = "note-mode";

        mode.textContent =
            modeLabels[note.mode] || "Summary";


        // NOTE TITLE

        const title = document.createElement("h3");

        title.textContent =
            note.topic || "Untitled Note";


        // AI GENERATED CONTENT

        const summary = document.createElement("div");

        summary.className = "ai-summary";

        summary.textContent =
            note.summary || "Summary not available.";


        // ORIGINAL STUDY MATERIAL

        const details = document.createElement("details");

        const detailsTitle = document.createElement("summary");

        detailsTitle.textContent =
            "View original study material";

        const original = document.createElement("p");

        original.className = "original-notes";
        original.textContent = note.notes || "";

        details.append(detailsTitle, original);


        // SMART COMPRESSION

        const originalCount = countWords(note.notes || "");
        const summaryCount = countWords(note.summary || "");

        const stats = document.createElement("span");

        stats.className = "note-stats";

        if (
            originalCount > 0 &&
            summaryCount > 0 &&
            summaryCount < originalCount
        ) {

            const reduction = Math.round(
                (1 - summaryCount / originalCount) * 100
            );

            stats.textContent =
                reduction + "% fewer words · " +
                summaryCount + " words";

        } else {

            stats.textContent =
                summaryCount + " generated words";
        }


        // COPY BUTTON

        const copyButton = document.createElement("button");

        copyButton.className = "action-btn";
        copyButton.textContent = "Copy";

        copyButton.addEventListener("click", async function () {

            try {

                await navigator.clipboard.writeText(
                    note.summary || ""
                );

                copyButton.textContent = "Copied!";

                setTimeout(() => {
                    copyButton.textContent = "Copy";
                }, 1500);

            } catch (error) {

                alert("Unable to copy. Please copy manually.");
            }
        });


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async function () {

            const confirmed = confirm(
                "Delete this study note?"
            );

            if (!confirmed) return;

            deleteButton.disabled = true;

            try {

                await requestAPI(
                    "/api/notes/" + note._id,
                    {
                        method: "DELETE"
                    }
                );

                await loadNotes();

            } catch (error) {

                alert(error.message);

            } finally {

                deleteButton.disabled = false;
            }
        });


        // CARD FOOTER

        const actions = document.createElement("div");

        actions.className = "note-actions";

        actions.append(
            copyButton,
            deleteButton
        );

        const footer = document.createElement("div");

        footer.className = "note-footer";

        footer.append(
            stats,
            actions
        );


        // DISPLAY COMPLETE CARD

        card.append(
            mode,
            title,
            summary,
            details,
            footer
        );

        container.appendChild(card);
    });
}


// RECENT NOTES HISTORY

function renderRecentNotes() {

    recentNotes.textContent = "";

    allNotes.slice(0, 8).forEach(note => {

        const item = document.createElement("button");

        item.className = "recent-item";

        item.textContent =
            note.topic || "Untitled Note";

        item.title = item.textContent;

        item.addEventListener("click", function () {

            searchInput.value = "";

            renderNotes();

            const card = document.getElementById(
                "note-" + note._id
            );

            if (card) {

                card.scrollIntoView({
                    behavior: "smooth"
                });
            }
        });

        recentNotes.appendChild(item);
    });
}


// SEARCH

searchInput.addEventListener("input", renderNotes);


// NEW NOTE BUTTON

newNoteButton.addEventListener("click", function () {

    notesInput.value = "";

    updateWordCount();

    showStatus("");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    notesInput.focus({
        preventScroll: true
    });
});


// DARK AND LIGHT MODE

function applyTheme(theme) {

    const isDark = theme === "dark";

    document.body.classList.toggle("dark", isDark);

    themeButton.textContent = isDark ? "☀" : "☾";

    themeButton.setAttribute(
        "aria-label",
        isDark
            ? "Switch to light mode"
            : "Switch to dark mode"
    );
}

const savedTheme = localStorage.getItem("theme") || "dark";

applyTheme(savedTheme);

themeButton.addEventListener("click", function () {

    const isDark =
        document.body.classList.contains("dark");

    const newTheme = isDark ? "light" : "dark";

    localStorage.setItem("theme", newTheme);

    applyTheme(newTheme);
});


// INITIALIZE APPLICATION

updateWordCount();

loadNotes().catch(error => {

    showStatus(error.message, true);

    container.textContent =
        "Unable to load saved notes. Please refresh.";
});
