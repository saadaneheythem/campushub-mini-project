# CampusHub - Web Development Mini-Project

CampusHub is a responsive university event-discovery prototype. Students can browse, search, filter, open event details, and register for an event. Student-club organizers can switch to the organizer workspace, publish events, and delete events they created.

## Built with

- HTML5
- CSS3 (responsive layout and mobile navigation)
- Vanilla JavaScript
- Browser `localStorage` for demo persistence

No framework, backend, database, or build step is required.

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser. For the most consistent local testing, run a simple local server from the project folder:

   ```bash
   python -m http.server 8000
   ```

3. Visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a **public** GitHub repository named `campushub-mini-project` (or another available name).
2. Upload `index.html`, `style.css`, `script.js`, `README.md`, `design-document.pdf`, and `use-case-diagram.svg` to the repository root.
3. Open **Settings → Pages** in the repository.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then save.
6. Wait for GitHub Pages to finish publishing. The website URL will normally be:

   `https://YOUR-USERNAME.github.io/campushub-mini-project/`

7. Open the URL in a private/incognito window to confirm it is publicly accessible.

## Prototype notes and limitations

- Event registrations and organizer-created events are stored in the current browser's `localStorage`.
- This is a front-end simulation for the course prototype. It does not provide real authentication, shared multi-user data, email notifications, or server-side validation.
- The four starter events are sample data. All dates and locations are illustrative.
- Google Fonts are loaded from Google Fonts when an internet connection is available; the layout falls back to system sans-serif fonts.

## Deliverables

- `design-document.pdf` - idea description, actors, functional requirements, and use case diagram.
- `use-case-diagram.svg` - standalone copy of the use case diagram.
- Website source files: `index.html`, `style.css`, and `script.js`.

## Before submission

- Replace the blank student-name field on page 1 of `design-document.pdf` if your instructor requires names.
- Confirm that the repository visibility is **Public**.
- Test the published website link in a private/incognito browser window.
- Submit the PDF, repository URL, and GitHub Pages URL in Google Classroom.
