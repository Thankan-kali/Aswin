# Notes & Reminders

A small browser-based notes app that lets you type notes, pick a reminder date and time, and keep notes saved in local browser storage.

## Features

- Add note text with a required reminder time.
- Save notes in `localStorage`, so they remain after refreshing the page.
- Sort notes by reminder time.
- Mark reminders as upcoming, due, or sent.
- Optionally enable browser notifications for due reminders.

## Run locally

Open `index.html` in a browser, or serve the folder with a simple static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Test

```bash
npm test
```
