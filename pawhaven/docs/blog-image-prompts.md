# Blog image prompts: 10 posts × 3 images (ultra-realistic)

Written to produce images that read as real photographs: specific camera and lens, real light, candid moments, and the small imperfections real photos have. Paste each prompt as written. Each one is complete, with the realism and anatomy notes built in.

## How to get "can't tell it's AI"

1. **Use a photoreal model:** Midjourney v7 with `--style raw`, Flux 1.1 Pro / Flux Ultra (raw mode), Ideogram 3 (Realistic), GPT-Image / DALL·E in ChatGPT, or Higgsfield Soul.
2. **Midjourney settings:** add `--ar 16:9 --style raw --s 50` for covers and `--ar 3:2 --style raw --s 50` for in-article images. Low stylize (`--s`) means less "AI gloss".
3. **Negative prompt** (paste into the negative field in Flux, SD or Ideogram; in Midjourney add it as `--no …`):
   > CGI, 3D render, illustration, painting, plastic-looking fur, airbrushed, oversaturated, HDR, glowing skin, perfect symmetry, studio backdrop, stock-photo posing, text, watermark, logo, extra legs, extra toes, fused paws, mismatched eyes, distorted ears, blurry face
4. **Generate 4, pick 1.** Reject any image with wrong paws (dogs have four toes on each foot plus a dewclaw), uneven eyes, warped hands or melted background objects. These are the giveaways.
5. **Finish like a photo:** crop slightly off-centre, and add a touch of grain (+5–8 in any editor) if the image looks too clean.

## Sizes and file names

| Image | Aspect | Size | Save as |
|---|---|---|---|
| Cover | 16:9 | 1600 × 900 | `public/images/blog/<slug>/cover.jpg` |
| In-article 1 | 3:2 | 1500 × 1000 | `public/images/blog/<slug>/1.jpg` |
| In-article 2 | 3:2 | 1500 × 1000 | `public/images/blog/<slug>/2.jpg` |

Export at about 80% JPEG quality, **under about 400 KB** each (squoosh.app helps). Then run `npm run blog:images`, commit and push.

## Breed accuracy (check every image)

- **French Bulldog:** upright rounded "bat" ears, short flat muzzle with visible nostrils, compact muscular body, short smooth coat (or a medium "fluffy" coat if asked), very short tail.
- **Cavapoo:** soft wavy-to-loose-curly coat, long floppy feathered ears, round dark eyes, teddy-bear face, about spaniel size.
- **Miniature Poodle:** dense tight curls in a short, even "puppy cut" all over (no show pom-poms), long narrow muzzle, ears hanging close to the head.
- **Puppies** (8–12 weeks) have big paws, round bellies and short muzzles compared with adults.

## Two rules that protect the business

1. **These are illustrations, not our puppies.** The site labels every in-article image "Illustration". Never use one on a puppy listing, in an ad, or anywhere that implies it shows a puppy for sale.
2. **Don't use them to show coat colours.** Rare coats like Isabella, platinum, ruby and café au lait come out wrong, and buyers decide on colour. Real puppy photos already appear in every post through the "Available now" blocks.

---

## 1. `french-bulldog-vs-cavapoo-vs-miniature-poodle`

**cover (16:9):** Candid lifestyle photograph of three small dogs on a cream wool rug in a sunlit living room: a fawn French Bulldog with upright bat ears sitting square to the camera, an apricot Cavapoo with a soft wavy coat lying down, and a black Miniature Poodle in a short even puppy cut standing slightly behind. Late-afternoon window light from the left, soft natural shadows, a few dog hairs on the rug, a linen sofa edge and a houseplant softly out of focus, the dogs not perfectly posed, one glancing away. Shot on a Sony A7 IV, 35mm f/2, ISO 400, eye level at dog height, shallow depth of field, true-to-life colour, subtle film grain, real photograph.

**1 (3:2):** Real photograph of the same three small dogs sharing a light grey linen sofa on a quiet afternoon: the Cavapoo curled asleep on a cushion, the French Bulldog sitting upright looking out of frame, the Miniature Poodle lying with its chin on the armrest. Slightly rumpled throw blanket, soft overcast light from a large window, natural shadows. Canon R6, 50mm f/1.8, ISO 640, candid, unposed, realistic fur texture with individual hairs visible, muted natural colour.

