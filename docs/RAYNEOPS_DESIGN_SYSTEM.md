# RayneOps Design System v1.0

EduHub pairs editorial photography with concise copy, open space and thin rules. Lead with the learner's current task. Use one dominant action per region. The reference implementation lives in [tokens](../frontend/src/design-system/tokens.css), [media](../frontend/src/design-system/Media.tsx), [product layouts](../frontend/src/hub/hub.css) and [Arcade](../frontend/src/arcade/ui/style.module.css). Visit [/design-system](http://127.0.0.1:3100/design-system) during development.

## Palette

| CSS property | Value | Role |
| --- | --- | --- |
| --rayne-black | #000000 | Primary actions |
| --rayne-ink | #0A0A0A | Text |
| --rayne-white | #FFFFFF | Canvas |
| --rayne-off-white | #FAFAFA | Secondary canvas |
| --rayne-surface | #F3F3F3 | Quiet controls |
| --rayne-border | #E5E5E5 | Rules |
| --rayne-secondary | #666666 | Metadata |
| --rayne-accent | #2447FF | Selection, progress, focus and punctuation |

Aim for 75% light space, 20% dark or neutral detail and 5% blue. Pair state with text, a distinct mark or a programmatic selected state. Avoid using blue alone to communicate urgency.

## Type and layout

Use self-hosted Fontsource Manrope Variable for display, Inter Variable for reading, controls and navigation, and IBM Plex Mono 500 for categories. Use system sans and monospace fallbacks. Hero type scales up to 90px and drops to 42–56px on phones. Page headings scale to 48px, sections to 32px, card titles to 23px. Body text starts at 16px. Use about 68 characters per line and 1.8 leading in the reader, respecting learner preferences.

Use 8px steps with 4px increments for details. Keep the main canvas within 1200px. Separate editorial lists with a 1px rule. Use 6px corners and reserve elevation for floating menus. At 900px and below move primary navigation to the bottom, account controls stay in the header. Allow safe-area space below controls. At 560px stack reading features and listings. Check 320, 360, 390, 430, 768 and desktop in the next visual review.

## Components and access

Use .eh-btn for solid primary actions and .eh-btn.plain for outlined secondary actions. Keep accessible names on buttons, real labels on inputs and an obvious focus ring. Use Lucide line icons near 20px, pair unfamiliar icons with labels and aim for 44px touch targets. Use native progress controls with accessible names and visible values. Respect reduced motion. Use 150–300ms changes for focus, image zoom, progress, presses and reveals. Avoid continuous decoration.

## Photography

Use RayneImage for hero, portrait, cover, game, thumb and avatar media. Select a focus point with CSS object-position. Hero uses a near-square crop, covers 16:9, games 4:3, portraits 4:5 and avatars 1:1. Source files stay in colour. Uploaded covers and avatars use the existing local WebP derivative pipeline. The browser applies grayscale and 1.06 contrast including hover and administrative previews. Missing assets show a neutral image symbol.

Correct usage is `<RayneImage src={work.cover} variant="cover" focus="50% 30%" />` after checking for a cover. Avoid a raw colour background on an editorial tile. Use original only for diagrams, colour-dependent maps, scientific illustrations, charts, learning exercises, required logos, screenshots or documents. Never filter an entire game board or page. Treat Markdown instructional figures as lesson content. See [photography sources](design/photography.md).

## Games and recognition

Memory Matrix uses a dark board, blue recall cues and symbols. Logic Grid keeps elimination and confirmation marks distinct. Bias Detective uses an evidence header and explanatory copy. The Dilemma uses monochrome illustrated partners, decisions and payoff tables. The Governor separates its map, allocation, decisions, reports and treasury with a sticky fiscal summary. Keep rules, seeded outcomes, saved games and grade calculations outside the visual layer.

Use engraved monochrome icons with an earned accent and a text condition for each badge. Keep provisional game achievements clearly identified.
