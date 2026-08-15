import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Admin 404.
 *
 * The usual cause is not a bad URL — it is a record that existed when the
 * operator opened the tab and was deleted, cancelled or archived before they
 * came back to it. Saying so is more useful than "page not found", and the
 * links out are the lists it could have belonged to, because a single
 * not-found boundary serves every admin route and cannot know which parent
 * the operator came from.
 */
export default function AdminNotFound() {
  return (
    <div className="container flex min-h-[60vh] items-center py-16">
      <div className="mx-auto w-full max-w-lg text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-cream-200 text-ink-muted">
          <FileQuestion className="h-5 w-5" aria-hidden />
        </span>

        <h1 className="mt-6 font-display text-3xl tracking-tight md:text-4xl">
          That record isn&rsquo;t here.
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-ink-muted">
          It was most likely deleted or archived after this link was opened. If
          you reached it from a list, that list is the best place to look.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Link href="/admin">
            <Button>Overview</Button>
          </Link>
          <Link href="/admin/pets">
            <Button variant="outline">Puppies</Button>
          </Link>
          <Link href="/admin/reservations">
            <Button variant="outline">Reservations</Button>
          </Link>
          <Link href="/admin/enquiries">
            <Button variant="outline">Leads</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
