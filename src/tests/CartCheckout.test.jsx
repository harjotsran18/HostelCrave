import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import { AppProvider } from "../context/AppContext";

function seedSession() {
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
  localStorage.setItem(
    "cart",
    JSON.stringify([
      {
        id: 1,
        name: "Margherita Pizza",
        price: 200,
        quantity: 1,
        image: "🍕",
      },
    ])
  );
}

describe("Cart and Checkout workflows", () => {
  it("updates item quantity and total in Cart", async () => {
    seedSession();
    const user = userEvent.setup();

    render(
      <MemoryRouter
        initialEntries={["/cart"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AppProvider>
          <Routes>
            <Route path="/cart" element={<Cart />} />
          </Routes>
        </AppProvider>
      </MemoryRouter>
    );

    expect(screen.getByText("Margherita Pizza")).toBeInTheDocument();
    expect(screen.getByText("₹260")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Increase quantity of Margherita Pizza/i }));
    expect(screen.getByText("₹470")).toBeInTheDocument();
  });

  it("completes multi-step Checkout with coupon and places order", async () => {
    seedSession();
    const user = userEvent.setup();

    render(
      <MemoryRouter
        initialEntries={["/checkout"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AppProvider>
          <Routes>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/success" element={<div>Order Placed View</div>} />
          </Routes>
        </AppProvider>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: /Continue to Payment/i }));
    await user.type(screen.getByLabelText("Coupon code"), "HOSTEL50");
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getByText(/₹50 flat off applied/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Review Order/i }));
    await user.click(screen.getByRole("button", { name: /Place Order/i }));

    expect(await screen.findByText("Order Placed View")).toBeInTheDocument();
    const storedOrders = JSON.parse(localStorage.getItem("orders"));
    expect(storedOrders).toHaveLength(1);
    expect(storedOrders[0].total).toBe(210);
  });
});
