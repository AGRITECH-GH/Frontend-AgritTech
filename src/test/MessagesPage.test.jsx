/**
 * Acceptance tests for the Messages page. The chat service and auth are
 * faked; a probe shows where the page sends the user. The clock is fixed at
 * noon on 8 December 2026 (timers still run normally).
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import * as chatService from "@/lib/chatService";
import { useAuth } from "@/context/useAuth";
import Messages from "@/pages/Messages";

vi.mock("@/lib/chatService", () => ({
    getConversations: vi.fn(),
    getMessages: vi.fn(),
    sendMessage: vi.fn(),
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));

const NOW = new Date(2026, 11, 8, 12, 0);
const ME = { id: "me", fullName: "Ama Mensah", role: "BUYER" };

const minutesAgo = (n) => new Date(NOW.getTime() - n * 60_000).toISOString();

const KOFI_CONV = {
    id: "c1",
    otherUser: { id: "kofi", fullName: "Kofi Boateng", profilePhotoUrl: null },
    listing: { id: "l1", title: "Fresh tomatoes" },
    lastMessage: { id: "m2", content: "Are they still available?", sentAt: minutesAgo(5), senderId: "kofi" },
    unreadCount: 2,
};

const ESI_CONV = {
    id: "c2",
    otherUser: { id: "esi", fullName: "Esi Owusu", profilePhotoUrl: "https://img.test/esi.jpg" },
    listing: null,
    lastMessage: null,
    unreadCount: 0,
};

const THREAD = [
    { id: "m0", content: "Do you have tomatoes?", sentAt: minutesAgo(60 * 24 + 30), senderId: "me" },
    { id: "m1", content: "Hello, I'd like 10 crates", sentAt: minutesAgo(10), senderId: "me" },
    { id: "m2", content: "Are they still available?", sentAt: minutesAgo(5), senderId: "kofi", sender: { id: "kofi", fullName: "Kofi Boateng" } },
];

/** A server that keeps its messages oldest first, 30 to a page, like the real one. */
const fakeServer = (stored) => {
    chatService.getMessages.mockImplementation(async (_, page = 1, limit = 30) => ({
        messages: stored.slice((page - 1) * limit, page * limit),
        total: stored.length,
        page,
        limit,
    }));
    chatService.sendMessage.mockImplementation(async (_, content) => {
        const message = { id: `sent-${stored.length}`, content, sentAt: new Date().toISOString(), senderId: "me" };
        stored.push(message);
        return message;
    });
    return stored;
};

const numbered = (count) =>
    Array.from({ length: count }, (_, i) => ({
        id: `n${i + 1}`,
        content: `Message ${i + 1}`,
        sentAt: minutesAgo(count - i),
        senderId: i % 2 ? "me" : "kofi",
    }));

const LocationProbe = () => {
    const location = useLocation();
    return <p data-testid="location">{location.pathname}</p>;
};

const renderPage = (path = "/messages") => {
    render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/messages" element={<Messages />} />
                <Route path="/messages/:conversationId" element={<Messages />} />
            </Routes>
            <LocationProbe />
        </MemoryRouter>,
    );
    return userEvent.setup();
};

const conversationList = () => screen.getByRole("complementary", { name: "Conversations" });
const thread = () => screen.getByRole("main");
const messageBox = () => screen.getByLabelText("Type a message");
const openThread = async (path = "/messages/c1", text = "Hello, I'd like 10 crates") => {
    const user = renderPage(path);
    await within(thread()).findByText(text);
    return user;
};

beforeAll(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
});
afterAll(() => vi.useRealTimers());

beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ user: ME });
    chatService.getConversations.mockResolvedValue([KOFI_CONV, ESI_CONV]);
    fakeServer([...THREAD]);
});

