"use client";

import * as React from "react";
import { Heart, Search, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label, FieldHint, FieldError } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tag } from "@/components/ui/tag";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog } from "@/components/ui/dialog";
import { Sheet } from "@/components/ui/sheet";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-ink/10 py-14 first:border-t-0">
      <div className="container">
        <div className="flex items-end justify-between gap-8">
          <div>
            <h2 className="font-display text-3xl tracking-tight md:text-4xl">
              {title}
            </h2>
            {description ? (
              <p className="mt-2 max-w-2xl text-sm text-ink-muted">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

const swatches = [
  { name: "cream-50", className: "bg-cream-50 border border-ink/10" },
  { name: "cream-100", className: "bg-cream-100 border border-ink/10" },
  { name: "cream-200", className: "bg-cream-200" },
  { name: "cream-300", className: "bg-cream-300" },
  { name: "ink", className: "bg-ink" },
  { name: "ink-soft", className: "bg-ink-soft" },
  { name: "ink-muted", className: "bg-ink-muted" },
  { name: "terracotta", className: "bg-terracotta" },
  { name: "terracotta-dark", className: "bg-terracotta-dark" },
  { name: "terracotta-light", className: "bg-terracotta-light" },
  { name: "sage", className: "bg-sage" },
  { name: "sage-dark", className: "bg-sage-dark" },
  { name: "sage-light", className: "bg-sage-light" },
];

export default function DesignSystemPage() {
  const [tab, setTab] = React.useState("overview");
  const [tags, setTags] = React.useState<string[]>(["Puppy", "Medium"]);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  return (
    <main className="grain flex-1">
      <header className="container py-16 md:py-20">
        <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
          Step 3 · design system
        </span>
        <h1 className="mt-6 font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
          The Janice Pet Heaven{" "}
          <em className="italic text-terracotta">design system.</em>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ink-muted">
          Color, type, and the primitives every page is built from. This page is
          for reference — pages built later use these components instead of
          re-inventing them.
        </p>
      </header>

      {/* Color */}
      <Section title="Color" description="Warm, editorial, calm.">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
          {swatches.map((s) => (
            <div key={s.name} className="flex flex-col gap-2">
              <div className={`h-20 rounded-2xl ${s.className}`} />
              <span className="text-xs text-ink-muted">{s.name}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* Typography */}
      <Section
        title="Typography"
        description="Fraunces for display, Geist for body."
      >
        <div className="grid gap-6">
          <p className="font-display text-7xl leading-[0.95] tracking-tight md:text-8xl">
            Display 1
          </p>
          <p className="font-display text-5xl leading-[1] tracking-tight">
            Display 2
          </p>
          <p className="font-display text-3xl tracking-tight">Heading</p>
          <p className="text-lg text-ink-muted">
            Body large — used for hero sub-copy and lead paragraphs.
          </p>
          <p className="text-sm text-ink-muted">
            Body small — used for secondary text and form helpers.
          </p>
          <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            Eyebrow / label
          </p>
        </div>
      </Section>

      {/* Buttons */}
      <Section title="Buttons" description="Variants, sizes, and states.">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="terracotta">
            <Heart className="h-4 w-4" /> Adopt
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Decline</Button>
          <Button loading>Saving</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Search">
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </Section>

      {/* Form */}
      <Section title="Form fields" description="Inputs, selects, textareas.">
        <div className="grid max-w-2xl gap-5">
          <div className="grid gap-2">
            <Label htmlFor="name" required>
              Full name
            </Label>
            <Input id="name" placeholder="Jane Doe" />
            <FieldHint>As it appears on your ID.</FieldHint>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" invalid placeholder="you@home.com" />
            <FieldError>Enter a valid email address.</FieldError>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="size">Preferred size</Label>
            <Select id="size" defaultValue="medium">
              <option value="toy">Toy</option>
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
              <option value="giant">Giant</option>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="why">Why this dog?</Label>
            <Textarea
              id="why"
              placeholder="Tell us a little about your home and your dog experience."
            />
          </div>
          <div>
            <Button>
              <Send className="h-4 w-4" /> Submit
            </Button>
          </div>
        </div>
      </Section>

      {/* Badges & Tags */}
      <Section title="Badges & tags" description="Pet stats, filter chips.">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Available</Badge>
          <Badge variant="terracotta">Urgent</Badge>
          <Badge variant="sage">House-trained</Badge>
          <Badge variant="warning">Medical hold</Badge>
          <Badge variant="muted">Archived</Badge>
          <Badge variant="outline">Senior</Badge>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {["Puppy", "Adult", "Senior", "Small", "Medium", "Large"].map((t) => (
            <Tag
              key={t}
              active={tags.includes(t)}
              onClick={() =>
                setTags((curr) =>
                  curr.includes(t)
                    ? curr.filter((x) => x !== t)
                    : [...curr, t],
                )
              }
            >
              {t}
            </Tag>
          ))}
        </div>
        {tags.length ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {tags.map((t) => (
              <Tag
                key={t}
                active
                removable
                onRemove={() =>
                  setTags((curr) => curr.filter((x) => x !== t))
                }
              >
                {t}
              </Tag>
            ))}
          </div>
        ) : null}
      </Section>

      {/* Cards */}
      <Section title="Cards" description="Pet card, stat card, blog card.">
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="overflow-hidden hover:-translate-y-0.5 hover:border-ink/25">
            <div className="aspect-[4/5] bg-gradient-to-br from-cream-300 via-sage-light to-cream-200" />
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Willow</CardTitle>
                <Badge variant="sage">Available</Badge>
              </div>
              <CardDescription>Border Collie mix · 18 months</CardDescription>
            </CardHeader>
            <CardFooter>
              <span className="text-sm font-medium">$250</span>
              <Button size="sm">View profile</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription className="text-xs uppercase tracking-[0.16em]">
                This month
              </CardDescription>
              <CardTitle className="font-display text-5xl">128</CardTitle>
              <CardDescription>Adoptions completed</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription className="text-xs uppercase tracking-[0.16em]">
                Adoption tips
              </CardDescription>
              <CardTitle>The first week with a rescue dog</CardTitle>
              <CardDescription>
                What to expect, what to skip, and how to give your new dog a
                calm landing.
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <span className="text-xs text-ink-muted">4 min read</span>
              <Button variant="ghost" size="sm">
                Read →
              </Button>
            </CardFooter>
          </Card>
        </div>
      </Section>

      {/* Avatars & Skeletons */}
      <Section
        title="Avatars & loading"
        description="Initials fallback, pulse skeletons."
      >
        <div className="flex items-center gap-4">
          <Avatar size="sm" name="Jane Doe" />
          <Avatar size="md" name="Marcus Lee" />
          <Avatar size="lg" name="Priya Patel" />
          <Avatar size="xl" name="Theo Carter" />
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Card className="overflow-hidden">
            <Skeleton className="aspect-[4/5] rounded-none" />
            <div className="space-y-3 p-6">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-9 w-28" />
            </div>
          </Card>
          <Card className="overflow-hidden">
            <Skeleton className="aspect-[4/5] rounded-none" />
            <div className="space-y-3 p-6">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-9 w-28" />
            </div>
          </Card>
          <Card className="overflow-hidden">
            <Skeleton className="aspect-[4/5] rounded-none" />
            <div className="space-y-3 p-6">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-9 w-28" />
            </div>
          </Card>
        </div>
      </Section>

      {/* Tabs */}
      <Section title="Tabs" description="Used on admin and pet profile pages.">
        <Tabs value={tab} onValueChange={setTab} defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="medical">Medical</TabsTrigger>
            <TabsTrigger value="applications">Applications</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <Card>
              <CardContent className="p-6">
                <p className="text-sm text-ink-muted">
                  Pet bio, temperament, compatibility flags, photos.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="medical">
            <Card>
              <CardContent className="p-6">
                <p className="text-sm text-ink-muted">
                  Vaccinations, treatments, sterilization, microchip.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="applications">
            <Card>
              <CardContent className="p-6">
                <p className="text-sm text-ink-muted">
                  Submitted applications and review status.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </Section>

      {/* Overlays */}
      <Section
        title="Overlays"
        description="Dialog for confirmations, Sheet for filters and cart."
      >
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setDialogOpen(true)}>
            Open dialog
          </Button>
          <Button variant="outline" onClick={() => setSheetOpen(true)}>
            Open sheet
          </Button>
        </div>

        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="Submit application?"
          description="You can still edit details until our team starts reviewing."
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button
              variant="ghost"
              onClick={() => setDialogOpen(false)}
            >
              Keep editing
            </Button>
            <Button
              variant="terracotta"
              onClick={() => setDialogOpen(false)}
            >
              Submit application
            </Button>
          </div>
        </Dialog>

        <Sheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          title="Filters"
          description="Refine the dogs you see."
        >
          <div className="space-y-6">
            <div>
              <Label>Size</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {["Toy", "Small", "Medium", "Large", "Giant"].map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
              </div>
            </div>
            <div>
              <Label>Energy</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {["Low", "Medium", "High"].map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="zip">ZIP code</Label>
              <Input id="zip" inputMode="numeric" placeholder="78704" />
            </div>
          </div>
        </Sheet>
      </Section>
    </main>
  );
}
