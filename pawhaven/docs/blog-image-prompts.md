# Blog image prompts: only images not yet made (ultra-realistic)

This file lists only the images still to be generated. When you save an image and run `npm run blog:images`, delete its prompt here.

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

# The 10 new posts: one cover each (no people)

**Every image in this batch shows no people at all: no faces, hands, feet, legs or reflections.** The alt text and captions in the posts describe animals and objects only, so an image with a person in it would contradict its own description. Add this to every prompt's negative field, on top of the negative prompt above:

> person, people, human, hands, fingers, arms, legs, feet, shoes, face, reflection of a person, silhouette

Same sizes and file names as above (`cover`, `1`, `2` in `public/images/blog/<slug>/`). Export as WebP or JPG, then run `npm run blog:images`.

## 1. `puppy-vaccination-schedule`

**cover (16:9):** Real photograph of a small black Toy Poodle puppy in a short even puppy cut sitting calmly on a non-slip rubber mat on a veterinary exam table, ears hanging close to its head, a digital pet weighing scale display beside it showing no readable text, pale blue clinic walls blurred behind. Soft diffused daylight, gentle shadows, crisp focus on the eyes, realistic tight curls. Sony A7 IV, 55mm f/1.8, ISO 500, candid, documentary veterinary photography.

## 2. `how-to-potty-train-a-small-breed-puppy`

**cover (16:9):** Real photograph of a fawn French Bulldog puppy standing on a small square of artificial grass turf on a light wooden apartment balcony floor, looking up toward the camera, a potted olive tree and glass balustrade softly blurred behind, overcast daylight. Canon R8, 35mm f/2, ISO 400, eye level at puppy height, realistic short coat and bat ears, candid, documentary feel.

## 3. `puppy-socialization-checklist`

**cover (16:9):** Real photograph of a small red Cavapoo puppy sitting inside a soft-sided pet carrier with the front mesh panel rolled open, placed on a café terrace bench, watching a blurred city street with parked bicycles and shop fronts behind, overcast daylight. Fujifilm X100V, 23mm f/2, ISO 500, eye level with the carrier, candid street photography, realistic fur, no people in frame.

## 4. `best-small-dog-for-apartment-living`

**cover (16:9):** Real photograph of an adult apricot Cavapoo curled up on the cushion of a compact grey sofa in a small studio apartment, a narrow kitchen counter and pendant lamp blurred in the background, a folded throw blanket under the dog. Soft window light, warm and calm mood. Canon R8, 50mm f/1.8, ISO 640, eye level, realistic wavy coat, candid.

## 5. `best-small-dog-for-families-with-kids`

**cover (16:9):** Real photograph of an adult fawn French Bulldog sitting patiently on a kitchen floor beside a small child-size wooden chair and a pair of small rubber rain boots by the back door, a garden visible through the glass door. Soft overcast daylight, realistic short coat, a slightly worn wooden floor. Canon R6 II, 35mm f/2, ISO 500, eye level with the dog, candid, no people in frame.

## 6. `how-much-to-feed-a-small-breed-puppy`

**cover (16:9):** Real photograph of an adult fawn French Bulldog sitting attentively in front of a slow-feeder bowl with a maze pattern on a tiled kitchen floor, looking up expectantly just off camera. Warm morning light, realistic short coat and facial folds. Nikon Z6 II, 50mm f/1.8, ISO 500, eye level with the dog, documentary feel.

## 7. `pet-insurance-for-a-new-puppy`

**cover (16:9):** Real photograph of an adult chocolate Miniature Poodle in a short even puppy cut resting on a fleece-lined bed in a veterinary recovery kennel with the door open, a soft blanket under it, pale tiled walls behind. Gentle overhead light, calm mood, realistic curls, no visible bandages or medical equipment attached. Fujifilm X-T5, 33mm f/1.4, ISO 1000, eye level, documentary veterinary photography.

## 8. `first-year-cost-of-a-puppy`

**cover (16:9):** Real photograph of a small cream Cavapoo puppy sitting inside an open cardboard shipping box on a living-room floor, surrounded by new toys and a folded blanket, looking up at the camera, no labels or text on the box. Warm afternoon light, realistic fur, candid. Canon R8, 35mm f/2, ISO 640, eye level with the puppy.

## 9. `how-to-choose-a-puppy-from-a-litter`

**cover (16:9):** Real photograph of a litter of three Miniature Poodle puppies, black, silver and apricot, sitting together in a low-sided whelping box lined with a clean fleece, each looking in a different direction, one yawning. Soft diffused daylight, realistic tight curls, cosy home setting. Canon R6 II, 50mm f/1.8, ISO 800, slightly high angle, candid.

## 10. `how-long-can-a-puppy-be-left-alone`

**cover (16:9):** Real photograph of an adult fawn French Bulldog asleep on its side on a sofa in a cool, shaded living room, a small pet camera on a shelf in the background with no visible branding, closed blinds letting in soft striped light. Calm afternoon mood, realistic short coat. Fujifilm X-T5, 33mm f/1.4, ISO 1000, eye level, documentary feel.

