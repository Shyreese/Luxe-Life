import { useState, type FormEvent, type Ref } from "react";
import earlyAccessBg from "../assets/early-access-bg.webp";
import AccentBar from "./AccentBar";
import { supabase } from "../utils/supabase";

type EarlyAccessSource = "home" | "product";

export default function EarlyAccessBand({
  source,
  emailInputRef,
}: {
  source: EarlyAccessSource;
  emailInputRef?: Ref<HTMLInputElement>;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");

    const data = new FormData(event.currentTarget);
    try {
      const { error } = await supabase.functions.invoke("submit-early-access", {
        body: {
          email: String(data.get("email") ?? "").trim().toLowerCase(),
          phone: String(data.get("phone") ?? "").trim() || null,
          source,
        },
      });

      if (error) throw error;
      setSubmitted(true);
    } catch (error) {
      console.error("Could not save the early access signup.", error);
      setErrorMessage("We couldn't save your signup. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="early-access" className="relative overflow-hidden bg-terracotta">
      <img
        width={2000}
        height={1500}
        src={earlyAccessBg}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-terracotta/78" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.35)_100%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 py-16 text-center md:px-10 md:py-20">
        <div className="mx-auto flex flex-col items-center">
          <AccentBar tone="light" />
          <p className="text-[15px] font-medium text-white">Early access</p>
          <h2 className="mt-2 max-w-3xl font-display text-[34px] font-semibold leading-tight text-white md:text-[48px]">
            Get first access to new furnished homes
          </h2>
          <p className="mt-4 max-w-2xl text-[17px] text-white">
            Join the list to hear the moment a new home opens, before it goes public.
          </p>

          {submitted ? (
            <p className="mt-8 text-[16px] font-medium text-white" role="status">
              You are on the list. We will reach out the moment a new home opens.
            </p>
          ) : (
            <>
              <form
                onSubmit={handleSubmit}
                aria-busy={submitting}
                className="mt-8 flex w-full max-w-2xl flex-col gap-3 md:flex-row md:justify-center"
              >
                <input
                  ref={emailInputRef}
                  name="email"
                  type="email"
                  required
                  maxLength={320}
                  placeholder="Email"
                  aria-label="Email"
                  className="h-12 w-full rounded-lg border border-white/30 bg-white px-4 text-[16px] text-ink placeholder:text-ink/60 md:w-[220px]"
                />
                <input
                  name="phone"
                  type="tel"
                  maxLength={50}
                  placeholder="Phone (optional)"
                  aria-label="Phone (optional)"
                  className="h-12 w-full rounded-lg border border-white/30 bg-white px-4 text-[16px] text-ink placeholder:text-ink/60 md:w-[220px]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex h-12 min-h-[44px] w-full items-center justify-center rounded-lg bg-sage px-6 py-3 text-[14px] font-semibold leading-5 text-ink transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60 md:w-auto"
                >
                  {submitting ? "Saving..." : "Get early access"}
                </button>
              </form>
              {errorMessage ? (
                <p className="mt-4 text-[13px] font-medium text-white" role="alert">
                  {errorMessage}
                </p>
              ) : (
                <p className="mt-4 text-[13px] font-medium text-white">
                  No spam. Just new homes, when they open.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
