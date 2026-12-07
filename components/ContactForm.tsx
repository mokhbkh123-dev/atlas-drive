"use client";

import { useState } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";

import { getDict, type Locale } from "@/i18n";

export default function ContactForm({
  lang,
  agencyEmail,
  subject,
  labels,
}: {
  lang: Locale;
  agencyEmail: string;
  subject: string;
  labels: {
    intro: string;
    name: string;
    email: string;
    submit: string;
  };
}) {
  const copy = getDict(lang).contact.form;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      if (!res.ok) {
        setStatus("error");
        return;
      }
      setStatus("done");
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="flex flex-col items-start gap-4">
        <p
          role="status"
          className="flex items-start gap-2 rounded-lg bg-forest-tint px-4 py-3 text-sm font-medium leading-6 text-forest-ink"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {copy.success}
        </p>
        <button type="button" onClick={() => setStatus("idle")} className="btn-outline-dark">
          <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          {labels.submit}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <p className="text-sm leading-6 text-muted">{labels.intro}</p>

      <div>
        <label htmlFor="contact-name" className="field-label">
          {labels.name}
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          required
          maxLength={120}
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          className="field mt-2"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="field-label">
          {labels.email}
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          maxLength={160}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          className="field mt-2"
        />
      </div>

      <div>
        <label htmlFor="contact-phone" className="field-label">
          {copy.phone}
        </label>
        <input
          id="contact-phone"
          name="phone"
          type="tel"
          maxLength={32}
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          autoComplete="tel"
          dir="ltr"
          className="field mt-2"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="field-label">
          {copy.message}
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          maxLength={4000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="field mt-2 resize-y"
        />
      </div>

      {status === "error" ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {copy.error}
        </p>
      ) : null}

      <button type="submit" disabled={status === "sending"} className="btn-primary w-full disabled:opacity-60">
        <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
        {status === "sending" ? copy.sending : labels.submit}
      </button>

      <p className="flex items-start gap-2 text-xs leading-5 text-muted">
        <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bronze-dark" aria-hidden />
        <span>
          {copy.note}
          {agencyEmail ? (
            <>
              {" "}
              {copy.directEmail}
              {" "}
              <a
                href={`mailto:${agencyEmail}`}
                className="font-semibold text-bronze-dark underline underline-offset-4 transition-colors hover:text-ink"
              >
                {agencyEmail}
              </a>
            </>
          ) : null}
        </span>
      </p>
    </form>
  );
}
