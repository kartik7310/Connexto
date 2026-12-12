import { io } from "socket.io-client";

let socketInstance = null;

export const getSocket = () => {
  if (!socketInstance) {
    // Remove '/api/v1' from baseUrl and just use the base domain
    const socketUrl = import.meta.env.VITE_API_BASE_URL 
      ? import.meta.env.VITE_API_BASE_URL.replace('/api/v1', '')
      : 'http://localhost:5000';
    
    socketInstance = io(socketUrl, {
      transports: ['polling', 'websocket'],
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: 10,
    });
  }
  if (!socketInstance.active) socketInstance.connect();
  return socketInstance;
};

export const createSocketConnection = getSocket;
