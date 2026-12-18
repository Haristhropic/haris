import Reveal from "@/components/site/Reveal";
import ContactForm from "./ContactForm";
import {getSite} from "@/lib/server/content";
import {safeHttpUrl} from "@/lib/vocabulary";

export const metadata = {title: "Contact — Hire a Website & App Developer"};
export const revalidate = 60;

export default async function ContactPage() {
  const site = await getSite();
  const {identity, contact} = site;
  return (
    <>
      <section className="contact-top">
        <div className="contact-left">
          <h1 className="contact-h1">Contact</h1>
          <p className="contact-intro">{contact.intro}</p>
        </div>
        <Reveal><ContactForm topics={contact.topics} budgets={contact.budgets} /></Reveal>
      </section>
      <section className="contact-bottom">
        <p className="contact-statement">{contact.statement}</p>
        <div className="contact-enquiries">
          <span className="meta-s">Business enquiries</span>
          <a href={`mailto:${identity.email}`}>{identity.email}</a>
        </div>
        <div className="contact-social">
          <a href={`mailto:${identity.email}`}>Email ↗</a>
          {safeHttpUrl(identity.linkedin) && <a href={safeHttpUrl(identity.linkedin)} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
          {safeHttpUrl(identity.github) && <a href={safeHttpUrl(identity.github)} target="_blank" rel="noreferrer">GitHub ↗</a>}
        </div>
      </section>
    </>
  );
}
