"use client";
import {useState} from "react";

export default function ContactForm() {
  const [sent, setSent] = useState(false);
  return (
    <form className="contact-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <label>Name*<input name="name" type="text" required /></label>
      <label>Email*<input name="email" type="email" required /></label>
      <label>Topic*<select name="topic" required><option>Website</option><option>E-commerce</option><option>Platform</option><option>Product direction</option><option>Other</option></select></label>
      <label>Phone number*<input name="phone" type="tel" required /></label>
      <label>Budget*<select name="budget" required><option>Under $5k</option><option>$5k–$10k</option><option>$10k–$25k</option><option>$25k+</option><option>Not sure yet</option></select></label>
      <label>Attach a file<input name="attachment" type="file" /></label>
      <label className="wide">Message*<textarea name="message" rows={5} required /></label>
      <button className="btn-dark wide" type="submit">Submit</button>
      {sent && <p className="form-ok" role="status">Thanks — this demo form is not wired to a backend yet, nothing was sent.</p>}
    </form>
  );
}
