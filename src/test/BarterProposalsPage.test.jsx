/**
 * Acceptance tests for the Barter Proposals page. The barter and listings
 * services and auth are faked; the navbar and footer are stubbed out.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { barterService, listingsService } from "@/lib";
import { useAuth } from "@/context/useAuth";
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
const SENT = request("b3", {
    requester: { id: "f1", fullName: "Ama Mensah" },
    targetListing: { id: "t-b3", title: "Plantain bunches", seller: { id: "yaw", fullName: "Yaw Asante" } },
    offeredListing: { id: "o-b3", title: "Groundnuts" },
    message: "",
    createdAt: "2026-12-06T10:00:00Z",
});

const renderPage = (state) => {
    render(
        <MemoryRouter initialEntries={[{ pathname: "/farmer/proposals", state }]}>
            <BarterProposals />
        </MemoryRouter>,
    );
    return userEvent.setup();
};

const cardFor = async (name) => (await screen.findByText(name)).closest("[data-barter-id]");

beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ user: ME });
    barterService.getBarterRequests.mockResolvedValue({ barterRequests: [RECEIVED, RECEIVED_OLD, SENT] });
    barterService.updateBarterStatus.mockResolvedValue({ message: "ok" });
    listingsService.getListings.mockResolvedValue({ listings: [] });
});

describe("Barter Proposals page", () => {
    test("shows the heading and each proposal with what is given and what is got", async () => {
        renderPage();
        expect(await screen.findByRole("heading", { level: 1, name: "Barter Proposals" })).toBeInTheDocument();
        const card = within(await cardFor("Kofi Boateng"));
        expect(card.getByText("Yellow maize")).toBeInTheDocument();
        expect(card.getByText("Fresh tomatoes")).toBeInTheDocument();
        expect(card.getByText('"Happy to deliver to Kumasi"')).toBeInTheDocument();
        expect(card.getByText("PENDING")).toBeInTheDocument();
    });

    test("describes an offer that isn't a listing by quantity and description", async () => {
        renderPage();
        const card = within(await cardFor("Esi Owusu"));
        expect(card.getByText("15kg cassava")).toBeInTheDocument();
    });

    test("shows the newest proposals first", async () => {
        renderPage();
        await cardFor("Kofi Boateng");
        const ids = [...document.querySelectorAll("[data-barter-id]")].map((el) => el.dataset.barterId);
        expect(ids).toEqual(expect.arrayContaining(["b3", "b1", "b2"]));
        expect(ids.indexOf("b2")).toBeGreaterThan(ids.indexOf("b1"));
    });

    test("counts proposals on each tab and filters by tab", async () => {
        const user = renderPage();
        await cardFor("Kofi Boateng");
        expect(screen.getByRole("button", { name: /All Proposals\s*\(3\)/ })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Sent\s*\(1\)/ })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Received\s*\(2\)/ })).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Sent\s*\(1\)/ }));
        expect(screen.getByText("Groundnuts")).toBeInTheDocument();
        expect(screen.queryByText("Kofi Boateng")).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Received\s*\(2\)/ }));
        expect(screen.getByText("Kofi Boateng")).toBeInTheDocument();
        expect(screen.queryByText("Groundnuts")).not.toBeInTheDocument();
    });

    test("searches by item or person", async () => {
        const user = renderPage();
        await cardFor("Kofi Boateng");
        await user.type(screen.getByPlaceholderText("Search by item or user…"), "cassava");
        expect(screen.getByText("Esi Owusu")).toBeInTheDocument();
        expect(screen.queryByText("Kofi Boateng")).not.toBeInTheDocument();
    });

    test("lets the listing owner accept a received proposal", async () => {
        const user = renderPage();
        const card = within(await cardFor("Kofi Boateng"));
        await user.click(card.getByRole("button", { name: "Accept" }));
        expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b1", { status: "ACCEPTED" });
        expect(await card.findByText("ACCEPTED")).toBeInTheDocument();
        expect(card.queryByRole("button", { name: "Reject" })).not.toBeInTheDocument();
    });

    test("lets the listing owner reject a received proposal", async () => {
        const user = renderPage();
        const card = within(await cardFor("Kofi Boateng"));
        await user.click(card.getByRole("button", { name: "Reject" }));
        expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b1", { status: "REJECTED" });
        expect(await card.findByText("REJECTED")).toBeInTheDocument();
    });

    test("lets the sender cancel a sent proposal", async () => {
        const user = renderPage();
        const card = within(await cardFor("Groundnuts"));
        expect(card.queryByRole("button", { name: "Accept" })).not.toBeInTheDocument();
        await user.click(card.getByRole("button", { name: "Cancel Request" }));
        expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b3", { status: "CANCELLED" });
        expect(await card.findByText("CANCELLED")).toBeInTheDocument();
    });

    test("explains on the card when a change fails", async () => {
        barterService.updateBarterStatus.mockRejectedValue(new Error("This barter request has already been resolved"));
        const user = renderPage();
        const card = within(await cardFor("Kofi Boateng"));
        await user.click(card.getByRole("button", { name: "Accept" }));
        expect(await card.findByText("This barter request has already been resolved")).toBeInTheDocument();
        expect(card.getByText("PENDING")).toBeInTheDocument();
    });

    test("opens a proposal's details and accepts from there", async () => {
        const user = renderPage();
        await user.click(await screen.findByText("Happy to deliver to Kumasi", { exact: false }));
        const dialog = within(screen.getByRole("dialog", { name: "Trade Details" }));
        expect(dialog.getByText("Kofi Boateng")).toBeInTheDocument();
        expect(dialog.getByText("Happy to deliver to Kumasi")).toBeInTheDocument();
        await user.click(dialog.getByRole("button", { name: "Accept" }));
        expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b1", { status: "ACCEPTED" });
        await waitFor(() => expect(screen.queryByRole("dialog", { name: "Trade Details" })).not.toBeInTheDocument(), {
            timeout: 2000,
        });
    });

    test("cancels a sent proposal from its details", async () => {
        const user = renderPage();
        await user.click(await screen.findByText("Groundnuts"));
        const dialog = within(screen.getByRole("dialog", { name: "Trade Details" }));
        expect(dialog.queryByRole("button", { name: "Accept" })).not.toBeInTheDocument();
        await user.click(dialog.getByRole("button", { name: "Decline" }));
        expect(barterService.updateBarterStatus).toHaveBeenCalledWith("b3", { status: "CANCELLED" });
    });

    test("closes the details", async () => {
        const user = renderPage();
        await user.click(await screen.findByText("Groundnuts"));
        await user.click(screen.getByRole("button", { name: "Close details modal" }));
        expect(screen.queryByRole("dialog", { name: "Trade Details" })).not.toBeInTheDocument();
    });

    test("invites a first offer when there are none", async () => {
        barterService.getBarterRequests.mockResolvedValue({ barterRequests: [] });
        const user = renderPage();
        expect(await screen.findByText("No barter proposals yet.")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Create Your First Offer" }));
        await waitFor(() => expect(listingsService.getListings).toHaveBeenCalled());
    });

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

    test("says when the proposals can't be loaded", async () => {
        barterService.getBarterRequests.mockRejectedValue(new Error("Internal server error"));
        renderPage();
        expect(await screen.findByText("Internal server error")).toBeInTheDocument();
    });
});
