import { useContext, useMemo } from "react";
import MainLayout from "../layouts/MainLayout";
import { AuthContext } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useContext(AuthContext);

  const banner = useMemo(() => {
    switch (user?.role) {
      case "official":
        return "Review assigned applications, update their status, and keep citizens informed.";
      case "admin":
        return "Configure officials, monitor workloads, and review automation + blockchain logs.";
      default:
        return "Submit new requests, monitor progress, and respond to official updates in one place.";
    }
  }, [user?.role]);

  const citizenLinks = [
    { href: "/submit", label: "Submit Application" },
    { href: "/track", label: "Track Application" },
    { href: "/my-apps", label: "My Applications" },
    { href: "/feedback", label: "Feedback" },
  ];

  return (
    <MainLayout>
      <div className="page">
        <h2>Welcome, {user?.name || "User"}</h2>
        <p style={{ color: "#666", marginBottom: "24px" }}>{banner}</p>

        {user?.role === "official" && (
          <section className="card">
            <h3>Official Dashboard</h3>
            <p>Manage your assigned workload and send timely updates.</p>
            <a className="btn" href="/official/dashboard">
              Go to Official Dashboard
            </a>
          </section>
        )}

        {user?.role === "admin" && (
          <section className="card">
            <h3>Admin Console</h3>
            <p>Official management and configuration UI is coming soon.</p>
          </section>
        )}

        {user?.role === "citizen" && (
          <section>
            <h3>Your Actions</h3>
            <div style={{ display: "grid", gap: "12px" }}>
              {citizenLinks.map((link) => (
                <a key={link.href} className="card" href={link.href}>
                  {link.label}
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </MainLayout>
  );
};

export default Dashboard;

