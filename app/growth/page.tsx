"use client";



import { useEffect, useState, type FormEvent, type ReactNode } from "react";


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



function QuestionHeading({ children }: { children: ReactNode }) {

  return (

    <h3 className="text-xl font-extrabold leading-snug text-[#171717] sm:text-2xl">

      {children}

    </h3>

  );

}



export default function GrowthPage() {

  const supabase = createClient();




  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const [step, setStep] = useState(1);

  const [form, setForm] = useState<FormData>(INITIAL_FORM);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [phoneError, setPhoneError] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);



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



// STEP 3: Unlock the private video after the lead is saved.
      // The visitor stays on this page and the private video is unlocked.
      setHasSubmitted(true);
      setIsPopupOpen(false);
      setError("");
      requestAnimationFrame(() => {
        document.getElementById("private-video")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });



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
    <main className="min-h-screen bg-white px-4 text-[#0F1D30] sm:px-6">
      <div className="mx-auto w-full max-w-6xl">
        <header className="flex items-center justify-center py-7 sm:py-9">
          <a href="/" aria-label="Book More Leads home" className="text-xl font-black tracking-tight text-[#0F1D30] sm:text-2xl">
            BOOK MORE <span className="text-[#2563EB]">LEADS</span>
          </a>
        </header>

        <section className="mx-auto max-w-5xl pb-12 pt-5 text-center sm:pt-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#2563EB]">
            The Lead → Job System for Contractors
          </p>

          <h1 className="mx-auto mt-4 max-w-5xl text-3xl font-extrabold leading-[1.12] tracking-tight text-[#0F1D30] sm:text-5xl lg:text-[3.65rem]">
            We Help Contractors Get More Jobs With
            <span className="text-[#2563EB]"> Better Websites, Faster Follow-Up & 5-Star Reviews.</span>
          </h1>

          <p className="mt-5 text-3xl font-black tracking-tight text-[#0F1D30] sm:text-4xl">
            $297<span className="text-xl font-bold text-slate-500 sm:text-2xl">/mo</span>
          </p>
          <p className="mt-2 text-sm text-slate-500">
            One connected system to help turn more enquiries into booked work.
          </p>

          <section id="private-video" className="mx-auto mt-9 w-full max-w-4xl scroll-mt-8">
            {hasSubmitted ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-black shadow-xl shadow-slate-900/10">
                <div className="aspect-video">
                  <iframe
                    className="h-full w-full"
                    src="https://www.youtube.com/embed/REPLACE_WITH_YOUR_VIDEO_ID?autoplay=1"
                    title="Book More Leads — How It Works"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={openPopup}
                aria-label="Complete the form to unlock the Book More Leads video"
                className="group relative block aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-[#0F1D30] text-left shadow-xl shadow-slate-900/15"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(96,165,250,0.55),transparent_38%),radial-gradient(circle_at_80%_75%,rgba(37,99,235,0.6),transparent_42%),linear-gradient(135deg,#0F1D30,#172D4A)]" />
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px)", backgroundSize: "34px 34px" }} />
                <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
                  <span className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-blue-100 backdrop-blur-sm sm:text-xs">
                    Book More Leads
                  </span>
                  <span className="mt-5 max-w-2xl text-2xl font-black leading-tight text-white drop-shadow sm:text-4xl">
                    THE LEAD <span className="text-blue-300">→</span> JOB SYSTEM
                  </span>
                  <span className="mt-2 text-sm font-medium text-slate-200 sm:text-base">
                    See how your website and follow-up can work together
                  </span>
                  <span className="mt-6 flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-[#2563EB] text-white shadow-2xl transition duration-200 group-hover:scale-110 group-hover:bg-blue-500">
                    <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 fill-current" aria-hidden="true">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                  <span className="mt-4 rounded-full bg-black/35 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                    Complete the quick form to unlock this video
                  </span>
                </div>
                <span className="absolute inset-0 bg-black/10 transition group-hover:bg-black/0" />
              </button>
            )}
          </section>

          <p className="mt-6 text-base font-semibold text-[#0F1D30] sm:text-lg">
            <span className="underline decoration-[#2563EB] decoration-2 underline-offset-4">Step 1:</span>
            {" "}Watch this quick video to see what we do and how we help your business grow.
          </p>

          {!hasSubmitted ? (
            <button
              type="button"
              onClick={openPopup}
              className="mt-5 inline-flex min-h-14 w-full max-w-md items-center justify-center gap-3 rounded-xl bg-[#2563EB] px-7 py-4 text-base font-extrabold text-white shadow-lg shadow-blue-600/25 transition hover:-translate-y-0.5 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/25 sm:text-lg"
            >
              Click to See How It Works
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : (
            <p className="mt-7 text-sm font-bold text-emerald-700">
              Your video is unlocked. Enjoy watching!
            </p>
          )}

          <p className="mt-4 text-xs text-slate-500">
            Built for roofing, plumbing, HVAC and other home-service contractors.
          </p>
        </section>

        <footer className="mt-8 border-t border-slate-200 pt-10 pb-8">
          <div className="mx-auto max-w-5xl px-4 text-center text-[13px] leading-[1.8] text-[#777777]">
            <p>
              This site is not a part of the Facebook™ website or Facebook™ Inc.
              Additionally, this site is NOT endorsed by Facebook™ in any way.
              FACEBOOK™ is a trademark of FACEBOOK™, Inc.
            </p>

            <p className="mt-5 font-bold text-[#666666]">Earnings Disclaimer:</p>

            <p className="mt-5">
              We don’t believe in get-rich-quick programs or shortcuts.
              Book More Leads does not guarantee any specific results, revenue,
              number of leads, booked jobs, or business growth from using our
              services. Every business is different, and your results depend on
              many factors, including your market, competition, pricing, service
              quality, and implementation. Nothing on this page or any of our
              websites or emails is a promise or guarantee of future earnings
              or business results. Any financial numbers referenced are
              illustrative only and should not be considered a guarantee of
              potential earnings.
            </p>

            <p className="mt-5">
              *Results may vary. Testimonials and case studies, where presented,
              reflect individual experiences and are not necessarily representative
              of typical results. Past performance does not guarantee future results.
            </p>

            <p className="mt-5">
              You should perform your own due diligence and use your own best
              judgment before making any investment decision pertaining to your
              business. By visiting this site or interacting with any portion of
              it, you acknowledge that you are responsible for your business
              decisions, investments, and any outcomes that may result.
            </p>

            <p className="mt-5">
              The services provided by Book More Leads include website development,
              marketing automation, lead management, customer follow-up, review
              generation, and related technology and operational support services.
              Book More Leads does not sell franchises, investments, or guaranteed
              business opportunities. Clients remain solely responsible for the
              operation and performance of their businesses.
            </p>

            <div className="mt-7 flex flex-col items-center gap-5 text-sm">
              <a href="/privacy-policy" className="text-slate-500 transition hover:text-[#2563EB]">
                Privacy Policy
              </a>
              <a href="mailto:hello@bookmoreleads.agency" className="text-slate-500 underline transition hover:text-[#2563EB]">
                Contact
              </a>
            </div>

            <p className="mt-8 text-xs text-slate-400">
              © {new Date().getFullYear()} Book More Leads. All rights reserved.
            </p>
          </div>
        </footer>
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


