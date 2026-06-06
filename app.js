(function () {
  const STORAGE_KEY = "notes-reminders:v1";
  const REMINDER_CHECK_INTERVAL_MS = 30000;

  function createNote(text, reminderTime, now = new Date()) {
    const trimmedText = String(text || "").trim();
    const reminderDate = new Date(reminderTime);

    if (!trimmedText) {
      throw new Error("Please enter note text.");
    }

    if (Number.isNaN(reminderDate.getTime())) {
      throw new Error("Please choose a valid reminder time.");
    }

    return {
      id: `${now.getTime()}-${Math.random().toString(36).slice(2)}`,
      text: trimmedText,
      reminderTime: reminderDate.toISOString(),
      createdAt: now.toISOString(),
      notified: false
    };
  }

  function sortNotes(notes) {
    return [...notes].sort((first, second) => new Date(first.reminderTime) - new Date(second.reminderTime));
  }

  function getReminderStatus(note, now = new Date()) {
    if (note.notified) {
      return { label: "Reminder sent", className: "sent" };
    }

    const reminderDate = new Date(note.reminderTime);
    if (reminderDate <= now) {
      return { label: "Due now", className: "due" };
    }

    return { label: "Upcoming", className: "upcoming" };
  }

  function formatReminderTime(isoDate, locale = undefined) {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date(isoDate));
  }

  function loadNotes() {
    const savedNotes = window.localStorage.getItem(STORAGE_KEY);
    return savedNotes ? JSON.parse(savedNotes) : [];
  }

  function saveNotes(notes) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }

  function initApp() {
    const form = document.querySelector("#note-form");
    const noteText = document.querySelector("#note-text");
    const reminderTime = document.querySelector("#reminder-time");
    const notesList = document.querySelector("#notes-list");
    const emptyState = document.querySelector("#empty-state");
    const template = document.querySelector("#note-template");
    const formMessage = document.querySelector("#form-message");
    const notificationButton = document.querySelector("#notification-button");

    let notes = sortNotes(loadNotes());

    function setMessage(message, isError = false) {
      formMessage.textContent = message;
      formMessage.style.color = isError ? "#dc2626" : "#15803d";
    }

    function persistAndRender() {
      notes = sortNotes(notes);
      saveNotes(notes);
      renderNotes();
    }

    function renderNotes() {
      notesList.innerHTML = "";
      emptyState.hidden = notes.length > 0;

      notes.forEach((note) => {
        const item = template.content.firstElementChild.cloneNode(true);
        const status = getReminderStatus(note);

        item.dataset.noteId = note.id;
        item.querySelector(".note-text").textContent = note.text;
        item.querySelector(".note-time").textContent = `Reminder: ${formatReminderTime(note.reminderTime)}`;

        const statusPill = item.querySelector(".status-pill");
        statusPill.textContent = status.label;
        statusPill.classList.add(status.className);

        item.querySelector(".delete-button").addEventListener("click", () => {
          notes = notes.filter((candidate) => candidate.id !== note.id);
          persistAndRender();
          setMessage("Note deleted.");
        });

        notesList.appendChild(item);
      });
    }

    function showBrowserNotification(note) {
      if (!("Notification" in window) || Notification.permission !== "granted") {
        return;
      }

      new Notification("Note reminder", {
        body: note.text,
        tag: note.id
      });
    }

    function checkReminders() {
      const now = new Date();
      let changed = false;

      notes = notes.map((note) => {
        if (!note.notified && new Date(note.reminderTime) <= now) {
          showBrowserNotification(note);
          changed = true;
          return { ...note, notified: true };
        }

        return note;
      });

      if (changed) {
        persistAndRender();
        setMessage("A reminder is due now.");
      } else {
        renderNotes();
      }
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      try {
        const note = createNote(noteText.value, reminderTime.value);
        notes = [...notes, note];
        persistAndRender();
        form.reset();
        setMessage("Note saved. We will mark it when the reminder time arrives.");
      } catch (error) {
        setMessage(error.message, true);
      }
    });

    notificationButton.addEventListener("click", async () => {
      if (!("Notification" in window)) {
        setMessage("This browser does not support notifications.", true);
        return;
      }

      const permission = await Notification.requestPermission();
      setMessage(permission === "granted" ? "Notifications enabled." : "Notifications were not enabled.", permission !== "granted");
    });

    renderNotes();
    checkReminders();
    window.setInterval(checkReminders, REMINDER_CHECK_INTERVAL_MS);
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", initApp);
  }

  if (typeof module !== "undefined") {
    module.exports = {
      createNote,
      formatReminderTime,
      getReminderStatus,
      sortNotes
    };
  }
})();
