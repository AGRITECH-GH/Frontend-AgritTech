/**
 * Acceptance tests for the admin KYC review page.
 * adminService and auth are faked; the admin layout is stubbed to its children.
 */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { adminService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import AdminKYC from "@/pages/AdminKYC";

vi.mock("@/lib", () => ({
    adminService: {
        getPendingKYCSubmissions: vi.fn(),
        getReviewedKYCSubmissions: vi.fn(),
        getKYCStatus: vi.fn(),
        approveKYC: vi.fn(),
        rejectKYC: vi.fn(),
        resendKYCDecisionEmail: vi.fn(),
    },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: vi.fn() }));
vi.mock("@/components/admin/AdminLayout", () => ({ default: ({ children }) => <div>{children}</div> }));

const submission = (id, overrides = {}) => ({
    id,
    fullName: `Farmer ${id}`,
    email: `${id}@example.test`,
    phoneNumber: "0240000000",
    region: "Volta",
    kycStatus: "PENDING",
    kycSubmittedAt: "2026-01-10T09:00:00Z",
    nationalIdImageUrl: `https://files.test/${id}-id.jpg`,
    farmRegistrationImageUrl: `https://files.test/${id}-farm.pdf`,
    businessCertificateImageUrl: "",
    ...overrides,
});

const AMA = submission("ama");
const KOFI = submission("kofi", { kycSubmittedAt: new Date().toISOString() });

const pendingResponse = (items, total = items.length) => ({ submissions: items, pagination: { total } });

const detailsFor = (items) => (id) => Promise.resolve({ user: items.find((item) => item.id === id) });

const renderKyc = async ({ pending = [AMA, KOFI], reviewed = [], total } = {}) => {
    adminService.getPendingKYCSubmissions.mockResolvedValue(pendingResponse(pending, total));
    adminService.getReviewedKYCSubmissions.mockResolvedValue(pendingResponse(reviewed));
    adminService.getKYCStatus.mockImplementation(detailsFor([...pending, ...reviewed]));
    render(<AdminKYC />);
    await waitFor(() => expect(adminService.getPendingKYCSubmissions).toHaveBeenCalled());
};

const queueList = () => screen.getByRole("heading", { name: /farmers$/i }).closest("section");
const listItem = (name) => within(queueList()).getByText(name).closest("button");
const detailsHeading = (name) => screen.findByRole("heading", { level: 2, name });
const summaryValue = (label) => screen.getByText(label).nextElementSibling;

beforeEach(() => {
    useAuth.mockReturnValue({ user: { fullName: "Admin Ada", email: "ada@example.test" } });
    vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
});

describe("Admin KYC: pending queue", () => {
    test("lists pending submissions and opens the first one", async () => {
        await renderKyc();

        expect(await within(queueList()).findByText("Farmer ama")).toBeInTheDocument();
        expect(within(queueList()).getByText("Farmer kofi")).toBeInTheDocument();
        expect(await detailsHeading("Farmer ama")).toBeInTheDocument();
        expect(adminService.getKYCStatus).toHaveBeenCalledWith("ama");
        expect(adminService.getPendingKYCSubmissions).toHaveBeenCalledWith({
            search: undefined,
            page: 1,
            limit: 50,
        });
    });

    test("summary shows the listed count, today's submissions and the queue total", async () => {
        await renderKyc({ total: 7 });
        await detailsHeading("Farmer ama");

        expect(summaryValue("Pending reviews")).toHaveTextContent("2");
        expect(summaryValue("Submitted today")).toHaveTextContent("1");
        expect(summaryValue("Queue total")).toHaveTextContent("7");
    });

    test("choosing another submission loads its details", async () => {
        await renderKyc();
        await detailsHeading("Farmer ama");

        await userEvent.click(listItem("Farmer kofi"));

        expect(await detailsHeading("Farmer kofi")).toBeInTheDocument();
        expect(adminService.getKYCStatus).toHaveBeenLastCalledWith("kofi");
    });

    test("shows image documents, PDF documents and missing ones", async () => {
        await renderKyc();
        await detailsHeading("Farmer ama");

        expect(await screen.findByRole("img", { name: "National ID" })).toHaveAttribute(
            "src",
            "https://files.test/ama-id.jpg",
        );
        expect(screen.getByTitle("Farm Registration")).toHaveAttribute("src", "https://files.test/ama-farm.pdf");
        expect(screen.getByText("Business Certificate is missing.")).toBeInTheDocument();
    });

    test("searches on Enter and with the Search button", async () => {
        await renderKyc();
        const box = screen.getByPlaceholderText("Search farmer by name or email");

        await userEvent.type(box, "  ama {Enter}");
        await waitFor(() =>
            expect(adminService.getPendingKYCSubmissions).toHaveBeenLastCalledWith({ search: "ama", page: 1, limit: 50 }),
        );

        await userEvent.clear(box);
        await userEvent.type(box, "kofi");
        await userEvent.click(screen.getByRole("button", { name: "Search" }));
        await waitFor(() =>
            expect(adminService.getPendingKYCSubmissions).toHaveBeenLastCalledWith({ search: "kofi", page: 1, limit: 50 }),
        );
    });

    test("refresh loads the queue again", async () => {
        await renderKyc();
        await detailsHeading("Farmer ama");

        await userEvent.click(screen.getByRole("button", { name: "Refresh" }));

        await waitFor(() => expect(adminService.getPendingKYCSubmissions).toHaveBeenCalledTimes(2));
    });

    test("an empty queue says so", async () => {
        await renderKyc({ pending: [] });

        expect(await screen.findByText("No pending KYC submissions")).toBeInTheDocument();
        expect(screen.getByText("Queue cleared")).toBeInTheDocument();
    });

    test("shows why the queue failed to load", async () => {
        adminService.getPendingKYCSubmissions.mockRejectedValue(new Error("Server unavailable"));
        render(<AdminKYC />);

        expect(await screen.findByText("Server unavailable")).toBeInTheDocument();
    });
});

describe("Admin KYC: decisions", () => {
    test("approving moves to the decision history filtered to approved", async () => {
        adminService.approveKYC.mockResolvedValue({ user: { ...AMA, kycStatus: "APPROVED" }, emailNotificationSent: true });
        await renderKyc();
        await detailsHeading("Farmer ama");

        await userEvent.click(screen.getByRole("button", { name: "Approve KYC" }));

        expect(adminService.approveKYC).toHaveBeenCalledWith("ama");
        expect(await screen.findByText("KYC approved and notification email delivered.")).toBeInTheDocument();
        await waitFor(() =>
            expect(adminService.getReviewedKYCSubmissions).toHaveBeenLastCalledWith({
                search: undefined,
                status: "APPROVED",
                page: 1,
                limit: 50,
            }),
        );
    });

    test("says when the approval email was not delivered", async () => {
        adminService.approveKYC.mockResolvedValue({ emailNotificationSent: false });
        await renderKyc();
        await detailsHeading("Farmer ama");

        await userEvent.click(screen.getByRole("button", { name: "Approve KYC" }));

        expect(
            await screen.findByText("KYC approved, but the notification email could not be delivered."),
        ).toBeInTheDocument();
    });

    test("rejecting needs a reason", async () => {
        await renderKyc();
        await detailsHeading("Farmer ama");

        await userEvent.click(screen.getByRole("button", { name: "Reject KYC" }));

        expect(screen.getByText("A rejection reason is required.")).toBeInTheDocument();
        expect(adminService.rejectKYC).not.toHaveBeenCalled();
    });

    test("rejecting sends the trimmed reason and moves to rejected decisions", async () => {
        adminService.rejectKYC.mockResolvedValue({ emailNotificationSent: true });
        await renderKyc();
        await detailsHeading("Farmer ama");

        await userEvent.type(screen.getByLabelText("Rejection reason"), "  ID photo is blurry  ");
        await userEvent.click(screen.getByRole("button", { name: "Reject KYC" }));

        expect(adminService.rejectKYC).toHaveBeenCalledWith("ama", "ID photo is blurry");
        expect(await screen.findByText("KYC rejected and notification email delivered.")).toBeInTheDocument();
        await waitFor(() =>
            expect(adminService.getReviewedKYCSubmissions).toHaveBeenLastCalledWith(
                expect.objectContaining({ status: "REJECTED" }),
            ),
        );
    });

    test("shows why a decision failed", async () => {
        adminService.approveKYC.mockRejectedValue(new Error("Already reviewed"));
        await renderKyc();
        await detailsHeading("Farmer ama");

        await userEvent.click(screen.getByRole("button", { name: "Approve KYC" }));

        expect(await screen.findByText("Already reviewed")).toBeInTheDocument();
    });
});

describe("Admin KYC: decision history", () => {
    const REJECTED = submission("esi", {
        kycStatus: "REJECTED",
        kycRejectReason: "Certificate expired",
        kycEmailLastSentAt: "2026-01-11T10:00:00Z",
        kycEmailLastAction: "REJECT",
        kycEmailLastError: "Mailbox full",
    });
    const APPROVED = submission("yaw", {
        kycStatus: "APPROVED",
        kycEmailLastSentAt: "2026-01-11T10:00:00Z",
        kycEmailLastAction: "APPROVE",
    });

    const openHistory = async (reviewed = [REJECTED, APPROVED]) => {
        await renderKyc({ reviewed });
        await userEvent.click(screen.getByRole("button", { name: "Decision History" }));
        await waitFor(() => expect(adminService.getReviewedKYCSubmissions).toHaveBeenCalled());
    };

    test("filters by decision", async () => {
        await openHistory();

        await userEvent.click(screen.getByRole("button", { name: "Rejected" }));

        await waitFor(() =>
            expect(adminService.getReviewedKYCSubmissions).toHaveBeenLastCalledWith(
                expect.objectContaining({ status: "REJECTED" }),
            ),
        );
        await userEvent.click(screen.getByRole("button", { name: "All" }));
        await waitFor(() =>
            expect(adminService.getReviewedKYCSubmissions).toHaveBeenLastCalledWith(
                expect.objectContaining({ status: undefined }),
            ),
        );
    });

    test("a rejected decision shows its reason and the failed email", async () => {
        await openHistory();

        expect(await detailsHeading("Farmer esi")).toBeInTheDocument();
        expect(screen.getByText("Certificate expired")).toBeInTheDocument();
        expect(screen.getByText("Last email error: Mailbox full")).toBeInTheDocument();
        expect(screen.getByText("Notification failed")).toBeInTheDocument();
        expect(screen.getByText(/The rejection email could not be delivered/)).toBeInTheDocument();
    });

    test("a delivered decision email says so", async () => {
        await openHistory([APPROVED]);

        expect(await detailsHeading("Farmer yaw")).toBeInTheDocument();
        expect(screen.getByText("Notification delivered")).toBeInTheDocument();
        expect(screen.getByText("The approval email was accepted by the email service.")).toBeInTheDocument();
    });

    test("resending the decision email reports success", async () => {
        adminService.resendKYCDecisionEmail.mockResolvedValue({ message: "Email resent" });
        await openHistory();
        await detailsHeading("Farmer esi");

        await userEvent.click(screen.getByRole("button", { name: "Resend decision email" }));

        expect(adminService.resendKYCDecisionEmail).toHaveBeenCalledWith("esi");
        expect(await screen.findByText("Email resent")).toBeInTheDocument();
    });

    test("resending reports an undelivered email as an error", async () => {
        adminService.resendKYCDecisionEmail.mockResolvedValue({ emailNotificationSent: false });
        await openHistory();
        await detailsHeading("Farmer esi");

        await userEvent.click(screen.getByRole("button", { name: "Resend decision email" }));

        expect(await screen.findByText("KYC decision email could not be delivered.")).toBeInTheDocument();
    });
});
