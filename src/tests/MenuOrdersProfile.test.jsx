import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Menu from "../pages/Menu";
import Orders from "../pages/Orders";
import OrderDetails from "../pages/OrderDetails";
import Profile from "../pages/Profile";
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
];

const mockMenu = [
  {
    id: 1,
    restaurantId: "lapinoz",
    name: "Margherita Pizza",
    category: "Pizza",
    price: 199,
    veg: true,
    image: "🍕",
    rating: 4.6,
    calories: 320,
    trending: true,
  },
  {
    id: 3,
    restaurantId: "lapinoz",
    name: "Garlic Bread",
    category: "Sides",
    price: 129,
    veg: true,
    image: "🥖",
    rating: 4.2,
    calories: 210,
    trending: true,
  },
];

describe("Menu, Orders, and Profile pages", () => {
  it("loads Menu by dynamic restaurantId, filters categories, and opens detail modal", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockImplementation((url) => {
      const payload = String(url).includes("restaurants.json") ? mockRestaurants : mockMenu;
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(payload) });
    });

    render(
      <MemoryRouter
        initialEntries={["/menu/lapinoz"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AppProvider>
          <Routes>
            <Route path="/menu/:restaurantId" element={<Menu />} />
          </Routes>
        </AppProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText("La Pino'z Pizza")).toBeInTheDocument();
    expect(screen.getByText("Margherita Pizza")).toBeInTheDocument();
    expect(screen.getByText("Garlic Bread")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Sides" }));
    expect(screen.queryByText("Margherita Pizza")).not.toBeInTheDocument();
    expect(screen.getByText("Garlic Bread")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "View details for Garlic Bread" }));
    expect(screen.getByRole("dialog", { name: "Details for Garlic Bread" })).toBeInTheDocument();
  });

  it("navigates from Orders list to dynamic OrderDetails route and refreshes status", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      "orders",
      JSON.stringify([
        {
          id: "HC100001",
          status: "Order Confirmed",
          date: "12/13/2026",
          payment: "UPI",
          total: 260,
          student: { hostel: "Marco Polo", roomNumber: "204" },
          items: [{ id: 1, name: "Margherita Pizza", price: 200, quantity: 1, image: "🍕" }],
        },
      ])
    );

    render(
      <MemoryRouter
        initialEntries={["/orders"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AppProvider>
          <Routes>
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:orderId" element={<OrderDetails />} />
          </Routes>
        </AppProvider>
      </MemoryRouter>
    );

    expect(screen.getByText("Order Confirmed")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Refresh Status/i }));
    expect(await screen.findByText("Preparing")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /View Receipt/i }));
    expect(await screen.findByText("Order #HC100001")).toBeInTheDocument();
  });

  it("validates and saves edited profile details", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      "student",
      JSON.stringify({
        name: "Harjot Singh",
        rollNumber: "102203456",
        hostel: "Marco Polo",
        roomNumber: "204",
        phone: "9876543210",
      })
    );

    render(
      <MemoryRouter
        initialEntries={["/profile"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AppProvider>
          <Profile />
        </AppProvider>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: /Edit Profile/i }));
    const roomInput = screen.getByLabelText(/Room Number/i);
    await user.clear(roomInput);
    await user.type(roomInput, "305");
    await user.click(screen.getByRole("button", { name: /Save Changes/i }));

    expect(await screen.findByText("305")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("student")).roomNumber).toBe("305");
  });
});
