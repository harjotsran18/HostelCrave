import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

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

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.rollNumber.trim()) newErrors.rollNumber = "Roll number is required";
    if (!form.hostel) newErrors.hostel = "Please select a hostel";
    if (!form.roomNumber.trim()) newErrors.roomNumber = "Room number is required";
    if (!form.phone.trim()) newErrors.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(form.phone.trim())) newErrors.phone = "Enter a valid 10-digit number";
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setStudent(form);
    navigate("/home");
  };

  return (
    <div className="welcome-page">
      {/* Left Panel */}
      <div className="welcome-left">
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
              <span className="feature-icon">⚡</span>
              <div>
                <strong>Quick Ordering</strong>
                <p>Place your order in under 60 seconds</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🍔</span>
              <div>
                <strong>8+ Campus Outlets</strong>
                <p>Pizza, chai, kulcha, Chinese and more</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📍</span>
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
      </div>

      {/* Right Panel */}
      <div className="welcome-form-panel">
        <div className="welcome-form">
          <div className="welcome-form__header">
            <h2>Welcome to HostelCrave 👋</h2>
            <p>Fill in your details to continue</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                name="name"
                placeholder="e.g. Harjot Singh"
                value={form.name}
                onChange={handleChange}
                className={errors.name ? "input--error" : ""}
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="rollNumber">University Roll Number</label>
              <input
                id="rollNumber"
                type="text"
                name="rollNumber"
                placeholder="e.g. 102203456"
                value={form.rollNumber}
                onChange={handleChange}
                className={errors.rollNumber ? "input--error" : ""}
              />
              {errors.rollNumber && <span className="form-error">{errors.rollNumber}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="hostel">Hostel</label>
                <select
                  id="hostel"
                  name="hostel"
                  value={form.hostel}
                  onChange={handleChange}
                  className={errors.hostel ? "input--error" : ""}
                >
                  <option value="">Select Hostel</option>
                  <option>Marco Polo</option>
                  <option>Armstrong</option>
                  <option>Alfred Nobel</option>
                  <option>Archimedes</option>
                  <option>Pie A</option>
                  <option>Pie B</option>
                  <option>Columbus</option>
                  <option>Vasco</option>
                </select>
                {errors.hostel && <span className="form-error">{errors.hostel}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="roomNumber">Room Number</label>
                <input
                  id="roomNumber"
                  type="text"
                  name="roomNumber"
                  placeholder="e.g. 204"
                  value={form.roomNumber}
                  onChange={handleChange}
                  className={errors.roomNumber ? "input--error" : ""}
                />
                {errors.roomNumber && <span className="form-error">{errors.roomNumber}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                name="phone"
                placeholder="10-digit mobile number"
                value={form.phone}
                onChange={handleChange}
                className={errors.phone ? "input--error" : ""}
              />
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            <button type="submit" className="btn-primary btn--full">
              Continue to Food 🍔
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Welcome;