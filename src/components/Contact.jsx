import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { company, contact } from "../data/content";
import Button from "./ui/Button";
import MaskLines from "./ui/MaskLines";
import Reveal from "./ui/Reveal";
import { EASE_OUT } from "./ui/motion";
import "./Contact.css";

const telHref = `tel:${company.phone.replace(/[^\d+]/g, "")}`;
const whatsappChat = `https://wa.me/${company.whatsapp}`;
const EMPTY = { name: "", company: "", email: "", message: "" };

/**
 * The enquiry as a WhatsApp link. WhatsApp opens the chat with this text already
 * typed in, worded the way the visitor would say it; they only have to press send.
 * (*text* shows as bold in WhatsApp.)
 */
function whatsappLink(values, interest) {
  const details = [
    ["I want to", interest],
    ["Name", values.name.trim()],
    ["Company", values.company.trim()],
    ["Email", values.email.trim()],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => `*${label}:* ${value}`);
  const message = values.message.trim();
  const text = [
    `Hello ${company.name}, I have an enquiry from your website.`,
    "",
    ...details,
    ...(message ? ["", message] : []),
  ].join("\n");
  return `${whatsappChat}?text=${encodeURIComponent(text)}`;
}

export default function Contact() {
  const [interest, setInterest] = useState(contact.interests[0]);
  const [values, setValues] = useState(EMPTY);
  // Holds the chat link once WhatsApp has been opened; null while the form is showing.
  const [chatHref, setChatHref] = useState(null);
  const update = (key) => (e) => setValues((current) => ({ ...current, [key]: e.target.value }));

  // There is no backend: sending an enquiry hands it to WhatsApp on the visitor's device.
  const onSubmit = (e) => {
    e.preventDefault();
    const href = whatsappLink(values, interest);
    // This has to run inside the click itself, or browsers treat the new tab as a pop-up.
    const tab = window.open(href, "_blank");
    if (tab) tab.opener = null;
    else window.location.href = href; // new tab blocked: open the chat in this one
    setChatHref(href);
  };

  const details = [
    { icon: Phone, label: "Call", value: company.phone, href: telHref },
    { icon: Mail, label: "Write", value: company.email, href: `mailto:${company.email}` },
    { icon: MapPin, label: "Visit", value: company.address.join(", ") },
  ];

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

            <Reveal delay={0.3}>
              <a className="contact__whatsapp" href={whatsappChat} target="_blank" rel="noreferrer">
                <MessageCircle size={18} strokeWidth={1.8} aria-hidden="true" />
                Chat on WhatsApp
              </a>
            </Reveal>
          </div>

          <Reveal className="form-card" delay={0.1}>
            <AnimatePresence mode="wait" initial={false}>
              {chatHref ? (
                <motion.div
                  key="handoff"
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
                    <MessageCircle size={30} strokeWidth={2.2} aria-hidden="true" />
                  </motion.span>
                  <h3 className="display">One step left.</h3>
                  <p>
                    WhatsApp has opened with your enquiry typed in. Press send there and it reaches us.
                  </p>
                  <div className="form__done-actions">
                    <Button href={chatHref} target="_blank" rel="noreferrer">
                      Open WhatsApp again
                    </Button>
                    <button type="button" className="link-arrow" onClick={() => setChatHref(null)}>
                      Edit enquiry
                    </button>
                  </div>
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
                        value={values.name}
                        onChange={update("name")}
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
                        value={values.company}
                        onChange={update("company")}
                      />
                      <label htmlFor="f-company">Company</label>
                    </div>
                  </div>

                  <div className="field">
                    <input
                      id="f-email"
                      name="email"
                      type="email"
                      placeholder=" "
                      autoComplete="email"
                      value={values.email}
                      onChange={update("email")}
                    />
                    <label htmlFor="f-email">Email (optional)</label>
                  </div>

                  <div className="field">
                    <textarea
                      id="f-message"
                      name="message"
                      placeholder=" "
                      rows={4}
                      value={values.message}
                      onChange={update("message")}
                    />
                    <label htmlFor="f-message">Quantity, location, details</label>
                  </div>

                  <div className="form__foot">
                    <Button type="submit">Send on WhatsApp</Button>
                    <p>Opens WhatsApp with your enquiry typed in. You press send there.</p>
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
