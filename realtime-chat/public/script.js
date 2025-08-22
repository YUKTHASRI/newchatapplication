const socket = io(); 

const usernameInput = document.getElementById("username");
const setUsernameBtn = document.getElementById("set-username");
const authStatus = document.getElementById("auth-status");

const newRoomInput = document.getElementById("new-room");
const createRoomBtn = document.getElementById("create-room");
const roomList = document.getElementById("room-list");

const userList = document.getElementById("user-list");
const messages = document.getElementById("messages");
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");
const currentRoomEl = document.getElementById("current-room");

let currentRoom = null;
let usernameSet = false;

// --- Username ---
setUsernameBtn.addEventListener("click", () => {
  const username = usernameInput.value.trim();
  if (!username) return;
  socket.emit("set username", username, (response) => {
    authStatus.textContent = response;
    usernameSet = true;
  });
});

// --- Create Room ---
createRoomBtn.addEventListener("click", () => {
  if (!usernameSet) {
    alert("Set a username first!");
    return;
  }
  const room = newRoomInput.value.trim();
  if (!room) return;
  socket.emit("create room", room, (msg) => console.log(msg));
  newRoomInput.value = "";
});

// --- Room List ---
socket.on("room list", (rooms) => {
  roomList.innerHTML = "";
  rooms.forEach((room) => {
    const li = document.createElement("li");
    li.textContent = room;
    li.style.cursor = "pointer";
    li.addEventListener("click", () => {
      if (!usernameSet) {
        alert("Set a username first!");
        return;
      }
      socket.emit("join room", room, (msg) => {
        if (msg.startsWith("You joined")) {
          currentRoom = room;
          currentRoomEl.textContent = room;
          addMessage({ user: "System", text: msg }); 
          // 🚫 removed messages.innerHTML = "";
        } else {
          addMessage({ user: "System", text: msg });
        }
      });
    });
    roomList.appendChild(li);
  });
});

// --- User List ---
socket.on("user list", (users) => {
  userList.innerHTML = "";
  users.forEach((u) => {
    const li = document.createElement("li");
    li.textContent = u;
    userList.appendChild(li);
  });
});

// --- Chat History ---
socket.on("chat history", (history) => {
  messages.innerHTML = ""; // clear once here
  history.forEach((msg) => addMessage(msg));
});

// --- Chat Messages ---
socket.on("chat message", (data) => {
  addMessage(data);
});

// --- Send Message ---
messageForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!currentRoom) {
    alert("Join a room first!");
    return;
  }
  const text = messageInput.value.trim();
  if (!text) return;

  socket.emit("chat message", { room: currentRoom, text });
  messageInput.value = "";
});

// --- Helper ---
function addMessage(data) {
  const div = document.createElement("div");
  div.textContent = `${data.user}: ${data.text}`;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}
