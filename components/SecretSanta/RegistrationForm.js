"use client";

import { forwardRef, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Mail, MailCheck, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { ApiError, postJson } from "@/lib/santa/api";
import { getToken, readClaims } from "@/lib/santa/session";
import { secretSantaSchema } from "@/validations/secretSanta";

// The page is always dark, so these override the theme-aware shadcn defaults.
const inputClass =
  "h-12 border-white/10 bg-slate-950/70 text-slate-100 placeholder:text-slate-500 ring-offset-slate-900 focus-visible:ring-sky-300/70";
const labelClass = "text-sm font-semibold text-slate-100";
const helpClass = "text-xs text-slate-400";
const errorClass = "text-xs font-medium text-rose-400";
const primaryButton =
  "h-12 w-full bg-sky-300 font-semibold text-slate-900 hover:bg-sky-200 disabled:opacity-70";

const FIELDS = ["name", "email", "phone"];

// forwardRef: FormControl (Slot) and react-hook-form both hand a ref to the input.
const IconInput = forwardRef(function IconInput({ icon: Icon, className, ...props }, ref) {
  return (
    <div className="relative">
      <Icon aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <Input ref={ref} className={cn(inputClass, "pl-11", className)} {...props} />
    </div>
  );
});

// Seconds left before the button may be used again after a 429.
function useCooldown() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  return [seconds, setSeconds];
}

// Turns a failed /signup call into a message, plus per-field messages for 422s.
function describeError(error, startCooldown) {
  if (error instanceof ApiError) {
    if (error.status === 429) {
      const wait = error.retryAfter ?? 60;
      startCooldown(wait);
      return { message: `Too many attempts. Please wait ${wait} seconds and try again.` };
    }
    if (error.status === 422) {
      return { message: error.message, fields: error.fieldErrors };
    }
    return { message: error.message };
  }

  // fetch throws on network failure: backend down, or this origin missing from CORS_ORIGINS.
  console.error("[secret-santa] signup request failed:", error);
  return { message: "We couldn't reach the server. Please try again in a little while." };
}

function Notice({ tone = "error", children }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-md border px-3 py-2 text-sm",
        tone === "error"
          ? "border-rose-400/30 bg-rose-500/10 text-rose-300"
          : "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
      )}
    >
      {children}
    </p>
  );
}

function Registered({ email, matchDate }) {
  return (
    <div className="flex flex-col items-center px-2 py-6 text-center">
      <CheckCircle2 className="h-14 w-14 text-emerald-400" strokeWidth={1.5} />
      <h2 className="mt-5 text-2xl font-bold text-white">You&apos;re registered!</h2>
      <p className="mt-2 text-sm text-slate-300">
        Your Secret Santa match will be emailed
        {email && (
          <>
            {" "}to <span className="font-semibold text-sky-300">{email}</span>
          </>
        )}{" "}
        on {matchDate}.
      </p>
    </div>
  );
}

function CheckEmail({ sent, onResend, onBack, pending, cooldown, notice }) {
  return (
    <div className="flex flex-col items-center px-2 py-4 text-center">
      <MailCheck className="h-14 w-14 text-sky-300" strokeWidth={1.5} />
      <h2 className="mt-5 text-2xl font-bold text-white">Check your email</h2>
      {/* The backend's own wording: a 202 doesn't confirm an email was actually delivered. */}
      <p className="mt-2 text-sm text-slate-300">{sent.message}</p>
      <p className="mt-3 text-xs text-slate-400">
        Open the link sent to <span className="font-semibold text-slate-200">{sent.values.email}</span> to
        complete your registration. It works once and expires in 15 minutes.
      </p>

      <div className="mt-6 w-full space-y-3">
        {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

        <Button
          type="button"
          variant="outline"
          onClick={onResend}
          disabled={pending || cooldown > 0}
          className="h-11 w-full border-white/15 bg-transparent text-slate-100 hover:bg-white/5 hover:text-white"
        >
          {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend link"}
        </Button>
        <button type="button" onClick={onBack} className="text-sm text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline">
          Use a different email
        </button>
      </div>
    </div>
  );
}

export default function RegistrationForm({ year, matchDate }) {
  const [registeredEmail, setRegisteredEmail] = useState(null); // set once a valid token exists
  const [sent, setSent] = useState(null); // { message, values } after a 202 from /signup
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState(null); // resend feedback on the check-email card
  const [cooldown, setCooldown] = useCooldown();

  const form = useForm({
    resolver: zodResolver(secretSantaSchema),
    defaultValues: { name: "", email: "", phone: "" },
  });

  // Coming back from /auth/complete (or any later visit within the token's 24h).
  useEffect(() => {
    const token = getToken();
    if (token) setRegisteredEmail(readClaims(token)?.email ?? "");
  }, []);

  const signup = async (values) => {
    setPending(true);
    try {
      return { data: await postJson("/signup", values) };
    } catch (error) {
      return { error: describeError(error, setCooldown) };
    } finally {
      setPending(false);
    }
  };

  const onSubmit = async (values) => {
    setFormError("");
    const { data, error } = await signup(values);

    if (data) {
      setNotice(null);
      setSent({ message: data.message, values });
      return;
    }

    const fields = Object.entries(error.fields ?? {}).filter(([field]) => FIELDS.includes(field));
    fields.forEach(([field, message]) => form.setError(field, { message }));
    if (!fields.length) setFormError(error.message);
  };

  const onResend = async () => {
    setNotice(null);
    const { data, error } = await signup(sent.values);
    setNotice(data ? { tone: "success", text: data.message } : { tone: "error", text: error.message });
  };

  if (registeredEmail !== null) return <Registered email={registeredEmail} matchDate={matchDate} />;

  if (sent) {
    return (
      <CheckEmail
        sent={sent}
        onResend={onResend}
        onBack={() => setSent(null)}
        pending={pending}
        cooldown={cooldown}
        notice={notice}
      />
    );
  }

  return (
    <>
      <div>
        <h2 className="text-xl font-bold text-white">Join the {year} Exchange</h2>
        <p className="mt-1 text-sm text-slate-400">
          We&apos;ll email you a link. Open it to confirm your registration.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>Full name</FormLabel>
                <FormControl>
                  <Input autoComplete="name" className={inputClass} {...field} />
                </FormControl>
                <FormDescription className={helpClass}>
                  Displayed to your Secret Santa when matches go out.
                </FormDescription>
                <FormMessage className={errorClass} />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>University email</FormLabel>
                <FormControl>
                  <IconInput icon={Mail} type="email" autoComplete="email" {...field} />
                </FormControl>
                <FormDescription className={helpClass}>
                  Your @ssn.edu.in address. Your confirmation link and match will arrive here.
                </FormDescription>
                <FormMessage className={errorClass} />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>Phone number</FormLabel>
                <FormControl>
                  <IconInput icon={Phone} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} {...field} />
                </FormControl>
                <FormDescription className={helpClass}>10 digits, without +91.</FormDescription>
                <FormMessage className={errorClass} />
              </FormItem>
            )}
          />

          {formError && <Notice>{formError}</Notice>}

          <Button type="submit" disabled={pending || cooldown > 0} className={primaryButton}>
            {pending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending link…
              </>
            ) : cooldown > 0 ? (
              `Try again in ${cooldown}s`
            ) : (
              "Join the Exchange"
            )}
          </Button>
        </form>
      </Form>
    </>
  );
}