describe("Messages page: the conversation list", () => {
    test("lists the conversations with the other person, listing, last message and unread count", async () => {
        renderPage();
        const list = conversationList();
        expect(await within(list).findByText("Kofi Boateng")).toBeInTheDocument();
        expect(within(list).getByText("Fresh tomatoes")).toBeInTheDocument();
        expect(within(list).getByText("Are they still available?")).toBeInTheDocument();
        expect(within(list).getByText("5 minutes ago")).toBeInTheDocument();
        expect(within(list).getByText("2 unread messages")).toBeInTheDocument();
        expect(within(list).getByText("Esi Owusu")).toBeInTheDocument();
        expect(within(list).getByText("No messages yet")).toBeInTheDocument();
    });

    test("shows the other person's initial when they have no photo", async () => {
        renderPage();
        const kofi = (await within(conversationList()).findByText("Kofi Boateng")).closest("a");
        expect(within(kofi).getByText("K")).toBeInTheDocument();
    });

    test("asks the user to pick a conversation", async () => {
        renderPage();
        await within(conversationList()).findByText("Kofi Boateng");
        expect(screen.getByText("Select a conversation to start messaging")).toBeInTheDocument();
        expect(chatService.getMessages).not.toHaveBeenCalled();
    });

    test("points to the marketplace when there are no conversations", async () => {
        chatService.getConversations.mockResolvedValue([]);
        renderPage();
        expect(await screen.findByText("No conversations yet")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "browse the marketplace" })).toHaveAttribute("href", "/marketplace");
    });

    test("says when the conversations can't be loaded, and can try again", async () => {
        chatService.getConversations.mockRejectedValueOnce(new Error("down"));
        const user = renderPage();
        expect(await screen.findByText("We couldn't load your conversations.")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Try again" }));
        expect(await within(conversationList()).findByText("Kofi Boateng")).toBeInTheDocument();
    });

    test("opens a conversation from the list and marks it as the current one", async () => {
        const user = renderPage();
        await user.click(await within(conversationList()).findByText("Kofi Boateng"));
        expect(screen.getByTestId("location")).toHaveTextContent("/messages/c1");
        expect(await within(thread()).findByText("Hello, I'd like 10 crates")).toBeInTheDocument();
        expect(within(conversationList()).getByRole("link", { current: "page" })).toHaveTextContent("Kofi Boateng");
    });

    test("clears the unread count of the open conversation straight away", async () => {
        await openThread();
        expect(within(conversationList()).queryByText("2 unread messages")).not.toBeInTheDocument();
    });

    test("leaves messages for the user's home page", async () => {
        renderPage();
        expect(screen.getByRole("link", { name: "Leave messages" })).toHaveAttribute("href", "/marketplace");
    });
});

