import { useLayoutEffect, useRef, useState } from "react";
import * as chatService from "@/lib/chatService";
import { MESSAGE_MAX_LENGTH, describeSendError } from "@/lib/messages";

/** The box grows with what is typed, up to this height, then scrolls. */
const MAX_HEIGHT_PX = 128;

/**
 * The message box: what is typed, and sending it. Enter sends; Shift+Enter
 * starts a new line. A message over the server's limit isn't sent.
 */
export function useMessageComposer(conversationId, onSent) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const textareaRef = useRef(null);

  useLayoutEffect(() => {
    const box = textareaRef.current;
    if (!box) return;
    box.style.height = "auto";
    const height = Math.min(box.scrollHeight, MAX_HEIGHT_PX);
    if (height) box.style.height = `${height}px`;
    box.style.overflowY = box.scrollHeight > MAX_HEIGHT_PX ? "auto" : "hidden";
  }, [text]);

  const trimmed = text.trim();
  const tooLong = trimmed.length > MESSAGE_MAX_LENGTH;
  const canSend = Boolean(trimmed) && !tooLong && !sending;

  const changeText = (value) => {
    setText(value);
    setError("");
  };

  const send = async (event) => {
    event.preventDefault();
    if (!canSend || !conversationId) return;
    setSending(true);
    try {
      const message = await chatService.sendMessage(conversationId, trimmed);
      onSent(message);
      setText("");
      setError("");
      textareaRef.current?.focus();
    } catch (err) {
      setError(describeSendError(err));
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent?.isComposing) {
      event.preventDefault();
      send(event);
    }
  };

  return {
    text,
    setText: changeText,
    length: trimmed.length,
    tooLong,
    canSend,
    sending,
    error,
    send,
    handleKeyDown,
    textareaRef,
  };
}
