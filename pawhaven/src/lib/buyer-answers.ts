import type { FaqGroup } from "@/lib/faq";

/**
 * Cross-breed buyer questions for /faq, answered answer-first for AI search.
 * Each was asked in this form in US Google autocomplete (2026-11-04).
 *
 * General advice and breed facts only — no claims about our own stock,
 * prices or terms, which live in faq.ts and business-facts.ts so they cannot
 * drift. Comparisons cover only the four breeds we raise.
 */
export function buyerAnswerGroups(): FaqGroup[] {
  return [
    {
      title: "Choosing between French Bulldog, Cavapoo, Poodle and Dachshund",
      questions: [
        {
          q: "Which small dog breed is best for allergies?",
          a: "Of these four, a Poodle is the best choice for allergy sufferers, then an F1B Cavapoo, then an F1 Cavapoo. Poodles barely shed because the coat keeps growing; F1B Cavapoos are about 75% Poodle. French Bulldogs and Dachshunds shed and are not suited to most people with dog allergies. No dog is fully hypoallergenic, so meet the puppy first.",
        },
        {
          q: "What is the best puppy for first-time owners?",
          a: "A Cavapoo or a Miniature Poodle. Both are eager to please, quick to train and adaptable, and they forgive beginner mistakes. A French Bulldog is also easy to live with but needs more care around heat, breathing and weight. A Dachshund is affectionate and small but stubborn to train and slow to house-train. Whichever you choose, budget time for training and, for Cavapoos and Poodles, regular grooming.",
        },
        {
          q: "What is the best small dog for an apartment?",
          a: "A French Bulldog is the quietest and needs the least exercise; Toy and Miniature Poodles and Cavapoos also suit apartments well. All need daily walks rather than a yard. Frenchies need air conditioning in summer, and Cavapoos and Poodles do best where someone is home for much of the day. A Dachshund suits an apartment too, but barks more and should be carried on stairs to protect its back.",
        },
        {
          q: "What is the best small dog for a family with young children?",
          a: "A Miniature Poodle, Mini Cavapoo or French Bulldog, because all three are sturdy enough for family life and gentle by nature. Toy Poodles, Toy Cavapoos and Dachshunds, whose long backs are easily hurt if picked up wrongly, are better suited to homes with older children. Always supervise toddlers and teach children to sit on the floor to hold a puppy.",
        },
        {
          q: "Which small dog breed lives the longest?",
          a: "Toy and Miniature Poodles, which typically live 10-18 years according to the AKC. Dachshunds usually live 12-16 years, Cavapoos 12-15, and French Bulldogs 10-12. Lifespan within any breed depends heavily on the parents' health testing, keeping the dog lean and good dental care.",
        },
        {
          q: "Which small dog breed is best for a hot climate?",
          a: "A Cavapoo or a Poodle copes with heat far better than a French Bulldog. Short-nosed breeds overheat easily: a Royal Veterinary College study found French Bulldogs had about six times the heatstroke risk of Labradors. A Frenchie can live in a hot state, but only with air conditioning and walks in the cool hours.",
        },
        {
          q: "Is it better to get a male or female puppy?",
          a: "For a pet, either works well; personality varies more between individuals than between sexes. Males are often slightly larger and more openly affectionate, while females can mature a little faster and be more independent. If you already have a dog, choosing the opposite sex usually makes introductions easiest.",
        },
        {
          q: "Is it better to adopt a dog or buy from a breeder?",
          a: "Both are good choices for different needs. A shelter or rescue gives a dog a home and often costs less. A responsible breeder is the right route when you need a specific breed, size, coat or temperament predictability, such as a low-shedding dog for allergies. Avoid puppy mills either way: insist on meeting the mother and seeing health results.",
        },
      ],
    },
    {
      title: "Buying safely",
      questions: [
        {
          q: "Is it normal to put a deposit on a puppy?",
          a: "Yes. Most established breeders take a deposit to reserve a puppy, usually a few hundred dollars, credited against the price. Get the refund terms in writing first, pay only to details you have confirmed by phone, and never pay by gift card, cryptocurrency or a money app to a stranger. Those are the payment methods puppy scammers ask for.",
        },
        {
          q: "What paperwork should come with a puppy?",
          a: "A written sales contract, the puppy's vet health certificate, its vaccination and deworming record, microchip registration details, any health guarantee in writing, and both parents' health-test results. If the puppy is sold as registered, the registration papers or application should come too. Missing paperwork is a red flag.",
        },
        {
          q: "Can you get a puppy for Christmas?",
          a: "Yes, if the puppy suits your family for the next 10-18 years, not just the day. Many families collect a few days before or after the 25th, when the house is calmer. A puppy must be at least 8 weeks old to go home, so check go-home dates early, and be extra wary of holiday \"puppy for sale\" scams.",
        },
      ],
    },
    {
      title: "Bringing your puppy home",
      questions: [
        {
          q: "What age can a puppy leave its mother?",
          a: "At 8 weeks at the earliest, and many small-breed puppies benefit from 9-10 weeks. Many US states set 8 weeks as the legal minimum age for selling a puppy. The extra weeks with the mother and littermates teach bite inhibition and social skills that are hard to teach later.",
        },
        {
          q: "What vaccinations does a puppy need?",
          a: "The core puppy series protects against distemper, parvovirus, adenovirus and parainfluenza (DHPP), given every 3-4 weeks from about 6-8 weeks until 16 weeks of age, per AAHA guidelines. Rabies is given at 12-16 weeks, as required by state law. Your vet may add leptospirosis, Bordetella or Lyme depending on where you live.",
        },
        {
          q: "When can my puppy go for walks and meet other dogs?",
          a: "About 1-2 weeks after the final puppy vaccination, usually around 16-18 weeks. Before that, carry your puppy outside to see the world, and meet healthy, vaccinated dogs you know in clean areas. Avoid dog parks and pet-store floors until the series is complete, because parvovirus survives in soil for months.",
        },
        {
          q: "How long can a puppy hold its bladder?",
          a: "Roughly one hour for every month of age, plus one: about three hours at two months old. Small breeds such as Toy Poodles often need to go out more often. Take your puppy out after every meal, nap and play session, and reward it outdoors straight away.",
        },
        {
          q: "When should I get pet insurance for a puppy?",
          a: "Before or on the day your puppy comes home. Insurers exclude conditions that appear before cover starts, and most policies have a waiting period for illness, often 14 days. Compare policies on hereditary-condition cover, because that is what breed-specific problems fall under.",
        },
        {
          q: "How do I help my puppy through its first night?",
          a: "Put the crate beside your bed so the puppy can hear and smell you, add a blanket that smells of its litter, and take it out to toilet just before bed and once in the night. Some crying is normal for the first few nights; calm reassurance works better than taking it out to play.",
        },
      ],
    },
  ];
}
