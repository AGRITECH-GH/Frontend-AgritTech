/**
 * Acceptance tests for the Messages page. The chat service and auth are
 * faked; a probe shows where the page sends the user.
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

const ME = { id: "me", fullName: "Ama Mensah" };

const minutesAgo = (n) => new Date(Date.now() - n * 60_000).toISOString();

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
    { id: "m1", content: "Hello, I'd like 10 crates", sentAt: minutesAgo(10), senderId: "me" },
    { id: "m2", content: "Are they still available?", sentAt: minutesAgo(5), senderId: "kofi", sender: { id: "kofi" } },
];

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

const conversationList = () => screen.getByRole("complementary");
const thread = () => screen.getByRole("main");
const messageBox = () => screen.getByLabelText("Type a message");

beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ user: ME });
    chatService.getConversations.mockResolvedValue([KOFI_CONV, ESI_CONV]);
    chatService.getMessages.mockResolvedValue({ messages: THREAD, total: 2, page: 1, limit: 30 });
});

describe("Messages page", () => {
    test("lists the conversations with the other person, listing, last message and unread count", async () => {
        renderPage();
        const list = conversationList();
        expect(await within(list).findByText("Kofi Boateng")).toBeInTheDocument();
        expect(within(list).getByText("Fresh tomatoes")).toBeInTheDocument();
        expect(within(list).getByText("Are they still available?")).toBeInTheDocument();
        expect(within(list).getByText("5 minutes ago")).toBeInTheDocument();
        expect(within(list).getByText("2")).toBeInTheDocument();
        expect(within(list).getByText("Esi Owusu")).toBeInTheDocument();
        expect(within(list).getByText("No messages yet")).toBeInTheDocument();
    });

    test("shows the other person's initial when they have no photo", async () => {
        renderPage();
        const kofi = (await within(conversationList()).findByText("Kofi Boateng")).closest("button");
        expect(within(kofi).getByText("K")).toBeInTheDocument();
    });

    test("asks the user to pick a conversation", async () => {
        renderPage();
        await within(conversationList()).findByText("Kofi Boateng");
        expect(screen.getByText("Select a conversation to start messaging")).toBeInTheDocument();
        expect(chatService.getMessages).not.toHaveBeenCalled();
    });

    test("says when there are no conversations", async () => {
        chatService.getConversations.mockResolvedValue([]);
        renderPage();
        expect(await screen.findByText("No conversations yet")).toBeInTheDocument();
        expect(screen.getByText("Start a conversation from any listing page.")).toBeInTheDocument();
    });

    test("says when the conversations can't be loaded", async () => {
        chatService.getConversations.mockRejectedValue(new Error("down"));
        renderPage();
        expect(await screen.findByText("Failed to load conversations")).toBeInTheDocument();
    });

    test("opens a conversation from the list", async () => {
        const user = renderPage();
        await user.click(await within(conversationList()).findByText("Kofi Boateng"));
        expect(screen.getByTestId("location")).toHaveTextContent("/messages/c1");
        expect(await within(thread()).findByText("Hello, I'd like 10 crates")).toBeInTheDocument();
        expect(chatService.getMessages).toHaveBeenCalledWith("c1");
    });

    test("shows who the conversation is with and links to the listing", async () => {
        renderPage("/messages/c1");
        await within(thread()).findByText("Hello, I'd like 10 crates");
        await waitFor(() => expect(within(thread()).getByText("Kofi Boateng")).toBeInTheDocument());
        expect(within(thread()).getByRole("link", { name: "Fresh tomatoes" })).toHaveAttribute("href", "/marketplace/l1");
    });

    test("shows both sides of the conversation with their times", async () => {
        renderPage("/messages/c1");
        expect(await within(thread()).findByText("Hello, I'd like 10 crates")).toBeInTheDocument();
        expect(within(thread()).getByText("Are they still available?")).toBeInTheDocument();
        expect(within(thread()).getByText("10 minutes ago")).toBeInTheDocument();
    });

    test("invites the first message in an empty conversation", async () => {
        chatService.getMessages.mockResolvedValue({ messages: [], total: 0, page: 1, limit: 30 });
        renderPage("/messages/c2");
        expect(await screen.findByText("No messages yet — say hello!")).toBeInTheDocument();
    });

    test("says when a conversation can't be loaded", async () => {
        chatService.getMessages.mockRejectedValue(new Error("down"));
        renderPage("/messages/c1");
        expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't load this conversation.");
    });

    test("sends a message and shows it straight away", async () => {
        // The server keeps what was sent, so later loads include it.
        const stored = [...THREAD];
        chatService.getMessages.mockImplementation(async () => ({ messages: [...stored], total: stored.length }));
        chatService.sendMessage.mockImplementation(async (_, content) => {
            const message = { id: "m3", content, sentAt: new Date().toISOString(), senderId: "me" };
            stored.push(message);
            return message;
        });
        const user = renderPage("/messages/c1");
        await within(thread()).findByText("Hello, I'd like 10 crates");
        expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled();

        await user.type(messageBox(), "  Yes please ");
        await user.click(screen.getByRole("button", { name: "Send message" }));

        expect(chatService.sendMessage).toHaveBeenCalledWith("c1", "Yes please");
        expect(await within(thread()).findByText("Yes please")).toBeInTheDocument();
        expect(messageBox()).toHaveValue("");
        expect(within(conversationList()).getByText("Yes please")).toBeInTheDocument();
    });

    test("sends with Enter and starts a new line with Shift+Enter", async () => {
        chatService.sendMessage.mockResolvedValue({ id: "m3", content: "Line one\nLine two", sentAt: new Date().toISOString(), senderId: "me" });
        const user = renderPage("/messages/c1");
        await within(thread()).findByText("Hello, I'd like 10 crates");
        await user.type(messageBox(), "Line one{Shift>}{Enter}{/Shift}Line two");
        expect(chatService.sendMessage).not.toHaveBeenCalled();
        await user.keyboard("{Enter}");
        expect(chatService.sendMessage).toHaveBeenCalledWith("c1", "Line one\nLine two");
    });

    test("keeps the message and explains when it can't be sent", async () => {
        chatService.sendMessage.mockRejectedValue(new Error("down"));
        const user = renderPage("/messages/c1");
        await within(thread()).findByText("Hello, I'd like 10 crates");
        await user.type(messageBox(), "Yes please{Enter}");
        expect(await screen.findByText("Failed to send message. Please try again.")).toBeInTheDocument();
        expect(messageBox()).toHaveValue("Yes please");
    });
});
