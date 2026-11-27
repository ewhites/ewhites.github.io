# Ethan White — personal site

Plain HTML/CSS/JS. No build step, no frameworks.

## Files
- `index.html` — Home
- `blog.html` — Blog list
- `resume.html` — Resume
- `consulting.html` — Polyhex: free AI help for nonprofits, with the case-study carousel
- `consulting-request.html` — "I want your help" project form (emails you)
- `consulting-volunteer.html` — "I'm interested in helping" volunteer form (emails you)
- `posts/how-to-learn-physics.html` — "How to learn physics" post (its diagram is drawn by Mermaid, loaded from cdn.jsdelivr.net)
- `posts/_template.html` — Copy this to start a new post (files starting with `_` are not published by GitHub Pages)
- `assets/style.css` — All styling, colors at the top
- `assets/backend.js` — Comments and the two consulting forms (talks to the `site-api` backend)
- `assets/consulting.js` — Case-study carousel. Add a case study by adding an entry to `CASE_STUDIES` at the top
- `assets/og-image.png` — Link preview card (shows when the site is shared on LinkedIn, Slack, iMessage)
- `assets/covers/` — Textbook covers for the physics post
- `assets/logos/` — Organization logos on the Resume page
- `assets/icons/` — Email, LinkedIn, and GitHub icons in the footer
- `ethan-white-resume.pdf` — Linked from the Download PDF button

## Put it online (GitHub Pages, free)
1. On GitHub, create a new **public** repository named exactly `ewhites.github.io`.
2. Click **Add file → Upload files**, drag in everything in this folder (keep the `assets` and `posts` folders), and commit.
3. Go to **Settings → Pages**. Under "Build and deployment", set Source to **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
4. After a minute or two, the site is live at **https://ewhites.github.io**.

## Add a blog post
1. Copy `posts/_template.html` to `posts/your-post-name.html` and fill in everything marked `CHANGE ME`.
2. In `blog.html`, copy one `<li>` block and paste it at the top of the list. Change the date, tag, link, title, and summary.
3. Do the same in the "Latest writing" list on `index.html`.
4. Upload the changed files to GitHub. The site updates in about a minute.

Tags and their colors: `physics` (blue), `project` (green), `paper` (red), `note` (yellow).

## Comments and consulting forms

These run on a small free backend in a separate folder, `site-api` (a Cloudflare Worker). Its README has the one-time setup.

- **Consulting forms** (`consulting-request.html`, `consulting-volunteer.html`): each submission is emailed to you. Hit Reply to answer the person. To add or rename a question, change the form page *and* the `FORMS` list in `site-api/src/index.js` (the backend ignores fields it doesn't know). The volunteer form takes an optional resume (PDF or Word, up to 2 MB). It arrives as an email attachment and is not stored anywhere else.
- **Comments** appear at the bottom of every post. New comments are emailed to you with Approve and Delete links and stay hidden until you approve them.
- Each post only shows its own comments, matched by the post's file name. New posts made from `posts/_template.html` get comments automatically. **Don't rename a post's file after people comment on it**, or its comments won't show.
- Until the two `REPLACE-ME` values at the top of `assets/backend.js` are filled in, the comment boxes and consulting forms stay hidden (the form pages show an email link instead).
