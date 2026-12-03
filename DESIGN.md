---
name: Hockey de Robôs
description: A classmate's zine for the class game. Marker ink on ruled paper, in Católica SC burgundy, with the game's yellow robots as the guides.
colors:
  paper: "#ffffff"
  note-paper: "#fffdf5"
  ruled-line: "rgba(155, 21, 54, 0.07)"
  ink: "#282828"
  ink-soft: "#55505a"
  marker: "#9b1536"
  marker-deep: "#790f2a"
  swipe: "#f6d5d8"
  swipe-strong: "#ec928b"
  robot-yellow: "#ffd21f"
  team-blue: "#1f6fc4"
  team-red: "#c0352f"
typography:
  display:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "clamp(2.6rem, 6.2vw, 5.25rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "clamp(1.9rem, 3.6vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.05
  title:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "1.45rem"
    fontWeight: 400
    lineHeight: 1.05
  title-panel:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "clamp(1.4rem, 2vw, 1.7rem)"
    fontWeight: 400
    lineHeight: 1.05
  sign-off:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "1.4rem"
    fontWeight: 400
    lineHeight: 1.6
  hand-note:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "1.2rem"
    fontWeight: 400
    lineHeight: 1.2
  hand-link:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "1.3rem"
    fontWeight: 400
    lineHeight: 1
  lead:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "clamp(1.1rem, 1.6vw, 1.3rem)"
    fontWeight: 500
    lineHeight: 1.6
  body:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.6
  body-small:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 600
    lineHeight: 1.6
  nav-compact:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 700
    lineHeight: 1.6
  label:
    fontFamily: "Poppins, Montserrat, sans-serif"
    fontSize: "1rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.01em"
  label-compact:
    fontFamily: "Poppins, Montserrat, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.01em"
  label-caps:
    fontFamily: "Poppins, Montserrat, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.06em"
rounded:
  frame: "6px 9px 5px 8px"
  key: "6px 8px 5px 7px"
  hand-5: "5px"
  hand-6: "6px"
  hand-7: "7px"
  hand-8: "8px"
  hand-9: "9px"
  focus: "6px"
  field: "8px"
  pill: "1000px"
spacing:
  ruled-line: "32px"
  gutter: "clamp(16px, 4vw, 64px)"
  section: "clamp(56px, 8vw, 104px)"
  panel-gap: "clamp(20px, 2.4vw, 34px)"
  panel: "22px 20px 20px"
  sheet: "clamp(28px, 4vw, 48px) clamp(20px, 4vw, 52px) 26px"
  section-head: "28px"
components:
  button-primary:
    backgroundColor: "{colors.marker}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "14px 26px"
  button-primary-hover:
    backgroundColor: "{colors.marker-deep}"
    textColor: "{colors.paper}"
  button-primary-compact:
    backgroundColor: "{colors.marker}"
    textColor: "{colors.paper}"
    typography: "{typography.label-compact}"
    rounded: "{rounded.pill}"
    padding: "10px 15px"
  button-ghost:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "14px 26px"
  button-ghost-hover:
    backgroundColor: "{colors.swipe}"
    textColor: "{colors.ink}"
  hand-link:
    textColor: "{colors.marker}"
    typography: "{typography.hand-link}"
    padding: "0 0 10px"
  hand-link-hover:
    textColor: "{colors.marker-deep}"
  frame-box:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.frame}"
    padding: "{spacing.panel}"
  frame-note:
    backgroundColor: "{colors.note-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.frame}"
    padding: "14px 20px"
  frame-sheet:
    backgroundColor: "{colors.note-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.frame}"
    padding: "{spacing.sheet}"
  key-cap:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.key}"
    padding: "6px 10px"
  input-search:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.frame}"
    padding: "14px 18px"
  nav-link:
    textColor: "{colors.ink}"
    padding: "4px 0 10px"
  nav-link-current:
    textColor: "{colors.marker}"
---

# Design System: Hockey de Robôs

## Overview

**Creative North Star: "The Classmate's Zine"**

