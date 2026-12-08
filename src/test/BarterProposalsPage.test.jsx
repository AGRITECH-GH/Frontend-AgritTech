/**
 * Acceptance tests for the Barter Proposals page. The barter and listings
 * services and auth are faked; the navbar and footer are stubbed out.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { barterService, listingsService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import * as chatService from "@/lib/chatService";
import BarterProposals from "@/pages/BarterProposals";

vi.mock("@/lib", async () => ({
    ...(await vi.importActual("@/lib/listingImages")),
    barterService: {
        getBarterRequests: vi.fn(),
        updateBarterStatus: vi.fn(),
        createBarterRequest: vi.fn(),
        uploadBarterImages: vi.fn(),
    },
    listingsService: { getListings: vi.fn() },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/lib/chatService", () => ({ getOrCreateConversation: vi.fn() }));
vi.mock("@/components/dashboard/DashboardNavbar", () => ({ default: () => <nav>Dashboard navbar</nav> }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

const ME = { id: "f1", role: "FARMER", fullName: "Ama Mensah" };

/** A request as the server sends it. */
const request = (id, overrides = {}) => ({
    id,
    status: "PENDING",
    requester: { id: "kofi", fullName: "Kofi Boateng" },
    targetListing: { id: `t-${id}`, title: "Fresh tomatoes", seller: { id: "f1", fullName: "Ama Mensah" } },
    offeredListing: { id: `o-${id}`, title: "Yellow maize" },
    offeredQuantity: 20,
    message: "Happy to deliver to Kumasi",
    createdAt: "2026-12-05T10:00:00Z",
    ...overrides,
});

const RECEIVED = request("b1");
const RECEIVED_OLD = request("b2", {
    requester: { id: "esi", fullName: "Esi Owusu" },
    offeredListing: null,
    offeredDescription: "cassava",
    offeredQuantity: 15,
    message: "",
    createdAt: "2026-11-20T10:00:00Z",
});
const ACCEPTED = request("b4", {
    status: "ACCEPTED",
    requester: { id: "kwame", fullName: "Kwame Ofori" },
    createdAt: "2026-11-10T10:00:00Z",
});
const SENT_REJECTED = request("b5", {
    status: "REJECTED",
    requester: { id: "f1", fullName: "Ama Mensah" },
    targetListing: { id: "t-b5", title: "Okra", seller: { id: "abena", fullName: "Abena Darko" } },
    offeredListing: { id: "o-b5", title: "Shea butter", unit: "LITRE" },
    offeredQuantity: 4,
    message: "",
    createdAt: "2026-11-01T10:00:00Z",
});
const SENT = request("b3", {
    requester: { id: "f1", fullName: "Ama Mensah" },
    targetListing: { id: "t-b3", title: "Plantain bunches", seller: { id: "yaw", fullName: "Yaw Asante" } },
    offeredListing: { id: "o-b3", title: "Groundnuts" },
    message: "",
    createdAt: "2026-12-06T10:00:00Z",
});

const LocationProbe = () => {
    const location = useLocation();
    return <p data-testid="location">{location.pathname}</p>;
};

const renderPage = (state) => {
    render(
        <MemoryRouter initialEntries={[{ pathname: "/farmer/proposals", state }]}>
            <BarterProposals />
            <LocationProbe />
        </MemoryRouter>,
    );
    return userEvent.setup();
};

const cardFor = async (name) => screen.findByRole("article", { name });
const tab = (name) => screen.getByRole("button", { name: new RegExp(`^${name} \\(`) });
const confirmDialog = () => screen.getByRole("alertdialog");

beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ user: ME });
    barterService.getBarterRequests.mockResolvedValue({ barterRequests: [RECEIVED, RECEIVED_OLD, SENT, ACCEPTED, SENT_REJECTED] });
    barterService.updateBarterStatus.mockResolvedValue({ message: "ok" });
    listingsService.getListings.mockResolvedValue({ listings: [] });
});

