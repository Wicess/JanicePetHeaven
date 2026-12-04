import type { Faq } from "@/lib/breed-faqs";

/**
 * The long tail of breed questions, answered for AI search (AI Overviews,
 * ChatGPT, Perplexity, Copilot) as much as for people.
 *
 * Every question here was asked in that exact form in US Google autocomplete
 * (researched 2026-11-04 against the colours, coats, sizes and generations we
 * actually list). Rules each answer follows, because these are what answer
 * engines lift and cite:
 *   - the first sentence answers the question on its own;
 *   - then a concrete number or test;
 *   - then who says so (AKC, OFA, Embark, a named study), by name.
 *
 * GENERAL BREED FACTS ONLY. Nothing here mentions our litters, stock, prices
 * or guarantees: those change, and stale copy would become a false claim no
 * gate re-reads. Live facts stay in breed-faqs.ts / business-facts.ts.
 *
 * `topic` groups the questions on the breed page; the FAQPage schema is flat.
 */
export type TopicFaq = Faq & { topic: string };

const COLOUR = "Colours & coat";
const HEALTH = "Health & lifespan";
const LIVING = "Day-to-day living";
const COMPARE = "Choosing & comparing";

export const BREED_ANSWERS: Record<string, TopicFaq[]> = {
  "french-bulldog": [
    {
      topic: COLOUR,
      question: "What is a fluffy French Bulldog?",
      answer:
        "A fluffy French Bulldog is a purebred Frenchie with a medium-length coat, caused by a recessive variant of the FGF5 gene (the \"L\" or long-hair locus on a DNA test). A puppy is fluffy only if it inherits a copy from both parents, which is why they are less common. Size, build and temperament are the same as a smooth-coat Frenchie.",
    },
    {
      topic: COLOUR,
      question: "Are fluffy French Bulldogs hypoallergenic?",
      answer:
        "No. A fluffy French Bulldog has longer hair, not a low-allergen coat, and it sheds at least as much as a smooth Frenchie. Dog allergens come from skin and saliva as well as hair. If allergies are the deciding factor, a Poodle or an F1B Cavapoo is a better fit.",
    },
    {
      topic: COLOUR,
      question: "What is an Isabella French Bulldog?",
      answer:
        "An Isabella French Bulldog has a pale, silvery-lilac coat, usually with light eyes and a pinkish-grey nose. Genetically it carries two copies of the blue dilution gene plus two copies of the \"testable chocolate\" gene, so both parents must carry both. A DNA test such as Embark or a colour panel confirms it; the coat colour alone cannot.",
    },
    {
      topic: COLOUR,
      question: "What is a platinum French Bulldog?",
      answer:
        "A platinum French Bulldog is a very pale cream Frenchie whose DNA also carries dilute colour genes, such as lilac or blue, that the cream gene hides. It looks almost white with light eyes and a pale nose. The difference from an ordinary cream shows on a DNA colour test, not in the coat.",
    },
    {
      topic: COLOUR,
      question: "What is the difference between a platinum and a cream French Bulldog?",
      answer:
        "They can look almost identical. Cream is the visible colour; platinum is breeder shorthand for a cream Frenchie that also carries dilute genes underneath, which usually gives lighter eyes and a paler nose. Only a DNA colour panel shows which one a puppy is, so ask to see it.",
    },
    {
      topic: COLOUR,
      question: "What is the difference between a lilac and a blue French Bulldog?",
      answer:
        "Both are dilute colours. A blue French Bulldog is genetically black with two copies of the dilution gene, giving a slate-grey coat. A lilac also carries two copies of a chocolate gene, which softens the grey to a pale purple-brown, often with light eyes. Lilac and tan adds tan points on the face, chest and legs.",
    },
    {
      topic: HEALTH,
      question: "Do blue and lilac French Bulldogs have more health problems?",
      answer:
        "They carry one extra risk: colour dilution alopecia, a skin condition linked to the dilution gene that can cause thinning hair and flaky skin, usually from the first year or two. Not every dilute dog develops it. Breathing, spine and skin health matter far more, so judge any Frenchie by its parents' health results, not its colour.",
    },
    {
      topic: HEALTH,
      question: "Are merle French Bulldogs healthy?",
      answer:
        "A merle French Bulldog with one merle copy can be healthy, but merle carries real risks. Breeding two merles together produces \"double merle\" puppies with a high rate of deafness and eye defects. The AKC breed standard disqualifies merle, and breed clubs discourage it. If you consider one, ask for both parents' DNA results to prove they are not both merle.",
    },
    {
      topic: COLOUR,
      question: "What colours does the AKC accept for French Bulldogs?",
      answer:
        "The AKC standard accepts brindle, fawn, white, and brindle and white, with markings such as pied and a black mask. It disqualifies solid black, black and tan, black and white, white with black, blue, blue fawn, liver and merle. Disqualified colours cannot compete in conformation shows. Lilac, Isabella and platinum are not described in the standard.",
    },
    {
      topic: COLOUR,
      question: "Are black and tan French Bulldogs purebred?",
      answer:
        "Yes. A black and tan French Bulldog from two purebred French Bulldog parents is a purebred Frenchie. The tan-points pattern is a recessive gene that has always existed in the breed. The AKC standard lists black and tan as a disqualifying colour for the show ring, which affects showing, not whether the dog is purebred.",
    },
    {
      topic: COLOUR,
      question: "What is the rarest French Bulldog colour?",
      answer:
        "Colours that need several recessive genes at once are the least common, such as Isabella, or lilac and tan with a fluffy coat, because both parents must carry every gene involved. \"Rare\" mostly means hard to produce, not better or healthier. The colours the AKC standard accepts (fawn, brindle, cream, pied) are the most common.",
    },
    {
      topic: COMPARE,
      question: "Why are French Bulldogs so expensive?",
      answer:
        "Because they are hard to breed. Most French Bulldogs cannot mate or give birth naturally: a Kennel Club and BSAVA study found over 80% of French Bulldog litters are delivered by caesarean section. Add artificial insemination, small litters of about 3-4 puppies, and health testing of both parents, and the cost per puppy is high.",
    },
    {
      topic: HEALTH,
      question: "How long do French Bulldogs live?",
      answer:
        "French Bulldogs typically live 10-12 years, according to the AKC. Breathing (BOAS), spine and skin problems are the main reasons some live shorter lives. Parents with good breathing grades, a lean weight and avoiding heat do the most to help a Frenchie reach the upper end of that range.",
    },
    {
      topic: HEALTH,
      question: "What is BOAS in French Bulldogs?",
      answer:
        "BOAS (brachycephalic obstructive airway syndrome) is breathing difficulty caused by a short skull: narrow nostrils, a long soft palate and a small windpipe. The University of Cambridge grades dogs from 0 (unaffected) to 3 (severe). The best protection is a puppy whose parents are graded 0 or 1, with visibly open nostrils.",
    },
    {
      topic: HEALTH,
      question: "How hot is too hot for a French Bulldog?",
      answer:
        "Be careful from about 75-80°F, and sooner in high humidity. A Royal Veterinary College VetCompass study (2020) found French Bulldogs had about six times the heatstroke risk of Labradors. Walk them early and late in summer, keep them in air conditioning, and treat heavy panting or a dark-red tongue as an emergency.",
    },
    {
      topic: LIVING,
      question: "How much exercise does a French Bulldog need?",
      answer:
        "About 30-60 minutes a day, in two or three short walks plus play. French Bulldogs are not built for running or long hikes, and they overheat quickly. Puppies need less: a common guide is five minutes of walking per month of age, twice a day, until they are fully grown.",
    },
    {
      topic: LIVING,
      question: "Are French Bulldogs good apartment dogs?",
      answer:
        "Yes, they are one of the best breeds for apartments. They are small, need little exercise and rarely bark. Two things matter: stairs are hard on their spine and joints, so an elevator helps, and the apartment needs air conditioning in summer, because French Bulldogs cannot cool themselves well.",
    },
    {
      topic: LIVING,
      question: "Do French Bulldogs bark a lot?",
      answer:
        "No. French Bulldogs are one of the quieter small breeds and usually bark only to alert you. They are vocal in other ways: snoring, grumbling and \"talking\" are normal. Loud, laboured breathing at rest is not normal and is worth raising with a vet.",
    },
    {
      topic: LIVING,
      question: "Can French Bulldogs swim?",
      answer:
        "Most cannot swim safely. Their heavy front end, short legs and short nose make it hard to keep their head above water, and many sink. Always use a dog life jacket near water, never leave a Frenchie alone near a pool, and fence or cover pools at home.",
    },
    {
      topic: COMPARE,
      question: "Should I get a male or female French Bulldog?",
      answer:
        "Either makes an excellent pet; individual personality matters more than sex. Males are often slightly heavier and a little more clingy and playful; females can be a touch more independent. If you already have a dog, an opposite-sex pair usually gets on most easily.",
    },
    {
      topic: LIVING,
      question: "How much should a French Bulldog puppy eat?",
      answer:
        "Feed a small-breed puppy food 3-4 times a day until about 4-6 months, then twice a day, using the amount on the food label for the puppy's weight. Keep a Frenchie lean: you should feel the ribs easily. Extra weight makes breathing problems noticeably worse in this breed.",
    },
    {
      topic: HEALTH,
      question: "When is a French Bulldog full grown?",
      answer:
        "French Bulldogs reach most of their adult height at 9-12 months and fill out in the chest and shoulders until about 14-18 months. Most adults weigh 16-28 lb. A puppy's adult size is best predicted from its parents' weights.",
    },
  ],

  cavapoo: [
    {
      topic: COMPARE,
      question: "What is a Cavapoo?",
      answer:
        "A Cavapoo is a cross between a Cavalier King Charles Spaniel and a Toy or Miniature Poodle. It usually weighs 8-25 lb, has a soft, wavy-to-curly low-shedding coat, and is known for a gentle, people-focused temperament. It is called a Cavoodle in Australia; it is the same dog.",
    },
    {
      topic: COMPARE,
      question: "Is a Cavapoo AKC registered?",
      answer:
        "No. The AKC registers purebred breeds only, and a Cavapoo is a cross, so no Cavapoo can be AKC registered. What matters instead is that both parents are health tested: a cardiac clearance on the Cavalier parent, and eye, knee and DNA tests on both parents.",
    },
    {
      topic: COLOUR,
      question: "What is the difference between an F1 and an F1B Cavapoo?",
      answer:
        "An F1 Cavapoo is a first cross: a Cavalier bred to a Poodle, so 50% of each. An F1B is an F1 Cavapoo bred back to a Poodle, so about 75% Poodle. F1Bs usually have curlier, lower-shedding coats and more consistent looks; F1s vary more within a litter but often have looser, wavier coats.",
    },
    {
      topic: COMPARE,
      question: "What is the difference between a Mini and a Toy Cavapoo?",
      answer:
        "Size, which comes from the Poodle parent. A Toy Cavapoo has a Toy Poodle parent and usually finishes at 8-14 lb; a Mini Cavapoo has a Miniature Poodle parent and finishes at about 13-25 lb. Temperament is the same. Mini Cavapoos are sturdier with young children; Toys are easier to carry and travel with.",
    },
    {
      topic: HEALTH,
      question: "When is a Cavapoo full grown?",
      answer:
        "Toy Cavapoos reach adult size at about 9-10 months; Mini Cavapoos at about 11-13 months, sometimes filling out a little more until 15 months. Because a Cavapoo is a cross, siblings can finish several pounds apart, and the parents' adult weights are the best guide.",
    },
    {
      topic: COLOUR,
      question: "What colours do Cavapoos come in?",
      answer:
        "Cavapoos come in colours from both parents. From the Cavalier: Blenheim (chestnut and white), ruby (solid deep red) and tri-colour (black, white and tan). From the Poodle: red, apricot, cream, black, white and chocolate. Parti and abstract patterns add white patches to any of these colours.",
    },
    {
      topic: COLOUR,
      question: "What is a Blenheim Cavapoo?",
      answer:
        "A Blenheim Cavapoo has a white coat with rich chestnut patches, the classic Cavalier King Charles Spaniel pattern, often with chestnut ears and a white blaze down the face. Blenheim markings tend to hold their colour well into adulthood, though the coat texture can change at 6-12 months.",
    },
    {
      topic: COLOUR,
      question: "What is a ruby Cavapoo?",
      answer:
        "A ruby Cavapoo is a solid deep-red Cavapoo, a colour that comes from the Cavalier's ruby colouring, usually with no or very little white. Ruby tends to hold its depth better than Poodle-derived red, though most red Cavapoos lighten by a shade between puppyhood and about two years old.",
    },
    {
      topic: COLOUR,
      question: "What is a tri-colour Cavapoo?",
      answer:
        "A tri-colour Cavapoo has three colours: a mainly white coat with black patches and tan points over the eyes, on the cheeks and inside the ears, inherited from the tri-colour Cavalier. The pattern is set at birth and keeps its contrast into adulthood better than solid red or apricot.",
    },
    {
      topic: COLOUR,
      question: "Do red and apricot Cavapoos fade?",
      answer:
        "Often, yes. Red and apricot Cavapoos commonly lighten by a shade or two between puppyhood and about two years old, because many Poodle lines carry a gene that clears colour with age. The deepest reds and rubies hold best. The parents' adult colour is the most reliable preview of a puppy's adult colour.",
    },
    {
      topic: COLOUR,
      question: "Will my Cavapoo puppy have a curly coat?",
      answer:
        "It can be predicted. A DNA test (such as Embark) for the furnishings gene shows whether a puppy will have the beard, eyebrows and fuller coat, and the curl gene shows wavy versus curly. F1B Cavapoos usually have curlier, lower-shedding coats. A puppy without furnishings can have a flatter, more spaniel-like coat that sheds more.",
    },
    {
      topic: HEALTH,
      question: "How long do Cavapoos live?",
      answer:
        "Cavapoos usually live 12-15 years. The main long-term risk is mitral valve disease inherited from the Cavalier side, so a Cavapoo whose Cavalier parent has a clear heart exam, ideally by a cardiologist, has the best start.",
    },
    {
      topic: HEALTH,
      question: "What health problems do Cavapoos have?",
      answer:
        "The main ones are mitral valve disease from the Cavalier side (a peer-reviewed review found it reaches nearly all Cavaliers by age 10), kneecap luxation, eye conditions such as PRA, and ear infections. Ask for the Cavalier parent's OFA cardiac clearance, both parents' OFA patella and eye exams, and DNA results.",
    },
    {
      topic: LIVING,
      question: "How often does a Cavapoo need grooming?",
      answer:
        "A professional groom every 6-8 weeks, plus brushing at home 3-4 times a week. Curly and F1B coats mat quickly, especially behind the ears and under the legs, and the hardest stage is the puppy-to-adult coat change at around 6-12 months. Start short, gentle grooming sessions from the first week home.",
    },
    {
      topic: LIVING,
      question: "Can Cavapoos be left alone?",
      answer:
        "Only for short periods. Cavapoos are bred as companions and are prone to separation anxiety; most adults cope with 3-4 hours, and puppies far less. Build alone time up gradually from a few minutes, and plan a dog walker or daycare if everyone in the home works full days away.",
    },
    {
      topic: LIVING,
      question: "Do Cavapoos bark a lot?",
      answer:
        "Not usually. Cavapoos are generally quiet and bark to alert or when bored or left alone too long. Excessive barking in a Cavapoo is most often a sign of loneliness or too little stimulation, and usually eases with company, play and training.",
    },
    {
      topic: LIVING,
      question: "How much exercise does a Cavapoo need?",
      answer:
        "About 30-60 minutes a day, split into walks and play. Cavapoos are adaptable: happy on a longer hike, but also content with short walks and indoor games. Training games and puzzle feeders count, and matter as much as distance for this bright cross.",
    },
    {
      topic: LIVING,
      question: "Are Cavapoos good apartment dogs?",
      answer:
        "Yes. Cavapoos are small, usually quiet and need moderate exercise, so they suit apartments well. The bigger factor is time: they do best where someone is home for much of the day, because long stretches alone are harder on a Cavapoo than a small space.",
    },
    {
      topic: COMPARE,
      question: "Cavapoo vs Maltipoo: which is better?",
      answer:
        "It depends on the home. A Maltipoo (Maltese × Poodle) is usually smaller, about 5-20 lb, livelier and more vocal. A Cavapoo is often a little larger, mellower and more of a lap dog, and is generally quieter. Both are low-shedding; a Cavapoo needs a Cavalier heart clearance in its pedigree.",
    },
    {
      topic: COMPARE,
      question: "Cavapoo vs Cockapoo: what is the difference?",
      answer:
        "A Cockapoo (Cocker Spaniel × Poodle) is usually more energetic, with more working-dog drive, and often a little larger. A Cavapoo is calmer and more of a companion dog, suited to quieter homes and less active owners. Both are low-shedding and family-friendly.",
    },
    {
      topic: COMPARE,
      question: "Are Cavapoos good for first-time owners?",
      answer:
        "Yes, they are one of the easiest dogs for first-time owners: eager to please, quick to train, gentle and adaptable. Two things to plan for are regular professional grooming and not leaving them alone for long. Budget for pet insurance too, because of the Cavalier heart risk.",
    },
  ],

  poodle: [
    {
      topic: COMPARE,
      question: "What is the difference between a Toy and a Miniature Poodle?",
      answer:
        "Size only, by the AKC standard: a Toy Poodle is 10 inches or under at the shoulder (usually 4-6 lb), and a Miniature Poodle is over 10 and up to 15 inches (usually 10-15 lb). Both share the same breed standard, coat and intelligence. Miniatures are sturdier around young children.",
    },
    {
      topic: COMPARE,
      question: "Is a Miniature Poodle good with kids?",
      answer:
        "Yes. A Miniature Poodle is sturdy enough for family life, gentle, very trainable and playful, which makes it a better match for young children than a Toy Poodle, which can be injured by rough handling or a fall. As with any dog, supervise toddlers and teach children to handle the puppy calmly.",
    },
    {
      topic: HEALTH,
      question: "How long do Toy and Miniature Poodles live?",
      answer:
        "Toy and Miniature Poodles are among the longest-lived breeds, typically living 10-18 years according to the AKC, and many reach 15 or more. Good dental care matters a lot in the small sizes, because dental disease is one of the most common problems in Toy and Miniature Poodles.",
    },
    {
      topic: HEALTH,
      question: "What health problems do Toy and Miniature Poodles have?",
      answer:
        "The main inherited ones are progressive retinal atrophy (PRA-prcd), kneecap luxation, Legg-Calvé-Perthes disease of the hip in Toys, and epilepsy, plus dental disease. Ask for OFA eye and patella exams on both parents and a DNA test for PRA-prcd; the Poodle Club of America lists these tests as its recommended screening.",
    },
    {
      topic: COLOUR,
      question: "What colours do Poodles come in?",
      answer:
        "The AKC Poodle standard allows any solid colour: black, white, blue, grey, silver, brown, café au lait, apricot, cream and red, with natural shading of the same colour. Parti (white with patches of a second colour) is registrable with the AKC but disqualified from conformation shows, because the standard requires an even solid colour.",
    },
    {
      topic: COLOUR,
      question: "What is a parti Poodle?",
      answer:
        "A parti Poodle has a coat that is at least half white with patches of a second colour, such as black, red, apricot or brown. It is a purebred Poodle and can be AKC registered when both parents are registered, but it cannot compete in conformation shows; it can compete in obedience and agility.",
    },
    {
      topic: COLOUR,
      question: "Are parti Poodles more expensive?",
      answer:
        "Often, yes, because buyers want the pattern and partis are less common in Toy and Miniature lines. The price reflects demand, not health or quality. A solid-colour puppy from health-tested parents is no less a Poodle, and parent health results should matter more than pattern.",
    },
    {
      topic: COLOUR,
      question: "What is the difference between a red and an apricot Poodle?",
      answer:
        "Depth of colour. A red Poodle is a rich, deep red to mahogany; an apricot is a lighter, warm golden-orange. They are the same colour family, and many red puppies lighten toward apricot with age, so a deep-red puppy from deep-red parents is the best chance of an adult that stays red.",
    },
    {
      topic: COLOUR,
      question: "Do red Poodles fade?",
      answer:
        "Many do. Red Poodles commonly lighten over the first two years, sometimes to apricot, because of a gene that progressively clears colour in many Poodle lines. The darker the puppy and the deeper both parents' adult colour, the more likely the coat is to stay red.",
    },
    {
      topic: COLOUR,
      question: "What is a café au lait Poodle?",
      answer:
        "A café au lait Poodle is born brown and gradually lightens to a soft milky-tan colour, with a liver (brown) nose and amber eyes. It is a recognised AKC Poodle colour. The lightening happens over the first year or two, so a café au lait puppy looks darker than it will as an adult.",
    },
    {
      topic: COLOUR,
      question: "What is the difference between café au lait and silver beige Poodles?",
      answer:
        "Both are born brown. A café au lait lightens gradually to a warm milky tan. A silver beige clears to a cooler, silvery beige, and often shows the change early, on the face and feet within the first weeks. Both have liver noses and amber eyes, so the coat's tone and timing tell them apart.",
    },
    {
      topic: COLOUR,
      question: "What is a silver Poodle?",
      answer:
        "A silver Poodle is born black and clears to an even silver, usually by about two years old. The change shows first on the face and feet, often by six weeks of age, which is how breeders identify a silver puppy early. Silver is a recognised AKC Poodle colour, with a black nose and dark eyes.",
    },
    {
      topic: COLOUR,
      question: "Are blue Poodles rare?",
      answer:
        "An even, true blue is uncommon. Blue Poodles are born black and slowly clear to a slate grey-blue over the first one to two years, and the final shade is hard to predict. A puppy sold as blue is best judged by how the face and feet are clearing and by its parents' adult colour.",
    },
    {
      topic: LIVING,
      question: "How smart are Poodles?",
      answer:
        "Very. Poodles rank second of all breeds for working and obedience intelligence in psychologist Stanley Coren's \"The Intelligence of Dogs\", behind only the Border Collie. They learn quickly, which makes them easy to train, but they need daily mental exercise to avoid boredom.",
    },
    {
      topic: LIVING,
      question: "How often does a Poodle need grooming?",
      answer:
        "Every 4-6 weeks with a professional groomer, plus brushing at home several times a week to stop mats. A Poodle's coat keeps growing and does not shed much, so it never stops needing trims. Book a puppy's first gentle groom at around 12-16 weeks, once vaccinations allow.",
    },
    {
      topic: LIVING,
      question: "What is the difference between a puppy cut and a teddy bear cut?",
      answer:
        "A puppy cut trims the coat to one even length, usually 1-2 inches, all over the body. A teddy bear cut is similar on the body but leaves the face rounder and fuller, with a longer muzzle, so the dog looks like a soft toy. Both are easy to maintain between professional grooms.",
    },
    {
      topic: LIVING,
      question: "How much exercise does a Miniature Poodle need?",
      answer:
        "About 45-60 minutes a day for a Miniature Poodle, and 30-45 minutes for a Toy, split between walks and play. Poodles are athletic and clever, so training, fetch and puzzle games matter as much as distance. A bored Poodle tends to bark or invent its own entertainment.",
    },
    {
      topic: LIVING,
      question: "Do Poodles bark a lot?",
      answer:
        "Toy and Miniature Poodles can be vocal, mainly to alert you to visitors or noises, and bark more when bored. Early training and enough mental exercise keep it manageable; teaching a \"quiet\" cue is easy with a breed this quick to learn.",
    },
    {
      topic: LIVING,
      question: "Are Poodles good apartment dogs?",
      answer:
        "Yes. Toy and Miniature Poodles adapt well to apartments: they are small, low-shedding and clean. They need daily walks and mental exercise rather than a yard. Teach a \"quiet\" cue early, because a bored Poodle may bark at hallway noise.",
    },
    {
      topic: LIVING,
      question: "Can Poodles be left alone?",
      answer:
        "For a few hours, once they are adults and trained to it. Poodles bond closely and can develop separation anxiety, so build alone time up gradually from a few minutes and leave a puzzle toy. Most adult Poodles cope with about 4 hours; puppies need company or a break every 1-3 hours.",
    },
    {
      topic: HEALTH,
      question: "When is a Miniature Poodle full grown?",
      answer:
        "Miniature Poodles reach adult height at about 10-12 months, and Toy Poodles at about 7-9 months. Both may fill out a little more until 12-15 months. Each parent's adult height and weight is the best predictor of a puppy's adult size.",
    },
    {
      topic: COMPARE,
      question: "Is a Poodle good for first-time owners?",
      answer:
        "Yes. Toy and Miniature Poodles are among the easiest breeds to train, eager to please and adaptable to homes of any size. Plan for grooming every 4-6 weeks and daily mental exercise. A Miniature is the more forgiving choice for a first dog in a home with children.",
    },
  ],

  dachshund: [
    {
      topic: COLOUR,
      question: "What colours do Dachshunds come in?",
      answer:
        "The AKC Dachshund standard recognises one-colour dogs (red and cream), two-colour dogs (black, chocolate, blue, Isabella or wild boar, each with tan or cream points), and patterns: dapple, double dapple, brindle, piebald and sable. Red is the most common colour, and black and tan the most familiar two-colour.",
    },
    {
      topic: COLOUR,
      question: "What is a dapple Dachshund?",
      answer:
        "A dapple Dachshund has the merle gene, which lightens the coat in irregular patches over the base colour, for example silver-grey patches on black and tan. One copy of the gene is safe and the pattern is accepted by the AKC. Dapples can have one or both eyes blue or partly blue.",
    },
    {
      topic: COLOUR,
      question: "Is a double dapple Dachshund healthy?",
      answer:
        "Often not. A double dapple inherits the merle gene from both parents, which carries a high risk of deafness, small or missing eyes and blindness. Responsible breeders never mate dapple to dapple for that reason. If a puppy is sold as a double dapple, ask for both parents' DNA colour results and a BAER hearing test.",
    },
    {
      topic: COLOUR,
      question: "What is a piebald Dachshund?",
      answer:
        "A piebald Dachshund is white with patches of a solid colour, caused by a recessive gene (the S locus) inherited from both parents. Unlike a double dapple, piebald carries no known link to deafness or blindness. Puppies are accepted for AKC registration as piebald.",
    },
    {
      topic: COLOUR,
      question: "What is the difference between smooth, longhaired and wirehaired Dachshunds?",
      answer:
        "Only the coat, under one breed standard. Smooth Dachshunds have short, shiny hair and need little more than a weekly wipe-down. Longhaired coats are silky, shed more and need brushing a few times a week. Wirehaired coats are harsh with a beard and eyebrows, shed least and are hand-stripped two or three times a year. Wirehaireds are often said to be the most terrier-like in temperament, longhairs the calmest.",
    },
    {
      topic: HEALTH,
      question: "What is IVDD in Dachshunds?",
      answer:
        "Intervertebral disc disease is a slipped or ruptured disc in the spine, and Dachshunds are the breed most at risk: studies put lifetime risk at about 20%, with some lines far higher. Signs are back pain, a hunched stance, reluctance to move, wobbling or sudden weakness in the back legs. Treat sudden weakness as an emergency; surgery within 24-48 hours gives the best outcome.",
    },
    {
      topic: HEALTH,
      question: "Can you test a Dachshund for IVDD?",
      answer:
        "Partly. A DNA test for the CDDY gene (an FGF4 retrogene on chromosome 12, identified at UC Davis in 2017) shows a dog's inherited risk of early disc degeneration, and nearly all Dachshunds carry it, so it cannot simply be bred out. Scandinavian breeders also X-ray the spine at about two years to count calcified discs, a screening scheme shown to lower risk in the next generation.",
    },
    {
      topic: HEALTH,
      question: "What health problems do Dachshunds have?",
      answer:
        "The main one is intervertebral disc disease. Others are progressive retinal atrophy (cord1-PRA) in Miniatures, kneecap luxation, obesity, dental disease, Lafora disease (a late-onset epilepsy) mainly in Miniature Wirehaireds, and deafness or eye defects in double dapples. The Dachshund Club of America's CHIC programme asks for an eye exam by a veterinary ophthalmologist and a patella exam on every breeding dog.",
    },
    {
      topic: HEALTH,
      question: "How long do Dachshunds live?",
      answer:
        "Usually 12-16 years, and Miniatures often reach the upper end. Keeping a Dachshund lean is the single biggest thing an owner can do for a long life, because extra weight raises the risk of back injury as well as the usual weight-related disease.",
    },
    {
      topic: HEALTH,
      question: "When is a Dachshund full grown?",
      answer:
        "Most Dachshunds reach adult height by about 8-10 months and fill out until 12-15 months. Miniatures are classed by weight at 12 months: 11 lb or under. The parents' adult weights are the best guide to how big a puppy will be.",
    },
    {
      topic: LIVING,
      question: "Are Dachshunds good apartment dogs?",
      answer:
        "Yes, in size and exercise needs: a Dachshund needs about 30-60 minutes of walking a day and no yard. Two things to plan for in an apartment are barking, because they have a loud bark and alert to hallway noise, and stairs, because a Dachshund should be carried rather than climb flights every day.",
    },
    {
      topic: LIVING,
      question: "Do Dachshunds bark a lot?",
      answer:
        "Yes, more than most small breeds. They were bred to bay at quarry underground, so they bark at visitors, noises and things through the window. Early training, a \"quiet\" cue, enough exercise and not leaving them bored for long keep it under control; it rarely goes away entirely.",
    },
    {
      topic: LIVING,
      question: "Can Dachshunds be left alone?",
      answer:
        "Adult Dachshunds can usually manage about 4 hours once trained to it. They bond strongly to their people, and a lonely Dachshund often barks or digs. Build alone time up from a few minutes as a puppy, leave a chew or puzzle toy, and use a dog walker on long days.",
    },
    {
      topic: LIVING,
      question: "How much exercise does a Dachshund need?",
      answer:
        "About 30-60 minutes a day for an adult, split into walks and sniffing games; Miniatures sit at the lower end. Steady walking keeps the back muscles strong. Avoid repeated jumping, rough play with big dogs and long runs on hard ground, which load the spine.",
    },
    {
      topic: COMPARE,
      question: "Miniature or Standard Dachshund: which should I get?",
      answer:
        "Choose on lifestyle, not cuteness. A Miniature (11 lb and under) is easier to carry on stairs and suits apartments and older owners, but is more delicate with small children. A Standard (16-32 lb) is sturdier for an active family and hiking. Both share the same temperament, coat types and back risk.",
    },
    {
      topic: COMPARE,
      question: "Are Dachshunds good for first-time owners?",
      answer:
        "They can be, if you know what you are signing up for. Dachshunds are small, affectionate and need modest exercise, but they are stubborn to train, slow to house-train, vocal, and need lifelong care for their backs. A first-time owner who wants an easy-to-train dog may find a Poodle or Cavapoo easier.",
    },
  ],
};

/** Same topic order on every breed page; order within a topic is kept. */
const TOPIC_ORDER = [COLOUR, HEALTH, LIVING, COMPARE];

export function answersForBreed(slug: string): TopicFaq[] {
  return [...(BREED_ANSWERS[slug] ?? [])].sort(
    (a, b) => TOPIC_ORDER.indexOf(a.topic) - TOPIC_ORDER.indexOf(b.topic),
  );
}
