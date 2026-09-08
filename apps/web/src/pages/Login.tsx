import { type FormEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const { error: authError } = await authClient.signIn.email({ email, password });
    setSubmitting(false);
    if (authError) return setError(authError.message ?? "ไม่สามารถเข้าสู่ระบบได้");
    const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? "/";
    navigate(destination, { replace: true });
  }

  return <section className="auth-shell"><form className="auth-card" onSubmit={submit}>
    <p className="eyebrow">JongNa Hotel</p><h1>ยินดีต้อนรับกลับ</h1><p>เข้าสู่ระบบเพื่อจัดการห้องพักของคุณ</p>
    <label>อีเมล<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
    <label>รหัสผ่าน<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></label>
    {error && <p className="form-error">{error}</p>}
    <button className="primary-button" disabled={submitting}>{submitting ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}</button>
    <p className="auth-switch">ยังไม่มีบัญชี? <Link to="/register">สมัครสมาชิก</Link></p>
  </form></section>;
}
