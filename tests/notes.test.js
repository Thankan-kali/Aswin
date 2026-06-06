const assert = require("node:assert/strict");
const { createNote, getReminderStatus, sortNotes } = require("../app");

const fixedNow = new Date("2026-06-06T10:00:00.000Z");

const note = createNote("  Call mom  ", "2026-06-06T12:30:00.000Z", fixedNow);
assert.equal(note.text, "Call mom");
assert.equal(note.reminderTime, "2026-06-06T12:30:00.000Z");
assert.equal(note.createdAt, fixedNow.toISOString());
assert.equal(note.notified, false);

assert.throws(() => createNote("   ", "2026-06-06T12:30:00.000Z", fixedNow), /note text/i);
assert.throws(() => createNote("Call mom", "not-a-date", fixedNow), /valid reminder/i);

const sorted = sortNotes([
  { reminderTime: "2026-06-07T09:00:00.000Z" },
  { reminderTime: "2026-06-06T09:00:00.000Z" }
]);
assert.equal(sorted[0].reminderTime, "2026-06-06T09:00:00.000Z");

assert.deepEqual(getReminderStatus({ reminderTime: "2026-06-06T09:00:00.000Z", notified: false }, fixedNow), {
  label: "Due now",
  className: "due"
});
assert.deepEqual(getReminderStatus({ reminderTime: "2026-06-06T11:00:00.000Z", notified: false }, fixedNow), {
  label: "Upcoming",
  className: "upcoming"
});
assert.deepEqual(getReminderStatus({ reminderTime: "2026-06-06T09:00:00.000Z", notified: true }, fixedNow), {
  label: "Reminder sent",
  className: "sent"
});

console.log("All notes tests passed.");
