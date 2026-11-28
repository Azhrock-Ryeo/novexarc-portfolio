import { contactServices } from "../../../data/contact";
import type { ContactServiceId } from "../../../data/contact";

export type InquiryValues = {
  name: string;
  email: string;
  services: ContactServiceId[];
  brief: string;
};
export type InquiryErrors = Partial<Record<keyof InquiryValues, string>>;
export type InquiryDraft = {
  subject: string;
  body: string;
  text: string;
  mailto: string;
  shortMailto: string;
  fitsMailto: boolean;
};

export const inquiryLimits = { name: 100, email: 254, brief: 3000 } as const;
// A conservative fallback threshold, not a universal email-client URL limit.
export const MAX_DRAFT_URL_LENGTH = 1800;

export function emptyInquiry(): InquiryValues {
  return { name: "", email: "", services: [], brief: "" };
}

/** Validation checks completeness and basic syntax, not whether an inbox exists. */
export function validateInquiry(values: InquiryValues): InquiryErrors {
  const errors: InquiryErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const brief = values.brief.trim();
  if (!name) errors.name = "Please enter your name.";
  else if (name.length > inquiryLimits.name || /[\r\n\u0000]/.test(name))
    errors.name = "Please use a name of 100 characters or fewer on one line.";

  // The same general syntax accepted by HTML email fields; no DNS lookup.
  const emailPattern = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  if (!email) errors.email = "Please enter your email address.";
  else if (email.length > inquiryLimits.email || !emailPattern.test(email))
    errors.email = "Please enter a valid email address.";

  const knownServices: ReadonlySet<string> = new Set(contactServices.map((service) => service.id));
  if (!values.services.length || values.services.some((id) => !knownServices.has(id)))
    errors.services = "Please choose at least one service.";
  if (!brief) errors.brief = "Please tell us a little about your project.";
  else if (brief.length > inquiryLimits.brief)
    errors.brief = "Please keep the project brief to 3,000 characters or fewer.";
  return errors;
}

/**
 * Send the inquiry through the form service. Resolves true only when the
 * service confirms it accepted the message; any failure resolves false so the
 * caller can fall back to the visitor's email app.
 */
export async function sendInquiry(values: InquiryValues, endpoint: string, subject: string): Promise<boolean> {
  const selected = contactServices.filter((service) => values.services.includes(service.id));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: values.name.trim(),
        email: values.email.trim(), // Formspree uses this as the reply-to address.
        services: selected.map((service) => service.label).join(", "),
        message: values.brief.trim(),
        _subject: subject,
      }),
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/** Produce a draft only. Nothing in this function sends or stores an inquiry. */
export function createInquiryDraft(values: InquiryValues, recipient: string): InquiryDraft {
  if (Object.keys(validateInquiry(values)).length)
    throw new Error("Complete the required fields before creating an inquiry.");
  if (!/^[^\s@?&#\r\n]+@[^\s@?&#\r\n]+$/.test(recipient))
    throw new Error("The contact email address is not configured correctly.");

  const selected = contactServices.filter((service) => values.services.includes(service.id));
  const subject = `NOVEXARC project inquiry — ${values.name.trim()}`;
  const brief = values.brief.trim().replace(/\r\n?/g, "\n");
  const body = [
    "Hello NOVEXARC,", "", "I’d like to discuss a project.", "",
    `Name: ${values.name.trim()}`, `Reply email: ${values.email.trim()}`,
    `Services: ${selected.map((service) => service.label).join(", ")}`,
    "", "Project brief:", brief,
  ].join("\n").replace(/\n/g, "\r\n");
  const shortMailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}`;
  const mailto = `${shortMailto}&body=${encodeURIComponent(body)}`;
  return {
    subject, body, mailto, shortMailto,
    text: `To: ${recipient}\nSubject: ${subject}\n\n${body.replace(/\r\n/g, "\n")}`,
    fitsMailto: mailto.length <= MAX_DRAFT_URL_LENGTH,
  };
}
