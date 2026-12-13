import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Home from "../pages/Home";
import { AppProvider } from "../context/AppContext";

const mockRestaurants = [
  {
    id: "lapinoz",
    name: "La Pino'z Pizza",
    image: "🍕",
    description: "Pizza, garlic bread and fast food",
    rating: 4.4,
    time: "25-35 min",
    badge: "🔥 Popular",
    cuisine: "Italian",
  },
  {
    id: "chai-nagri",
    name: "Chai Nagri",
    image: "☕",
    description: "Tea, coffee and snacks",
    rating: 4.3,
    time: "15-25 min",
    badge: "⚡ Fast",
    cuisine: "Beverages",
  },
];

const mockMenu = [
  { id: 1, restaurantId: "lapinoz", name: "Margherita Pizza", price: 199, veg: true },
  { id: 4, restaurantId: "chai-nagri", name: "Masala Chai", price: 25, veg: true },
];

function mockFetchSuccess() {
  return vi.spyOn(globalThis, "fetch").mockImplementation((url) => {
    const endpoint = String(url);
    let payload = [];
    if (endpoint.includes("restaurants.json")) payload = mockRestaurants;
    if (endpoint.includes("menu.json")) payload = mockMenu;
    if (endpoint.includes("offers.json")) payload = [{ code: "HOSTEL50", text: "50 off" }];

    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(payload),
    });
  });
}

describe("Home page async API states & filtering", () => {
  it("renders loading skeletons, loads restaurants, and handles empty search state", async () => {
    const user = userEvent.setup();
    mockFetchSuccess();

    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppProvider>
          <Home />
        </AppProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole("status", { name: /Loading content/i })).toBeInTheDocument();
    expect(await screen.findByText("La Pino'z Pizza")).toBeInTheDocument();
    expect(screen.getByText("Chai Nagri")).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Search restaurants/i);
    await user.type(searchInput, "Nonexistent Outlet");

    expect(screen.getByText("No restaurants found")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear Filters" }));
    expect(screen.getByText("La Pino'z Pizza")).toBeInTheDocument();
  });

  it("shows error state on API failure and recovers on retry", async () => {
    const user = userEvent.setup();
    let calls = 0;

    vi.spyOn(globalThis, "fetch").mockImplementation((url) => {
      const endpoint = String(url);
      if (endpoint.includes("offers.json")) {
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) });
      }
      calls += 1;
      if (calls <= 2) {
        return Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) });
      }
      const payload = endpoint.includes("restaurants.json") ? mockRestaurants : mockMenu;
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(payload) });
    });

    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppProvider>
          <Home />
        </AppProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText("Unable to load data")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Try Again/i }));
    expect(await screen.findByText("La Pino'z Pizza")).toBeInTheDocument();
  });
});