**2 (3:2):** Documentary-style photograph inside a small, clean grooming salon: a groomer's hands holding curved scissors, trimming around the eyes of a curly-coated small dog standing calmly on a grey grooming table with a grooming loop. Loose curls of fur on the table, a wall of brushes and spray bottles blurred behind, cool daylight from a side window mixed with warm overhead light. Fujifilm X-T5, 33mm f/1.4, ISO 800, natural skin texture on the hands, realistic, slight motion in the scissors.

## 2. `mini-vs-toy-cavapoo`

**cover (16:9):** Real photograph of two Cavapoos side by side on a honey-coloured oak floor in a bright room, clearly different sizes: a small toy-size Cavapoo (about 10 lb) and a larger mini-size Cavapoo (about 20 lb), both with soft wavy red-apricot coats and long feathered ears, the small one leaning slightly toward the larger one. Morning sunlight streaming across the floor with long soft shadows and dust in the light, a woven basket in the background. Nikon Z6 II, 35mm f/1.8, ISO 320, low angle at floor level, shallow depth of field, natural colour, real photograph.

**1 (3:2):** Eye-level photograph at floor height of a toy Cavapoo and a mini Cavapoo sitting next to each other on a pale wooden floor against a plain warm-white wall, the size difference obvious, both looking up at someone off camera. Soft diffused window light, slight unevenness on the wall, a stray toy at the edge of frame. Sony A7C, 55mm f/1.8, ISO 500, crisp focus on the eyes, realistic coat texture, candid.

**2 (3:2):** Real photograph of a mini Cavapoo trotting on a leaf-covered woodland trail in early autumn beside a person's brown walking boots and the lower part of their jeans, the lead slack, ears bouncing mid-stride, damp earth and fallen leaves, low golden morning sun through the trees with soft haze. Canon R8, 85mm f/2, 1/1000s, ISO 400, slight motion blur on one paw, natural colour grading, documentary feel.

## 3. `getting-a-puppy-for-christmas`

**cover (16:9):** Real photograph of a cosy living room at Christmas: a small fluffy puppy on a cream knit blanket curiously sniffing a wrapped gift with brown paper and twine, a real fir tree with warm white lights softly out of focus behind, a few needles on the floor, a mug on a side table. Warm evening lamplight mixed with the tree lights, natural shadows, no staged perfection. Sony A7 IV, 35mm f/1.4, ISO 1600, shallow depth of field with soft bokeh from the tree lights, subtle grain, realistic.

**1 (3:2):** Candid photograph of a family of four, two parents and two children of about 7 and 10, sitting cross-legged on a living-room rug near a decorated Christmas tree, quietly watching a small puppy explore a folded blanket in front of them. The children are leaning forward but not touching it, and the parents are smiling. Real-world clutter: a pair of slippers, an opened card. Warm lamp light and daylight from a window. Canon R6 II, 28mm f/2, ISO 1250, natural expressions, real skin texture, unposed, documentary family photography.

**2 (3:2):** Overhead flat-lay photograph on a worn wooden table: a small wrapped gift box in kraft paper with a red leather puppy collar and a coiled lead resting on top, a printed 4×6 photo of a puppy beside it, a folded handwritten card with illegible handwriting, a sprig of fresh pine and a few scattered cranberries. Soft daylight from a window above, gentle natural shadows, visible wood grain and small scratches. Fujifilm X100V, 23mm f/2.8, ISO 400, realistic product photography, no text visible.

## 4. `best-small-dog-for-seniors`

No people in this post's images. The setting carries the later-life feel.

**cover (16:9):** A small curly-coated dog with a soft apricot coat sitting alone on a weathered wooden garden bench in a quiet backyard in soft early-morning light, a folded wool cardigan and a pair of reading glasses resting on the bench beside it, a ceramic mug on the armrest, dew on the grass, a flower border and a picket fence softly out of focus. Nikon Z7 II, 50mm f/1.8, ISO 320. No people, no hands.

**1 (3:2):** A small curly-coated dog curled up asleep on a well-worn floral armchair by a window, an open paperback face-down on the armrest beside reading glasses, a cup of tea with a wisp of steam on a side table, a knitted throw over the chair back. Soft overcast side light. Sony A7 III, 35mm f/1.8, ISO 800. No people, no hands.

