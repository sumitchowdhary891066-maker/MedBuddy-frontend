import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket() {
  if (!socket) {
    const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

socket = io(baseUrl, {
  transports: ["websocket"],
  withCredentials: true,
  path: "/ws/socket.io",   // ✅ tell client the socket path
})}
  return socket;
}