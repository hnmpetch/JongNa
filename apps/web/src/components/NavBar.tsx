import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth";

export default function Navbar() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await authClient.signOut();
    navigate("/", { replace: true });
  }

  return <header className="topbar"><NavLink to="/" className="brand"><span>J</span> JongNa</NavLink>
    <div className="topbar-actions"><NavLink to="/rooms" className="nav-link">ห้องพัก</NavLink>{session
      ? <><span className="user-name">{session.user.name}</span><button className="signout-button" onClick={() => void signOut()} disabled={signingOut}>{signingOut ? "กำลังออกจากระบบ…" : "ออกจากระบบ"}</button></>
      : <NavLink to="/login" className="signout-button">เข้าสู่ระบบ</NavLink>
    }</div>
  </header>;
}
