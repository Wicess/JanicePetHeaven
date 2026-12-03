/*
 * TEMPLATE — NOT LEGAL ADVICE. This policy was drafted from the data the code
 * actually collects (PuppyEnquiry, Application, Reservation, Order,
 * Subscriber, ContactMessage, the session and cart cookies, Turnstile and the
 * IP-based rate limiter) and must be reviewed by an attorney in the business's home state
 * before launch. Re-check it whenever a vendor changes or anything new is
 * collected — especially if analytics, ad pixels or a chat widget are added,
 * which would change the "no tracking" statements below.
 */
import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";
import { KENNEL, isKennelPlaceholder } from "@/lib/kennel";

export const metadata: Metadata = {
  title: `${KENNEL.name} Privacy Policy: Puppy Buyer & Customer Data`,
  description: `${KENNEL.name}'s privacy policy: what we collect when you enquire about a puppy, reserve, shop or browse, why we keep it, who sees it, and how it is protected.`,
  alternates: { canonical: "/privacy" },
};

const link = "text-terracotta-dark underline-offset-4 hover:underline";
const list = "flex list-disc flex-col gap-2 pl-5";

/**
 * Anchor target for a section. LegalPage renders the heading, so the id sits
 * at the top of the body and is lifted above the heading and the sticky site
 * header, which keeps /privacy#your-rights landing on the heading.
 */
function Anchor({ id }: { id: string }) {
  return (
    <span
      id={id}
      aria-hidden="true"
      className="pointer-events-none absolute -mt-32 h-0 w-0"
    />
  );
}

