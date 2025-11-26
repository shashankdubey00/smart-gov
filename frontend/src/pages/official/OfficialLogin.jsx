import { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

const OfficialLogin = () => {
  const { login, logout } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const user = await login(email, password);
      if (user.role !== "official") {
        setError("This portal is reserved for officials only.");
        logout();
        return;
      }
      alert("Welcome, official!");
      window.location.href = "/official/dashboard";
    } catch (err) {
      console.error(err);
      setError("Invalid credentials. Please try again.");
    }
  };

  return (
    <div className="auth-box">
      <h2>Official Login</h2>
      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Official Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p style={{ color: "#f87171", margin: 0 }}>{error}</p>}

        <button type="submit">Login</button>
      </form>

      <a href="/login">Go to citizen portal</a>
    </div>
  );
};

export default OfficialLogin;


