# Blog image prompts: 10 posts × 3 images

Paste each prompt into your AI image tool (Midjourney, DALL·E / ChatGPT, Ideogram, Flux, Higgsfield…). **Add the style block to the end of every prompt**, so all 30 images look like one photo shoot.

## Style block (append to every prompt)

> Photorealistic editorial lifestyle photograph, natural window light, soft warm tones with cream, sage and terracotta accents, shallow depth of field, 35mm lens, calm and candid mood, real home interior, no text, no logos, no watermark, anatomically correct dog with natural paws and eyes.

## Sizes and file names

| Image | Aspect | Size | Save as |
|---|---|---|---|
| Cover | 16:9 | 1600 × 900 | `public/images/blog/<slug>/cover.jpg` |
| In-article 1 | 3:2 | 1500 × 1000 | `public/images/blog/<slug>/1.jpg` |
| In-article 2 | 3:2 | 1500 × 1000 | `public/images/blog/<slug>/2.jpg` |

`.webp`, `.jpg` and `.png` all work. Keep each file **under about 400 KB**: export at 80% quality, or run it through squoosh.app. Large images slow the page, and Google measures that.

**After saving the files:** run `npm run blog:images`, then commit and push. The images appear automatically: in-article images where the post has its `[[image n="…"]]` line, and covers on the post, the blog index and in the sitemap. Until a file exists, that spot is simply left out, so nothing ever shows as broken.

## Two rules that protect the business

1. **AI images are illustrations, not our puppies.** The site labels every in-article image "Illustration". Never use an AI image on a puppy listing, and never describe one as a specific puppy.
2. **Don't use AI images to show colours.** Image tools get rare coats like Isabella, platinum, ruby and café au lait wrong, and buyers decide on colour. Real puppy photos already appear in every post through the "Available now" blocks. That's where colour is shown.

**Getting the breeds right:** a French Bulldog has upright "bat" ears, a short flat muzzle and a compact muscular body. A Cavapoo has a soft wavy-to-curly coat, floppy ears and a teddy-bear face. A Miniature Poodle has a tight curly coat in a short, even "puppy cut", not a show clip. Regenerate any image where the breed looks wrong.

---

## 1. `french-bulldog-vs-cavapoo-vs-miniature-poodle`
- **cover:** A French Bulldog, a fluffy wavy-coated Cavapoo and a curly Miniature Poodle in a short puppy cut sitting side by side on a cream wool rug in a bright living room, all three looking toward the camera, wide composition with space on the left.
- **1:** The same three small dogs relaxing together on a light linen sofa, one curled up, one sitting, one lying with its chin on a cushion, soft afternoon light.
- **2:** A professional groomer's hands trimming the face of a curly-coated small dog standing calmly on a grooming table in a clean, modern grooming studio.

## 2. `mini-vs-toy-cavapoo`
- **cover:** Two Cavapoos on a wooden floor in a sunlit room, one noticeably smaller (toy size, about 10 lb) beside a larger one (mini size, about 20 lb), both with soft wavy coats, wide composition.
- **1:** A small Toy Cavapoo and a larger Mini Cavapoo sitting side by side on a pale wooden floor, the size difference clearly visible, eye-level shot.
- **2:** A Mini Cavapoo trotting happily on a leafy woodland trail beside a person's walking boots, early-morning light, motion in the coat.

## 3. `getting-a-puppy-for-christmas`
- **cover:** A cosy living room at Christmas with a softly lit tree, a small fluffy puppy curiously sniffing a wrapped gift on a cream blanket, warm bokeh lights, calm and uncluttered.
- **1:** A family of four sitting on the floor near a Christmas tree, watching quietly as a small puppy explores a blanket, everyone relaxed, no wrapping-paper chaos.
- **2:** A flat-lay on a wooden table: a wrapped gift box with a red puppy collar and lead resting on top, beside a printed photo of a puppy and a handwritten welcome card (illegible handwriting), festive greenery at the edges.

## 4. `best-small-dog-for-seniors`
- **cover:** An older couple in their seventies on a garden bench in soft morning light, a small curly-coated dog sitting between them, all three content, natural and dignified.
- **1:** An older woman reading in an armchair by a window, a small curly-coated dog asleep on her lap, a cup of tea on the side table.
- **2:** An older man walking a small dog on a lead along a quiet tree-lined suburban sidewalk in the early morning, relaxed pace, shot from slightly behind.

## 5. `best-dog-for-first-time-owners`
- **cover:** A young couple kneeling on the floor of a bright, modern apartment, laughing as a small puppy runs toward them, plants and natural light in the background.
- **1:** The same couple on the floor with the puppy, one holding a training treat, the puppy sitting attentively, joyful candid moment.
- **2:** A small puppy sitting attentively in a kitchen, looking up at a person's hand holding a small training treat, shallow depth of field on the puppy's face.

## 6. `buying-a-puppy-from-another-state`
- **cover:** A family on a sofa smiling at a tablet held between them, the screen showing a soft out-of-focus image of a puppy, warm living-room light, focus on the family's faces.
- **1:** Close view over a person's shoulder of a tablet on a video call showing a mother dog and her puppy on a blanket (soft focus), the viewer smiling.
- **2:** A small puppy asleep in a soft-sided travel carrier on a car's back seat, a person's hand resting gently on the carrier, soft daylight through the window.

## 7. `charlotte-nc-puppy-pickup-or-delivery`
- **cover:** A quiet North Carolina suburban front lawn with tall pines in soft golden-hour light, a family crouching on the grass as a small puppy walks toward them.
- **1:** A family crouching on a lawn, reaching out gently to a small puppy walking toward them, a calm, welcoming first meeting.
- **2:** A small puppy resting in a secured travel crate with a folded blanket on the back seat of a car, seatbelt across the crate, soft interior light.

## 8. `french-bulldogs-in-hot-states`
- **cover:** A French Bulldog lying stretched out on a cool terracotta-tiled floor in a shaded, air-conditioned room, sunlight visible outside the window, relaxed and safe.
- **1:** A French Bulldog lying on a cooling mat on a tiled floor next to a water bowl in a cool, shaded interior.
- **2:** A person pouring water from a travel bottle into a collapsible bowl for a French Bulldog on a shaded early-morning sidewalk, palm trees softly in the background.

## 9. `male-or-female-puppy`
- **cover:** Two small puppies of the same breed sitting side by side on a light rug, one bold and looking straight at the camera, one shy and looking away, showing different personalities.
- **1:** Two small puppies playing tug with a rope toy on a soft rug, playful motion, natural light.
- **2:** A small curly-coated dog and a French Bulldog resting together on a round dog bed, relaxed and friendly.

## 10. `puppy-first-week-home`
- **cover:** A small puppy peeking out of an open crate lined with a soft blanket, next to a playpen with a few toys in a bright, tidy living room.
- **1:** A small puppy asleep in a crate with a soft blanket placed beside a bed at night, a warm bedside lamp glowing, peaceful.
- **2:** A person gently holding a small puppy's front paw while it sits calmly on their lap, a soft brush beside them, close-up, tender moment.
