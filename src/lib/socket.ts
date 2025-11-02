import io, { Socket } from "socket.io-client";

let socket: Socket | null = null;

export function initializeSocket() {
  if (socket) return socket;
  socket = io(process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000", {
    transports: ["websocket"],
  });
  return socket;
}

export function getSocket() {
  return socket;
}
