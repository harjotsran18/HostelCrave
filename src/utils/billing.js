export const DELIVERY_FEE = 50;
export const GST_RATE = 0.05;

export const COUPONS = {
  HOSTEL50: { discount: 50, label: "₹50 flat off", minOrder: 0 },
  FIRSTORDER: { discount: 0, pct: 0.2, label: "20% off", minOrder: 0 },
  CHAI10: { discount: 0, pct: 0.1, label: "10% off", minOrder: 0 },
  WEEKEND: { freeDelivery: true, label: "Free delivery on ₹200+", minOrder: 200 },
};

/**
 * Computes coupon discount in INR for a given coupon key and cart subtotal.
 */
export function calculateCouponDiscount(appliedCoupon, cartTotal, deliveryFee = DELIVERY_FEE) {
  if (!appliedCoupon || !COUPONS[appliedCoupon]) return 0;
  const coupon = COUPONS[appliedCoupon];

  if (coupon.minOrder && cartTotal < coupon.minOrder) return 0;
  if (coupon.freeDelivery) return deliveryFee;
  if (coupon.discount) return Math.min(coupon.discount, cartTotal);
  if (coupon.pct) return Math.round(cartTotal * coupon.pct);

  return 0;
}

/**
 * Checks whether a coupon code is valid and satisfies minimum order constraints.
 */
export function evaluateCoupon(rawCode, cartTotal) {
  const code = (rawCode || "").trim().toUpperCase();
  const coupon = COUPONS[code];

  if (!coupon) {
    return { valid: false, error: "Invalid coupon code" };
  }
  if (coupon.minOrder && cartTotal < coupon.minOrder) {
    return {
      valid: false,
      error: `${code} requires a minimum order of ₹${coupon.minOrder}`,
    };
  }
  return { valid: true, code, coupon };
}

/**
 * Computes full order bill breakdown.
 */
export function calculateBill(cartTotal, appliedCoupon = null, hasItems = true) {
  if (!hasItems || cartTotal <= 0) {
    return {
      itemTotal: 0,
      deliveryFee: 0,
      gst: 0,
      couponDiscount: 0,
      finalTotal: 0,
    };
  }

  const deliveryFee = DELIVERY_FEE;
  const gst = Math.round(cartTotal * GST_RATE);
  const couponDiscount = calculateCouponDiscount(appliedCoupon, cartTotal, deliveryFee);
  const finalTotal = Math.max(0, cartTotal + deliveryFee + gst - couponDiscount);

  return {
    itemTotal: cartTotal,
    deliveryFee,
    gst,
    couponDiscount,
    finalTotal,
  };
}