const SECTIONS = [
  { id: "who-we-are", title: "1. Who we are" },
  { id: "what-we-collect", title: "2. What we collect" },
  { id: "how-we-use-it", title: "3. Why we use it" },
  { id: "sharing", title: "4. Who we share it with" },
  { id: "cookies", title: "5. Cookies, bot checks and Do Not Track" },
  { id: "retention", title: "6. How long we keep it" },
  { id: "your-rights", title: "7. Your rights" },
  { id: "california", title: "8. California and other state privacy laws" },
  { id: "security", title: "9. How we protect it" },
  { id: "children", title: "10. Children" },
  { id: "changes", title: "11. Changes and contact" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const title = (id: SectionId) => SECTIONS.find((s) => s.id === id)!.title;

export default function PrivacyPage() {
  const mail = (
    <a href={`mailto:${KENNEL.inboxEmail}`} className={link}>
      {KENNEL.inboxEmail}
    </a>
  );

  return (
    <LegalPage
      eyebrow="Privacy"
      title="Your information,"
      accent="handled with care."
      description="In plain language: what we collect, why, who sees it, and how to ask for a copy or have it deleted."
      updated="October 17, 2026"
      sections={[
        {
          title: "In short",
          body: (
            <>
              <ul className={list}>
                <li>
                  We collect what you give us when you ask about a puppy,
                  reserve one, order from the shop or join the newsletter —
                  and a little technical data to keep the site secure.
                </li>
                <li>
                  We use it to sell you a puppy or fill your order, and to
                  support you and your dog afterwards.
                </li>
                <li>
                  We never sell your information, and we don&apos;t use
                  advertising or cross-site tracking cookies.
                </li>
                <li>
                  You can ask for a copy, a correction or deletion at any
                  time by emailing {mail}.
                </li>
              </ul>
              <nav aria-label="Sections of this policy">
                <p className="text-sm text-ink-muted">Jump to a section:</p>
                <ol className="mt-2 flex flex-col gap-1 text-sm">
                  {SECTIONS.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} className={link}>
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </>
          ),
        },
        {
          title: title("who-we-are"),
          body: (
            <>
              <Anchor id="who-we-are" />
              <p>
                {KENNEL.name} is the trading name of {KENNEL.legalName}, a
                {isKennelPlaceholder("usdaLicence") ? " dog breeder" : " licensed dog breeder"}
                {isKennelPlaceholder("address") ? "" : ` at ${KENNEL.address}`}. We are responsible
                for the information collected through {KENNEL.domain}, by
                email and by phone. This policy applies to puppy buyers,
                shop customers, newsletter subscribers and anyone who visits
                the site.
              </p>
            </>
          ),
        },
        {
          title: title("what-we-collect"),
          body: (
            <>
              <Anchor id="what-we-collect" />
              <p>
                <strong>When you ask about a puppy</strong> or request an
                information pack: your name, email, phone number and ZIP
                code, and your answers about your home — the type of home,
                how many hours the puppy would be alone, other pets, the ages
                of any children, whether you&apos;ve owned the breed before,
                your timeline and any message you write.
              </p>
              <p>
                <strong>If you fill in a fuller application</strong>, we may
                also ask about your housing (and landlord, if you rent), yard
                and fencing, household, current and past pets, your vet and
                your work schedule.
              </p>
              <p>
                <strong>When you reserve and pay for a puppy</strong>: your
                name, email and phone, the puppy you chose, your reservation
                reference, the amounts and dates of payments, and your
                delivery address or arrival airport if we deliver. Deposits
                and balances are paid by bank transfer, Zelle or cheque, so
                we see what your bank shows us — the sender&apos;s name,
                amount, date and reference — but we never ask for your bank
                login or card number.
              </p>
              <p>
                <strong>When you order from the shop</strong>: your email,
                shipping name and address, and what you bought. Card payments
                are handled by our payment processor; we never see or store
                your full card number.
              </p>
              <p>
                <strong>When you contact us or join the newsletter</strong>:
                your name, email, phone if you give it, and your message; for
                the newsletter, your email and where you signed up.
              </p>
              <p>
                <strong>Automatically, when you visit</strong>: your IP
                address, browser type and the pages you request, which our
                hosting provider logs and which we use to block spam and
                abuse.
              </p>
            </>
          ),
        },
        {
          title: title("how-we-use-it"),
          body: (
            <>
              <Anchor id="how-we-use-it" />
              <ul className={list}>
                <li>
                  To answer your enquiry and email the information pack you
                  asked for.
                </li>
                <li>
                  To decide whether a puppy is a good fit for your home, and
                  to arrange video calls and visits.
                </li>
                <li>
                  To take your reservation, match your payment to your
                  puppy, and arrange collection or delivery.
                </li>
                <li>
                  To honour the health guarantees and lifetime take-back, and
                  to register the puppy&apos;s microchip.
                </li>
                <li>To fulfil, ship and support shop orders.</li>
                <li>
                  To send the newsletter, if you subscribed. Every issue has
                  an unsubscribe link.
                </li>
                <li>
                  To keep the site secure, prevent fraud and puppy scams, and
                  meet our legal, tax and licensing obligations.
                </li>
              </ul>
              <p>
                We don&apos;t sell your information, and we don&apos;t use it
                for targeted advertising or automated decisions about you.
                People, not software, decide who buys our puppies.
              </p>
            </>
          ),
        },
        {
          title: title("sharing"),
          body: (
            <>
              <Anchor id="sharing" />
              <p>
                We share information only with the people and services we
                need to do the job, and only what they need:
              </p>
              <ul className={list}>
                <li>
                  <strong>Delivery staff and flight nannies</strong> — your
                  name, phone and delivery address or airport, so they can
                  hand your puppy over.
                </li>
                <li>
                  <strong>Shipping carriers</strong> — your name and address
                  for shop orders.
                </li>
                <li>
                  <strong>Our payment processor</strong> — for card payments
                  in the shop.
                </li>
                <li>
                  <strong>Our email provider</strong> — to send information
                  packs, confirmations and the newsletter.
                </li>
                <li>
                  <strong>Website hosting, database, image hosting and
                  security providers</strong> — including Cloudflare, which
                  runs the bot check on our forms.
                </li>
                <li>
                  <strong>The microchip registry</strong> — your name and
                  contact details, so your dog can be traced back to you.
                </li>
                <li>
                  <strong>Vets</strong> — only with your agreement, for
                  example when you make a health-guarantee claim.
                </li>
                <li>
                  <strong>Authorities</strong> — when the law requires it, or
                  to protect you or us from fraud.
                </li>
              </ul>
              <p>
                These providers may only use your information to provide
                their service to us. Our service providers are based in the
                United States.
              </p>
            </>
          ),
        },
        {
          title: title("cookies"),
          body: (
            <>
              <Anchor id="cookies" />
              <p>We use only the cookies the site needs to work:</p>
              <ul className={list}>
                <li>
                  a <strong>session cookie</strong> that keeps you signed in,
                  if you have an account;
                </li>
                <li>
                  a <strong>cart cookie</strong> that remembers what you put
                  in your shop basket;
                </li>
                <li>
                  your light or dark display preference, which is stored in
                  your own browser.
                </li>
              </ul>
              <p>
                Our forms use <strong>Cloudflare Turnstile</strong> to tell
                people from spam bots. It checks technical signals such as
                your IP address and browser details, solely to stop abuse; it
                is not used for advertising. Cloudflare&apos;s Turnstile
                privacy addendum explains what it processes. We also count
                form submissions per IP address for a short time to stop
                floods of spam.
              </p>
              <p>
                We don&apos;t use advertising cookies, tracking pixels or
                cross-site tracking, and no third party tracks you across
                sites through ours. Because of that, a browser
                &ldquo;Do Not Track&rdquo; or Global Privacy Control signal
                doesn&apos;t change anything on our site — there is no
                tracking to switch off.
              </p>
            </>
          ),
        },
        {
          title: title("retention"),
          body: (
            <>
              <Anchor id="retention" />
              <ul className={list}>
                <li>
                  <strong>Buyers:</strong> we keep the records of a puppy sale
                  for the dog&apos;s lifetime, because the genetic guarantee
                  and the lifetime take-back depend on them.
                </li>
                <li>
                  <strong>Payments and shop orders:</strong> at least 7 years,
                  for tax and accounting.
                </li>
                <li>
                  <strong>Enquiries that don&apos;t lead to a sale:</strong>{" "}
                  up to 2 years, so we can follow up if you asked us to keep
                  you in mind, then deleted. Ask and we&apos;ll delete them
                  sooner.
                </li>
                <li>
                  <strong>Newsletter:</strong> until you unsubscribe.
                </li>
                <li>
                  <strong>Security logs:</strong> only as long as needed to
                  keep the site safe, usually days or weeks.
                </li>
              </ul>
            </>
          ),
        },
        {
          title: title("your-rights"),
          body: (
            <>
              <Anchor id="your-rights" />
              <p>Wherever you live in the US, you can ask us to:</p>
              <ul className={list}>
                <li>tell you what information we hold about you and send you a copy;</li>
                <li>correct anything that is wrong;</li>
                <li>
                  delete it, unless we have to keep it — for example, tax
                  records, or records of a sale we still guarantee;
                </li>
                <li>stop sending you marketing emails.</li>
              </ul>
              <p>
                Email {mail}{isKennelPlaceholder("phone") ? "" : ` or call ${KENNEL.phone}`}. We&apos;ll confirm your
                identity — usually by replying to the email address we have
                for you — and respond within 45 days. Asking is free, and we
                will never treat you differently for using your rights.
              </p>
            </>
          ),
        },
        {
          title: title("california"),
          body: (
            <>
              <Anchor id="california" />
              <p>
                California&apos;s privacy law (the CCPA, as amended by the
                CPRA) and similar laws in states such as Virginia, Colorado,
                Connecticut, Texas and Oregon give residents rights to know,
                access, correct and delete their personal information, to
                take a portable copy, and to opt out of its sale, its sharing
                for targeted advertising, and profiling. Many of these laws
                apply only to larger businesses, but we honour the same
                requests from everyone.
              </p>
              <ul className={list}>
                <li>
                  <strong>Categories we collect:</strong> identifiers (name,
                  email, phone, address, IP address), commercial information
                  (puppies reserved, orders, payments), household details you
                  give us in an enquiry, and internet activity on our own
                  site.
                </li>
                <li>
                  <strong>Sale and sharing:</strong> we do not sell personal
                  information or share it for cross-context behavioural
                  advertising, and have not done so in the last 12 months.
                </li>
                <li>
                  <strong>Sensitive information:</strong> we don&apos;t ask
                  for it, and don&apos;t use any for purposes beyond
                  providing our service.
                </li>
                <li>
                  <strong>Agents and appeals:</strong> you can make a request
                  through an authorised agent. If we decline a request, you
                  can ask us to reconsider by replying to our answer, and you
                  may contact your state attorney general if you disagree with
                  the outcome.
                </li>
              </ul>
            </>
          ),
        },
        {
          title: title("security"),
          body: (
            <>
              <Anchor id="security" />
              <p>
                The site is served over HTTPS, access to our admin tools is
                limited to staff who need it, and passwords are stored only
                as secure hashes. No system is perfectly secure, but if a
                breach ever affects your information we will tell you as the
                law requires.
              </p>
              <p>
                We will never email you asking for a password, and our
                payment details only ever come from an @{KENNEL.domain}{" "}
                address and are confirmed by phone. Report anything
                suspicious to{" "}
                <a href={`mailto:${KENNEL.fraudEmail}`} className={link}>
                  {KENNEL.fraudEmail}
                </a>
                .
              </p>
            </>
          ),
        },
        {
          title: title("children"),
          body: (
            <>
              <Anchor id="children" />
              <p>
                Our site is for adults buying a puppy or supplies. It is not
                directed at children under 13, and we don&apos;t knowingly
                collect their information. If you think a child has sent us
                information, email {mail} and we&apos;ll delete it. Ages of
                children in your household that you tell us in an enquiry are
                used only to match the right puppy to your home.
              </p>
            </>
          ),
        },
        {
          title: title("changes"),
          body: (
            <>
              <Anchor id="changes" />
              <p>
                If we change this policy, we&apos;ll update the &ldquo;Last
                updated&rdquo; date above, and for significant changes we will
                tell buyers and subscribers by email.
              </p>
              <p>
                Questions or requests: {[KENNEL.legalName, isKennelPlaceholder("address") ? null : KENNEL.address, isKennelPlaceholder("phone") ? null : KENNEL.phone].filter(Boolean).join(" · ")}{" "}
                · {mail}.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