**2 (3:2):** A small curly-coated dog on a loose red lead sitting patiently on the front porch of a quiet suburban house in early morning, waiting for a walk, the lead trailing toward the open front door, a walking cane and a flat cap on a hook by the door, potted plants on the steps, a tree-lined street blurred behind. Canon R6, 85mm f/2, ISO 400. No people, no hands.

## 5. `best-dog-for-first-time-owners`

**cover (16:9):** Candid photograph of a young couple in their late twenties kneeling on the floor of a bright, modern apartment, laughing as a small fluffy puppy runs toward them mid-stride, ears flying. A few toys scattered on the floor, a monstera plant and a sofa in soft focus, big windows with daylight. Sony A7 IV, 24mm f/1.8, 1/800s, ISO 500, slight motion in the puppy's paws, natural genuine expressions, real skin texture, lifestyle photography.

**1 (3:2):** Real photograph of the same couple sitting on the apartment floor, one holding a small training treat between their fingers, a small puppy sitting attentively in front of them looking up at the treat, the other partner smiling and watching. Soft daylight, a puppy pen partly visible at the edge of frame. Canon R8, 35mm f/1.8, ISO 640, candid, natural colour, unposed.

**2 (3:2):** Close-up photograph in a home kitchen of a small puppy sitting on a tiled floor looking up intently at a person's hand holding a tiny training treat at the top of the frame, the focus sharp on the puppy's eyes and nose and the hand slightly soft. Natural window light, a cabinet and a water bowl blurred behind. Fujifilm X-S20, 56mm f/1.2, ISO 800, very shallow depth of field, realistic fur detail, real photograph.

## 6. `buying-a-puppy-from-another-state`

**cover (16:9):** Real photograph of a family, a mother, a father and a girl of about nine, squeezed together on a sofa smiling at a tablet held between them, the screen glow lighting their faces and showing a soft, out-of-focus image of a puppy. A cosy living room in the evening with lamplight and a throw blanket. Sony A7 IV, 35mm f/1.8, ISO 1600, focus on the family's faces, natural expressions, real skin texture, candid lifestyle photography.

**1 (3:2):** Over-the-shoulder photograph of a woman holding a tablet on a live video call. The screen shows, slightly soft, an adult dog lying on a blanket with a small puppy beside her in a home setting. The woman's smiling profile is partly visible at the edge of frame. Natural daylight, a kitchen table with a coffee mug in the foreground. Canon R6, 50mm f/1.8, ISO 500, realistic screen reflection, candid.

**2 (3:2):** Real photograph of a small puppy asleep inside a soft-sided mesh travel carrier on a car's back seat, a person's hand resting gently on top of the carrier, a seatbelt threaded through the carrier handle, soft daylight through the side window and the passing scenery blurred. Nikon Z6, 35mm f/2, ISO 800, natural colour, documentary feel, realistic fabric and fur texture.

## 7. `charlotte-nc-puppy-pickup-or-delivery`

**cover (16:9):** Real photograph of a quiet North Carolina suburban front yard with tall loblolly pines and a brick ranch-style house, soft golden-hour light, a young family crouching on the lawn as a small puppy walks toward them across the grass, pine needles and a few leaves on the lawn. Sony A7 IV, 35mm f/2, ISO 320, low angle, warm natural light, true-to-life colour, candid documentary style, real photograph.

**1 (3:2):** Close, eye-level photograph of a mother and son of about eight crouching on a green lawn, hands held out low and palms up, as a small puppy walks toward them cautiously, tail up. Soft late-afternoon light, a garden hose and flower bed in the background. Canon R6 II, 85mm f/1.8, ISO 400, shallow depth of field, natural expressions, real photograph.

**2 (3:2):** Real photograph of a small puppy lying in a plastic-and-wire travel crate with a folded fleece blanket inside, placed on a car's back seat with the seatbelt across the crate. Soft daylight through tinted windows, a water bottle in the door pocket. Fujifilm X-T4, 23mm f/2, ISO 800, realistic textures, natural colour, documentary feel.

## 8. `french-bulldogs-in-hot-states`

