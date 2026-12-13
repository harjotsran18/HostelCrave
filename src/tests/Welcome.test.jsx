import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Welcome from "../pages/Welcome";
import { AppProvider } from "../context/AppContext";

function renderWelcome() {
  return render(
    <MemoryRouter
      initialEntries={["/"]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AppProvider>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/home" element={<div>Home Destination</div>} />
        </Routes>
      </AppProvider>
    </MemoryRouter>
  );
}

describe("Welcome page form validation & submission", () => {
  it("shows validation errors when submitting empty form", async () => {
    const user = userEvent.setup();
    renderWelcome();

    await user.click(screen.getByRole("button", { name: /continue to food/i }));

    expect(screen.getByText(/Name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Roll number is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Please select a hostel/i)).toBeInTheDocument();
    expect(screen.getByText(/Room number is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Phone number is required/i)).toBeInTheDocument();
  });

  it("submits valid student details and navigates to home", async () => {
    const user = userEvent.setup();
    renderWelcome();

    await user.type(screen.getByLabelText(/Full Name/i), "Harjot Singh");
    await user.type(screen.getByLabelText(/University Roll Number/i), "102203456");
    await user.selectOptions(screen.getByRole("combobox", { name: /Hostel/i }), "Marco Polo");
    await user.type(screen.getByLabelText(/Room Number/i), "204");
    await user.type(screen.getByLabelText(/Phone Number/i), "9876543210");

    await user.click(screen.getByRole("button", { name: /continue to food/i }));

    expect(await screen.findByText("Home Destination")).toBeInTheDocument();
    const storedStudent = JSON.parse(localStorage.getItem("student"));
    expect(storedStudent.name).toBe("Harjot Singh");
    expect(storedStudent.hostel).toBe("Marco Polo");
  });
});
