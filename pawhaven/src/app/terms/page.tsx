/*
 * TEMPLATE — NOT LEGAL ADVICE. This text was drafted from common US breeder
 * contract practice and must be reviewed by an attorney in the business's home
 * state before
 * launch. In particular: the post-window deposit rule, the guarantee remedies
 * and exclusions, the take-back terms, the liability cap and the venue clause.
 * Keep it consistent with src/lib/faq.ts, src/lib/pricing.ts and the written
 * puppy contract sent in the information pack — if one changes, change all.
 */
import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";
import { KENNEL, homeBase, isKennelPlaceholder, licenceLine } from "@/lib/kennel";
import { DELIVERY_STATES } from "@/lib/locations";

export const metadata: Metadata = {
  title: `${KENNEL.name} Terms: Puppy Deposits, Delivery & Guarantees`,
  description: `${KENNEL.name}'s terms for buying a puppy: how the deposit works, delivery, the health and genetic guarantees, lifetime take-back, and shop orders.`,
  alternates: { canonical: "/terms" },
};

const link = "text-terracotta-dark underline-offset-4 hover:underline";
const list = "flex list-disc flex-col gap-2 pl-5";

/**
 * Anchor target for a section. LegalPage renders the heading, so the id sits
 * at the top of the body and is lifted above the heading and the sticky site
 * header, which keeps /terms#deposits landing on the heading, not under it.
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
  { id: "about", title: "1. Who we are and what these terms cover" },
  { id: "buying", title: "2. Enquiries, information packs and who we sell to" },
  { id: "deposits", title: "3. Reserving a puppy: the deposit" },
  { id: "payment", title: "4. Price, balance and safe payment" },
  { id: "delivery", title: "5. Collection and delivery" },
  { id: "health-guarantee", title: "6. Health guarantees" },
  { id: "state-law", title: "7. Your rights under state law" },
  { id: "buyer-promises", title: "8. What you agree to as an owner" },
  { id: "take-back", title: "9. Lifetime take-back" },
  { id: "shop", title: "10. Shop orders, shipping and returns" },
  { id: "website", title: "11. Using the website" },
  { id: "content", title: "12. Our photos and content" },
  { id: "liability", title: "13. Limits of our liability" },
  { id: "law", title: "14. Governing law and disputes" },
  { id: "changes", title: "15. Changes and contact" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const title = (id: SectionId) => SECTIONS.find((s) => s.id === id)!.title;

export default function TermsPage() {
  const homeStateName =
    DELIVERY_STATES.find((st) => st.abbr === KENNEL.postal.addressRegion)?.name ?? null;
  const mail = (
    <a href={`mailto:${KENNEL.inboxEmail}`} className={link}>
      {KENNEL.inboxEmail}
    </a>
  );

  return (
    <LegalPage
      eyebrow="Terms"
      title="The terms,"
      accent="in plain English."
      description="What you can expect from us when you buy a puppy or order from the shop, and what we ask of you in return."
      updated="October 17, 2026"
      sections={[
        {
          title: "In short",
          body: (
            <>
              <ul className={list}>
                <li>
                  Your deposit is refundable in full for 14 days after it
                  reaches us. The balance is due at handover.
                </li>
                <li>
                  Delivery is quoted per puppy before you pay. Puppies travel
                  by road with our staff or in the cabin with a flight nanny —
                  never as cargo.
                </li>
                <li>
                  Every puppy has a 10-day health guarantee, a 2-year genetic
                  guarantee and a lifetime take-back at no fee.
                </li>
                <li>
                  Nothing here takes away rights you have under the law of
                  your own state.
                </li>
              </ul>
              <nav aria-label="Sections of these terms">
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
          title: title("about"),
          body: (
            <>
              <Anchor id="about" />
              <p>
                {KENNEL.name} is the trading name of {KENNEL.legalName}, a
                {isKennelPlaceholder("usdaLicence") ? "dog breeder" : "licensed dog breeder"} raising French Bulldog, Cavapoo and
                Poodle puppies
                {isKennelPlaceholder("address") ? "" : ` in our home at ${KENNEL.address}`}.
                {licenceLine(" and ") ? ` We hold ${licenceLine(" and ")}.` : ""}
                &ldquo;We&rdquo; and &ldquo;us&rdquo; means {KENNEL.legalName};
                &ldquo;you&rdquo; means the person buying from us or using{" "}
                {KENNEL.domain}.
              </p>
              <p>
                These terms cover three things: buying a puppy, ordering from
                our online shop, and using this website. When you buy a
                puppy you also receive a written puppy contract (it comes
                with the puppy&apos;s information pack). The contract and
                these terms are meant to say the same thing. If they ever
                differ, the wording that is more favourable to you applies.
              </p>
            </>
          ),
        },
        {
          title: title("buying"),
          body: (
            <>
              <Anchor id="buying" />
              <p>
                Asking about a puppy is free and commits you to nothing. When
                you request a puppy&apos;s information pack we email you its
                price, both parents&apos; health results and the puppy
                contract, so you can read everything before paying.
              </p>
              <p>
                Sending an enquiry doesn&apos;t guarantee a sale. We read
                every enquiry and may decline to sell a puppy if we
                don&apos;t believe it is the right home for that puppy — for
                example, if a young puppy would be alone all day. We never
                decline anyone for a reason the law forbids. You must be at
                least 18 to buy a puppy.
              </p>
              <p>
                We describe each puppy honestly, but expected adult size,
                weight and coat are estimates based on the parents, not
                promises. Listings change quickly; a puppy shown on the site
                may already be reserved.
              </p>
            </>
          ),
        },
        {
          title: title("deposits"),
          body: (
            <>
              <Anchor id="deposits" />
              <p>
                A puppy is reserved for you once we confirm your deposit has
                arrived. The amount is the deposit shown in your information
                pack and in your reservation email, and it comes off the
                price.
              </p>
              <ul className={list}>
                <li>
                  <strong>Full refund for 14 days.</strong> If you change your
                  mind within 14 days of the day your deposit reaches us (for
                  a cheque, the day it clears), we refund it in full — no
                  restocking fee, no admin charge.
                </li>
                <li>
                  <strong>After 14 days</strong> the deposit becomes part of
                  the purchase price and is not refundable if you cancel,
                  unless the law of your state says otherwise.
                </li>
                <li>
                  <strong>If we can&apos;t complete the sale</strong> — the
                  puppy becomes unwell or unfit to travel and can&apos;t go
                  home, or we decide not to proceed — you get back everything
                  you have paid, whenever it happens. You may choose another
                  puppy instead if you prefer.
                </li>
              </ul>
              <p>
                We confirm every payment by hand and will email you when your
                deposit is received. Until then the puppy is not held for
                you. If you choose to pay in full in cash on collection,
                nothing is held in advance and someone who places a deposit
                first takes priority.
              </p>
            </>
          ),
        },
        {
          title: title("payment"),
          body: (
            <>
              <Anchor id="payment" />
              <p>
                The price in your information pack is the price you pay for
                the puppy; nothing is added afterwards. Delivery, if you want
                it, is quoted separately before you pay anything. The balance
                — the price plus any delivery, less your deposit — is due at
                handover, before the puppy changes hands.
              </p>
              <p>
                <strong>Protect yourself from scams.</strong> Payment details
                only ever come from an @{KENNEL.domain} email address, and we
                will confirm them with you by phone{isKennelPlaceholder("phone") ? "" : ` on ${KENNEL.phone}`}. Puppy
                scammers often copy breeders&apos; names and photos. If anyone
                asks you to pay for one of our puppies in a different way, by
                gift card, or to an account you can&apos;t confirm with us by
                phone, don&apos;t pay — tell us at{" "}
                <a href={`mailto:${KENNEL.fraudEmail}`} className={link}>
                  {KENNEL.fraudEmail}
                </a>
                .
              </p>
            </>
          ),
        },
        {
          title: title("delivery"),
          body: (
            <>
              <Anchor id="delivery" />
              <p>We deliver to all 50 states and DC in one of three ways:</p>
              <ul className={list}>
                <li>
                  <strong>Collection</strong> from our home
                  {homeBase() ? ` in ${homeBase()}` : ""}, by appointment. Free.
                </li>
                <li>
                  <strong>Ground delivery</strong> within about{" "}
                  {KENNEL.delivery.groundMaxMiles} miles: a member of our
                  staff drives the puppy to your door.
                </li>
                <li>
                  <strong>Flight nanny</strong> further away: a person flies
                  with the puppy in the cabin and hands over at your nearest
                  major airport.
                </li>
              </ul>
              <p>
                We never ship puppies as air cargo. Delivery prices are
                quoted per puppy before you pay, because they change with
                fuel and airfares.
              </p>
              <p>
                We agree a handover date with you. We may move it if weather,
                travel disruption or the puppy&apos;s health makes travel
                unsafe — your puppy&apos;s welfare comes before the schedule,
                and we will tell you as early as we can. If you can&apos;t be
                there on the agreed date, tell us and we&apos;ll agree a new
                one; if that adds travel costs, we&apos;ll tell you before
                they are incurred.
              </p>
              <p>
                Ownership of the puppy, and responsibility for its care,
                pass to you at handover, once the balance is paid. Until then
                the puppy is our responsibility.
              </p>
            </>
          ),
        },
        {
          title: title("health-guarantee"),
          body: (
            <>
              <Anchor id="health-guarantee" />
              <p>
                Every puppy goes home with a vet exam, vaccinations to date,
                deworming, a registered microchip, its records, and three
                written promises.
              </p>
              <p>
                <strong>10-day health guarantee.</strong> Have your own
                licensed vet examine the puppy within ten days of handover.
                If they find a congenital problem, send us their written
                findings and you choose: a full refund of the purchase price
                when the puppy comes back to us, or treatment paid by us up
                to the purchase price.
              </p>
              <p>
                <strong>2-year genetic guarantee.</strong> If a licensed vet
                diagnoses a hereditary condition that seriously affects the
                dog&apos;s health before its second birthday, send us the
                diagnosis and records. You get the same choice: a refund of
                the purchase price, or our contribution to treatment up to the
                purchase price. You don&apos;t have to give the dog up to use
                the treatment option.
              </p>
              <p>
                <strong>What the guarantees don&apos;t cover</strong> (unless
                your state&apos;s law says otherwise): injury, accident,
                poisoning or illness caused after handover; common treatable
                conditions such as intestinal parasites, kennel cough or
                minor stress-related upsets; conditions caused by diet,
                over-exercise, neglect or lack of routine vaccinations; and
                cosmetic matters such as colour, coat, markings or adult size.
              </p>
              <p>
                To use a guarantee, contact us promptly after the diagnosis
                and before any non-urgent treatment, so we can see the records
                and, if we need to, ask for a second opinion. In an emergency,
                treat first and tell us afterwards. We pay treatment to your
                vet or reimburse you against receipts.
              </p>
            </>
          ),
        },
        {
          title: title("state-law"),
          body: (
            <>
              <Anchor id="state-law" />
              <p>
                Around 20 US states have pet purchaser protection laws —
                often called &ldquo;puppy lemon laws&rdquo; — that give buyers
                set rights if a puppy turns out to be ill. They vary in which
                sellers they cover, how long they last and what remedies they
                give. Whether or not the state where we&apos;re based has a
                dedicated puppy lemon law, general consumer protection and
                sale-of-goods law still apply.
              </p>
              <p>
                <strong>
                  Nothing in these terms or in your puppy contract limits any
                  right you have under the law of the state where you live.
                </strong>{" "}
                If your state gives you more than our guarantees do, you get
                what your state gives you.
              </p>
            </>
          ),
        },
        {
          title: title("buyer-promises"),
          body: (
            <>
              <Anchor id="buyer-promises" />
              <p>By buying a puppy from us you agree to:</p>
              <ul className={list}>
                <li>
                  have the puppy examined by your own vet within ten days of
                  handover, and keep up its vaccinations and routine care;
                </li>
                <li>
                  give the dog proper food, shelter, exercise, company and
                  veterinary care for its whole life, and never keep it in a
                  way that is cruel or neglectful;
                </li>
                <li>
                  not sell or give the puppy to a pet store, broker, dealer,
                  auction or research facility, and not buy it on behalf of
                  one;
                </li>
                <li>
                  contact us first if you ever can&apos;t keep the dog (see
                  the take-back below);
                </li>
                <li>
                  update the microchip record with your details if they
                  change.
                </li>
              </ul>
              <p>
                Some puppies are sold with limited registration or a spay or
                neuter agreement. If that applies to your puppy, it will be
                stated in the information pack and the contract before you
                pay — it never appears for the first time at handover.
              </p>
            </>
          ),
        },
        {
          title: title("take-back"),
          body: (
            <>
              <Anchor id="take-back" />
              <p>
                If at any point in your dog&apos;s life you can&apos;t keep
                them, they can come back to us at no fee. Call or email and
                we&apos;ll arrange it with you. We would always rather have a
                dog back than see it handed to a shelter or sold on.
              </p>
              <p>
                A take-back is not a refund, except where one of the health
                guarantees above applies. If you find a new home yourself,
                please tell us who it is, so we can stay in touch with the
                dog.
              </p>
            </>
          ),
        },
        {
          title: title("shop"),
          body: (
            <>
              <Anchor id="shop" />
              <p>
                Shop prices are in US dollars. Sales tax is added where the
                law requires it, and the total is shown before you pay. Your
                order is accepted when we send the order confirmation email.
                If an item is out of stock or was listed at an obvious
                pricing error, we&apos;ll tell you and refund you in full.
              </p>
              <p>
                We ship within the United States; standard shipping usually
                arrives in 3–5 business days and is free on orders over $50.
                Local pickup at the kennel is available by arrangement. We
                email a tracking link when your order ships.
              </p>
              <ul className={list}>
                <li>
                  <strong>Returns:</strong> unused items in their original
                  packaging can be returned within 30 days of delivery for a
                  full refund.
                </li>
                <li>
                  <strong>Damaged or wrong items:</strong> email {mail} within
                  7 days of delivery and we&apos;ll replace or refund the
                  item, and cover the return shipping.
                </li>
                <li>
                  <strong>Refunds</strong> go back to your original payment
                  method within 7 business days of us receiving the return.
                </li>
              </ul>
            </>
          ),
        },
        {
          title: title("website"),
          body: (
            <>
              <Anchor id="website" />
              <p>
                Use the site for lawful purposes. Please don&apos;t scrape it,
                overload it, try to get into accounts or areas that
                aren&apos;t yours, or submit an enquiry in someone else&apos;s
                name. If you create an account, keep your sign-in details to
                yourself; you&apos;re responsible for what happens under your
                account.
              </p>
              <p>
                Our articles and breed guides are general information, not
                veterinary advice. Always ask your own vet about your dog.
                Links to other websites are for convenience; we don&apos;t
                control them.
              </p>
            </>
          ),
        },
        {
          title: title("content"),
          body: (
            <>
              <Anchor id="content" />
              <p>
                The photos, videos and text on this site belong to{" "}
                {KENNEL.legalName} or are used with permission. You may share a
                link to a puppy&apos;s page, but please don&apos;t copy our
                photos or descriptions to other sites — stolen breeder photos
                are the most common tool in puppy scams. If you see our
                photos on a site that isn&apos;t ours, please tell us at{" "}
                <a href={`mailto:${KENNEL.fraudEmail}`} className={link}>
                  {KENNEL.fraudEmail}
                </a>
                .
              </p>
            </>
          ),
        },
        {
          title: title("liability"),
          body: (
            <>
              <Anchor id="liability" />
              <p>
                A puppy is a living animal, and no breeder can promise a dog
                will never be ill. Our guarantees above are our promise about
                your puppy&apos;s health.
              </p>
              <p>
                To the fullest extent the law allows, our total liability
                for anything to do with a puppy is limited to the price you
                paid for that puppy, and for a shop order to the amount you
                paid for that order. We aren&apos;t liable for indirect or
                consequential losses, such as lost earnings or travel you
                arranged yourself.
              </p>
              <p>
                This doesn&apos;t limit liability that can&apos;t legally be
                limited — for example, for fraud, or for death or personal
                injury caused by our negligence — and it doesn&apos;t affect
                your rights under your state&apos;s consumer laws.
              </p>
            </>
          ),
        },
        {
          title: title("law"),
          body: (
            <>
              <Anchor id="law" />
              <p>
                These terms are governed by the laws of{" "}
                {homeStateName ? `the State of ${homeStateName}` : "the US state in which we are based"},
                without affecting any consumer protection rights you have
                under the law of the state where you live.
              </p>
              <p>
                If something goes wrong, please talk to us first —{" "}
                {isKennelPlaceholder("phone") ? "" : <>call {KENNEL.phone} or </>}email {mail}. Most problems are solved in a
                conversation. If we can&apos;t resolve it, either of us may take
                the dispute to the state courts of the county where we are
                based, or you may bring a claim in the small claims court
                where you live, if that court has jurisdiction.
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
                We may update these terms from time to time; the &ldquo;Last
                updated&rdquo; date above tells you when. A change never
                applies to a puppy you have already reserved — your sale is
                governed by the terms and contract in place when your deposit
                was confirmed.
              </p>
              <p>
                Questions? {[KENNEL.legalName, isKennelPlaceholder("address") ? null : KENNEL.address, isKennelPlaceholder("phone") ? null : KENNEL.phone].filter(Boolean).join(" · ")}{" "}
                · {mail}.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