describe("Barter Proposals page: the list", () => {
    test("shows a received proposal from the user's side: they give their listing and get the offer", async () => {
        renderPage();
        expect(await screen.findByRole("heading", { level: 1, name: "Barter Proposals" })).toBeInTheDocument();
        const card = within(await cardFor("Kofi Boateng"));
        expect(card.getByText("Sent to you")).toBeInTheDocument();
        const [give, get] = card.getAllByText(/^You (give|get)$/).map((label) => label.parentElement);
        expect(give).toHaveTextContent("Fresh tomatoes");
        expect(get).toHaveTextContent("Yellow maize");
        expect(card.getByText('"Happy to deliver to Kumasi"')).toBeInTheDocument();
        expect(card.getByText("Pending")).toBeInTheDocument();
    });

    test("shows a sent proposal with the farmer it went to", async () => {
        renderPage();
        const card = within(await cardFor("Yaw Asante"));
        expect(card.getByText("You sent this proposal")).toBeInTheDocument();
        const [give, get] = card.getAllByText(/^You (give|get)$/).map((label) => label.parentElement);
        expect(give).toHaveTextContent("Groundnuts");
        expect(get).toHaveTextContent("Plantain bunches");
        expect(screen.queryByRole("article", { name: "Ama Mensah" })).not.toBeInTheDocument();
    });

    test("shows amounts in the offer's own unit, and none when it isn't known", async () => {
        renderPage();
        expect(within(await cardFor("Abena Darko")).getByText("4 litres")).toBeInTheDocument();
        const esi = within(await cardFor("Esi Owusu"));
        expect(esi.getByText("cassava")).toBeInTheDocument();
        expect(esi.getByText("15")).toBeInTheDocument();
        expect(screen.queryByText(/15kg/)).not.toBeInTheDocument();
    });

    test("leaves out the made-up location, online dot, banner and stats", async () => {
        renderPage();
        await cardFor("Kofi Boateng");
        expect(screen.queryByText("Location unknown")).not.toBeInTheDocument();
        expect(screen.queryByText(/escrow/i)).not.toBeInTheDocument();
        expect(screen.queryByText("1.2k+")).not.toBeInTheDocument();
        expect(screen.queryByText("Quick Create")).not.toBeInTheDocument();
    });

    test("lists the newest proposals first, reading across the rows", async () => {
        renderPage();
        await cardFor("Kofi Boateng");
        const names = screen.getAllByRole("article").map((card) => within(card).getByRole("heading").textContent);
        expect(names).toEqual(["Yaw Asante", "Kofi Boateng", "Esi Owusu", "Kwame Ofori", "Abena Darko"]);
    });

    test("counts proposals on each tab, marks the chosen one, and filters by it", async () => {
        const user = renderPage();
        await cardFor("Kofi Boateng");
        expect(tab("All")).toHaveAccessibleName("All (5)");
        expect(tab("All")).toHaveAttribute("aria-pressed", "true");
        expect(tab("Needs your reply")).toHaveAccessibleName("Needs your reply (2)");
        expect(tab("Sent")).toHaveAccessibleName("Sent (2)");
        expect(tab("Received")).toHaveAccessibleName("Received (3)");

        await user.click(tab("Needs your reply"));
        expect(tab("Needs your reply")).toHaveAttribute("aria-pressed", "true");
        expect(screen.getAllByRole("article").map((c) => within(c).getByRole("heading").textContent)).toEqual([
            "Kofi Boateng",
            "Esi Owusu",
        ]);

        await user.click(tab("Sent"));
        expect(screen.getAllByRole("article")).toHaveLength(2);
        expect(screen.queryByRole("article", { name: "Kofi Boateng" })).not.toBeInTheDocument();
    });

    test("searches by item or farmer, and offers a way back when nothing matches", async () => {
        const user = renderPage();
        await cardFor("Kofi Boateng");
        await user.type(screen.getByRole("searchbox", { name: "Search proposals" }), "cassava");
        expect(screen.getAllByRole("article")).toHaveLength(1);

        await user.type(screen.getByRole("searchbox", { name: "Search proposals" }), "zzz");
        expect(screen.getByText("No proposals match.")).toBeInTheDocument();
        expect(screen.queryByText("No barter proposals yet.")).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Show all proposals" }));
        expect(screen.getAllByRole("article")).toHaveLength(5);
    });

    test("invites a first offer when there are none", async () => {
        barterService.getBarterRequests.mockResolvedValue({ barterRequests: [] });
        const user = renderPage();
        expect(await screen.findByText("No barter proposals yet.")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Create Your First Offer" }));
        await waitFor(() => expect(listingsService.getListings).toHaveBeenCalled());
    });

    test("says in plain words when the proposals can't be loaded, and can try again", async () => {
        barterService.getBarterRequests.mockRejectedValueOnce(
            Object.assign(new Error("Internal server error"), { status: 500 }),
        );
        const user = renderPage();
        expect(await screen.findByText("We couldn't load your barter proposals. Please try again.")).toBeInTheDocument();
        expect(screen.queryByText("Internal server error")).not.toBeInTheDocument();
        expect(screen.queryByText("No barter proposals yet.")).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Try again" }));
        expect(await cardFor("Kofi Boateng")).toBeInTheDocument();
    });
});

describe("Barter Proposals page: acting on a proposal", () => {
    test("asks before accepting, says what accepting means, then accepts", async () => {
        const user = renderPage();
        const card = within(await cardFor("Kofi Boateng"));
        await user.click(card.getByRole("button", { name: "Accept" }));
        expect(barterService.updateBarterStatus).not.toHaveBeenCalled();
        expect(confirmDialog()).toHaveAccessibleName("Accept this trade?");
        expect(confirmDialog()).toHaveAccessibleDescription(/give Fresh tomatoes for 20 Yellow maize/);

        await user.click(within(confirmDialog()).getByRole("button", { name: "Accept trade" }));
        expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b1", { status: "ACCEPTED" });
        expect(await card.findByText("Accepted")).toBeInTheDocument();
        expect(card.queryByRole("button", { name: "Reject" })).not.toBeInTheDocument();
        expect(screen.getByRole("status")).toHaveTextContent("You accepted Kofi Boateng's proposal.");
        expect(tab("Needs your reply")).toHaveAccessibleName("Needs your reply (1)");
    });

    test("can back out of accepting", async () => {
        const user = renderPage();
        const card = within(await cardFor("Kofi Boateng"));
        await user.click(card.getByRole("button", { name: "Accept" }));
        await user.click(within(confirmDialog()).getByRole("button", { name: "Not yet" }));
        expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
        expect(barterService.updateBarterStatus).not.toHaveBeenCalled();
    });

    test("asks before rejecting", async () => {
        const user = renderPage();
        const card = within(await cardFor("Kofi Boateng"));
        await user.click(card.getByRole("button", { name: "Reject" }));
        await user.click(within(confirmDialog()).getByRole("button", { name: "Reject proposal" }));
        expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b1", { status: "REJECTED" });
        expect(await card.findByText("Rejected")).toBeInTheDocument();
    });

    test("lets the sender cancel a sent proposal, after asking", async () => {
        const user = renderPage();
        const card = within(await cardFor("Yaw Asante"));
        expect(card.queryByRole("button", { name: "Accept" })).not.toBeInTheDocument();
        await user.click(card.getByRole("button", { name: "Cancel proposal" }));
        await user.click(within(confirmDialog()).getByRole("button", { name: "Cancel proposal" }));
        expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b3", { status: "CANCELLED" });
        expect(await card.findByText("Cancelled")).toBeInTheDocument();
    });

    test("explains on the card when a change fails", async () => {
        barterService.updateBarterStatus.mockRejectedValue(
            Object.assign(new Error("This barter request has already been resolved"), { status: 400 }),
        );
        const user = renderPage();
        const card = within(await cardFor("Kofi Boateng"));
        await user.click(card.getByRole("button", { name: "Accept" }));
        await user.click(within(confirmDialog()).getByRole("button", { name: "Accept trade" }));
        expect(await card.findByRole("alert")).toHaveTextContent("This barter request has already been resolved");
        expect(card.getByText("Pending")).toBeInTheDocument();
    });

    test("messages the other farmer about an accepted trade", async () => {
        chatService.getOrCreateConversation.mockResolvedValue({ id: "conv-7" });
        const user = renderPage();
        const card = within(await cardFor("Kwame Ofori"));
        await user.click(card.getByRole("button", { name: "Message Kwame Ofori" }));
        expect(chatService.getOrCreateConversation).toHaveBeenCalledWith("kwame", "t-b4");
        await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/messages/conv-7"));
    });

    test("offers a new proposal for the same listing after one is rejected", async () => {
        const user = renderPage();
        const card = within(await cardFor("Abena Darko"));
        await user.click(card.getByRole("button", { name: "Make a new offer" }));
        expect(await screen.findByText("You want to exchange for:")).toBeInTheDocument();
        expect(screen.getAllByText("Okra").length).toBeGreaterThan(1);
    });
});

describe("Barter Proposals page: details", () => {
    test("opens a proposal's details from its card, from the user's side", async () => {
        const user = renderPage();
        const card = within(await cardFor("Kofi Boateng"));
        await user.click(card.getByRole("button", { name: "View details" }));
        const dialog = within(screen.getByRole("dialog", { name: "Trade Details" }));
        expect(dialog.getByText("From Kofi Boateng")).toBeInTheDocument();
        expect(dialog.getByText("Happy to deliver to Kumasi")).toBeInTheDocument();
        expect(dialog.getByText("You give").parentElement).toHaveTextContent("Fresh tomatoes");
    });

    test("accepts from the details after asking", async () => {
        const user = renderPage();
        await user.click(within(await cardFor("Kofi Boateng")).getByRole("button", { name: "View details" }));
        await user.click(within(screen.getByRole("dialog", { name: "Trade Details" })).getByRole("button", { name: "Accept" }));
        expect(screen.queryByRole("dialog", { name: "Trade Details" })).not.toBeInTheDocument();
        await user.click(within(confirmDialog()).getByRole("button", { name: "Accept trade" }));
        expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b1", { status: "ACCEPTED" });
    });

    test("calls cancelling your own proposal 'Cancel proposal' in the details", async () => {
        const user = renderPage();
        const sent = within(await cardFor("Yaw Asante"));
        await user.click(sent.getByRole("button", { name: "View details" }));
        const dialog = within(screen.getByRole("dialog", { name: "Trade Details" }));
        expect(dialog.queryByRole("button", { name: "Accept" })).not.toBeInTheDocument();
        expect(dialog.queryByRole("button", { name: "Decline" })).not.toBeInTheDocument();
        await user.click(dialog.getByRole("button", { name: "Cancel proposal" }));
        await user.click(within(confirmDialog()).getByRole("button", { name: "Cancel proposal" }));
        expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b3", { status: "CANCELLED" });
    });

    test("closes the details with the button or Escape, and returns focus to the card", async () => {
        const user = renderPage();
        const view = within(await cardFor("Kofi Boateng")).getByRole("button", { name: "View details" });
        await user.click(view);
        await user.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(view).toHaveFocus();

        await user.click(view);
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
});

describe("Barter Proposals page: new proposals", () => {
    test("opens the barter form from the header", async () => {
        const user = renderPage();
        await cardFor("Kofi Boateng");
        await user.click(screen.getByRole("button", { name: "Create Barter Offer" }));
        await waitFor(() => expect(listingsService.getListings).toHaveBeenCalled());
    });

    test("opens the barter form for a listing chosen on the marketplace", async () => {
        renderPage({ barterTargetListing: { id: "l9", title: "Fresh okra" } });
        expect(await screen.findByText("You want to exchange for:")).toBeInTheDocument();
        expect(screen.getByText("Fresh okra")).toBeInTheDocument();
    });
});
