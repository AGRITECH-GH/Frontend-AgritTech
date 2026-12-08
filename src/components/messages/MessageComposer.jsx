import { Loader2, Send } from "lucide-react";
import { MESSAGE_COUNTER_FROM, MESSAGE_MAX_LENGTH } from "@/lib/messages";

const HINT_ID = "message-composer-hint";
const ERROR_ID = "message-composer-error";

export default function MessageComposer({ composer }) {
  const { text, setText, length, tooLong, canSend, sending, error, send, handleKeyDown, textareaRef } = composer;
  const showCounter = length >= MESSAGE_COUNTER_FROM;
  const problem = error || (tooLong ? `Shorten your message to ${MESSAGE_MAX_LENGTH.toLocaleString("en-GB")} characters to send it.` : "");

  return (
    <form onSubmit={send} className="border-t border-border bg-white px-4 py-3 shrink-0">
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message…"
          aria-label="Type a message"
          aria-invalid={Boolean(problem)}
          aria-describedby={problem ? `${ERROR_ID} ${HINT_ID}` : HINT_ID}
          className="min-w-0 flex-1 resize-none overflow-hidden rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <button
          type="submit"
          disabled={!canSend}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-600 text-white transition-opacity hover:bg-green-700 disabled:opacity-50"
          aria-label={sending ? "Sending message" : "Send message"}
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
      <div className="flex items-start justify-between gap-3 px-1 pt-1 text-xs">
        <div>
          {problem && (
            <p id={ERROR_ID} role="alert" className="text-red-600">
              {problem}
            </p>
          )}
          <p id={HINT_ID} className="hidden text-muted sm:block">
            Enter to send, Shift + Enter for a new line
          </p>
        </div>
        {showCounter && (
          <p className={`shrink-0 tabular-nums ${tooLong ? "font-medium text-red-600" : "text-muted"}`}>
            {length.toLocaleString("en-GB")} / {MESSAGE_MAX_LENGTH.toLocaleString("en-GB")}
          </p>
        )}
      </div>
    </form>
  );
}
