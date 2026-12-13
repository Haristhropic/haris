import Reveal from "@/components/Reveal";
import ContactForm from "@/components/ContactForm";

export const metadata = {title: "Contact — Hire a Website & App Developer"};

export default function ContactPage() {
  return (
    <>
      <section className="contact-top">
        <div className="contact-left">
          <h1 className="contact-h1">Contact</h1>
          <p className="contact-intro">Tell me where the business is now, where it needs to go and what is getting in the way.</p>
        </div>
        <Reveal><ContactForm /></Reveal>
      </section>
      <section className="contact-bottom">
        <p className="contact-statement">Have an infrastructure problem? Tell me what you’re running and where it hurts. I’ll tell you how I’d approach it.</p>
        <div className="contact-enquiries">
          <span className="meta-s">Business enquiries</span>
          <a href="mailto:hrisscloud@gmail.com">hrisscloud@gmail.com</a>
        </div>
        <div className="contact-social">
          <a href="mailto:hrisscloud@gmail.com">Email ↗</a>
          <a href="https://www.linkedin.com/in/rahmad-haris-958142384/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
        </div>
      </section>
    </>
  );
}
