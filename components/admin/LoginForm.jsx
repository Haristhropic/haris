"use client";
// Admin login: posts the password to /api/admin/login, which sets the
// httpOnly session cookie server-side.
import {useState} from "react";
import {useRouter} from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({password}),
    });
    setBusy(false);
    if (res.ok) {
      router.push("/admin/dashboard");
      router.refresh();
    } else {
      setError("Password salah. Coba lagi.");
    }
  };

  return (
    <div className="ad-login">
      <div className="ad-login-card">
        <div className="ad-login-brand">
          <span className="ad-brand-mark">RH</span>
          <div><b>Superadmin</b><small>rahmadharis.site</small></div>
        </div>
        <h1>Masuk</h1>
        <p className="lead">Kelola seluruh isi situs, pesan masuk, CV dan gambar dari satu tempat.</p>
        <form onSubmit={submit}>
          <div className="ad-field">
            <label htmlFor="admin-pw">Password</label>
            <input id="admin-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" autoFocus required />
          </div>
          {error && <p className="ad-error" role="alert">{error}</p>}
          <button type="submit" className="ad-btn primary" disabled={busy}>{busy ? "Memeriksa…" : "Masuk ke dashboard"}</button>
        </form>
        <p className="ad-note">Akses satu admin dengan password dari environment <code>ADMIN_PASSWORD</code>. Sesi berlaku 7 hari.</p>
      </div>
    </div>
  );
}
