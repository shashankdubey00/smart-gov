import { useState } from "react";
import api from "../services/api";
import MainLayout from "../layouts/MainLayout";

const Feedback = () => {
  const [applicationId, setApplicationId] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const requestOTP = async () => {
    if (!applicationId) return alert("Enter application ID first");

    try {
      await api.post("/otp/request", { applicationId });
      alert("OTP sent! Check server console.");
      setOtpSent(true);
    } catch (err) {
      alert("Failed to send OTP");
    }
  };

  const submitFeedback = async (e) => {
    if (e) e.preventDefault();
    if (!applicationId || !otpCode || !rating) {
      return alert("Please fill all fields");
    }

    try {
      const res = await api.post("/feedback/submit", {
        applicationId,
        otpCode,
        rating,
        comment,
      });

      alert("Feedback submitted successfully!");
      console.log(res.data);
      window.location.href = "/my-apps";
    } catch (err) {
      alert("Error submitting feedback");
    }
  };

  return (
    <MainLayout>
      <div className="page">
        <h2>Submit Feedback</h2>
        <p>Help us improve services by rating your experience for a specific application.</p>

        <div className="panel">
          <form onSubmit={submitFeedback}>
            <label>Application ID</label>
            <input
              type="text"
              placeholder="Enter Application ID"
              value={applicationId}
              onChange={(e) => setApplicationId(e.target.value)}
            />

            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <button type="button" className="btn ghost" onClick={requestOTP}>
                {otpSent ? "Resend OTP" : "Send OTP"}
              </button>
              {otpSent && <span style={{ color: "#93c5fd", alignSelf: "center" }}>OTP sent — check server console.</span>}
            </div>

            {otpSent && (
              <>
                <label>OTP Code</label>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                />

                <label>Rate your experience</label>
                <select value={rating} onChange={(e) => setRating(e.target.value)}>
                  <option value="1">1 (Very Bad)</option>
                  <option value="2">2 (Bad)</option>
                  <option value="3">3 (Average)</option>
                  <option value="4">4 (Good)</option>
                  <option value="5">5 (Excellent)</option>
                </select>

                <label>Comments</label>
                <textarea
                  placeholder="Write your feedback"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                ></textarea>

                <button type="submit" className="btn">
                  Submit Feedback
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default Feedback;
