import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem('guest', 'true');
    navigate('/app');
  };

  const handleGuest = () => {
    localStorage.setItem('guest', 'true');
    navigate('/app');
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-white">
      <div style={{ width: "100%", maxWidth: "420px" }}>
        <h1 className="text-center mb-4 fw-normal">Login</h1>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button disabled="true" type="submit" className="btn btn-primary w-100 mt-1">
            Login
          </button>
        </form>

        <div className="text-center my-3 text-muted small">ou</div>

        <button className="btn btn-outline-primary w-100" onClick={handleGuest}>
          Continuer en mode invité
        </button>
      </div>
    </div>
  );
}