The content pages (Guia, Alunos) look like a zine a classmate drew in marker on notebook paper. Everything structural is a hand stroke: frames, underlines, rules, arrows and highlighter swipes are SVG paths, or CSS outlines bent by one shared displacement filter. Type does the talking in two voices. Permanent Marker is the drawn voice for headings, asides and hand-written links. Montserrat is the readable voice for everything a person has to actually read. The game's own yellow robots are the cast. They point, hold signs and give tips, so the pages feel like part of the game and not a help center bolted onto it.

The page is white ruled paper with a faint burgundy line every 32px. Density stays loose. Panels, notes and the credits sheet sit slightly tilted, as if pasted in. Católica SC burgundy is the marker colour, so the institution frames the project without a corporate template. Motion is limited to drawing: strokes and swipes draw on once as they scroll into view and then stay put. The page ships drawn; only a running script that can animate hides the strokes first.

**Scope.** What ships today: this world governs the content pages (`public/guia.html`, `public/alunos.html`, `public/zine.css`, `public/zine.js`, `public/alunos.js`). The game home screen (`#screen-home` in `public/index.html`, styled by the `#screen-home.zine-screen` block of `public/style.css`) also uses this world, built from the same header, hero, rough-framed panels and pill buttons; inside that scope it re-points the dark theme's `--ink`, `--teal`, `--red` and `--gold` variables to paper-safe values so the game's status messages stay legible. The other game screens (lobby, match, result) still carry their older dark teal arena look and are not described here. Planned (PRODUCT.md principle 3, decided 2026-12-03, issue #10): the remaining menus (lobby, result) and the in-match scoreboard adopt this zine system, and the arena becomes light zine paper; the robots and puck keep their current drawing. Until that issue ships, don't bring arena tokens into the zine pages, and when it does, migrate the game to these tokens rather than mixing the two. The pages meet the game through the shared header ("Como jogar" / "Quem fez") and "Jogar agora" on every zine page.

**Key Characteristics:**
- White notebook paper with faint burgundy ruled lines; ink marker strokes with a slight wobble.
- One shared `#rough` SVG displacement filter bends every frame outline, while the content inside stays crisp.
- Burgundy marker for headings, step numbers, links, arrows and underlines; pink highlighter behind key words.
- Permanent Marker headings over Montserrat body, with one Poppins 800 pill per region for the main action and marker hand-links for the rest.
- The game's yellow robot (`#robo` symbol, team colour via `--team`) is the only illustration character.
- Draw-on motion only, played once; the static default is fully drawn.

## Colors

A white-paper palette with one burgundy marker, a pink highlighter and black ink. Robot yellow and team colours appear only as the game's own colours.

### Primary
- **Católica Marker Burgundy** (marker): headings h2, step numbers, links, hand-links, nav underlines, list markers, focus rings, the primary pill, the squiggle under section heads, panel-to-panel arrows, sparks, the roll's stars and the sheet's sign-off. It is the institution's colour used as a pen.
- **Dried Marker** (marker-deep): hover state of links, hand-links and the primary pill. Nothing else.

### Secondary
- **Highlighter Pink** (swipe): the ragged highlighter swipe behind key words, the swiped `mark` on quoted UI labels and search matches, the selected slot, and the ghost pill hover.
- **Strong Highlighter** (swipe-strong): text selection, and the translucent tape strips (55% alpha) that hold the TOC note and the credits sheet.

### Tertiary
- **Robot Yellow** (robot-yellow): the robots' bodies and the puck in drawings. Only there.
- **Time Azul / Time Vermelho** (team-blue, team-red): team identity in drawings (robot side stripes via `--team`, goal lines, attack arrows) and the slot-grid team labels. They are the game's team colours, not UI accents.

### Neutral
- **Paper** (paper): the page and every frame fill; text on the primary pill.
- **Note Paper** (note-paper): a warm off-white for notes, asides, the TOC and the credits sheet, so they read as stuck-on slips.
- **Ruled Line** (ruled-line): the notebook ruling, a repeating 1px line every 32px on the body.
- **Marker Ink** (ink): body text, h1, h3, every frame and doodle stroke, key-cap arrows.
- **Soft Ink** (ink-soft): secondary copy such as footer text, the hero aside line, captions, the count, table headers and timeline captions. It is darker than the brand grey #767676 so secondary text clears AA comfortably on paper.

### Named Rules
**The One Pen Rule.** Burgundy is the only accent pen. Headings, links, numbers, arrows and underlines share it, and no second accent hue enters the UI chrome.

**The Robots Own Yellow Rule.** Robot yellow and the team blue/red appear only inside drawings of the game (robots, puck, field, slot labels). They never tint buttons, backgrounds or text emphasis.

## Typography

**Display Font:** Permanent Marker (with Comic Sans MS, cursive)
**Body Font:** Montserrat 500–800 (with system-ui, sans-serif)
**Label Font:** Poppins 800 (with Montserrat, sans-serif)

**Character:** A loud hand-lettered marker over a calm geometric sans. The marker carries personality and the sans carries every sentence a person needs to understand.

All three faces are self-hosted WOFF2 in `public/fonts/` with `font-display: swap`; Permanent Marker is preloaded.

### Hierarchy
- **Display** (Permanent Marker 400, clamp(2.6rem, 6.2vw, 5.25rem), 1.05): the page h1, ink colour, balanced wrap, max ~12–13ch. One per page.
- **Headline** (Permanent Marker 400, clamp(1.9rem, 3.6vw, 2.75rem), 1.05): section and rule h2 in burgundy, usually with the marker squiggle under it.
- **Title** (Permanent Marker 400, 1.45rem): the TOC heading and h3 at rest; name-roll letters run larger (1.9rem).
- **Title Panel** (Permanent Marker 400, clamp(1.4rem, 2vw, 1.7rem)): comic-panel titles in burgundy, with the step number in ink.
- **Sign-off** (Permanent Marker 400, 1.4rem): the bold first line of the footer ("Feito pela turma…", "Agora é sua vez…"), in ink.
- **Hand Note** (Permanent Marker 400, 1.2–1.35rem, 1.1–1.2): aside call-outs ("Psiu!"), the finder label, speech bubbles, signs, the credits-sheet sign-off, faculty signatures (up to 2.15rem) and key caps.
- **Hand Link** (Permanent Marker 400, 1.3rem, 1): the marker text link for secondary actions.
- **Lead** (Montserrat 500, clamp(1.1rem, 1.6vw, 1.3rem)): one-paragraph intro under the h1, max 42–52ch.
- **Body** (Montserrat 500, 17px, 1.6): all running text. Measure 68–72ch in the rules article. Emphasis in 600–700.
- **Body Small** (Montserrat 600, 0.95rem): the short soft-ink line beside a hero hand-link, max 30ch.
- **Nav Compact** (Montserrat 700, 0.92rem): header nav links on phones (≤640px).
- **Label** (Poppins 800, 1rem, 1, +0.01em): pill text only. **Label Compact** (0.9rem) is the header pill on phones and the drawn "＋ CRIAR SALA" fragment.
- **Label Caps** (Poppins 800, 0.85rem, +0.06em, uppercase): table column headers only.

### Named Rules
**The Two Voices Rule.** Permanent Marker is for headings, signatures, hand-links and short asides (a few words). Anything you must read to play goes in Montserrat. Don't use the marker for body text, lists or table cells, except key caps.

## Layout

A centred container (max 1440px) with fluid side gutters (clamp(16px, 4vw, 64px)). Sections are separated by clamp(56px, 8vw, 104px) of top padding, and section heads get 28px below. The body carries a 32px ruled-line rhythm in the background; it is a texture and not a baseline grid.

- **Hero:** two columns, copy left and a robot mascot right (clamp 240–420px), collapsing to one column at 820px. Under the lead sits a hand-link with a short soft-ink note beside it.
- **Panels:** a 4-up comic strip (gap clamp(20px, 2.4vw, 34px)). It drops to 2-up at 1080px and 1-up at 560px, where the tilts are removed and the joining arrows hidden.
- **Reference:** a sticky TOC note (190–250px) beside a 72ch article; it stacks at 820px and the TOC stops being sticky.
- **Credits sheet:** the name roll sits on one note-paper sheet (padding clamp(28px, 4vw, 48px) clamp(20px, 4vw, 52px) 26px), in CSS columns (3 × min 260px) with letter groups that never break across columns, closed by a right-aligned sign-off.
- **Header:** wordmark left and nav plus primary pill right on one row. At 640px the wordmark text is hidden visually, the robot stands in for it, and nav and pill drop to their compact sizes.

## Elevation & Depth

Flat. There are no box-shadows anywhere in the zine. Depth comes from the paper metaphor: frames are ink outlines on paper, notes and the credits sheet use a warmer paper, and pasted items are tilted (−1.5° to +1°; the sheet −0.4°, flat at ≤820px). Strips of translucent pink tape hold the TOC note (92×24px, +3°) and the credits sheet (110×26px, −4°). Key caps and kbd get a heavier bottom border (4–5px) so they read as physical keys.

### Named Rules
**The Paper Not Plastic Rule.** Depth is shown with tilt, tape, a warmer paper and a heavier bottom stroke. Never with drop shadows or blur.

## Shapes

Every frame is a hand-drawn outline: a 2.6px ink border drawn on a `::before` layer behind the content and bent by the page's `#rough` filter (fractal noise, baseFrequency 0.035, displacement 3.4). The filter touches only the outline layer, so text inside stays sharp. Corners are deliberately uneven, one radius per corner, drawn from a 5–9px hand set: frames take 6px 9px 5px 8px and key caps 6px 8px 5px 7px. No frame takes a single uniform radius; uniform radii are kept for the pill (1000px), the focus ring (6px) and the bare input and skip link (8px). Rules and underlines are SVG squiggles (`vector-effect: non-scaling-stroke`), never straight CSS borders: an ink squiggle under the header, over the footer and under each faculty signature, a dashed soft squiggle between rules and under table rows, a half-opacity ink squiggle above the sheet's sign-off, and a burgundy squiggle under section heads, hand-links and the current nav link. Arrows, sparks and pointers are open marker paths with round caps; the panel-to-panel arrows are burgundy 5px strokes.

### Named Rules
**The Drawn Line Rule.** Every visible line is a stroke: an SVG path, or an outline under `#rough`. An unfiltered CSS border or `hr` is a defect in this world. Focus outlines are the one exception: they stay crisp for accessibility.

**The One Filter Rule.** Each page defines `#rough` once (with `#robo`) in a hidden inline SVG, and every frame refers to it. Don't create per-component filters.

## Components

### Buttons
Hand-inked pills that tilt when touched, kept for the one main action of a region.
- **Shape:** pill (1000px), 2.6px ink outline under `#rough`, drawn on `::before` so the label stays crisp.
- **Primary:** burgundy fill, white Poppins 800 label, 14px 26px; an optional drawn arrow icon (22×14 SVG, `currentColor`). Used for "Jogar agora" in the header and the Alunos footer.
- **Hover:** rotates −1.5° and lifts 2px (0.25s, ease-out-expo); fill darkens to marker-deep.
- **Focus:** global 3px burgundy outline, 4px offset, 6px radius.
- **Ghost:** paper fill and ink label; hover fills highlighter pink. Used as the Guia footer's single cross-link ("Ver quem fez"), never beside a filled pill.
- **Phone:** in the header, 10px 15px and 0.9rem, with the arrow icon hidden.

### Hand Link
The secondary action written in marker, so the pill stays the one primary action. Permanent Marker 1.3rem in burgundy over a full-width burgundy squiggle (10px tall, 10px bottom padding), followed by a drawn wobbly arrow (26×16 SVG, `currentColor`, 2.8px round stroke). Hover darkens to marker-deep. Used for "Abrir o jogo" in the Guia hero.

### Cards / Containers (Frame)
- **Corner Style:** uneven (6px 9px 5px 8px).
- **Background:** paper; note-paper for asides, the TOC and the credits sheet.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 2.6px ink, displaced by `#rough`.
- **Internal Padding:** panels 22px 20px 20px; asides 14px 20px; TOC 26px 22px 18px; empty state 18px 22px; sheet as in Layout.
- **Tilt:** panels alternate −0.8° / +0.9° / −0.6° / +1°; asides −1° or +0.8°; TOC −1.5°; sheet −0.4°.

### Credits Sheet
The class roll as a signed page: a note-paper frame under `#rough`, a pink tape strip across the top-left edge, a −0.4° tilt, the name columns, and a closing line in burgundy Permanent Marker (1.35rem, right-aligned) under a half-opacity ink squiggle. Names are Montserrat 600 1.05rem, each with a small burgundy outline star.

### Robot Aside
A note-paper frame with a robot (72px; 56px on phones) on the left and a hand-note call-out over one or two body lines. Use it for tips and reassurance inside the reference. It never carries a rule that isn't already stated in the main text.

### Inputs / Fields
- **Style:** the input is transparent inside a frame, Montserrat 600 1.05rem, 14px 18px, up to 420px wide. Its label is a burgundy hand note above it.
- **Focus:** 3px burgundy outline, 3px offset.
- **Behaviour:** the name finder filters the roll live; matches are wrapped in `mark` (highlighter swipe), and an empty result shows a robot empty-state note.

### Navigation
- **Style:** Montserrat 700 ink links, with no underline at rest; 0.92rem on phones.
- **Hover / Current:** a burgundy squiggle grows under the link from 0 to 100% (0.45s ease-out-expo). The current page also turns burgundy (`aria-current="page"`).
- **TOC:** an ordered list of 700-weight ink links on a taped note; hover turns them burgundy.

### Keys and kbd
Drawn key caps: a frame with a 4–5px bottom border. Letters are Permanent Marker glyphs; arrow keys carry an inline SVG arrow (16px, 2.6px ink round stroke) with an `aria-label` naming the key, never a text arrow character. In the strip they sit in a W/A/S/D cluster (42×44px, frame corners). In tables they are inline `kbd` with a 2.2px stroke and 6px 8px 5px 7px corners.

### Highlighter Swipe and mark
A ragged pink SVG swipe behind a key word in a heading. It is 62% of the line height, sits at 70% from the top, and turns the text burgundy (ink with `.ink`). One per heading at most. Inline, `mark` uses the same ragged swipe at full height, with 0.14em side padding cancelled by −0.14em side margins so the swipe overhangs the word while punctuation stays tight against it (0.1em padding in the name roll).

### Doodles (signature motion)
Arrows, sparks, pointers and the timeline are `.doodle` SVGs. `zine.js` measures each path and sets `--len`. The page is drawn by default: the hidden start state (zero-width swipes, full dash offset) exists only under `html.js-anim`, which `zine.js` adds only when motion is allowed, `navigator.webdriver` is false and IntersectionObserver exists. Then an observer (bottom margin −12%) adds `.on` once, drawing strokes over 1.1s and swipes over 0.9s (0.15s delay), ease-out-expo. Reduced motion, automation, a missing observer or a blocked script all leave the strokes drawn.

### Robot (`#robo`)
The game's top-down yellow robot as one inline SVG symbol. Team colour comes through `--team` (blue #1f6fc4 or red #c0352f). It is drawn at wordmark size (44px; 38px on phones), aside size (72px), in panel scenes and as the hero mascot. It is the only character, and it is rotated slightly when it stands alone.

## Do's and Don'ts

### Do:
- **Do** draw every frame as a 2.6px ink outline on `::before` under the shared `#rough` filter, with uneven per-corner radii from the 5–9px hand set (6px 9px 5px 8px on frames).
- **Do** keep burgundy (#9b1536) as the single accent pen for headings, links, numbers, arrows, underlines and the primary pill.
- **Do** give each region at most one pill and write every other action as a hand-link.
- **Do** set anything that must be read to play in Montserrat 17px/1.6, and keep Permanent Marker for headings, hand-links and short asides.
- **Do** let the game's yellow robots carry the illustration, with team colour via `--team`.
- **Do** ship the page drawn and add the hidden start state only from script (`html.js-anim`), playing draw-on once on entry.
- **Do** quote real game UI labels exactly (for example "＋ CRIAR SALA", ★ for the host), highlighted with `mark`.

### Don't:
- **Don't** use drop shadows, blur or glassy surfaces; depth is tilt, tape and paper tone.
- **Don't** draw unfiltered CSS borders or `hr` rules; use the squiggle strokes or a `#rough` outline (focus rings excepted).
- **Don't** use robot yellow or the team colours as UI accents, backgrounds or text emphasis.
- **Don't** bring the old arena look (dark #0b0f14, teal, Orbitron/Rajdhani, glows) into the zine pages; the game moves toward the zine, not the reverse.
- **Don't** put two pills side by side or use a pill for a secondary action.
- **Don't** loop or replay animations, or animate anything except stroke draw-on, swipe reveal, button tilt and nav underline growth.
- **Don't** set body copy, lists or table cells in Permanent Marker.
