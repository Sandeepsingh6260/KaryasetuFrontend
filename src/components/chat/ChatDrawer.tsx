import React, { useState } from "react";
import {
  MessageSquare,
  Send,
  User,
  X,
  Phone,
  CheckCheck,
  ShieldAlert,
  Radio,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useSocketChat } from "@/hooks/useSocketChat";
import { type ApiBooking } from "@/lib/api-client";

interface ChatDrawerProps {
  booking: ApiBooking | null;
  open: boolean;
  onClose: () => void;
}

export function ChatDrawer({ booking, open, onClose }: ChatDrawerProps) {
  const { user } = useAuth();
  const isLabour = user?.role === "LABOUR";
  const channelId = booking ? (booking.bookingNumber || String(booking.id)) : "";

  const { messages: socketMessages, sendMessage, isConnected } = useSocketChat(channelId);
  const [localMessages, setLocalMessages] = useState([
    {
      id: "seed-1",
      sender: "customer",
      text: "Namaste, kya aap booking ke schedule time par pahunch jayenge?",
      time: "10:15 AM",
    },
    {
      id: "seed-2",
      sender: "labour",
      text: "Haan ji, main time par pahunch jaunga. Required tools sath me le aaunga.",
      time: "10:18 AM",
    },
  ]);

  const [input, setInput] = useState("");

  if (!booking) return null;

  const allMessages = [
    ...localMessages,
    ...socketMessages.map((m) => ({
      id: m.id || String(Math.random()),
      sender: m.sender || (m.senderId === user?.id ? (isLabour ? "labour" : "customer") : (isLabour ? "customer" : "labour")),
      text: m.text || m.message || "",
      time: m.time || "Just now",
    })),
  ];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    sendMessage(
      text,
      user?.id || 1,
      user?.fullName || "User",
      isLabour ? "labour" : "customer"
    );
    setInput("");
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden bg-card border-border flex flex-col h-[520px]">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-4 flex items-center justify-between shadow">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold text-sm">
              {booking.labourName ? booking.labourName.charAt(0) : "K"}
            </div>
            <div>
              <div className="font-semibold text-sm leading-none">{booking.labourName}</div>
              <div className="text-[11px] opacity-80 mt-1 flex items-center gap-1.5">
                <span className={`size-2 rounded-full ${isConnected ? "bg-emerald-400 animate-pulse" : "bg-emerald-500"}`} />
                <span>{isConnected ? "Live Socket 8086 Connected" : `Booking #${booking.bookingNumber}`}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-primary-foreground/10 size-8"
              onClick={() => window.open(`tel:${booking.labourPhone || "9826012345"}`)}
            >
              <Phone className="size-4" />
            </Button>
          </div>
        </div>

        {/* Notice */}
        <div className="bg-muted/60 px-4 py-1.5 text-[11px] text-muted-foreground flex items-center justify-between border-b">
          <div className="flex items-center gap-1.5">
            <ShieldAlert className="size-3.5 text-accent shrink-0" />
            <span>KaryaSetu chat par contact details secure rehti hain.</span>
          </div>
          <span className="text-[10px] text-muted-foreground/80 flex items-center gap-1">
            <Radio className="size-3 text-emerald-500" /> Real-time
          </span>
        </div>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/20">
          {allMessages.map((m) => {
            const isMe = (isLabour && m.sender === "labour") || (!isLabour && m.sender === "customer");
            return (
              <div key={m.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs shadow-sm ${
                    isMe
                      ? "bg-accent text-accent-foreground rounded-br-none"
                      : "bg-card text-foreground border border-border rounded-bl-none"
                  }`}
                >
                  <p>{m.text}</p>
                  <div className={`text-[9px] mt-1 flex items-center gap-1 justify-end opacity-75`}>
                    <span>{m.time}</span>
                    {isMe && <CheckCheck className="size-3" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Input bar */}
        <form onSubmit={handleSend} className="p-3 border-t bg-card flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Sandesh type karein (e.g. Landmark kya hai?)..."
            className="text-xs h-9"
          />
          <Button type="submit" size="sm" className="bg-accent text-accent-foreground size-9 p-0 shrink-0">
            <Send className="size-4" />
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
