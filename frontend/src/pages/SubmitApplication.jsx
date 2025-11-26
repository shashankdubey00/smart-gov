import { useState } from "react";
import api from "../services/api";
import MainLayout from "../layouts/MainLayout";

const SubmitApplication = () => {
  const [form, setForm] = useState({
    title: "",
    description: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/application/submit", form);
      alert("Application submitted! Tracking ID: " + res.data.trackingId);
      window.location.href = "/my-apps";
    } catch (err) {
      alert("Failed to submit application");
    }
  };

  return (
    <MainLayout>
      <div className="page">
        <h2>Submit New Application</h2>
        <p>Share the details of your request so the right official can take action.</p>

        <div className="panel">
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Application Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />

            <textarea
              placeholder="Describe your request or issue in detail"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />

            <button type="submit" className="btn">
              Submit Application
            </button>
          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default SubmitApplication;
