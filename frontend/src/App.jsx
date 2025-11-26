import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

// Citizen Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import SubmitApplication from "./pages/SubmitApplication";
import TrackApplication from "./pages/TrackApplication";
import MyApplications from "./pages/MyApplications";
import Feedback from "./pages/Feedback";

// Official Pages
import OfficialDashboard from "./pages/official/OfficialDashboard";
import OfficialLogin from "./pages/official/OfficialLogin";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";

// Protected Route Wrapper
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/official/login" element={<OfficialLogin />} />

          {/* Authenticated Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/submit" element={<SubmitApplication />} />
          <Route path="/track" element={<TrackApplication />} />
          <Route path="/my-apps" element={<MyApplications />} />
          <Route path="/feedback" element={<Feedback />} />

          {/* Official Route (Protected by role="official") */}
          <Route
            path="/official/dashboard"
            element={
              <ProtectedRoute role="official">
                <OfficialDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Login />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
