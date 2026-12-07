import { useState, type ChangeEvent, type FormEvent } from "react";
import { supabase } from "../utils/supabase";

type FormValues = {
  company: string;
  contact: string;
  email: string;
  phone: string;
  partnerType: string;
  placements: string;
  details: string;
};

const INITIAL_FORM: FormValues = {
  company: "",
  contact: "",
  email: "",
  phone: "",
  partnerType: "",
  placements: "",
  details: "",
};

function IconCheck() {
  return (
    <svg viewBox="0 0 48 48" className="mx-auto h-12 w-12" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22" stroke="#94B3AA" strokeWidth="2.5" />
      <path d="M15 24l6 6 12-12" stroke="#94B3AA" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function PartnershipInquiryForm() {
  const [submitted, setSubmitted] = useState(false);
  const [notificationFailed, setNotificationFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState<FormValues>(INITIAL_FORM);

  function validate(values: FormValues) {
    const next: Record<string, string> = {};
    if (!values.company.trim()) next.company = "Enter your company name.";
    else if (values.company.trim().length > 200) {
      next.company = "Company name must be 200 characters or fewer.";
    }

    if (!values.contact.trim()) next.contact = "Enter a contact name.";
    else if (values.contact.trim().length > 200) {
      next.contact = "Contact name must be 200 characters or fewer.";
    }

    if (!values.email.trim()) next.email = "Enter your work email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = "Enter a valid email address.";
    } else if (values.email.trim().length > 320) {
      next.email = "Email must be 320 characters or fewer.";
    }

    if (!values.partnerType) next.partnerType = "Choose a partnership type.";

    if (values.placements.trim()) {
      const placements = Number(values.placements);
      if (!Number.isSafeInteger(placements) || placements < 1 || placements > 100000) {
        next.placements = "Enter a whole number between 1 and 100,000.";
      }
    }

    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate(form);
    setErrors(next);

    const firstInvalid = (
      ["company", "contact", "email", "partnerType", "placements"] as const
    ).find((field) => next[field]);
    if (firstInvalid) {
      const ids = {
        company: "pf-company",
        contact: "pf-contact",
        email: "pf-email",
        partnerType: "pf-type",
        placements: "pf-placements",
      };
      document.getElementById(ids[firstInvalid])?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      const { error } = await supabase.functions.invoke("submit-partnership-inquiry", {
        body: {
          company: form.company.trim(),
          contact_name: form.contact.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim() || null,
          partner_type: form.partnerType,
          placements_per_year: form.placements.trim() ? Number(form.placements) : null,
          details: form.details.trim() || null,
        },
      });

      if (error) {
        const context = "context" in error ? error.context : null;
        if (context instanceof Response) {
          const payload: unknown = await context.clone().json().catch(() => null);
          const saved =
            typeof payload === "object" &&
            payload !== null &&
            "saved" in payload &&
            payload.saved === true;

          if (saved) {
            setNotificationFailed(true);
            setSubmitted(true);
            return;
          }
        }
        throw error;
      }

      setNotificationFailed(false);
      setSubmitted(true);
    } catch (error) {
      console.error("Could not submit the partnership inquiry.", error);
      setSubmitError("We couldn't submit your inquiry. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function field(id: keyof FormValues) {
    return {
      value: form[id],
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm((current) => ({ ...current, [id]: event.target.value }));
        setErrors((current) => {
          const next = { ...current };
          delete next[id];
          return next;
        });
      },
    };
  }

  function errorProps(id: string, inputId: string) {
    return errors[id]
      ? { "aria-invalid": true as const, "aria-describedby": `${inputId}-error` }
      : {};
  }

  function fieldError(id: string, inputId: string) {
    return errors[id] ? (
      <p id={`${inputId}-error`} role="alert" className="mt-1.5 text-[13px] text-red-600">
        {errors[id]}
      </p>
    ) : null;
  }

  const inputCls =
    "w-full rounded-xl border border-tan bg-white px-4 py-3 text-[15px] text-ink placeholder:text-muted focus:border-navy focus:ring-1 focus:ring-navy aria-invalid:border-red-400";

  if (submitted) {
    return (
      <div className="px-2 py-10 text-center">
        <IconCheck />
        <h3 className="mt-4 text-xl font-semibold text-ink">
          {notificationFailed ? "Your inquiry was saved" : "We have received your inquiry"}
        </h3>
        <p className="mt-2 text-[15px] text-body">
          {notificationFailed ? (
            <>
              Your information was saved, but we couldn't send our team an email notification.
              Please contact us at{" "}
              <a className="font-medium text-ink underline" href="mailto:info@luxelp.com">
                info@luxelp.com
              </a>{" "}
              if you need a prompt response.
            </>
          ) : (
            <>
              Someone from our team will follow up within one business day at{" "}
              <span className="font-medium text-ink">{form.email}</span>.
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2" noValidate>
      <div>
        <label htmlFor="pf-company" className="mb-1.5 block text-[13px] font-medium text-ink">
          Company name
        </label>
        <input
          id="pf-company"
          type="text"
          required
          maxLength={200}
          placeholder="Your organization"
          className={inputCls}
          {...errorProps("company", "pf-company")}
          {...field("company")}
        />
        {fieldError("company", "pf-company")}
      </div>

      <div>
        <label htmlFor="pf-contact" className="mb-1.5 block text-[13px] font-medium text-ink">
          Contact person
        </label>
        <input
          id="pf-contact"
          type="text"
          required
          maxLength={200}
          placeholder="Full name"
          className={inputCls}
          {...errorProps("contact", "pf-contact")}
          {...field("contact")}
        />
        {fieldError("contact", "pf-contact")}
      </div>

      <div>
        <label htmlFor="pf-email" className="mb-1.5 block text-[13px] font-medium text-ink">
          Work email
        </label>
        <input
          id="pf-email"
          type="email"
          required
          maxLength={320}
          placeholder="you@company.com"
          className={inputCls}
          {...errorProps("email", "pf-email")}
          {...field("email")}
        />
        {fieldError("email", "pf-email")}
      </div>

      <div>
        <label htmlFor="pf-phone" className="mb-1.5 block text-[13px] font-medium text-ink">
          Phone number <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="pf-phone"
          type="tel"
          maxLength={50}
          placeholder="(916) 555 0000"
          className={inputCls}
          {...field("phone")}
        />
      </div>

      <div>
        <label htmlFor="pf-type" className="mb-1.5 block text-[13px] font-medium text-ink">
          Partnership type
        </label>
        <select
          id="pf-type"
          required
          className={inputCls}
          {...errorProps("partnerType", "pf-type")}
          {...field("partnerType")}
        >
          <option value="">Select a type</option>
          <option>HR and people teams</option>
          <option>Hospital coordinator</option>
          <option>Insurance carrier</option>
          <option>Relocation group</option>
          <option>Other</option>
        </select>
        {fieldError("partnerType", "pf-type")}
      </div>

      <div>
        <label htmlFor="pf-placements" className="mb-1.5 block text-[13px] font-medium text-ink">
          Placements per year <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="pf-placements"
          type="number"
          min="1"
          max="100000"
          step="1"
          placeholder="Example: 20"
          className={inputCls}
          {...errorProps("placements", "pf-placements")}
          {...field("placements")}
        />
        {fieldError("placements", "pf-placements")}
      </div>

      <div className="md:col-span-2">
        <label htmlFor="pf-details" className="mb-1.5 block text-[13px] font-medium text-ink">
          Tell us what you are looking for <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="pf-details"
          rows={3}
          maxLength={5000}
          placeholder="Typical stay length, areas needed, timing, and anything else we should know."
          className={`${inputCls} resize-none`}
          value={form.details}
          onChange={field("details").onChange}
        />
      </div>

      {submitError && (
        <p role="alert" className="text-[13px] text-red-600 md:col-span-2">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="flex min-h-[44px] w-full items-center justify-center rounded-full bg-sage px-8 py-3 text-[15px] font-semibold text-ink transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60 md:col-span-2"
      >
        {submitting ? "Sending inquiry..." : "Send partnership inquiry"}
      </button>

      <p className="text-[12px] leading-relaxed text-muted md:col-span-2">
        No obligation. We will respond personally, usually within a day.
      </p>
    </form>
  );
}
