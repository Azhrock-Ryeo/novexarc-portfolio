import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { contactContent, contactServices } from "../../../data/contact";
import type { ContactServiceId } from "../../../data/contact";
import { site } from "../../../data/site";
import { useText } from "../../../lib/content";
import { edit } from "../../../lib/editable";
import { Container } from "../../../components/ui/Container";
import { createInquiryDraft, emptyInquiry, inquiryLimits, sendInquiry, validateInquiry } from "./contactInquiry";
import type { InquiryDraft, InquiryErrors, InquiryValues } from "./contactInquiry";
import { SplitText, countLetters, stagger } from "../../../components/motion/SplitText";
import styles from "./ContactSection.module.css";

/**
 * Homepage contact form. It is sent by the form service in site.formEndpoint.
 * "Sent" is shown only after the service confirms it. If sending fails (or no
 * endpoint is set), the form falls back to opening the visitor's email app
 * with the message already written, and says clearly that nothing was sent.
 */
export function ContactSection() {
  const contact = useText("home.contact", contactContent);
  // The heading is two lines; the second carries the accent colour.
  const [headingFirst, headingSecond = ""] = contact.heading as readonly string[];
  const [values, setValues] = useState<InquiryValues>(emptyInquiry);
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [draft, setDraft] = useState<InquiryDraft | null>(null);
  const [notice, setNotice] = useState("");
  const [copyNotice, setCopyNotice] = useState("");
  const [showDraft, setShowDraft] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const draftRef = useRef<HTMLTextAreaElement>(null);
  const mailLinkRef = useRef<HTMLAnchorElement>(null);
  const draftRevision = useRef(0);

  function updateField<Key extends keyof InquiryValues>(key: Key, value: InquiryValues[Key]) {
    draftRevision.current += 1;
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setDraft(null);
    setSent(false);
    setNotice("");
    setCopyNotice("");
    setShowDraft(false);
  }

  function toggleService(id: ContactServiceId) {
    updateField("services", values.services.includes(id)
      ? values.services.filter((service) => service !== id)
      : [...values.services, id]);
  }

  async function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateInquiry(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setNotice("Please check the highlighted fields before continuing.");
      const first = (["name", "email", "services", "brief"] as const).find((key) => nextErrors[key]);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    if (sending) return;
    const nextDraft = createInquiryDraft(values, site.email);
    // A hidden field people never see; only automated spam fills it in.
    if (formRef.current?.querySelector<HTMLInputElement>('[name="_gotcha"]')?.value) return;

    if (site.formEndpoint) {
      setSending(true);
      setNotice("Sending your inquiry…");
      const delivered = await sendInquiry(values, site.formEndpoint, nextDraft.subject);
      setSending(false);
      if (delivered) {
        draftRevision.current += 1;
        setValues(emptyInquiry());
        setDraft(null);
        setShowDraft(false);
        setSent(true);
        setNotice("Thank you. Your inquiry has been sent, and we will reply to the email address you gave.");
        return;
      }
    }

    draftRevision.current += 1;
    setDraft(nextDraft);
    setCopyNotice("");
    setShowDraft(!nextDraft.fitsMailto);
    const lead = site.formEndpoint ? "We could not send your inquiry from this page. " : "";
    setNotice(lead + (nextDraft.fitsMailto
      ? "Your inquiry is ready. Review and send it in your email app. Nothing has been sent by this website."
      : "Your inquiry is ready. To avoid truncating a long message, copy the draft below and paste it into your email app. Nothing has been sent yet."));

    // A user-initiated link opens the configured email app. If there is no
    // handler, the visible draft and copy/download options remain available.
    if (nextDraft.fitsMailto && mailLinkRef.current) {
      mailLinkRef.current.href = nextDraft.mailto;
      mailLinkRef.current.click();
    }
  }

  async function copyInquiry() {
    if (!draft) return;
    const revision = draftRevision.current;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(draft.text);
      if (revision === draftRevision.current)
        setCopyNotice("Draft copied. Paste it into your email app and send it when you’re ready.");
    } catch {
      if (revision !== draftRevision.current) return;
      setShowDraft(true);
      setCopyNotice("Clipboard access is unavailable. Select and copy the draft below, or download it.");
      requestAnimationFrame(() => { draftRef.current?.focus(); draftRef.current?.select(); });
    }
  }

  function downloadInquiry() {
    if (!draft) return;
    const url = URL.createObjectURL(new Blob([draft.text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "novexarc-project-inquiry.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setCopyNotice("Draft downloaded. This does not send your inquiry.");
  }

  return (
    <section id="contact" tabIndex={-1} aria-labelledby="contact-heading" className={styles.section}>
      <Container className={styles.container}>
        <div className={styles.layout}>
          <div className={styles.introduction}>
            <p className={styles.eyebrow} data-reveal {...edit("home.contact.eyebrow")}>{contact.eyebrow}</p>
            <h2 id="contact-heading" className={styles.heading} data-reveal="group" {...edit("home.contact.heading")}>
              <span><SplitText parts={[{ text: headingFirst }]} /></span>
              <span className={styles.accent}><SplitText parts={[{ text: headingSecond }]} offset={countLetters([{ text: headingFirst }])} /></span>
            </h2>
            <p className={styles.description} data-reveal data-reveal-delay="450" {...edit("home.contact.introduction")}>{contact.introduction}</p>
            <ol className={styles.steps} aria-label="How we start your project" data-reveal="group">
              {contact.steps.map((step, stepIndex) => (
                <li key={step.number} className={styles.step} data-stagger style={stagger(stepIndex * 2)}>
                  <span className={styles.stepNumber} aria-hidden="true">{step.number}</span>
                  <div>
                    <h3 className={styles.stepTitle} {...edit(`home.contact.steps.${stepIndex}.title`)}>{step.title}</h3>
                    <p className={styles.stepDescription} {...edit(`home.contact.steps.${stepIndex}.description`)}>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <form ref={formRef} onSubmit={submitInquiry} noValidate className={styles.form} data-space-card data-reveal data-reveal-delay="150"
            aria-labelledby="contact-form-title" aria-describedby="contact-form-intro contact-delivery-note">
            <h3 id="contact-form-title" className={styles.formTitle} {...edit("home.contact.formTitle")}>{contact.formTitle}</h3>
            <p id="contact-form-intro" className={styles.formIntroduction} {...edit("home.contact.formIntroduction")}>{contact.formIntroduction}</p>

            <div className={styles.field}>
              <label htmlFor="contact-name" className={styles.label}>Your name</label>
              <input id="contact-name" name="name" type="text" autoComplete="name" required
                placeholder="Name" maxLength={inquiryLimits.name} value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-error" : undefined}
                className={styles.input} />
              {errors.name && <p id="contact-name-error" className={styles.error}>{errors.name}</p>}
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-email" className={styles.label}>Email address</label>
              <input id="contact-email" name="email" type="email" inputMode="email" autoComplete="email"
                autoCapitalize="none" spellCheck={false} required placeholder="you@company.com"
                maxLength={inquiryLimits.email} value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-error" : undefined}
                className={styles.input} />
              {errors.email && <p id="contact-email-error" className={styles.error}>{errors.email}</p>}
            </div>

            <fieldset className={styles.serviceField} aria-describedby={errors.services ? "contact-services-hint contact-services-error" : "contact-services-hint"}>
              <legend className={styles.label}>What can we help with?</legend>
              <p id="contact-services-hint" className={styles.srOnly}>Choose one or more services. Required.</p>
              <div className={styles.choices}>
                {contactServices.map((service) => (
                  <label key={service.id} className={styles.choice}>
                    <input name="services" type="checkbox" value={service.id}
                      checked={values.services.includes(service.id)} onChange={() => toggleService(service.id)}
                      aria-invalid={Boolean(errors.services)}
                      aria-describedby={errors.services ? "contact-services-error" : undefined}
                      className={styles.choiceInput} />
                    <span className={styles.choiceLabel}>{service.label}</span>
                  </label>
                ))}
              </div>
              {errors.services && <p id="contact-services-error" className={styles.error}>{errors.services}</p>}
            </fieldset>

            <div className={styles.field}>
              <label htmlFor="contact-brief" className={styles.label}>Project brief</label>
              <textarea id="contact-brief" name="brief" required rows={4} maxLength={inquiryLimits.brief}
                placeholder="Tell us about your idea, goals, and timeline..." value={values.brief}
                onChange={(event) => updateField("brief", event.target.value)}
                aria-invalid={Boolean(errors.brief)} aria-describedby={errors.brief ? "contact-brief-error" : undefined}
                className={`${styles.input} ${styles.textarea}`} />
              {errors.brief && <p id="contact-brief-error" className={styles.error}>{errors.brief}</p>}
            </div>

            {/* Spam trap: hidden from people and from screen readers. */}
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className={styles.srOnly} />
            <button type="submit" className={styles.submit} disabled={sending} aria-busy={sending}>
              <span>{sending ? "Sending…" : sent ? "Inquiry sent" : "Send inquiry"}</span><span aria-hidden="true">{sent ? "✓" : "↗"}</span>
            </button>
            <p id="contact-delivery-note" className={styles.deliveryNote}>
              {site.formEndpoint ? "Goes straight to our inbox. We reply by email." : "Opens your email app. Review and send your inquiry there."}
            </p>
            <p className={styles.closing} {...edit("home.contact.closing")}>{contact.closing}</p>
            {/* This stays mounted so assistive technology announces state changes. */}
            <p role="status" aria-live="polite" aria-atomic="true" className={styles.status}>{notice}</p>
            <a ref={mailLinkRef} hidden href={`mailto:${site.email}`} tabIndex={-1} aria-hidden="true">Open email</a>

            {draft && (
              <div className={styles.handoff}>
                <p className={styles.handoffText}>
                  No email app opened? Copy the inquiry and email it to{" "}
                  <a href={draft.shortMailto}>{site.email}</a>. Your entries stay in this form.
                </p>
                <div className={styles.actions}>
                  <button type="button" onClick={copyInquiry} className={styles.secondaryButton}>Copy inquiry</button>
                  <button type="button" onClick={downloadInquiry} className={styles.secondaryButton}>Download draft</button>
                  <button type="button" onClick={() => setShowDraft((current) => !current)}
                    aria-expanded={showDraft} aria-controls="contact-draft-panel" className={styles.secondaryButton}>
                    {showDraft ? "Hide draft" : "View draft"}
                  </button>
                </div>
                <p role="status" aria-live="polite" className={styles.copyNotice}>{copyNotice}</p>
                <div id="contact-draft-panel" hidden={!showDraft} className={styles.draftPanel}>
                  <label htmlFor="contact-draft-text" className={styles.label}>Your email draft — not sent</label>
                  <textarea ref={draftRef} id="contact-draft-text" readOnly rows={9}
                    value={draft.text} className={`${styles.input} ${styles.draftText}`} />
                  <a className={styles.emailLink} href={draft.fitsMailto ? draft.mailto : draft.shortMailto}>
                    {draft.fitsMailto ? "Open draft in email app" : "Open email app and paste your draft"} ↗
                  </a>
                </div>
              </div>
            )}
          </form>
        </div>
      </Container>
    </section>
  );
}
