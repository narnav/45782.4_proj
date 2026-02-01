import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

type AuthProps = {
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (email: string, password: string) => Promise<void>;
};

export default function Auth({ onLogin, onRegister }: AuthProps) {
  const [params] = useSearchParams();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (params.get("mode") === "register") {
      setIsRegister(true);
    }
  }, [params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isRegister) {
        await onRegister(email, password);
        toast.success("Registered, please login");
        setIsRegister(false);
        return;
      }
      await onLogin(email, password);
      toast.success("Welcome!");
      navigate("/");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <section>
      <div className="row g-4 align-items-center">
        <div className="col-md-6">
          <h1 className="display-6">Welcome back</h1>
          <p className="text-muted">
            Manage your basket, track orders, and unlock admin tools.
          </p>
          <div className="btn-group">
            <button
              className={`btn ${!isRegister ? "btn-dark" : "btn-outline-dark"}`}
              onClick={() => setIsRegister(false)}
            >
              Login
            </button>
            <button
              className={`btn ${isRegister ? "btn-dark" : "btn-outline-dark"}`}
              onClick={() => setIsRegister(true)}
            >
              Register
            </button>
          </div>
        </div>
        <div className="col-md-6">
          <form className="card p-4 shadow-sm border-0" onSubmit={handleSubmit}>
            <label className="form-label">
              Email
              <input
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="form-label mt-3">
              Password
              <input
                className="form-control"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <button type="submit" className="btn btn-dark mt-4">
              {isRegister ? "Create account" : "Login"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
