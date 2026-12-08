import { Loader2, Send } from "lucide-react";

export default function MessageComposer({ composer }) {
  const { text, setText, sending, error, send, handleKeyDown, textareaRef } = composer;

  return (
    <form onSubmit={send} className="flex items-end gap-2 border-t border-border bg-white px-4 py-3 shrink-0">
      <div className="flex flex-1 flex-col">
        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message… (Enter to send)"
          aria-label="Type a message"
          className="w-full resize-none rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-green-500 max-h-32"
          style={{ overflowY: text.split("\n").length > 3 ? "auto" : "hidden" }}
        />
        {error && <p className="px-1 pt-1 text-xs text-red-500">{error}</p>}
      </div>
      <button
        type="submit"
        disabled={!text.trim() || sending}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-600 text-white transition-opacity hover:bg-green-700 disabled:opacity-50"
        aria-label="Send message"
      >
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
      </button>
    </form>
  );
}
