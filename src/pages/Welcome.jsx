import { useCallback, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import FormInput from "../components/FormInput";
import { AppContext } from "../context/AppContext";
import { HOSTEL_OPTIONS, validateStudentForm } from "../utils/validation";

function Welcome() {
  const navigate = useNavigate();
  const { setStudent } = useContext(AppContext);

  const [form, setForm] = useState({
    name: "",
    rollNumber: "",
    hostel: "",
    roomNumber: "",
    phone: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: "" } : prev));
  }, []);

  const handleBlur = useCallback(
    (e) => {
      const { name } = e.target;
      const fieldErrors = validateStudentForm(form);
      setErrors((prev) => ({ ...prev, [name]: fieldErrors[name] || "" }));
    },
    [form]
  );

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const newErrors = validateStudentForm(form);
      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }
      setStudent({
        ...form,
        name: form.name.trim(),
        rollNumber: form.rollNumber.trim(),
        roomNumber: form.roomNumber.trim(),
        phone: form.phone.trim(),
      });
      navigate("/home");
    },
    [form, navigate, setStudent]
  );

  return (
    <main className="welcome-page">
      <section className="welcome-left" aria-label="HostelCrave overview">
        <div className="welcome-left__content">
          <div className="welcome-logo">🍴 HostelCrave</div>
          <h1>
            Campus Food,
            <br />
            <span>Delivered Fast.</span>
          </h1>
          <p className="welcome-tagline">
            Order from your favourite campus outlets and get food delivered right to your hostel room.
          </p>

          <div className="features">
            <div className="feature-item">
              <span className="feature-icon" aria-hidden="true">⚡</span>
              <div>
                <strong>Quick Ordering</strong>
                <p>Place your order in under 60 seconds</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon" aria-hidden="true">🍔</span>
              <div>
                <strong>8+ Campus Outlets</strong>
                <p>Pizza, chai, kulcha, Chinese and more</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon" aria-hidden="true">📍</span>
              <div>
                <strong>Hostel Delivery</strong>
                <p>Direct to your room, no hassle</p>
              </div>
            </div>
          </div>

          <div className="welcome-stats">
            <div className="welcome-stat">
              <strong>500+</strong>
              <span>Orders daily</span>
            </div>
            <div className="welcome-stat">
              <strong>4.4★</strong>
              <span>Avg rating</span>
            </div>
            <div className="welcome-stat">
              <strong>20 min</strong>
              <span>Avg delivery</span>
            </div>
          </div>
        </div>
      </section>

      <section className="welcome-form-panel" aria-label="Student registration form">
        <div className="welcome-form">
          <div className="welcome-form__header">
            <h2>Welcome to HostelCrave 👋</h2>
            <p>Fill in your details to continue</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <FormInput
              id="name"
              label="Full Name"
              name="name"
              placeholder="e.g. Harjot Singh"
              value={form.name}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.name}
              required
            />

            <FormInput
              id="rollNumber"
              label="University Roll Number"
              name="rollNumber"
              placeholder="e.g. 102203456"
              value={form.rollNumber}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.rollNumber}
              required
            />

            <div className="form-row">
              <FormInput
                id="hostel"
                label="Hostel"
                type="select"
                name="hostel"
                value={form.hostel}
                onChange={handleChange}
                onBlur={handleBlur}
                options={HOSTEL_OPTIONS}
                error={errors.hostel}
                required
              />

              <FormInput
                id="roomNumber"
                label="Room Number"
                name="roomNumber"
                placeholder="e.g. 204"
                value={form.roomNumber}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.roomNumber}
                required
              />
            </div>

            <FormInput
              id="phone"
              label="Phone Number"
              type="tel"
              name="phone"
              placeholder="10-digit mobile number"
              value={form.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.phone}
              required
            />

            <button type="submit" className="btn-primary btn--full">
              Continue to Food 🍔
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default Welcome;
