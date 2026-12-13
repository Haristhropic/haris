"use client";
// Contact form: posts to /api/contact, which stores the message in the
// database (visible in the admin inbox). Success only after a real 200.
import {useState} from "react";

export default function ContactForm({topics = [], budgets = []}) {
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {method: "POST", body: new FormData(form)});
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not send the message.");
      form.reset();
      setState("sent");
    } catch (err) {
      setError(err.message || "Could not send the message.");
      setState("error");
    }
  };

  if (state === "sent") {
    return (
      <div className="contact-form-sent" role="status">
        <p className="meta-s">Message received</p>
        <p>Thanks — your message is in the inbox. I usually reply within two business days.</p>
        <button type="button" className="btn-dark" onClick={() => setState("idle")}>Send another</button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      <label>Name*<input name="name" type="text" required autoComplete="name" /></label>
      <label>Email*<input name="email" type="email" required autoComplete="email" /></label>
      <label>Topic*<select name="topic" required>{topics.map((t) => <option key={t}>{t}</option>)}</select></label>
      <label>Phone number<input name="phone" type="tel" autoComplete="tel" /></label>
      <label>Budget*<select name="budget" required>{budgets.map((b) => <option key={b}>{b}</option>)}</select></label>
      <label>Attach a file<input name="attachment" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.zip" /></label>
      <label className="wide">Message*<textarea name="message" rows={5} required /></label>
      {error && <p className="admin-error wide" role="alert">{error}</p>}
      <button className="btn-dark wide" type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Submit"}
      </button>
    </form>
  );
}
