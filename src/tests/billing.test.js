import { describe, expect, it } from "vitest";
import { calculateBill, evaluateCoupon } from "../utils/billing";

describe("billing utilities", () => {
  it("calculates zeroed bill when cart is empty", () => {
    expect(calculateBill(0, null, false)).toEqual({
      itemTotal: 0,
      deliveryFee: 0,
      gst: 0,
      couponDiscount: 0,
      finalTotal: 0,
    });
  });

  it("calculates delivery fee, 5% GST, and flat coupon discount", () => {
    const bill = calculateBill(200, "HOSTEL50", true);
    expect(bill).toEqual({
      itemTotal: 200,
      deliveryFee: 50,
      gst: 10,
      couponDiscount: 50,
      finalTotal: 210,
    });
  });

  it("enforces minimum order on WEEKEND coupon", () => {
    expect(evaluateCoupon("WEEKEND", 150)).toEqual({
      valid: false,
      error: "WEEKEND requires a minimum order of ₹200",
    });

    const validResult = evaluateCoupon("weekend", 250);
    expect(validResult.valid).toBe(true);
    expect(calculateBill(250, "WEEKEND", true).couponDiscount).toBe(50);
  });

  it("rejects unknown coupon codes", () => {
    expect(evaluateCoupon("NOPE", 300)).toEqual({
      valid: false,
      error: "Invalid coupon code",
    });
  });
});
