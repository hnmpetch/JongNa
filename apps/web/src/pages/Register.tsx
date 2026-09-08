import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth";

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const { error: authError } = await authClient.signUp.email({ name, email, password });
    setSubmitting(false);
    if (authError) return setError(authError.message ?? "ไม่สามารถสร้างบัญชีได้");
    navigate("/", { replace: true });
  }

  return <section className="auth-shell"><form className="auth-card" onSubmit={submit}>
    <p className="eyebrow">JongNa Hotel</p><h1>สมัครสมาชิก</h1><p>เริ่มจัดการห้องพักของโรงแรมคุณ</p>
    <label>ชื่อ<input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" /></label>
    <label>อีเมล<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
    <label>รหัสผ่าน<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required autoComplete="new-password" /></label>
    {error && <p className="form-error">{error}</p>}
    <button className="primary-button" disabled={submitting}>{submitting ? "กำลังสมัคร…" : "สมัครสมาชิก"}</button>
    <p className="auth-switch">มีบัญชีอยู่แล้ว? <Link to="/login">เข้าสู่ระบบ</Link></p>
  </form></section>;
}
