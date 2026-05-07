import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

export default function AuthPage() {
  const [mode, setMode] = useState("signup");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "Admin" });
  const [errors, setErrors] = useState({});
  const { login, signup, loading } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const next = {};
    if (mode === "signup" && !form.name.trim()) next.name = "Name is required";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Use a valid email";
    if (!strongPassword.test(form.password)) next.password = "Use 8+ chars with upper, lower, number, symbol";
    setErrors(next);
    return !Object.keys(next).length;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    const ok = mode === "login" ? await login(form) : await signup(form);
    if (ok) navigate("/dashboard");
  };

  return (
    <div className="auth-page">
      <motion.section className="auth-hero" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <div className="brand auth-brand"><span className="brand-mark">O</span><strong>Charan's OpenSpace</strong></div>
        <h1>Forge calmer launches with a workspace that feels executive-ready.</h1>
        <p>Projects, tasks, analytics, people, and activity history in one polished collaborative operating system.</p>
        <div className="hero-orbit">
          {["Launch", "Design", "Revenue", "Delivery"].map((item, index) => <span key={item} style={{ "--i": index }}>{item}</span>)}
        </div>
        <div className="proof-grid">
          <span><ShieldCheck size={18} /> JWT secured</span>
          <span><Sparkles size={18} /> Premium SaaS UI</span>
          <span><CheckCircle2 size={18} /> RBAC ready</span>
        </div>
      </motion.section>
      <motion.form className="auth-card" onSubmit={submit} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
        <span className="eyebrow">{mode === "login" ? "Welcome back" : "Create workspace"}</span>
        <h2>{mode === "login" ? "Sign in to Charan's OpenSpace" : "Start Charan's OpenSpace"}</h2>
        {mode === "signup" && (
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />{errors.name && <small>{errors.name}</small>}</label>
        )}
        <label>Email<input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />{errors.email && <small>{errors.email}</small>}</label>
        <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />{errors.password && <small>{errors.password}</small>}</label>
        {mode === "signup" && (
          <label>Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option>Admin</option><option>Member</option></select></label>
        )}
        <button className="primary-button" disabled={loading}>{loading ? "Working..." : mode === "login" ? "Enter dashboard" : "Create account"} <ArrowRight size={18} /></button>
        <button type="button" className="ghost-button" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
          {mode === "login" ? "Need an account? Sign up" : "Already have an account? Log in"}
        </button>
      </motion.form>
    </div>
  );
}
