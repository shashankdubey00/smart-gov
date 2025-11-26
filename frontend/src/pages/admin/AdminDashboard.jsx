import { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import api from "../../services/api";
import { assignApplication, getAssignmentQueue } from "../../services/officialService";

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString();
};

const actionLabels = {
  AUTO_ASSIGN: "Auto-assigned",
  AUTO_ASSIGN_SKIPPED: "Auto-assign skipped",
  DELAY_ALERT: "Delay alert",
  INACTIVITY_ALERT: "Inactivity alert",
  AUTO_APPROVE: "Auto-approved",
  BLOCKCHAIN_HASHED: "Blockchain hash",
  ENGINE_ERROR: "Engine error",
};

const AdminDashboard = () => {
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [error, setError] = useState("");

  const [queue, setQueue] = useState({ pendingApps: [], officials: [] });
  const [queueLoading, setQueueLoading] = useState(true);
  const [assigningId, setAssigningId] = useState("");
  const [assignError, setAssignError] = useState("");

  const fetchLogs = async () => {
    try {
      setLoadingLogs(true);
      setError("");
      const res = await api.get("/admin/ai-logs");
      setLogs(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load AI logs");
    } finally {
      setLoadingLogs(false);
    }
  };

  const fetchQueue = async () => {
    try {
      setQueueLoading(true);
      const res = await getAssignmentQueue();
      setQueue(res.data || { pendingApps: [], officials: [] });
    } catch (err) {
      console.error(err);
      setQueue({ pendingApps: [], officials: [] });
    } finally {
      setQueueLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    fetchQueue();
    const timer = setInterval(fetchLogs, 60_000);
    return () => clearInterval(timer);
  }, []);

  const handleAssign = async (appId, officialId) => {
    if (!officialId) {
      setAssignError("Select an official to assign");
      return;
    }
    try {
      setAssignError("");
      setAssigningId(appId);
      await assignApplication(appId, officialId);
      await Promise.all([fetchQueue(), fetchLogs()]);
    } catch (err) {
      console.error(err);
      setAssignError("Failed to assign application");
    } finally {
      setAssigningId("");
    }
  };

  return (
    <MainLayout>
      <div className="page">
        <h2>Admin Automation Dashboard</h2>
        <p>Monitor AI-driven actions taken across all applications.</p>

        <div className="panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>AI Activity Timeline</h3>
            <button className="btn ghost" onClick={fetchLogs} disabled={loadingLogs}>
              Refresh
            </button>
          </div>

          {loadingLogs && <p>Loading logs...</p>}
          {error && <p style={{ color: "#f87171" }}>{error}</p>}

          {!loadingLogs && logs.length === 0 && <p>No AI events recorded yet.</p>}

          {!loadingLogs && logs.length > 0 && (
            <div className="log-list">
              {logs.map((log) => (
                <div key={log._id} className="app-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>{actionLabels[log.action] || log.action}</strong>
                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>{formatDate(log.createdAt)}</span>
                  </div>
                  {log.meta?.trackingId && (
                    <p style={{ margin: "6px 0" }}>
                      Tracking ID: <strong>{log.meta.trackingId}</strong>
                    </p>
                  )}
                  {log.details && <p style={{ margin: 0 }}>{log.details}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>Manual Assignment Queue</h3>
            <button className="btn ghost" onClick={fetchQueue} disabled={queueLoading}>
              Refresh
            </button>
          </div>

          {queueLoading && <p>Loading pending applications...</p>}
          {!queueLoading && queue.pendingApps.length === 0 && <p>All applications are assigned.</p>}

          {assignError && <p style={{ color: "#f87171" }}>{assignError}</p>}

          {!queueLoading && queue.pendingApps.length > 0 && (
            <div className="log-list">
              {queue.pendingApps.map((app) => (
                <div key={app._id} className="app-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <strong>{app.title}</strong>
                      <p style={{ margin: "4px 0" }}>Tracking ID: {app.trackingId}</p>
                    </div>
                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>{formatDate(app.createdAt)}</span>
                  </div>

                  <p style={{ marginBottom: 12 }}>{app.description}</p>

                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <select id={`assign-select-${app._id}`} defaultValue="" disabled={assigningId === app._id}>
                      <option value="">Select official</option>
                      {queue.officials.map((official) => (
                        <option key={official._id} value={official._id}>
                          {official.name} ({official.email})
                        </option>
                      ))}
                    </select>
                    <button
                      className="btn"
                      onClick={() => {
                        const select = document.getElementById(`assign-select-${app._id}`);
                        handleAssign(app._id, select?.value);
                      }}
                      disabled={assigningId === app._id}
                    >
                      {assigningId === app._id ? "Assigning..." : "Assign"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default AdminDashboard;

