
"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Building2,
  Check,
  LoaderCircle,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type FormData = {
  work_type: string;
  business_status: string;
  timeframe: string;
  revenue: string;
  phone: string;
  email: string;
  name: string;
  company: string;
};

const INITIAL_FORM: FormData = {
  work_type: "",
  business_status: "",
  timeframe: "",
  revenue: "",
  phone: "",
  email: "",
  name: "",
  company: "",
};

const TOTAL_STEPS = 8;

const optionFieldByStep: Record<number, keyof FormData> = {
  1: "work_type",
  2: "business_status",
  3: "timeframe",
  4: "revenue",
};

const inputClass =
  "block w-full min-w-0 rounded-lg border border-slate-200 bg-[#f3f4f6] px-4 py-3.5 text-base text-slate-900 outline-none transition duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#164f80] focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60";

const labelClass =
  "mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#164f80]";

const choiceOptions: Record<number, string[]> = {
  1: [
    "Roofing",
    "Plumbing",
    "HVAC",
    "Other",
  ],
  2: [
    "Business is going well, but I want more jobs",
    "Leads are inconsistent",
    "Business is slow and I need more customers",
    "I'm busy, but I miss calls and lose opportunities",
  ],
  3: [
    "As soon as possible",
    "Within the next 30 days",
    "Within 1–3 months",
    "Just researching for now",
  ],
  4: [
    "Under $10,000",
    "$10,000–$25,000",
    "$25,000–$100,000",
    "$100,000+",
  ],
};

function getPhoneDigits(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  return digits.slice(0, 10);
}

function formatUSPhone(value: string) {
  const digits = getPhoneDigits(value);
  if (digits.length <= 3) return digits ? `(${digits}` : "";
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function validateUSPhone(value: string): string | null {
  const digits = getPhoneDigits(value);
  if (!digits) return "Please enter your phone number.";
  if (digits.length !== 10) return "Please enter a 10-digit US phone number.";

  const validFormat = /^[2-9]\d{2}[2-9]\d{6}$/.test(digits);
  const areaCode = digits.slice(0, 3);

  if (!validFormat || /^[2-9]11$/.test(areaCode)) {
    return "Please enter a valid 10-digit US phone number.";
  }

  return null;
}

function getLeadSource(): string {
  const params = new URLSearchParams(window.location.search);
  const source = (params.get("source") || "website")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  const allowedSources = [
    "facebook",
    "facebook_messenger",
    "instagram",
    "instagram_dm",
    "linkedin",
    "website",
    "referral",
    "cold_email",
    "cold_call",
    "other",
  ];

  return allowedSources.includes(source) ? source : "other";
}

function Background() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-600/[0.12] blur-[120px]" />
      <div className="absolute -bottom-48 -right-32 h-[28rem] w-[28rem] rounded-full bg-cyan-500/[0.08] blur-[120px]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(37,99,235,0.08),transparent_55%)]" />
    </div>
  );
}

function Benefit({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3.5">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/15 bg-emerald-400/[0.07]">
        <Check className="h-4 w-4 text-emerald-400" />
      </div>
      <div>
        <h3 className="text-sm font-bold text-slate-100">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-400">{description}</p>
      </div>
    </div>
  );
}

function QuestionHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-xl font-extrabold leading-snug text-[#171717] sm:text-2xl">
      {children}
    </h3>
  );
}

