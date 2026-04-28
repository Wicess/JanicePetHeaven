import { HONEYPOT_FIELD } from "@/lib/security-fields";

/**
 * Renders a visually-hidden honeypot input. Bots fill all visible-looking
 * fields; if this comes back non-empty, the server silently rejects the form.
 *
 * It's wrapped in `aria-hidden` and tabIndex={-1} so it's invisible to AT
 * users and keyboard users alike.
 */
export function Honeypot() {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: "-9999px",
        width: 1,
        height: 1,
        overflow: "hidden",
      }}
    >
      <label>
        Don&apos;t fill this in if you&apos;re human:
        <input
          type="text"
          name={HONEYPOT_FIELD}
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </label>
    </div>
  );
}
