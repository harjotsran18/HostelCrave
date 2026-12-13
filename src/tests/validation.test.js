import { describe, expect, it } from "vitest";
import {
  validateCouponInput,
  validateDeliveryNotes,
  validateProfileForm,
  validateStudentForm,
} from "../utils/validation";

describe("validation utilities", () => {
  it("returns required field errors when student form is empty", () => {
    const errors = validateStudentForm({});
    expect(errors).toEqual({
      name: "Name is required",
      rollNumber: "Roll number is required",
      hostel: "Please select a hostel",
      roomNumber: "Room number is required",
      phone: "Phone number is required",
    });
  });

  it("validates phone number format and roll number length", () => {
    const errors = validateStudentForm({
      name: "Harjot Singh",
      rollNumber: "12",
      hostel: "Marco Polo",
      roomNumber: "204",
      phone: "98765",
    });
    expect(errors.rollNumber).toBe("Enter a valid roll number (4-15 characters)");
    expect(errors.phone).toBe("Enter a valid 10-digit number");
  });

  it("passes with valid student form values", () => {
    const errors = validateStudentForm({
      name: "Harjot Singh",
      rollNumber: "102203456",
      hostel: "Marco Polo",
      roomNumber: "204",
      phone: "9876543210",
    });
    expect(errors).toEqual({});
  });

  it("validates profile edit fields without requiring rollNumber", () => {
    const errors = validateProfileForm({
      name: "Aman",
      hostel: "Armstrong",
      roomNumber: "101",
      phone: "9988776655",
    });
    expect(errors).toEqual({});
  });

  it("rejects delivery notes over 120 characters", () => {
    expect(validateDeliveryNotes("a".repeat(121))).toMatch(/120 characters/);
    expect(validateDeliveryNotes("Leave at reception")).toBe("");
  });

  it("validates coupon input format", () => {
    expect(validateCouponInput("   ")).toBe("Please enter a coupon code");
    expect(validateCouponInput("BAD!@")).toMatch(/3-16 letters/);
    expect(validateCouponInput("HOSTEL50")).toBe("");
  });
});
