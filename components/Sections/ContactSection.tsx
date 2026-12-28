"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Send,
  CheckCircle2,
  Loader2,
  MessageSquare,
  MessageCircle,
  Mail,
  Clock,
  MapPin,
  AlertCircle,
  ArrowUpRight,
  ChevronDown,
} from "lucide-react";
import emailjs from "@emailjs/browser";
import { personalInfo, socialLinks } from "@/data";
import { SOCIAL, phoneDisplay, whatsappLink } from "@/lib/site";
import { PageHeader } from "@/components/ui/PageHeader";
import { useSectionReveal } from "@/lib/hooks/useSectionReveal";
import { trackLead } from "@/lib/analytics";
import { UI } from "@/lib/i18n/ui";
import type { Lang } from "@/lib/i18n/pairs.mjs";

interface FormData {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
}

type FormStatus = "idle" | "loading" | "success" | "error";

const emptyForm: FormData = {
  name: "",
  email: "",
  projectType: "",
  budget: "",
  message: "",
};

// Anti-spam: field length limits, and at most one message per browser every
// 30s (EmailJS's own rate limit — protects the monthly EmailJS quota)
const LIMITS = { name: 80, email: 120, message: 4000 };
const SEND_THROTTLE_MS = 30_000;

const fieldClass =
  "w-full bg-bg-base border border-border-default px-4 py-3 text-base text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors";

function Field({
  id,
  label,
  optional,
  children,
}: {
  id: string;
  label: string;
  /** The "(optional)" note, in the page's language */
  optional?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-text-primary"
      >
        {label}
        {optional && (
          <span className="font-normal text-text-tertiary">{optional}</span>
        )}
      </label>
      {children}
    </div>
  );
}