**cover (16:9):** Real photograph of an adult fawn French Bulldog lying stretched out flat on its belly on cool terracotta floor tiles in a shaded, air-conditioned room, back legs splayed behind ("frog pose"), relaxed. Bright sunlight and a palm tree visible through a glass door in the background, overexposed outside and cool inside. Sony A7 III, 35mm f/1.8, ISO 640, floor-level angle, natural colour, realistic short coat and skin folds, candid.

**1 (3:2):** Real photograph of a brindle French Bulldog lying on a blue gel cooling mat on a tiled floor next to a stainless-steel water bowl with a few drops on the tile, a ceiling-fan shadow on the floor, soft diffused light from blinds. Canon R8, 50mm f/1.8, ISO 800, shallow depth of field, realistic texture, true-to-life colour.

**2 (3:2):** Real photograph on a shaded sidewalk at early morning in a Florida neighbourhood: a person's hands pouring water from a stainless travel bottle into a collapsible silicone bowl as a fawn French Bulldog on a harness drinks, droplets in mid-air, palm trees and a pastel house softly blurred behind, low warm sun and long shadows. Nikon Z6 II, 50mm f/2, 1/1000s, ISO 400, natural colour, documentary feel.

## 9. `male-or-female-puppy`

**cover (16:9):** Real photograph of two Cavapoo puppies from the same litter sitting side by side on a light wool rug, showing different personalities: one bold, sitting tall and looking straight into the camera, the other shy, leaning back slightly and looking away. Soft window light, a toy between them. Sony A7 IV, 50mm f/1.8, ISO 500, floor-level angle, shallow depth of field, realistic fluffy puppy coats, candid.

**1 (3:2):** Action photograph of two small puppies playing tug-of-war with a knotted cotton rope toy on a soft rug, both mid-pull with paws braced and ears flying, slight motion blur, natural daylight. Canon R6 II, 35mm f/2, 1/800s, ISO 640, playful, real photograph, realistic fur and paws.

**2 (3:2):** Real photograph of an adult curly-coated Miniature Poodle and an adult French Bulldog curled up together on a round grey dog bed in a corner of a living room, the Frenchie's head resting on the Poodle's back, both relaxed and half asleep, warm late-afternoon light. Fujifilm X-T5, 33mm f/1.4, ISO 800, natural colour, candid, realistic texture.

## 10. `puppy-first-week-home`

**cover (16:9):** Real photograph of a small fluffy puppy peeking out of an open wire crate lined with a soft fleece blanket, beside a playpen with a few chew toys and a water bowl, in a bright tidy living room in the morning. Soft window light, a puppy pad slightly crumpled on the floor, the room lived-in. Sony A7 IV, 35mm f/1.8, ISO 500, floor-level angle, shallow depth of field, true-to-life colour, candid.

**1 (3:2):** Real photograph at night of a small puppy asleep curled on a fleece blanket inside a covered crate placed right beside a bed, the edge of the duvet and a person's hand resting near the crate door, warm light from a bedside lamp, the rest of the room dark. Canon R6, 35mm f/1.4, ISO 3200, natural grain, soft shadows, peaceful, realistic.

**2 (3:2):** Close-up photograph of a person gently holding a small puppy's front paw between their fingers while the puppy sits calmly on their lap on a sofa, a soft slicker brush beside them, the focus on the paw and fingers. Natural daylight, real skin texture on the hands, realistic fur detail. Fujifilm X-S20, 56mm f/1.2, ISO 640, very shallow depth of field, tender, candid, real photograph.

---

# Batch 2: 10 posts × 3 images (no people)

**Every image in this batch shows no people at all: no faces, hands, feet, legs or reflections.** The alt text and captions in the posts describe animals and objects only, so an image with a person in it would contradict its own description. Add this to every prompt's negative field, on top of the negative prompt above:

> person, people, human, hands, fingers, arms, legs, feet, shoes, face, reflection of a person, silhouette

Same sizes and file names as above (`cover`, `1`, `2` in `public/images/blog/<slug>/`). Export as WebP or JPG, then run `npm run blog:images`.

## 11. `puppy-vaccination-schedule`

