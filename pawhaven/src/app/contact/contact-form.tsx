"use client";

import { useActionState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Send } from "lucide-react";
import { submitContact, type ContactState } from "@/app/contact/actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Honeypot } from "@/components/security/honeypot";
import { Turnstile } from "@/components/security/turnstile";
import { easeOutExpo } from "@/lib/motion";

const initial: ContactState = { ok: false };

export function ContactForm({
  defaultSubject,
}: {
  defaultSubject?: string;
}) {
  const [state, action, pending] = useActionState(submitContact, initial);
  const errored = !state.ok && !!state.error;

  return (
    <AnimatePresence mode="wait">
      {state.ok ? (
        <motion.div
          key="success"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.45, ease: easeOutExpo }}
          className="rounded-3xl border border-sage-dark/30 bg-sage/15 px-6 py-8 text-sage-dark"
        >
          <p className="inline-flex items-center gap-2 font-display text-2xl tracking-tight">
            <motion.span
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.1, duration: 0.5, ease: easeOutExpo }}
            >
              <CheckCircle2 className="h-5 w-5" />
            </motion.span>
            Message received.
          </p>
          <p className="mt-2 text-sm">
            Thanks — we read every message and write back within two business
            days.
          </p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          action={action}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="grid gap-3.5"
        >
          <Honeypot />
          <div className="grid gap-3 md:grid-cols-2">
            <Field>
              <Label htmlFor="name" required>
                Name
              </Label>
              <Input id="name" name="name" required autoComplete="name" />
            </Field>
            <Field>
              <Label htmlFor="email" required>
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
              />
            </Field>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" type="tel" autoComplete="tel" />
            </Field>
            <Field>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                name="subject"
                defaultValue={defaultSubject ?? ""}
                placeholder="A puppy, upcoming litters, delivery, …"
              />
            </Field>
          </div>
          <Field>
            <Label htmlFor="body" required>
              Message
            </Label>
            <Textarea id="body" name="body" rows={4} required />
          </Field>
          <Turnstile />
          <AnimatePresence>
            {errored ? (
              <motion.p
                key="err"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="text-sm text-red-600"
                role="alert"
              >
                {state.error}
              </motion.p>
            ) : null}
          </AnimatePresence>
          <Button
            type="submit"
            loading={pending}
            className="group/btn relative overflow-hidden"
          >
            <Send className="h-4 w-4 transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
            Send message
          </Button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

/** Individual field wrapper — slight lift + label color shift on focus. */
function Field({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5 transition-transform duration-300 focus-within:-translate-y-0.5">
      {children}
    </div>
  );
}
