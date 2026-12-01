import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { getToken } from "@/lib/api-client";

export interface SocketMessage {
  id?: string;
  channelId?: string;
  senderId?: string | number;
  senderName?: string;
  sender?: "customer" | "labour";
  message?: string;
  text?: string;
  time?: string;
  timestamp?: string;
}

export const useSocketChat = (channelId?: string | number) => {
  const socketRef = useRef<Socket | null>(null);
  const [messages, setMessages] = useState<SocketMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!channelId) return;

    const token = getToken();
    const socketUrl = (import.meta.env.VITE_SOCKET_URL as string) || "http://localhost:8086";

    let socket: Socket | null = null;
    try {
      socket = io(socketUrl, {
        query: { token: token || "anonymous" },
        transports: ["websocket", "polling"],
        reconnectionAttempts: 3,
        timeout: 4000,
      });

      socketRef.current = socket;

      socket.on("connect", () => {
        setIsConnected(true);
        socket?.emit("joinChannel", { channelId: String(channelId) });
      });

      socket.on("disconnect", () => {
        setIsConnected(false);
      });

      socket.on("connect_error", () => {
        setIsConnected(false);
      });

      socket.on("incomingMessage", (msg: SocketMessage) => {
        setMessages((prev) => [...prev, msg]);
      });
    } catch {
      setIsConnected(false);
    }

    return () => {
      if (socket) {
        try {
          socket.emit("leaveChannel", { channelId: String(channelId) });
          socket.disconnect();
        } catch {
          /* ignore */
        }
      }
    };
  }, [channelId]);

  const sendMessage = useCallback(
    (text: string, senderId: string | number, senderName: string, role?: "customer" | "labour") => {
      const msgPayload: SocketMessage = {
        id: Date.now().toString(),
        channelId: String(channelId),
        senderId,
        senderName,
        sender: role || "customer",
        message: text,
        text,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        timestamp: new Date().toISOString(),
      };

      // Optimistic local update
      setMessages((prev) => [...prev, msgPayload]);

      if (socketRef.current?.connected) {
        socketRef.current.emit("sendMessage", msgPayload);
      }
    },
    [channelId]
  );

  return { messages, sendMessage, isConnected, setMessages };
};
