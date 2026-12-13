import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FoodCard from "../components/FoodCard";
import { AppProvider } from "../context/AppContext";

const sampleItem = {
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
};

describe("FoodCard component", () => {
  it("renders item details and adds item to cart on click", async () => {
    const user = userEvent.setup();
    const onViewDetails = vi.fn();

    render(
      <AppProvider>
        <FoodCard item={sampleItem} onViewDetails={onViewDetails} />
      </AppProvider>
    );

    expect(screen.getByText("Margherita Pizza")).toBeInTheDocument();
    expect(screen.getByText("₹199")).toBeInTheDocument();
    expect(screen.getByText("🔥 320 kcal")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add Margherita Pizza to cart" }));
    const savedCart = JSON.parse(localStorage.getItem("cart"));
    expect(savedCart).toHaveLength(1);
    expect(savedCart[0].quantity).toBe(1);

    await user.click(screen.getByRole("button", { name: "View details for Margherita Pizza" }));
    expect(onViewDetails).toHaveBeenCalledTimes(1);
  });
});
