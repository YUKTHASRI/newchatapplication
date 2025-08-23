const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public"))); // serve index.html, script.js, styles.css

let rooms = {};           // { roomName: [usernames] }
let users = {};           // { socket.id: username }
let messages = {};        // { roomName: [ {user,text} ] }

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // 👉 send all existing rooms immediately to the new client
  socket.emit("room list", Object.keys(rooms));

  // --- Username ---
  socket.on("set username", (username, callback) => {
    users[socket.id] = username;
    callback(`Hello, ${username}!`);
  });

  // --- Create Room ---
  socket.on("create room", (room, callback) => {
    if (!users[socket.id]) return callback("Set username first!");
    if (!rooms[room]) {
      rooms[room] = [];
      messages[room] = [];
    }
    io.emit("room list", Object.keys(rooms)); // update all clients
    callback(`Room '${room}' created`);
  });

  // --- Join Room ---
  socket.on("join room", (room, callback) => {
    const username = users[socket.id];
    if (!username) return callback("Set username first!");

    socket.join(room);

    if (!rooms[room]) {
      rooms[room] = [];
      messages[room] = [];
    }
    if (!rooms[room].includes(username)) {
      rooms[room].push(username);
    }

    // send chat history to the user joining
    socket.emit("chat history", messages[room]);

    // notify others in the room
    io.to(room).emit("user list", rooms[room]);
    io.to(room).emit("chat message", { user: "System", text: `${username} joined ${room}` });

    callback(`You joined ${room}`);
  });

  // --- Chat Message ---
  socket.on("chat message", (data) => {
    const username = users[socket.id];
    if (!username || !data.room) return;

    const msg = { user: username, text: data.text };

    // save history
    if (!messages[data.room]) messages[data.room] = [];
    messages[data.room].push(msg);
    if (messages[data.room].length > 50) messages[data.room].shift();

    // broadcast to room
    io.to(data.room).emit("chat message", msg);
  });

  // --- Disconnect ---
  socket.on("disconnect", () => {
    const username = users[socket.id];
    if (username) {
      for (let room in rooms) {
        rooms[room] = rooms[room].filter((u) => u !== username);

        // if room is empty, delete it
        if (rooms[room].length === 0) {
          delete rooms[room];
          delete messages[room];
        } else {
          io.to(room).emit("user list", rooms[room]);
          io.to(room).emit("chat message", { user: "System", text: `${username} left ${room}` });
        }
      }
    }
    delete users[socket.id];

    // update everyone’s room list (in case some got deleted)
    io.emit("room list", Object.keys(rooms));

    console.log("User disconnected:", socket.id);
  });
});

// ---------------------------
// ✅ Always run on port 3000
// ---------------------------
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  //console.log(`💬 Chat server running at http://localhost:${PORT}`);
  console.log("Chat server running at: http://localhost:" + PORT);

});

console.log(">>> Running THIS server.js file <<<");