export default function GrowthPage() {
  const supabase = createClient();
  const router = useRouter();

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  useEffect(() => {
    if (!isPopupOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        setIsPopupOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPopupOpen, loading]);

  function openPopup() {
    setStep(1);
    setError("");
    setPhoneError("");
    setIsPopupOpen(true);
  }

  function closePopup() {
    if (loading) return;
    setIsPopupOpen(false);
  }

  function updateField(field: keyof FormData, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError("");

    if (field === "phone") {
      setPhoneError("");
    }
  }

  function validateCurrentStep(): boolean {
    setError("");
    setPhoneError("");

    if (step === 1 && !form.work_type) {
      setError("Please select the type of contracting work you do.");
      return false;
    }

    if (step === 2 && !form.business_status) {
      setError("Please select the option that best describes your business.");
      return false;
    }

    if (step === 3 && !form.timeframe) {
      setError("Please select when you want to improve your business.");
      return false;
    }

    if (step === 4 && !form.revenue) {
      setError("Please select your current monthly revenue.");
      return false;
    }

    if (step === 5) {
      const phoneValidationError = validateUSPhone(form.phone);

      if (phoneValidationError) {
        setPhoneError(phoneValidationError);
        return false;
      }
    }

    if (step === 6) {
      const email = form.email.trim();

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("Please enter a valid email address.");
        return false;
      }
    }

    if (step === 7 && !form.name.trim()) {
      setError("Please enter your name.");
      return false;
    }

    if (step === 8 && !form.company.trim()) {
      setError("Please enter your company name.");
      return false;
    }

    return true;
  }

  function handleNext() {
    if (!validateCurrentStep()) return;

    setStep((current) => Math.min(current + 1, TOTAL_STEPS));
    setError("");
  }

  function handleBack() {
    if (step > 1) {
      setStep((current) => current - 1);
      setError("");
      setPhoneError("");
    }
  }

  // SUBMIT LEAD + SEND SLACK NOTIFICATION
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading || !validateCurrentStep()) return;

    setLoading(true);
    setError("");

    try {
      const digits = getPhoneDigits(form.phone);

      // Prepare lead data
      const leadPayload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: `+1${digits}`,
        company: form.company.trim(),
        source: getLeadSource(),
        status: "new",
        work_type: form.work_type,
        business_status: form.business_status,
        timeframe: form.timeframe,
        revenue: form.revenue,
      };

      // STEP 1: Insert lead into Supabase
      const { error: insertError } = await supabase
        .from("leads")
        .insert(leadPayload);

      if (insertError) {
        console.error("Supabase lead insert error:", insertError);

        setError(
          "We couldn't submit your details right now. Please try again."
        );

        return;
      }

      console.log("Lead successfully saved in Supabase.");

      // STEP 2: Invoke Slack Edge Function
      const { data: slackData, error: slackError } =
        await supabase.functions.invoke("send-lead-to-slack", {
          body: {
            lead: leadPayload,
          },
        });

      if (slackError) {
        console.error("Slack notification failed:", slackError);
      } else if (slackData?.success !== true) {
        console.error(
          "Slack returned an unsuccessful response:",
          slackData
        );
      } else {
        console.log("Slack notification sent successfully:", slackData);
      }

      // STEP 3: Redirect to booking page
      const firstName = form.name.trim().split(/\s+/)[0] || "";

      const query = firstName
        ? `?name=${encodeURIComponent(firstName)}`
        : "";

      router.push(`/callbooking${query}`);

    } catch (err) {
      console.error("Lead submission failed:", err);

      setError("Something went wrong. Please try again.");

    } finally {
      setLoading(false);
    }
  }

  function renderStep() {
    if (step >= 1 && step <= 4) {
      const prompts: Record<number, string> = {
        1: "What kind of contracting work do you do?",
        2: "How's business right now?",
        3: "When are you looking to fix that?",
        4: "What's your current monthly revenue?",
      };

      return (
        <>
          <QuestionHeading>{prompts[step]}</QuestionHeading>

          <p className="mt-2 text-sm text-slate-500">
            Choose the answer that best describes your business.
          </p>

          <div className="mt-6 grid gap-3">
            {choiceOptions[step].map((option) => {
              const field = optionFieldByStep[step];
              const selected = form[field] === option;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    updateField(field, option);

                    // Automatically move to the next question
                    setError("");
                    setStep((current) =>
                      Math.min(current + 1, TOTAL_STEPS)
                    );
                  }}
                  disabled={loading}
                  aria-pressed={selected}
                  className={`flex min-h-12 w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm font-semibold transition ${
                    selected
                      ? "border-[#164f80] bg-blue-50 text-[#164f80] ring-2 ring-blue-100"
                      : "border-slate-200 bg-white text-slate-700 hover:border-[#164f80] hover:bg-slate-50"
                  }`}
                >
                  <span>{option}</span>

                  {selected && (
                    <Check className="h-5 w-5 shrink-0 text-[#164f80]" />
                  )}
                </button>
              );
            })}
          </div>
        </>
      );
    }

    if (step === 5) {
      return (
        <>
          <QuestionHeading>
            What's your mobile phone number?
          </QuestionHeading>

          <p className="mt-2 text-sm text-slate-500">
            We'll use this to get in touch about your enquiry.
          </p>

          <label className={`${labelClass} mt-6`}>
            <Phone className="h-4 w-4" />
            US mobile phone number *
          </label>

          <div
            className={`flex min-w-0 items-center overflow-hidden rounded-lg border bg-[#f3f4f6] transition focus-within:ring-4 focus-within:ring-blue-500/10 ${
              phoneError
                ? "border-red-400"
                : "border-slate-200 focus-within:border-[#164f80]"
            }`}
          >
            <span className="flex shrink-0 items-center gap-2 border-r border-slate-200 px-3.5 py-3.5 text-sm font-semibold text-slate-700">
              <span aria-hidden="true">🇺🇸</span> +1
            </span>

            <input
              type="tel"
              name="phone"
              autoComplete="tel-national"
              inputMode="numeric"
              required
              placeholder="(555) 123-4567"
              value={formatUSPhone(form.phone)}
              onChange={(event) =>
                updateField("phone", getPhoneDigits(event.target.value))
              }
              aria-invalid={Boolean(phoneError)}
              className="w-full min-w-0 bg-transparent px-3 py-3.5 text-base text-slate-900 outline-none placeholder:text-slate-400"
              disabled={loading}
            />
          </div>

          {phoneError && (
            <p className="mt-2 text-xs text-red-600">{phoneError}</p>
          )}

          <p className="mt-2 text-xs text-slate-500">
            Enter your 10-digit US phone number.
          </p>
        </>
      );
    }

    if (step === 6) {
      return (
        <>
          <QuestionHeading>What's your best email?</QuestionHeading>

          <p className="mt-2 text-sm text-slate-500">
            Where should we send any information about your enquiry?
          </p>

          <label className={`${labelClass} mt-6`}>
            <Mail className="h-4 w-4" />
            Business email *
          </label>

          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="john@yourbusiness.com"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            className={inputClass}
            disabled={loading}
          />
        </>
      );
    }

    if (step === 7) {
      return (
        <>
          <QuestionHeading>What's your name?</QuestionHeading>

          <p className="mt-2 text-sm text-slate-500">
            Who will we be speaking with?
          </p>

          <label className={`${labelClass} mt-6`}>
            <UserRound className="h-4 w-4" />
            Your name *
          </label>

          <input
            type="text"
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            placeholder="John Smith"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            className={inputClass}
            disabled={loading}
          />
        </>
      );
    }

    return (
      <>
        <QuestionHeading>What's your company name?</QuestionHeading>

        <p className="mt-2 text-sm text-slate-500">
          What's the name of your contracting business?
        </p>

        <label className={`${labelClass} mt-6`}>
          <Building2 className="h-4 w-4" />
          Company name *
        </label>

        <input
          type="text"
          name="company"
          autoComplete="organization"
          required
          maxLength={150}
          placeholder="Your contracting business"
          value={form.company}
          onChange={(event) => updateField("company", event.target.value)}
          className={inputClass}
          disabled={loading}
        />
      </>
    );
  }

  return (
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#060b14] px-4 py-8 text-white sm:px-6">
      <Background />

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        <div className="mb-12 flex items-center justify-between">
          <a
            href="/"
            className="text-lg font-extrabold tracking-tight text-white sm:text-xl"
          >
            BOOK MORE <span className="text-blue-400">LEADS</span>
          </a>

          <span className="hidden text-sm font-medium text-slate-400 sm:block">
            The Lead → Job System for Contractors
          </span>
        </div>

        <section className="mx-auto max-w-3xl py-10 text-center sm:py-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/[0.08] px-3 py-1.5 text-xs font-semibold text-blue-300">
            <Sparkles className="h-3.5 w-3.5" />
            Built for contractors
          </div>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Turn more leads into{" "}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              booked jobs.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
            You're busy running your business. Your website and follow-up
            system should help you capture opportunities instead of letting
            them slip away.
          </p>

          <button
            type="button"
            onClick={openPopup}
            className="group mt-9 inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-8 py-4 text-base font-bold text-white shadow-xl shadow-blue-900/30 transition duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:to-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/30"
          >
            Get Started
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </button>

          <p className="mt-4 text-xs text-slate-500">
            No pressure. Start with a conversation about your business.
          </p>
        </section>

        <section className="mx-auto grid max-w-4xl gap-7 border-t border-white/10 pt-9 sm:grid-cols-3 sm:gap-8">
          <Benefit
            title="A website that works for you"
            description="Give potential customers a clear way to contact you."
          />

          <Benefit
            title="Follow up faster"
            description="Help missed calls and new enquiries turn into conversations."
          />

          <Benefit
            title="Build trust and repeat business"
            description="Make it easier to request reviews and reconnect with past customers."
          />
        </section>

        <div className="mt-12 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} Book More Leads. Built for contractors.
        </div>
      </div>

      {isPopupOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 px-3 py-5 backdrop-blur-[3px] sm:px-6 sm:py-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePopup();
          }}
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="growth-popup-title"
            className="relative my-auto w-full max-w-2xl overflow-hidden rounded-xl bg-white text-slate-900 shadow-2xl"
          >
            <div className="max-h-[calc(100svh-40px)] overflow-y-auto px-5 pb-7 pt-5 sm:px-10 sm:pb-9 sm:pt-7">
              <button
                type="button"
                onClick={closePopup}
                disabled={loading}
                aria-label="Close form"
                className="absolute right-4 top-4 z-10 rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 sm:right-5 sm:top-5"
              >
                <X className="h-7 w-7" />
              </button>

              <div className="mb-6 px-5 text-center sm:px-8">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#164f80]">
                  Book More Leads
                </p>

                <h2
                  id="growth-popup-title"
                  className="mt-2 text-xl font-extrabold tracking-tight text-[#171717] sm:text-2xl"
                >
                  Let's learn about your business
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Answer a few quick questions. It only takes a minute.
                </p>
              </div>

              <div className="mb-7">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>STEP {step} OF {TOTAL_STEPS}</span>
                  <span>
                    {Math.round((step / TOTAL_STEPS) * 100)}% COMPLETE
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#164f80] transition-all duration-300"
                    style={{
                      width: `${(step / TOTAL_STEPS) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <form
                onSubmit={
                  step === TOTAL_STEPS
                    ? handleSubmit
                    : (event) => {
                        event.preventDefault();
                        handleNext();
                      }
                }
              >
                <div className="min-h-[300px]">
                  {renderStep()}
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm leading-6 text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                <div className="mt-5 flex items-center gap-3">
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={loading}
                      className="inline-flex min-h-13 items-center justify-center gap-2 rounded-lg border border-slate-300 px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="group flex min-h-13 flex-1 items-center justify-center gap-2 rounded-lg bg-[#164f80] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/15 transition duration-200 hover:bg-[#123f67] focus:outline-none focus:ring-4 focus:ring-blue-500/25 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                        Submitting your details...
                      </>
                    ) : step === TOTAL_STEPS ? (
                      <>
                        Submit
                        <Check className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </div>

                {step === TOTAL_STEPS && (
                  <div className="mt-5 flex items-start justify-center gap-2 text-center text-xs leading-5 text-slate-500">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#164f80]" />
                    <span>
                      By submitting, you agree that our team may contact you
                      about your enquiry.
                    </span>
                  </div>
                )}
              </form>
            </div>

            <div className="h-1.5 w-full bg-[#164f80]" />
          </section>
        </div>
      )}
    </main>
  );
}
