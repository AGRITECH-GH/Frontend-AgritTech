import { useRef, useState } from "react";
import * as chatService from "@/lib/chatService";

/** The message box: what is typed, and sending it. Enter sends; Shift+Enter starts a new line. */
export function useMessageComposer(conversationId, onSent) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const textareaRef = useRef(null);

  const send = async (event) => {
    event.preventDefault();
    if (!text.trim() || !conversationId || sending) return;
    setSending(true);
    try {
      const message = await chatService.sendMessage(conversationId, text.trim());
      onSent(message);
      setText("");
      setError("");
      textareaRef.current?.focus();
    } catch {
      setError("Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send(event);
    }
  };

  return { text, setText, sending, error, send, handleKeyDown, textareaRef };
}
