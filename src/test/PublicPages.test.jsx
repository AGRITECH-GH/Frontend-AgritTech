import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Features from "@/pages/Features";
import Pricing from "@/pages/Pricing";
import Support from "@/pages/Support";

const renderAt = (path, Page) =>
    render(
        <MemoryRouter initialEntries={[path]}>
            <Page />
        </MemoryRouter>,
    );

describe("public pages", () => {
    test("Features covers each kind of account", () => {
        renderAt("/features", Features);
        expect(screen.getByRole("heading", { level: 1, name: "What you can do on FarmBridge" })).toBeInTheDocument();
        for (const group of ["For buyers", "For farmers", "For field agents"]) {
            expect(screen.getByRole("heading", { name: group })).toBeInTheDocument();
        }
        expect(screen.getByRole("link", { name: "Create an account" })).toHaveAttribute("href", "/signup");
    });

    test("Pricing says what FarmBridge charges", () => {
        renderAt("/pricing", Pricing);
        expect(screen.getByText(/no fee to create an account/i)).toBeInTheDocument();
        expect(screen.getByText(/adds no service fee/i)).toBeInTheDocument();
    });

    test("Support gives an email address and help links", () => {
        renderAt("/support", Support);
        expect(screen.getByRole("link", { name: "info@farmbridgeafrica.com" })).toHaveAttribute(
            "href",
            "mailto:info@farmbridgeafrica.com",
        );
        expect(screen.getByRole("link", { name: "Reset your password" })).toHaveAttribute("href", "/forgot-password");
    });

    test("the top bar marks the current page", () => {
        renderAt("/pricing", Pricing);
        const [desktopLink] = screen.getAllByRole("link", { name: "Pricing" });
        expect(desktopLink).toHaveAttribute("aria-current", "page");
    });
});
