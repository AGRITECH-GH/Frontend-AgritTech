import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import HomeRedirect from "@/components/HomeRedirect";

const Probe = () => {
    const location = useLocation();
    return <p data-testid="location">{location.pathname + location.search}</p>;
};

test("/ opens the marketplace with the same query", () => {
    render(
        <MemoryRouter initialEntries={["/?search=okra&category=c1"]}>
            <Routes>
                <Route path="/" element={<HomeRedirect />} />
                <Route path="/marketplace" element={<Probe />} />
            </Routes>
        </MemoryRouter>,
    );
    expect(screen.getByTestId("location")).toHaveTextContent("/marketplace?search=okra&category=c1");
});
