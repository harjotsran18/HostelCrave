export const HOSTEL_OPTIONS = [
  { value: "", label: "Select Hostel" },
  { value: "Marco Polo", label: "Marco Polo" },
  { value: "Armstrong", label: "Armstrong" },
  { value: "Alfred Nobel", label: "Alfred Nobel" },
  { value: "Archimedes", label: "Archimedes" },
  { value: "Pie A", label: "Pie A" },
  { value: "Pie B", label: "Pie B" },
  { value: "Columbus", label: "Columbus" },
  { value: "Vasco", label: "Vasco" },
];

/**
 * Validates common student delivery fields shared between Welcome and Profile forms.
 */
function validateCommonFields(form = {}) {
  const errors = {};
  const name = (form.name || "").trim();
  const roomNumber = (form.roomNumber || "").trim();
  const phone = (form.phone || "").trim();

  if (!name) {
    errors.name = "Name is required";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters";
  }

  if (!form.hostel) {
    errors.hostel = "Please select a hostel";
  }

  if (!roomNumber) {
    errors.roomNumber = "Room number is required";
  } else if (!/^[a-zA-Z0-9-]{1,10}$/.test(roomNumber)) {
    errors.roomNumber = "Enter a valid room number";
  }

  if (!phone) {
    errors.phone = "Phone number is required";
  } else if (!/^\d{10}$/.test(phone)) {
    errors.phone = "Enter a valid 10-digit number";
  }

  return errors;
}

/**
 * Validates the student onboarding form on the Welcome page.
 */
export function validateStudentForm(form = {}) {
  const errors = validateCommonFields(form);
  const rollNumber = (form.rollNumber || "").trim();

  if (!rollNumber) {
    errors.rollNumber = "Roll number is required";
  } else if (!/^[a-zA-Z0-9]{4,15}$/.test(rollNumber)) {
    errors.rollNumber = "Enter a valid roll number (4-15 characters)";
  }

  return errors;
}

/**
 * Validates the profile edit form on the Profile page.
 */
export function validateProfileForm(form = {}) {
  return validateCommonFields(form);
}

/**
 * Validates optional checkout delivery instructions.
 */
export function validateDeliveryNotes(notes = "") {
  if (notes.length > 120) {
    return "Delivery instructions must be 120 characters or fewer";
  }
  return "";
}

/**
 * Validates raw coupon code format before checking available coupons.
 */
export function validateCouponInput(code = "") {
  const trimmed = code.trim();
  if (!trimmed) {
    return "Please enter a coupon code";
  }
  if (!/^[A-Z0-9]{3,16}$/i.test(trimmed)) {
    return "Coupon code must be 3-16 letters or numbers";
  }
  return "";
}