**cover (16:9):** Real photograph of a small black Toy Poodle puppy in a short even puppy cut sitting calmly on a non-slip rubber mat on a veterinary exam table, ears hanging close to its head, a digital pet weighing scale display beside it showing no readable text, pale blue clinic walls blurred behind. Soft diffused daylight, gentle shadows, crisp focus on the eyes, realistic tight curls. Sony A7 IV, 55mm f/1.8, ISO 500, candid, documentary veterinary photography.

**1 (3:2):** Real photograph of a small apricot Cavapoo puppy, about 9 weeks old, sitting alert on a padded grey veterinary exam table in a bright, clean clinic room, a stainless steel counter with a jar of cotton balls and a closed sharps box softly out of focus behind, a stethoscope coiled on the table edge. Cool daylight from a window mixed with soft overhead light, natural shadows, realistic wavy fur with individual hairs visible, the puppy looking slightly off camera with a curious head tilt. Canon R6 II, 50mm f/1.8, ISO 640, eye level with the puppy, shallow depth of field, true-to-life colour, subtle grain, real photograph.

**2 (3:2):** Overhead flat-lay photograph on a worn oak table: a small paper vaccination record booklet lying closed, a thin red nylon puppy collar, a blank plastic microchip registration card with no text, a small brown glass bottle and a sprig of eucalyptus. Soft window light from the top left, natural shadows, visible wood grain and small scratches, nothing legible on any paper. Fujifilm X-T5, 33mm f/1.4, ISO 400, realistic still-life photography, muted natural colour.

## 12. `how-to-potty-train-a-small-breed-puppy`

**cover (16:9):** Real photograph of a fawn French Bulldog puppy standing on a small square of artificial grass turf on a light wooden apartment balcony floor, looking up toward the camera, a potted olive tree and glass balustrade softly blurred behind, overcast daylight. Canon R8, 35mm f/2, ISO 400, eye level at puppy height, realistic short coat and bat ears, candid, documentary feel.

**1 (3:2):** Real photograph of a small apricot Cavapoo puppy sniffing a patch of short green grass at the edge of a stone garden path, nose down, tail relaxed, early morning sun low behind it with dew on the grass and soft haze, a wooden fence and a flower bed out of focus. Nikon Z6 II, 85mm f/1.8, ISO 320, low angle at puppy height, shallow depth of field, natural colour, slight film grain, real photograph.

**2 (3:2):** Real photograph of a small puppy sitting inside an open wire playpen in a bright living room, a soft round bed at one end and a tray of artificial grass in the far corner, a steel water bowl and a chew toy on the floor, honey-coloured oak boards and a sofa edge blurred behind. Soft window light from the right, natural shadows. Sony A7C, 28mm f/2, ISO 640, slightly high angle, realistic, unposed.

## 13. `puppy-socialization-checklist`

**cover (16:9):** Real photograph of a small red Cavapoo puppy sitting inside a soft-sided pet carrier with the front mesh panel rolled open, placed on a café terrace bench, watching a blurred city street with parked bicycles and shop fronts behind, overcast daylight. Fujifilm X100V, 23mm f/2, ISO 500, eye level with the carrier, candid street photography, realistic fur, no people in frame.

**1 (3:2):** Real photograph of a cream French Bulldog puppy standing on the edge of a lawn, ears up, studying a coiled green garden hose and a galvanised watering can a few feet away, one front paw lifted mid-step, late-afternoon golden light raking across the grass, a brick garden wall out of focus. Sony A7 IV, 50mm f/1.4, ISO 320, low angle at puppy height, shallow depth of field, real photograph, natural colour.

**2 (3:2):** Real photograph of a small black curly-coated puppy lying on a soft mat on a living-room floor chewing a rubber toy, beside an upright vacuum cleaner that is switched off, a rug and a sofa leg in the background. Soft afternoon light from a window, natural shadows, realistic curls and dust-free but lived-in room. Canon R6, 35mm f/1.8, ISO 800, floor-level angle, candid.

## 14. `best-small-dog-for-apartment-living`

**cover (16:9):** Real photograph of an adult apricot Cavapoo curled up on the cushion of a compact grey sofa in a small studio apartment, a narrow kitchen counter and pendant lamp blurred in the background, a folded throw blanket under the dog. Soft window light, warm and calm mood. Canon R8, 50mm f/1.8, ISO 640, eye level, realistic wavy coat, candid.

