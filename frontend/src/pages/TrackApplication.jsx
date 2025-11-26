import { useState } from "react";
import api from "../services/api";
import MainLayout from "../layouts/MainLayout";

const TrackApplication = () => {
  const [trackingId, setTrackingId] = useState("");
  const [data, setData] = useState(null);

  const handleTrack = async (e) => {
    if (e) e.preventDefault();
    try {
      const res = await api.get(`/application/track/${trackingId}`);
      setData(res.data);
    } catch (err) {
      alert("Invalid Tracking ID");
    }
  };

  return (
    <MainLayout>
      <div className="page">
        <h2>Track Application</h2>
        <p>Enter your tracking ID to pull the latest status from the system.</p>

        <div className="panel">
          <form onSubmit={handleTrack}>
            <input
              type="text"
              placeholder="Enter Tracking ID"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
            />

            <button type="submit" className="btn">
              Track Application
            </button>
          </form>
        </div>

        {data && (
          <div className="result-box">
            <h3>{data.title}</h3>
            <p>
              Status: <span className="status-pill">{data.status}</span>
            </p>
            <p>Description: {data.description}</p>
            <p>Created: {new Date(data.createdAt).toLocaleString()}</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default TrackApplication;
