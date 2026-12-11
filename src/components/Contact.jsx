import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { company, contact } from "../data/content";
import Button from "./ui/Button";
import MaskLines from "./ui/MaskLines";
import Reveal from "./ui/Reveal";
import { EASE_OUT } from "./ui/motion";
import "./Contact.css";

const FORM_ENDPOINT = "https://api.web3forms.com/submit";
const SEND_TIMEOUT_MS = 20000;
const telHref = `tel:${company.phone.replace(/[^\d+]/g, "")}`;
const looksLikeEmail = (value) => /^\S+@\S+\.\S+$/.test(value);

function readForm(form, interest) {
  const data = new FormData(form);
  const text = (name) => String(data.get(name) ?? "").trim();
  return {
    name: text("name"),
    company: text("company"),
    reach: text("reach"),
    message: text("message"),
    trap: text("confirm_field"),
    interest,
  };
}

/** A pre-filled email link. Used when the form service is not set up, or a send fails. */
function mailtoLink(values) {
  const body = [
    `Name: ${values.name}`,
    `Company: ${values.company || "-"}`,
    `Phone / email: ${values.reach}`,
    `Interested in: ${values.interest}`,
    "",
    values.message,
  ].join("\r\n");
  const subject = `Website enquiry: ${values.interest}`;
  return `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Posts the enquiry to Web3Forms, which emails it to the inbox behind the access key. */
async function sendEnquiry(values) {
  const body = new FormData();
  body.append("access_key", contact.web3formsKey);
  body.append("subject", `Website enquiry: ${values.interest} (${values.name})`);
  body.append("name", values.name);
  if (values.company) body.append("company", values.company);
  // A field called `email` becomes the reply-to address, so "Reply" reaches the customer.
  body.append(looksLikeEmail(values.reach) ? "email" : "phone", values.reach);
  body.append("interest", values.interest);
  if (values.message) body.append("message", values.message);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
  try {
    const response = await fetch(FORM_ENDPOINT, { method: "POST", body, signal: controller.signal });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.success) {
      throw new Error(result?.body?.message || result?.message || `Request failed (${response.status})`);
    }
  } finally {
    clearTimeout(timer);
  }
}

export default function Contact() {
  const [interest, setInterest] = useState(contact.interests[0]);
  // idle | sending | sent | error | handoff (handoff = passed to the visitor's email app)
  const [status, setStatus] = useState("idle");
  const [sentName, setSentName] = useState("");
  const [fallbackHref, setFallbackHref] = useState(`mailto:${company.email}`);
  const sending = status === "sending";

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const values = readForm(e.currentTarget, interest);

    // People never see the trap field, so anything in it came from a bot: drop it quietly.
    if (values.trap) {
      setStatus("sent");
      return;
    }

    const mailto = mailtoLink(values);
    setFallbackHref(mailto);

    if (!contact.web3formsKey) {
      window.location.href = mailto;
      setStatus("handoff");
      return;
    }

    setStatus("sending");
    try {
      await sendEnquiry(values);
      setSentName(values.name.split(/\s+/)[0]);
      setInterest(contact.interests[0]);
      setStatus("sent");
    } catch (error) {
      console.error("Enquiry could not be sent:", error);
      setStatus("error");
    }
  };

  const details = [
    { icon: Phone, label: "Call", value: company.phone, href: telHref },
    { icon: Mail, label: "Write", value: company.email, href: `mailto:${company.email}` },
    { icon: MapPin, label: "Visit", value: company.address.join(", ") },
  ];

  const hint = {
    idle: contact.web3formsKey
      ? "Your enquiry goes straight to our inbox."
      : "Opens your email app with the enquiry filled in.",
    sending: "Sending your enquiry…",
    handoff: `Your email app should now be open with the enquiry filled in. If nothing happened, write to ${company.email}.`,
  }[status];

  return (
    <section className="contact" id="contact">
      <div className="contact__panel">
        <div className="contact__glow" aria-hidden="true" />
        <div className="container contact__grid">
          <div>
            <Reveal>
              <p className="eyebrow">
                <span>(06)</span> Contact
              </p>
            </Reveal>
            <MaskLines
              className="display section-title contact__title"
              lines={[
                "Have scrap?",
                "Need fuel?",
                <em className="serif">Let’s talk.</em>,
              ]}
            />
            <Reveal as="p" className="contact__lede" delay={0.15}>
              {contact.lede}
            </Reveal>

            <ul className="contact__details">
              {details.map((item, i) => {
                const Icon = item.icon;
                const Value = item.href ? "a" : "span";
                return (
                  <Reveal as="li" key={item.label} delay={0.1 + i * 0.06} y={18}>
                    <span className="contact__icon">
                      <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span>
                      <small>{item.label}</small>
                      <Value href={item.href}>{item.value}</Value>
                    </span>
                  </Reveal>
                );
              })}
            </ul>

            {company.whatsapp && (
              <Reveal delay={0.3}>
                <a
                  className="contact__whatsapp"
                  href={`https://wa.me/${company.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={18} strokeWidth={1.8} aria-hidden="true" />
                  Chat on WhatsApp
                </a>
              </Reveal>
            )}
          </div>

          <Reveal className="form-card" delay={0.1}>
            <AnimatePresence mode="wait" initial={false}>
              {status === "sent" ? (
                <motion.div
                  key="sent"
                  className="form__done"
                  role="status"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                >
                  <motion.span
                    className="form__check"
                    initial={{ scale: 0.4, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                  >
                    <Check size={30} strokeWidth={2.4} aria-hidden="true" />
                  </motion.span>
                  <h3 className="display">Enquiry sent.</h3>
                  <p>
                    Thank you{sentName ? `, ${sentName}` : ""}. We have your details and will get back to
                    you shortly.
                  </p>
                  <button type="button" className="link-arrow" onClick={() => setStatus("idle")}>
                    Send another enquiry
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  className="form"
                  onSubmit={onSubmit}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                >
                  <fieldset className="chips">
                    <legend>I want to</legend>
                    <div>
                      {contact.interests.map((label) => (
                        <label className="chip" key={label}>
                          <input
                            type="radio"
                            name="interest"
                            value={label}
                            checked={interest === label}
                            onChange={() => setInterest(label)}
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div className="form__row">
                    <div className="field">
                      <input
                        id="f-name"
                        name="name"
                        type="text"
                        placeholder=" "
                        autoComplete="name"
                        required
                      />
                      <label htmlFor="f-name">Your name</label>
                    </div>
                    <div className="field">
                      <input
                        id="f-company"
                        name="company"
                        type="text"
                        placeholder=" "
                        autoComplete="organization"
                      />
                      <label htmlFor="f-company">Company</label>
                    </div>
                  </div>

                  <div className="field">
                    <input id="f-reach" name="reach" type="text" placeholder=" " required />
                    <label htmlFor="f-reach">Phone or email</label>
                  </div>

                  <div className="field">
                    <textarea id="f-message" name="message" placeholder=" " rows={4} />
                    <label htmlFor="f-message">Quantity, location, anything else</label>
                  </div>

                  {/* spam trap: invisible to people, tempting to bots */}
                  <div className="form__trap" aria-hidden="true">
                    <label htmlFor="f-confirm">Leave this field empty</label>
                    <input id="f-confirm" name="confirm_field" type="text" tabIndex={-1} autoComplete="off" />
                  </div>

                  {status === "error" && (
                    <p className="form__error" role="alert">
                      That did not go through. Please try again, <a href={fallbackHref}>send it by email</a>{" "}
                      or call <a href={telHref}>{company.phone}</a>.
                    </p>
                  )}

                  <div className="form__foot">
                    <Button type="submit" disabled={sending}>
                      {sending ? "Sending…" : "Send enquiry"}
                    </Button>
                    {hint && <p role="status">{hint}</p>}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