**1 (3:2):** Real photograph of an adult brindle French Bulldog lying relaxed on a woven jute rug in a bright small apartment living room, large steel-framed windows behind showing a soft-focus city skyline, a linen sofa edge and a fiddle-leaf fig plant at the side. Midday diffused light, natural shadows, realistic short coat and bat ears, the dog gazing toward the window. Sony A7 IV, 24mm f/2.8, ISO 400, low angle near the floor, true-to-life colour, real photograph.

**2 (3:2):** Real photograph of an adult silver Miniature Poodle in a short even puppy cut sitting beside an apartment's front door on a doormat, a red leash hanging from a brass wall hook above it, a narrow hallway with a pale wood floor. Soft daylight from a side window, gentle shadows. Nikon Z6 II, 35mm f/1.8, ISO 500, eye level with the dog, realistic tight curls, documentary feel.

## 15. `best-small-dog-for-families-with-kids`

**cover (16:9):** Real photograph of an adult fawn French Bulldog sitting patiently on a kitchen floor beside a small child-size wooden chair and a pair of small rubber rain boots by the back door, a garden visible through the glass door. Soft overcast daylight, realistic short coat, a slightly worn wooden floor. Canon R6 II, 35mm f/2, ISO 500, eye level with the dog, candid, no people in frame.

**1 (3:2):** Real photograph of an apricot Cavapoo, about six months old, lying on a family-room rug among scattered children's toys: wooden building blocks, a picture book lying closed with no readable cover text, a small toy truck and a knitted rabbit. Late-afternoon window light, warm natural shadows, a sofa and a toy basket out of focus behind, the dog calm and looking toward the camera. Sony A7 IV, 35mm f/1.8, ISO 640, floor-level angle, real photograph, natural colour.

**2 (3:2):** Real photograph of a small French Bulldog puppy resting inside a wire crate with its door open, set in a quiet corner of a family kitchen, a soft grey bed and a rubber chew toy inside, a light linen crate cover draped over the top. Soft window light, natural shadows, a calm uncluttered corner. Fujifilm X-T5, 33mm f/1.4, ISO 800, eye level with the crate, realistic.

## 16. `how-much-to-feed-a-small-breed-puppy`

**cover (16:9):** Real photograph of an adult fawn French Bulldog sitting attentively in front of a slow-feeder bowl with a maze pattern on a tiled kitchen floor, looking up expectantly just off camera. Warm morning light, realistic short coat and facial folds. Nikon Z6 II, 50mm f/1.8, ISO 500, eye level with the dog, documentary feel.

**1 (3:2):** Real photograph of a matte cream ceramic dog bowl filled with small round kibble on a honey-coloured oak kitchen floor, a small digital kitchen scale beside it with a blank unlit display, a small brown paper food bag with no visible branding or text leaning against a cabinet. Morning sunlight across the floor, soft natural shadows, a few kibble pieces scattered. Sony A7C, 35mm f/2, ISO 320, low angle, shallow depth of field, real photograph.

**2 (3:2):** Real photograph of a small apricot Toy Poodle puppy eating from a shallow stainless steel bowl on a grey silicone non-slip mat in a quiet kitchen corner, its ears hanging forward toward the bowl, a water bowl beside it. Soft diffused window light, natural shadows, realistic curls. Canon R8, 50mm f/1.8, ISO 640, floor-level angle, candid.

## 17. `pet-insurance-for-a-new-puppy`

**cover (16:9):** Real photograph of an adult chocolate Miniature Poodle in a short even puppy cut resting on a fleece-lined bed in a veterinary recovery kennel with the door open, a soft blanket under it, pale tiled walls behind. Gentle overhead light, calm mood, realistic curls, no visible bandages or medical equipment attached. Fujifilm X-T5, 33mm f/1.4, ISO 1000, eye level, documentary veterinary photography.

**1 (3:2):** Real photograph of a blue French Bulldog puppy lying calmly on a soft grey mat on a veterinary clinic floor, a stethoscope coiled on a stainless steel stool nearby, pale clinic cabinets softly out of focus behind. Soft daylight through a frosted window, gentle natural shadows, realistic short coat and bat ears. Sony A7 IV, 50mm f/1.4, ISO 640, low angle at puppy height, shallow depth of field, real photograph.