export function ContactSection({ lang = "en" }: { lang?: Lang }) {
  const container = useRef<HTMLDivElement>(null);
  const t = UI[lang].contact;
  const whatsappText = UI[lang].whatsappText;

  useSectionReveal(container, ".gsap-reveal", {
    stagger: 0.1,
    y: 20,
    scale: 0.99,
  });

  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [sentName, setSentName] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Honeypot: a field people never see. Bots fill it — pretend it worked.
    if (new window.FormData(e.currentTarget).get("website")) {
      setStatus("success");
      return;
    }

    setStatus("loading");

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "";
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "";
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "";

    try {
      if (!serviceId || !templateId || !publicKey) {
        throw new Error("Missing EmailJS configuration");
      }

      // Project type and budget are also added to the message body, so the
      // existing EmailJS template shows them without any template changes.
      const details = [
        formData.projectType && `Project type: ${formData.projectType}`,
        formData.budget && `Budget: ${formData.budget}`,
      ]
        .filter(Boolean)
        .join("\n");

      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: formData.name,
          from_email: formData.email,
          project_type: formData.projectType,
          budget: formData.budget,
          message: details
            ? `${details}\n\n${formData.message}`
            : formData.message,
          to_email: personalInfo.email,
        },
        {
          publicKey,
          limitRate: { id: "contact-form", throttle: SEND_THROTTLE_MS },
        },
      );

      setSentName(formData.name.split(" ")[0]);
      setStatus("success");
      trackLead("contact_form");
      setFormData(emptyForm);
    } catch (error) {
      setStatus("error");
      console.error("EmailJS error:", error);
    }
  };

  const directLinks = socialLinks.filter((link) =>
    ["LinkedIn", "GitHub", "Resume"].includes(link.platform),
  );

  return (
    <section
      ref={container}
      className="pb-24 bg-bg-base relative overflow-hidden"
    >
      <div className="container-custom relative z-10">
        <PageHeader
          label={t.label}
          icon={<MessageSquare className="w-4 h-4" />}
          meta={t.meta}
          title={t.title}
          intro={t.intro}
        />

        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-10 lg:gap-12 items-start font-[family-name:var(--font-inter)]">
          {/* Form */}
          <div className="terminal-card gsap-reveal opacity-0">
            <div className="terminal-header flex items-center justify-between">
              <div className="flex gap-2" aria-hidden>
                <span className="w-2.5 h-2.5 bg-primary" />
                <span className="w-2.5 h-2.5 bg-secondary" />
                <span className="w-2.5 h-2.5 bg-accent" />
              </div>
              <span className="text-[11px] text-text-tertiary font-mono tracking-widest">
                new-project.md
              </span>
            </div>

            <div className="p-6 md:p-10">
              {status === "success" ? (
                <div
                  className="flex flex-col items-center text-center py-10 gap-5"
                  role="status"
                >
                  <CheckCircle2 className="w-14 h-14 text-success" />
                  <h2 className="heading-natural font-[inherit]! text-2xl md:text-3xl font-bold">
                    {t.thanks(sentName)}
                  </h2>
                  <p className="max-w-md">
                    {t.thanksText}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 mt-2">
                    <a
                      href={whatsappLink(whatsappText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary"
                      onClick={() => trackLead("whatsapp_contact_success")}
                    >
                      <MessageCircle className="w-4 h-4" /> WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="btn-outline"
                    >
                      {t.sendAnother}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Honeypot for bots — hidden from people and screen readers */}
                  <div
                    aria-hidden
                    className="absolute -left-[9999px] w-px h-px overflow-hidden"
                  >
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <Field id="name" label={t.name}>
                      <input
                        id="name"
                        name="name"
                        maxLength={LIMITS.name}
                        type="text"
                        required
                        autoComplete="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder={t.namePlaceholder}
                        className={fieldClass}
                      />
                    </Field>
                    <Field id="email" label={t.email}>
                      <input
                        id="email"
                        name="email"
                        maxLength={LIMITS.email}
                        type="email"
                        // Addresses are written left to right, also on Arabic pages
                        dir="ltr"
                        required
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@company.com"
                        className={fieldClass}
                      />
                    </Field>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    <Field id="projectType" label={t.projectType}>
                      <div className="relative">
                        <select
                          id="projectType"
                          name="projectType"
                          required
                          value={formData.projectType}
                          onChange={handleChange}
                          className={`${fieldClass} appearance-none pe-10`}
                        >
                          <option value="" disabled>
                            {t.chooseType}
                          </option>
                          {t.projectTypes.map((type) => (
                            <option key={type}>{type}</option>
                          ))}
                        </select>
                        <ChevronDown
                          aria-hidden
                          className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary"
                        />
                      </div>
                    </Field>
                    <Field id="budget" label={t.budget} optional={t.optional}>
                      <div className="relative">
                        <select
                          id="budget"
                          name="budget"
                          value={formData.budget}
                          onChange={handleChange}
                          className={`${fieldClass} appearance-none pe-10`}
                        >
                          <option value="">{t.chooseBudget}</option>
                          {t.budgets.map((budget) => (
                            <option key={budget}>{budget}</option>
                          ))}
                        </select>
                        <ChevronDown
                          aria-hidden
                          className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary"
                        />
                      </div>
                    </Field>
                  </div>

                  <Field id="message" label={t.message}>
                    <textarea
                      id="message"
                      name="message"
                      maxLength={LIMITS.message}
                      required
                      rows={6}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder={t.messagePlaceholder}
                      className={`${fieldClass} resize-y min-h-36`}
                    />
                  </Field>

                  {status === "error" && (
                    <div
                      role="alert"
                      className="flex gap-3 items-start p-4 border border-accent/50 bg-accent/10 text-sm text-text-primary"
                    >
                      <AlertCircle className="w-5 h-5 text-accent shrink-0" />
                      <span>
                        {t.errorBefore}{" "}
                        <a
                          href={`mailto:${SOCIAL.email}`}
                          className="underline"
                        >
                          {SOCIAL.email}
                        </a>{" "}
                        {t.errorAfter}
                      </span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="btn-primary w-full h-14! text-base! disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {status === "loading" ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" /> {t.sending}
                      </>
                    ) : (
                      <>
                        {t.send} <Send className="w-4 h-4 rtl:-scale-x-100" />
                      </>
                    )}
                  </button>
                  <p className="text-xs! text-text-tertiary text-center">
                    {t.privacy}
                  </p>
                </form>
              )}
            </div>
          </div>

          {/* Direct contact */}
          <aside className="space-y-6">
            <div className="terminal-card p-6 md:p-8 gsap-reveal opacity-0 border-success/40!">
              <p className="eyebrow mb-3 text-success!">{t.fastestEyebrow}</p>
              <h2 className="heading-natural font-[inherit]! text-2xl font-bold mb-2">
                {t.quickChat}
              </h2>
              <p className="text-sm! mb-6">
                {t.quickChatText}
              </p>
              <a
                href={whatsappLink(whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackLead("whatsapp_contact")}
                className="flex items-center justify-center gap-2 h-14 bg-success text-bg-base font-bold hover:text-bg-base hover:brightness-110 transition-all"
              >
                <MessageCircle className="w-5 h-5" /> {t.chatWhatsapp}
              </a>
              <p
                className="mt-3 text-center text-sm! text-text-secondary"
                dir="ltr"
              >
                {phoneDisplay}
              </p>
            </div>

            <div className="terminal-card p-6 md:p-8 gsap-reveal opacity-0">
              <h2 className="font-mono text-xs! font-bold uppercase tracking-[0.2em] text-secondary mb-5">
                {t.otherWays}
              </h2>
              <ul className="space-y-4 text-sm">
                <li>
                  <a
                    href={`mailto:${SOCIAL.email}`}
                    onClick={() => trackLead("email_contact")}
                    className="flex items-center gap-3 text-text-primary hover:text-primary break-all"
                  >
                    <Mail className="w-4 h-4 shrink-0 text-primary" />{" "}
                    {SOCIAL.email}
                  </a>
                </li>
                {directLinks.map((link) => (
                  <li key={link.platform}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-text-primary hover:text-primary"
                    >
                      <span className="text-primary [&_svg]:w-4 [&_svg]:h-4">
                        {link.icon}
                      </span>
                      {link.platform === "Resume"
                        ? t.downloadCv
                        : link.platform}
                      <ArrowUpRight className="w-3.5 h-3.5 text-text-tertiary" />
                    </a>
                  </li>
                ))}
                <li className="flex items-center gap-3 text-text-secondary pt-2 border-t border-border-subtle">
                  <MapPin className="w-4 h-4 shrink-0" /> {t.location}
                </li>
                <li className="flex items-center gap-3 text-text-secondary">
                  <Clock className="w-4 h-4 shrink-0" /> {t.replies}
                </li>
              </ul>
            </div>

            <div className="terminal-card p-6 md:p-8 gsap-reveal opacity-0">
              <h2 className="font-mono text-xs! font-bold uppercase tracking-[0.2em] text-secondary mb-5">
                {t.nextTitle}
              </h2>
              <ol className="space-y-4">
                {t.nextSteps.map((step, index) => (
                  <li key={step} className="flex gap-4 text-sm">
                    <span className="flex items-center justify-center w-7 h-7 shrink-0 border border-primary/50 text-primary font-mono font-bold text-xs">
                      {index + 1}
                    </span>
                    <span className="pt-1 text-text-secondary">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
