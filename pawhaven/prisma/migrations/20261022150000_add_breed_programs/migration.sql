-- CreateTable
CREATE TABLE "BreedProgram" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "breed" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "size" "SizeCategory" NOT NULL DEFAULT 'SMALL',
    "energyLevel" "EnergyLevel" NOT NULL DEFAULT 'MEDIUM',
    "goodWithKids" "Compatibility" NOT NULL DEFAULT 'UNKNOWN',
    "goodWithDogs" "Compatibility" NOT NULL DEFAULT 'UNKNOWN',
    "goodWithCats" "Compatibility" NOT NULL DEFAULT 'UNKNOWN',
    "priceMinCents" INTEGER NOT NULL,
    "priceMaxCents" INTEGER NOT NULL,
    "parentHealthTests" TEXT[],
    "realityCheck" JSONB NOT NULL DEFAULT '[]',
    "profile" JSONB,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BreedProgram_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BreedProgram_slug_key" ON "BreedProgram"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "BreedProgram_breed_key" ON "BreedProgram"("breed");

-- CreateIndex
CREATE INDEX "BreedProgram_published_sortOrder_idx" ON "BreedProgram"("published", "sortOrder");


-- Seed the three programs the site already runs (from src/lib/breed-programs.ts),
-- so nothing changes for visitors when this deploys.
INSERT INTO "BreedProgram" ("id", "slug", "breed", "label", "tagline", "size", "energyLevel", "goodWithKids", "goodWithDogs", "goodWithCats", "priceMinCents", "priceMaxCents", "parentHealthTests", "realityCheck", "profile", "published", "sortOrder", "updatedAt") VALUES
('bp_french-bulldog', 'french-bulldog', 'French Bulldog', 'French Bulldog', 'Small, funny, and far more delicate than the internet admits.', 'SMALL'::"SizeCategory", 'MEDIUM'::"EnergyLevel", 'YES'::"Compatibility", 'YES'::"Compatibility", 'YES'::"Compatibility", 440000, 717500, ARRAY['OFA cardiac', 'OFA patella', 'OFA spine', 'Embark DNA panel', 'BOAS grading']::TEXT[], '[{"title":"Breathing","body":"Frenchies are brachycephalic. Our parents are BOAS-graded and our puppies have open nares, but this will never be a running partner."},{"title":"Heat","body":"They cannot regulate temperature. Above 24°C they need shade, water and air conditioning. Heatstroke kills this breed every summer."},{"title":"Flying","body":"A Frenchie must never fly cargo — the breed is banned from it for good reason. Ours travel by road or in the cabin with a flight nanny, and the same rule applies if you relocate later."},{"title":"Water","body":"They cannot swim — the build sinks them. An unfenced pool is a fatal hazard."},{"title":"Lifetime cost","body":"Budget $1,800–$3,000 a year. Insurance runs $90–$160 a month and pre-existing conditions are excluded."},{"title":"Surgery odds","body":"Around 1 in 4 need soft-palate or nares surgery ($2,000–$5,500). Allergies and skin-fold care are near-universal."}]'::jsonb, '{"origin":"Paris, mid-1800s — toy bulldogs from England crossed with local ratters","height":"11–13 in","weight":"Under 28 lb (AKC limit)","lifespan":"10–12 years","coat":"Short and smooth; moderate seasonal shedding","temperament":["Playful","Alert","Adaptable"]}'::jsonb, true, 0, CURRENT_TIMESTAMP),
('bp_cavapoo', 'cavapoo', 'Cavapoo', 'Cavapoo', 'Cavalier King Charles × Poodle — soft, people-obsessed, and high-maintenance in the coat.', 'SMALL'::"SizeCategory", 'MEDIUM'::"EnergyLevel", 'YES'::"Compatibility", 'YES'::"Compatibility", 'YES'::"Compatibility", 245000, 450000, ARRAY['OFA cardiac (echocardiogram)', 'OFA eyes (CAER)', 'OFA patella', 'OFA hips', 'Embark DNA panel incl. Episodic Falling, Curly Coat/Dry Eye and PRA-prcd']::TEXT[], '[{"title":"Hearts","body":"The Cavalier side carries mitral valve disease, the breed''s leading cause of death. We echo-test Cavalier parents every year, but no breeder can rule it out — budget for annual heart checks from age five."},{"title":"Not hypoallergenic","body":"No dog is. F1B puppies (75% Poodle) usually shed least, F1s vary within the same litter. If allergies are the deciding factor, meet the puppy before you commit."},{"title":"Grooming","body":"A professional groom every 6–8 weeks ($70–$120 each) plus brushing several times a week. Skip it and the coat mats to the skin."},{"title":"Being alone","body":"Bred as companions on both sides, Cavapoos struggle with long days alone. If the house is empty 9–5, plan for a dog walker or daycare."},{"title":"Size varies","body":"\"Toy\" and \"mini\" are estimates from the parents'' weights. An adult Cavapoo can land anywhere from 8 to 25 lb."},{"title":"Lifetime cost","body":"Budget $1,500–$2,600 a year after purchase, with grooming the largest single line."}]'::jsonb, '{"origin":"Cavalier King Charles Spaniel × Poodle; popularised in Australia in the 1990s as the Cavoodle","height":"10–15 in","weight":"8–25 lb, set by the Poodle parent''s size","lifespan":"12–15 years","coat":"Soft, wavy to curly; shedding varies by generation","temperament":["Affectionate","Gentle","People-focused"]}'::jsonb, true, 10, CURRENT_TIMESTAMP),
('bp_poodle', 'poodle', 'Poodle', 'Poodle', 'Toy and Miniature Poodles — sharp, athletic, and nothing like the show-ring cliché.', 'SMALL'::"SizeCategory", 'HIGH'::"EnergyLevel", 'WITH_TRAINING'::"Compatibility", 'YES'::"Compatibility", 'YES'::"Compatibility", 350000, 480000, ARRAY['OFA patella', 'OFA eyes (CAER)', 'OFA Legg-Calvé-Perthes', 'OFA hips', 'Embark DNA panel incl. PRA-prcd']::TEXT[], '[{"title":"Brains need work","body":"Poodles rank among the most trainable breeds, and a bored one invents its own jobs — barking, chewing, escaping. Plan on training and puzzle work every day, not just walks."},{"title":"Grooming","body":"The coat grows continuously. A professional clip every 4–6 weeks ($65–$110) and daily brushing if you keep it long."},{"title":"Toys are fragile","body":"A Toy Poodle under 6 lb can break a leg jumping off a sofa or being dropped by a child. With children under six we usually recommend a Miniature."},{"title":"Teeth","body":"Small Poodles crowd their teeth. Daily brushing and a professional cleaning every year or two are normal, not optional."},{"title":"Long-lived","body":"Toy and Miniature Poodles typically live around 14 years and many go well beyond. That is a commitment well past most puppy plans."},{"title":"Lifetime cost","body":"Budget $1,400–$2,400 a year after purchase, mostly grooming and dental care."}]'::jsonb, '{"origin":"Germany, as a water retriever; refined in France","height":"Toy up to 10 in · Miniature 10–15 in","weight":"Toy 4–6 lb · Miniature 10–15 lb","lifespan":"Around 14 years, often longer","coat":"Dense, curly single coat; very low shedding","temperament":["Intelligent","Eager to learn","Active"]}'::jsonb, true, 20, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;
