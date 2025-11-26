import { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import { getAssignedApplications, updateApplicationStatus } from "../../services/officialService";

const OfficialDashboard = () => {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getAssignedApplications();
      setApps(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load assigned applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpdate = async (appId, status) => {
    if (!confirm(`Change status to "${status}" ?`)) return;
    try {
      setBusyId(appId);
      await updateApplicationStatus(appId, status);
      alert("Status updated");
      await load();
    } catch (err) {
      console.error(err);
      alert("Failed to update status");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <MainLayout>
      <div className="page">
        <h2>Assigned Applications</h2>

        {loading && <p>Loading...</p>}

        {!loading && apps.length === 0 && <p>No assigned applications.</p>}

        {!loading && apps.length > 0 && (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #ccc" }}>
                <th>Tracking ID</th>
                <th>Title</th>
                <th>Citizen</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {apps.map((a) => (
                <tr key={a._id} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "8px" }}>{a.trackingId}</td>
                  <td style={{ padding: "8px" }}>{a.title}</td>
                  <td style={{ padding: "8px" }}>{a.citizenName || a.citizenId}</td>
                  <td style={{ padding: "8px" }}>{a.status}</td>
                  <td style={{ padding: "8px" }}>{new Date(a.createdAt).toLocaleString()}</td>
                  <td style={{ padding: "8px" }}>
                    <button disabled={busyId === a._id} onClick={() => handleUpdate(a._id, "IN_PROGRESS")}>Start</button>{" "}
                    <button disabled={busyId === a._id} onClick={() => handleUpdate(a._id, "APPROVED")}>Approve</button>{" "}
                    <button disabled={busyId === a._id} onClick={() => handleUpdate(a._id, "REJECTED")}>Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </MainLayout>
  );
};

export default OfficialDashboard;