**2 (3:2):** Real photograph of a small red Cavapoo puppy sitting on a hardwood floor next to an open cardboard folder holding a few blank printed pages with no readable text, a small paper envelope and a pen lying beside it. Soft afternoon window light, realistic wavy fur, a sofa edge blurred behind. Canon R6, 35mm f/1.8, ISO 500, floor-level angle, candid, no people in frame.

## 18. `first-year-cost-of-a-puppy`

**cover (16:9):** Real photograph of a small cream Cavapoo puppy sitting inside an open cardboard shipping box on a living-room floor, surrounded by new toys and a folded blanket, looking up at the camera, no labels or text on the box. Warm afternoon light, realistic fur, candid. Canon R8, 35mm f/2, ISO 640, eye level with the puppy.

**1 (3:2):** Real photograph of new puppy supplies arranged neatly on a pale oak floor: a folded black wire crate, a round grey bed, two stainless steel bowls on a non-slip mat, a coiled tan leather leash, a small harness, rubber chew toys, a slicker brush and a pair of nail clippers. Soft window light from the left, natural shadows, slightly imperfect arrangement, no packaging or text visible. Sony A7C, 28mm f/2.8, ISO 400, slightly high angle, real product photography.

**2 (3:2):** Real photograph of a freshly groomed apricot Cavapoo standing on a grey grooming table in a bright, clean grooming salon, a grooming loop around its neck, slicker brushes, a steel comb and curved scissors laid out on a towel beside it, small curls of trimmed fur on the table. Cool daylight from a side window mixed with warm overhead light. Fujifilm X-T5, 33mm f/1.4, ISO 800, eye level, realistic, no people in frame.

## 19. `how-to-choose-a-puppy-from-a-litter`

**cover (16:9):** Real photograph of a litter of three Miniature Poodle puppies, black, silver and apricot, sitting together in a low-sided whelping box lined with a clean fleece, each looking in a different direction, one yawning. Soft diffused daylight, realistic tight curls, cosy home setting. Canon R6 II, 50mm f/1.8, ISO 800, slightly high angle, candid.

**1 (3:2):** Real photograph of a litter of four Cavapoo puppies, about 7 weeks old, in slightly different coat shades of apricot, red and cream, playing together on a soft oatmeal blanket in a sunny room, one puppy mid-pounce, one watching from the side, two tumbling together. Warm late-morning window light, natural shadows, slight motion blur on a paw. Sony A7 IV, 35mm f/1.8, ISO 640, low angle at puppy level, shallow depth of field, real photograph.

**2 (3:2):** Close-up real photograph of a fawn French Bulldog puppy standing alert on a clean cream blanket, face toward the camera, showing clear bright eyes, clean upright bat ears and wide open nostrils, soft background. Soft window light from the side, crisp focus on the nose and eyes, realistic short coat and skin folds. Nikon Z6 II, 85mm f/1.8, ISO 400, eye level, real photograph.

## 20. `how-long-can-a-puppy-be-left-alone`

**cover (16:9):** Real photograph of an adult fawn French Bulldog asleep on its side on a sofa in a cool, shaded living room, a small pet camera on a shelf in the background with no visible branding, closed blinds letting in soft striped light. Calm afternoon mood, realistic short coat. Fujifilm X-T5, 33mm f/1.4, ISO 1000, eye level, documentary feel.

**1 (3:2):** Real photograph of a small apricot Cavapoo puppy asleep curled on a round fleece bed inside a white wire playpen in a quiet, tidy living room, a rubber chew toy and a non-tip water bowl beside it, afternoon sun falling across the floor, a window with sheer curtains behind. Calm, peaceful mood, realistic fur. Sony A7 IV, 35mm f/1.8, ISO 500, slightly high angle, shallow depth of field, real photograph, no people in frame.

**2 (3:2):** Real photograph of a small black Miniature Poodle puppy lying on a mat licking a textured silicone lick mat spread with food, inside a gated area of a bright kitchen, a white baby gate in soft focus in the foreground. Soft morning light, realistic curls. Canon R8, 50mm f/1.8, ISO 640, floor-level angle, candid.
