# Real‑Time Chat (Socket.IO)


A web-based real-time chat with rooms, username selection, basic formatting (bold, italics, links), timestamps, notifications, responsive UI, and join/leave handling.


## Features
- Real-time rooms using WebSockets (Socket.IO)
- Username authentication (global uniqueness, cannot impersonate)
- Create & join rooms; live room/user lists
- Message timestamps & sender labels
- Basic formatting: `**bold**`, `*italics*`, auto-links & `[text](url)`
- New message notifications, auto-scroll, empty message handling
- Responsive UI (mobile → desktop)
- Server-side sanitization & validation; disconnect cleanup


## Prereqs
- Node.js 18+ (LTS recommended)


## Run locally (VS Code friendly)
```bash
npm install
npm start
Then open: http://localhost:3000

Tip (VS Code): Use the built-in terminal to run npm start. Optionally, add a launch config to debug server.js.

Scripts

npm start – starts the Express + Socket.IO server on port 3000

Folder Map

server.js: Express/Socket.IO server, auth, rooms, sanitization

public/: static client

index.html: UI layout

styles.css: responsive styles

client.js: Socket.IO client, UX logic

Security Notes

All inbound text is escaped on the server first, then limited Markdown is parsed.

Links are rendered with rel="noopener noreferrer nofollow" and target="_blank".

Usernames must be 3–20 chars, alphanumeric/underscore only, globally unique per active session.

Basic rate limiting is not included; add a reverse proxy or middleware if deploying to the open web.

Known Edge Cases Handled

Prevent empty/whitespace-only messages

Must pick a room to send

Graceful username/room conflicts

Cleanup on disconnect (user leaves room, username released)