import {
  describeCounterpart,
  describeSendError,
  extractConversations,
  formatDayLabel,
  formatMessageTime,
  getLastPage,
  groupMessagesByDay,
  isMissingConversation,
  mergeConversations,
  mergeMessages,
  withSentMessage,
} from "@/lib/messages";

const NOW = new Date(2026, 11, 8, 12, 0);
const at = (day, hour, minute = 0) => new Date(2026, 11, day, hour, minute).toISOString();

describe("times and days", () => {
  test("shows a message's time on the 24-hour clock", () => {
    expect(formatMessageTime(at(8, 14, 5))).toBe("14:05");
    expect(formatMessageTime(at(8, 9, 0))).toBe("09:00");
  });

  test("names the day: today, yesterday, a date, or a date with the year", () => {
    expect(formatDayLabel(at(8, 0, 1), NOW)).toBe("Today");
    expect(formatDayLabel(at(7, 23, 59), NOW)).toBe("Yesterday");
    expect(formatDayLabel(at(3, 10), NOW)).toBe("3 Dec");
    expect(formatDayLabel(new Date(2025, 11, 3).toISOString(), NOW)).toBe("3 Dec 2025");
  });

  test("groups messages into runs by day", () => {
    const groups = groupMessagesByDay(
      [
        { id: "a", sentAt: at(7, 10) },
        { id: "b", sentAt: at(7, 18) },
        { id: "c", sentAt: at(8, 9) },
      ],
      NOW,
    );
    expect(groups.map((g) => [g.label, g.messages.map((m) => m.id)])).toEqual([
      ["Yesterday", ["a", "b"]],
      ["Today", ["c"]],
    ]);
  });
});

describe("loading messages", () => {
  test("finds the page holding the newest messages", () => {
    expect(getLastPage(0)).toBe(1);
    expect(getLastPage(30)).toBe(1);
    expect(getLastPage(31)).toBe(2);
  });

  test("merges messages once each, oldest first", () => {
    const merged = mergeMessages(
      [{ id: "b", sentAt: at(8, 10) }, { id: "a", sentAt: at(8, 9) }],
      [{ id: "c", sentAt: at(8, 11) }, { id: "b", sentAt: at(8, 10), content: "updated" }],
    );
    expect(merged.map((m) => m.id)).toEqual(["a", "b", "c"]);
    expect(merged[1].content).toBe("updated");
  });

  test("treats not found and not yours as a missing conversation", () => {
    expect(isMissingConversation({ status: 404 })).toBe(true);
    expect(isMissingConversation({ status: 403 })).toBe(true);
    expect(isMissingConversation({ status: 500 })).toBe(false);
    expect(isMissingConversation(new TypeError("Failed to fetch"))).toBe(false);
  });
});

describe("the conversation list", () => {
  const list = [
    { id: "c1", lastMessage: { id: "x", sentAt: at(8, 9) }, unreadCount: 0 },
    { id: "c2", lastMessage: null, unreadCount: 3 },
  ];

  test("moves a conversation with a sent message to the top and clears its count", () => {
    const sent = { id: "s", content: "Hi", sentAt: at(8, 12) };
    const updated = withSentMessage(list, "c2", sent);
    expect(updated.map((c) => c.id)).toEqual(["c2", "c1"]);
    expect(updated[0]).toEqual(expect.objectContaining({ lastMessage: sent, unreadCount: 0 }));
    expect(withSentMessage(list, "missing", sent)).toBe(list);
  });

  test("keeps a newer preview than a refresh that started before the send", () => {
    const local = withSentMessage(list, "c1", { id: "s", sentAt: at(8, 12) });
    const merged = mergeConversations(local, list);
    expect(merged.find((c) => c.id === "c1").lastMessage.id).toBe("s");
  });

  test("takes the server's preview when it is newer", () => {
    const incoming = [{ ...list[0], lastMessage: { id: "y", sentAt: at(8, 13) } }];
    expect(mergeConversations(list, incoming)[0].lastMessage.id).toBe("y");
  });
});

describe("who and what went wrong", () => {
  test("names the other person from the list, or else from their messages", () => {
    const conversation = { otherUser: { fullName: "Kofi" }, listing: { id: "l1" } };
    expect(describeCounterpart(conversation, [], "me")).toEqual({ person: { fullName: "Kofi" }, listing: { id: "l1" } });
    const messages = [
      { senderId: "me", sender: { id: "me", fullName: "Ama" } },
      { senderId: "kofi", sender: { id: "kofi", fullName: "Kofi" } },
    ];
    expect(describeCounterpart(null, messages, "me").person.fullName).toBe("Kofi");
    expect(describeCounterpart(null, [], "me").person).toBeNull();
  });

  test("explains send failures", () => {
    expect(describeSendError(new TypeError("Failed to fetch"))).toMatch(/couldn't reach FarmBridge/);
    expect(describeSendError({ status: 400, message: "Message content must be at most 2000 characters" })).toBe(
      "Message content must be at most 2000 characters",
    );
    expect(describeSendError({ status: 500, message: "Failed to send message" })).toBe(
      "We couldn't send your message. Please try again.",
    );
  });
});

describe("extractConversations", () => {
  test("reads a list, a wrapped list, or nothing", () => {
    expect(extractConversations([{ id: "c1" }])).toEqual([{ id: "c1" }]);
    expect(extractConversations({ conversations: [{ id: "c1" }] })).toEqual([{ id: "c1" }]);
    expect(extractConversations({})).toEqual([]);
    expect(extractConversations(null)).toEqual([]);
  });
});
