# Front split trainer

Static web app, no build step. Two 7-week front split plans with a spoken, timed guide and a daily check-in.

- `plans.js`: exercises, poses, doses and the week-by-week schedule. Edit this to change the plans.
- `app.js`: timer, speech, check-in and progress.

On first use the app asks for a route, or runs the two nerve tests to suggest one, and saves the choice on the device. The plan moves on by one day for each day with a check-in, not by calendar date. Check-ins are stored in the browser (`localStorage`). Use Settings to save or load a backup.
Run locally with `npx serve`. GitHub Pages serves the `main` branch root.
