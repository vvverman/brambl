const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

const port = parseInt(process.env.PORT || "8080", 10);

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(server, {
    cors: { origin: "*" },
  });

  const messages = {};

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join_chat", (chatId) => {
      socket.join(`chat:${chatId}`);
      if (!messages[chatId]) messages[chatId] = [];
      socket.emit("load_messages", messages[chatId]);
      console.log(`User joined chat:${chatId}`);
    });

    socket.on("send_message", (data) => {
      const { chatId, message } = data;
      if (!messages[chatId]) messages[chatId] = [];
      messages[chatId].push(message);
      io.to(`chat:${chatId}`).emit("receive_message", message);
      console.log("Message sent:", message);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  server.listen(port, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://localhost:${port}`);
  });
});
