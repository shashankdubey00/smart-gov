import { useEffect, useState } from "react";
import api from "../services/api";
import MainLayout from "../layouts/MainLayout";

const MyApplications = () => {
  const [apps, setApps] = useState([]);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const res = await api.get("/application/my");
        setApps(res.data);
      } catch (err) {
        alert("Failed to load applications");
      }
    };
    fetchApps();
  }, []);

  return (
    <MainLayout>
      <div className="page">
        <h2>My Applications</h2>
        <p>Keep a pulse on everything you have submitted so far.</p>

        {apps.length === 0 && (
          <div className="panel">
            <p>You have not submitted any applications yet.</p>
            <a className="btn" href="/submit">
              Submit your first application
            </a>
          </div>
        )}

        {apps.length > 0 && (
          <div className="panel">
            {apps.map((a) => (
              <div key={a._id} className="app-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3 style={{ margin: 0 }}>{a.title}</h3>
                  <span className="status-pill">{a.status}</span>
                </div>
                <p>{a.description}</p>
                <p style={{ fontSize: "14px", color: "#94a3b8" }}>
                  Tracking ID: <strong>{a.trackingId}</strong>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default MyApplications;