describe("Messages page: an open conversation", () => {
    test("shows who the conversation is with and links to the listing", async () => {
        await openThread();
        expect(within(thread()).getByRole("heading", { name: "Kofi Boateng" })).toBeInTheDocument();
        expect(within(thread()).getByRole("link", { name: "Fresh tomatoes" })).toHaveAttribute("href", "/marketplace/l1");
    });

    test("goes back to the conversation list on small screens", async () => {
        await openThread();
        expect(within(thread()).getByRole("link", { name: "Back to conversations" })).toHaveAttribute("href", "/messages");
    });

    test("still names the other person when the conversation list didn't load", async () => {
        chatService.getConversations.mockRejectedValue(new Error("down"));
        await openThread();
        expect(within(thread()).getByRole("heading", { name: "Kofi Boateng" })).toBeInTheDocument();
    });

    test("shows both sides with their times, grouped by day, and says who said what", async () => {
        await openThread();
        const log = within(thread()).getByRole("log", { name: "Messages with Kofi Boateng" });
        expect(within(log).getByRole("heading", { name: "Yesterday" })).toBeInTheDocument();
        expect(within(log).getByRole("heading", { name: "Today" })).toBeInTheDocument();
        expect(within(log).getByText("11:50")).toBeInTheDocument();
        expect(within(log).getAllByText("You said:")).toHaveLength(2);
        expect(within(log).getByText("Kofi Boateng said:")).toBeInTheDocument();
    });

    test("invites the first message in an empty conversation", async () => {
        fakeServer([]);
        renderPage("/messages/c2");
        expect(await screen.findByText("No messages yet — say hello!")).toBeInTheDocument();
    });

    test("shows the newest messages of a long conversation", async () => {
        fakeServer(numbered(65));
        await openThread("/messages/c1", "Message 65");
        expect(within(thread()).getByText("Message 31")).toBeInTheDocument();
        expect(within(thread()).queryByText("Message 30")).not.toBeInTheDocument();
        expect(chatService.getMessages).toHaveBeenCalledWith("c1", 3, 30);
    });

    test("loads earlier messages on request", async () => {
        fakeServer(numbered(65));
        const user = await openThread("/messages/c1", "Message 65");
        await user.click(within(thread()).getByRole("button", { name: "Load earlier messages" }));
        expect(await within(thread()).findByText("Message 1")).toBeInTheDocument();
        expect(within(thread()).queryByRole("button", { name: "Load earlier messages" })).not.toBeInTheDocument();
    });

    test("says when a conversation isn't there, and stops offering to reply", async () => {
        chatService.getMessages.mockRejectedValue(Object.assign(new Error("Conversation not found"), { status: 404 }));
        renderPage("/messages/nope");
        expect(await screen.findByText("This conversation doesn't exist, or it isn't one of yours.")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Back to your conversations" })).toHaveAttribute("href", "/messages");
        expect(screen.queryByLabelText("Type a message")).not.toBeInTheDocument();
    });

    test("says when a conversation can't be loaded, and can try again", async () => {
        const stored = fakeServer([...THREAD]);
        chatService.getMessages.mockRejectedValueOnce(new Error("down"));
        const user = renderPage("/messages/c1");
        expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't load this conversation.");
        await user.click(screen.getByRole("button", { name: "Try again" }));
        expect(await within(thread()).findByText(stored[1].content)).toBeInTheDocument();
    });
});

describe("Messages page: replying", () => {
    test("sends a message and shows it straight away, at the top of the list", async () => {
        const user = await openThread();
        expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled();

        await user.click(within(conversationList()).getByText("Esi Owusu"));
        await within(thread()).findByText("Hello, I'd like 10 crates");
        await user.type(messageBox(), "  Yes please ");
        await user.click(screen.getByRole("button", { name: "Send message" }));

        expect(chatService.sendMessage).toHaveBeenCalledWith("c2", "Yes please");
        expect(await within(thread()).findByText("Yes please")).toBeInTheDocument();
        expect(messageBox()).toHaveValue("");
        const first = within(conversationList()).getAllByRole("listitem")[0];
        expect(first).toHaveTextContent("Esi Owusu");
        expect(first).toHaveTextContent("Yes please");
    });

    test("keeps a sent message when the next check comes back", async () => {
        const user = await openThread();
        await user.type(messageBox(), "Still there?{Enter}");
        await within(thread()).findByText("Still there?");
        await new Promise((resolve) => setTimeout(resolve, 5200));
        expect(within(thread()).getByText("Still there?")).toBeInTheDocument();
    }, 10000);

    test("sends with Enter and starts a new line with Shift+Enter", async () => {
        const user = await openThread();
        await user.type(messageBox(), "Line one{Shift>}{Enter}{/Shift}Line two");
        expect(chatService.sendMessage).not.toHaveBeenCalled();
        await user.keyboard("{Enter}");
        expect(chatService.sendMessage).toHaveBeenCalledWith("c1", "Line one\nLine two");
    });

    test("starts each conversation with an empty box", async () => {
        const user = await openThread();
        await user.type(messageBox(), "Half a thought");
        await user.click(within(conversationList()).getByText("Esi Owusu"));
        await within(thread()).findByText("Hello, I'd like 10 crates");
        expect(messageBox()).toHaveValue("");
    });

    test("counts down near the limit and won't send a message that is too long", async () => {
        const user = await openThread();
        await user.click(messageBox());
        await user.paste("a".repeat(2001));
        expect(screen.getByText("2,001 / 2,000")).toBeInTheDocument();
        expect(screen.getByText("Shorten your message to 2,000 characters to send it.")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled();
        await user.keyboard("{Enter}");
        expect(chatService.sendMessage).not.toHaveBeenCalled();
    });

    test("keeps the message and explains when it can't be sent", async () => {
        chatService.sendMessage.mockRejectedValue(Object.assign(new Error("Failed to send message"), { status: 500 }));
        const user = await openThread();
        await user.type(messageBox(), "Yes please{Enter}");
        expect(await screen.findByText("We couldn't send your message. Please try again.")).toBeInTheDocument();
        expect(messageBox()).toHaveValue("Yes please");
    });

    test("says when FarmBridge can't be reached", async () => {
        chatService.sendMessage.mockRejectedValue(new TypeError("Failed to fetch"));
        const user = await openThread();
        await user.type(messageBox(), "Yes please{Enter}");
        expect(await screen.findByText(/couldn't reach FarmBridge, so your message wasn't sent/)).toBeInTheDocument();
    });
});
