---
name: Hockey de Robôs
description: A classmate's zine for the class game. Marker ink on ruled paper, in Católica SC burgundy, with the game's yellow robots as the guides.
colors:
  paper: "#ffffff"
  note-paper: "#fffdf5"
  ruled-line: "rgba(155, 21, 54, 0.07)"
  ink: "#282828"
  ink-soft: "#55505a"
  placeholder-ink: "#6e6873"
  placeholder-marker: "#8a6b73"
  marker: "#9b1536"
  marker-deep: "#790f2a"
  swipe: "#f6d5d8"
  swipe-strong: "#ec928b"
  golden: "#8a5a00"
  robot-yellow: "#ffd21f"
  team-blue: "#1f6fc4"
  team-red: "#c0352f"
  goal-mouth-red: "rgba(192, 53, 47, 0.12)"
  goal-mouth-blue: "rgba(31, 111, 196, 0.12)"
  veil-countdown: "rgba(255, 255, 255, 0.72)"
  veil-pause: "rgba(255, 255, 255, 0.4)"
typography:
  display:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "clamp(2.6rem, 6.2vw, 5.25rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  display-score:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "clamp(3.2rem, 10vw, 5rem)"
    fontWeight: 400
    lineHeight: 1
  headline:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "clamp(1.9rem, 3.6vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.05
  headline-lobby:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "clamp(2.2rem, 5vw, 3.6rem)"
    fontWeight: 400
    lineHeight: 1.05
  headline-result:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "clamp(2rem, 6vw, 3.2rem)"
    fontWeight: 400
    lineHeight: 1.05
  hud-score:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "clamp(2rem, 4vw, 2.8rem)"
    fontWeight: 400
    lineHeight: 1
  hud-timer:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "clamp(1.7rem, 3.4vw, 2.3rem)"
    fontWeight: 400
    lineHeight: 1.05
    fontFeature: "tnum"
  title:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "1.45rem"
    fontWeight: 400
    lineHeight: 1.05
  title-team:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "clamp(1.5rem, 2.4vw, 1.9rem)"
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
  code-entry:
    fontFamily: "Permanent Marker, Comic Sans MS, cursive"
    fontSize: "1.6rem"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.3em"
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
  canvas-countdown:
    fontFamily: "Permanent Marker, cursive"
    fontSize: "104px"
    fontWeight: 400
  canvas-caption:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "22px"
    fontWeight: 700
  canvas-label:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "12px"
    fontWeight: 700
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
  team-gap: "clamp(18px, 3vw, 36px)"
  result-sheet: "clamp(28px, 4vw, 44px) clamp(24px, 5vw, 64px)"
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
  button-slot:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label-compact}"
    rounded: "{rounded.pill}"
    padding: "9px 16px"
  button-slot-hover:
    backgroundColor: "{colors.swipe}"
    textColor: "{colors.ink}"
  button-slot-taken:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-soft}"
  button-slot-mine:
    textColor: "{colors.marker}"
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
  team-box:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.frame}"
    padding: "20px 22px 14px"
  slot-row:
    textColor: "{colors.ink}"
    padding: "12px 4px"
  slot-row-mine:
    backgroundColor: "{colors.swipe}"
    textColor: "{colors.ink}"
  name-modal:
    backgroundColor: "{colors.note-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.frame}"
    padding: "22px 22px 20px"
  result-sheet:
    backgroundColor: "{colors.note-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.frame}"
    padding: "{spacing.result-sheet}"
  hud:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "8px clamp(16px, 4vw, 64px) 16px"
  hud-score-blue:
    textColor: "{colors.team-blue}"
    typography: "{typography.hud-score}"
  hud-score-red:
    textColor: "{colors.team-red}"
    typography: "{typography.hud-score}"
  hud-timer:
    textColor: "{colors.ink}"
    typography: "{typography.hud-timer}"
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
  input-name:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.frame}"
    padding: "13px 16px"
  input-code:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.marker}"
    typography: "{typography.code-entry}"
    rounded: "{rounded.frame}"
    padding: "12px 16px"
  nav-link:
    textColor: "{colors.ink}"
    padding: "4px 0 10px"
  nav-link-current:
    textColor: "{colors.marker}"
---

# Design System: Hockey de Robôs

## Overview

**Creative North Star: "The Classmate's Zine"**

The whole product looks like a zine a classmate drew in marker on notebook paper: the content pages (Guia, Alunos) and every game screen, from the home menu through the lobby, the match and the result. Everything structural is a hand stroke: frames, underlines, rules, arrows, highlighter swipes and the court lines themselves are SVG or canvas paths, or CSS outlines bent by one shared displacement filter. Type does the talking in two voices. Permanent Marker is the drawn voice for headings, scores, the timer, asides and hand-written links. Montserrat is the readable voice for everything a person has to actually read. The game's own yellow robots are the cast. They point, hold signs and give tips on the pages, and they play on the paper court in the match.

The page is white ruled paper with a faint burgundy line every 32px; the arena is the warmer note paper with the same ruling, as if the court were drawn on a slip stuck into the notebook. Density stays loose on the pages and tight in the match. Panels, team boxes, notes and sheets sit slightly tilted, as if pasted in. Católica SC burgundy is the marker colour, so the institution frames the project without a corporate template. Motion is limited to drawing on the pages (strokes and swipes draw on once and stay put) plus the game's own feedback: the pill tilt and a one-shot "GOL!" pop.

**Scope.** This world governs every surface that ships: the content pages (`public/guia.html`, `public/alunos.html`, `public/alunos.js`) and all game screens (`public/index.html`: home, lobby, name modal, match HUD and canvas, result), styled by `public/zine.css` (tokens, frames, buttons, header, footer) and `public/style.css` (game-screen components on top of those tokens), with the arena drawn by `public/game.js`. The old dark arena (Orbitron/Rajdhani, dark teal) is gone. `style.css` keeps the game's legacy variable names `--blue`, `--red`, `--gold`, `--teal` and `--muted` on `:root` only because `game.js` writes inline colours with them; they resolve to team-blue, team-red, golden, marker and ink-soft. New code uses the zine names. The robots and puck keep their own illustrated drawing (PRODUCT.md principle 3); the system governs everything around them.

**Key Characteristics:**
- White notebook paper with faint burgundy ruled lines; ink marker strokes with a slight wobble.
- One shared `#rough` SVG displacement filter bends every frame outline, while the content inside stays crisp.
- Burgundy marker for headings, step numbers, links, arrows and underlines; pink highlighter behind key words and the player's own lobby slot.
- Permanent Marker headings, scores and timer over Montserrat body, with one Poppins 800 pill per region for the main action and marker hand-links for the rest.
- The game's yellow robot (`#robo` symbol, team colour via `--team`) is the only illustration character.
- The match court is drawn in the same ink on note paper, in a deterministic wobble cached once per size.
- Draw-on motion only on the pages, played once; the static default is fully drawn.

## Colors

A white-paper palette with one burgundy marker, a pink highlighter and black ink. Robot yellow and the team colours appear only as the game's own colours.

### Primary
- **Católica Marker Burgundy** (marker): headings h2, step numbers, links, hand-links, nav underlines, list markers, focus rings, the primary pill, the squiggle under section heads, panel-to-panel arrows, sparks, the roll's stars, the sheet's sign-off, the name-modal title, the room-code entry, match status lines, "GOL!", the player's own robot label in the player bar, and on the court the goal posts, the own-robot ring and the countdown caption. It is the institution's colour used as a pen.
- **Dried Marker** (marker-deep): hover state of links, hand-links and the primary pill. Nothing else.

### Secondary
- **Highlighter Pink** (swipe): the ragged highlighter swipe behind key words, the swiped `mark` on quoted UI labels and search matches, the player's own lobby slot row ("mine"), and the ghost pill and slot pill hover.
- **Strong Highlighter** (swipe-strong): text selection, and the translucent tape strips (55% alpha) that hold the TOC note and the credits sheet.

### Tertiary
- **Robot Yellow** (robot-yellow): the robots' bodies and the puck in drawings. Only there.
- **Time Azul / Time Vermelho** (team-blue, team-red): team identity, and only team identity: robot side stripes via `--team`, the lobby team dots and occupied slot names, the HUD and result scores, the winner's result title, goal lines and attack arrows in the guide drawings. In the match, team-red also marks the last 15 seconds of the timer.
- **Golden** (golden): the golden-goal state only: the "GOLDEN" timer, the draw ("Empate!") title and warning status messages. A dark ochre so it clears AA on paper.

### Arena
The court is part of the system, drawn once into an offscreen cache:
- **Arena paper** is note-paper, ruled with ruled-line every 32px (offset 31.5px so the 1px line lands crisp).
- **Court ink** is ink: a 3px wobbly boundary, a 2.5px centre line, a 78px-radius centre circle and a small centre cross.
- **Goal mouths** are 54px-deep fills in the defending team's colour at 12% (goal-mouth-red at the top, goal-mouth-blue at the bottom), each closed by an 8px wobbly stroke in the solid team colour.
- **Posts** are 7px-radius burgundy (marker) dots.
- **Veils**: veil-countdown washes the court during the countdown; veil-pause washes it during a goal pause.

### Neutral
- **Paper** (paper): the page, the HUD band and every frame fill; text on the primary pill.
- **Note Paper** (note-paper): a warm off-white for notes, asides, the TOC, the credits sheet, the name modal, the result sheet and the arena, so they read as stuck-on slips.
- **Ruled Line** (ruled-line): the notebook ruling, a repeating 1px line every 32px, on the body and on the arena.
- **Marker Ink** (ink): body text, h1, h3, team titles, the timer, every frame and doodle stroke, key-cap arrows, court lines and robot name labels.
- **Soft Ink** (ink-soft): secondary copy such as footer text, hero aside lines, captions, counts, table headers, slot role labels, free-slot names, taken slot pills, lobby hints and the player bar. It is darker than the brand grey #767676 so secondary text clears AA comfortably on paper.
- **Placeholder Ink / Placeholder Marker** (placeholder-ink, placeholder-marker): field placeholders only. Placeholder-ink sits in Montserrat fields (name finder, pilot name); placeholder-marker is the burgundy-tinted grey for the marker-set room-code entry.

### Named Rules
**The One Pen Rule.** Burgundy is the only accent pen. Headings, links, numbers, arrows and underlines share it, and no second accent hue enters the UI chrome. Golden is a game-state signal, not a pen.

**The Robots Own Yellow Rule.** Robot yellow appears only inside drawings of the game. Team blue and red mark which team something belongs to and nothing else; they never tint buttons, backgrounds or generic emphasis.

## Typography

**Display Font:** Permanent Marker (with Comic Sans MS, cursive)
**Body Font:** Montserrat 500–800 (with system-ui, sans-serif)
**Label Font:** Poppins 800 (with Montserrat, sans-serif)

**Character:** A loud hand-lettered marker over a calm geometric sans. The marker carries personality and numbers you glance at; the sans carries every sentence a person needs to understand.

All three faces are self-hosted WOFF2 in `public/fonts/` with `font-display: swap`; Permanent Marker is preloaded on every page and the game also asks `document.fonts` to load it before drawing the countdown.

### Hierarchy
- **Display** (Permanent Marker 400, clamp(2.6rem, 6.2vw, 5.25rem), 1.05): the page h1, ink colour, balanced wrap, max ~11–13ch. One per page.
- **Display Score** (Permanent Marker 400, clamp(3.2rem, 10vw, 5rem), 1): the final score on the result sheet, team-coloured digits around a soft-ink "×" at 0.45em.
- **Headline** (Permanent Marker 400, clamp(1.9rem, 3.6vw, 2.75rem), 1.05): section and rule h2 in burgundy, usually with the marker squiggle under it; also the home panel titles.
- **Headline Lobby** (Permanent Marker 400, clamp(2.2rem, 5vw, 3.6rem)): the lobby h1 "Sala XXXXX", with the room code (+0.14em tracking) under the highlighter swipe.
- **Headline Result** (Permanent Marker 400, clamp(2rem, 6vw, 3.2rem), 1.05): the result title, coloured by the winner (golden for a draw).
- **HUD Score** (Permanent Marker 400, clamp(2rem, 4vw, 2.8rem), 1): the live team scores, team-coloured.
- **HUD Timer** (Permanent Marker 400, clamp(1.7rem, 3.4vw, 2.3rem), 1.05, tabular numerals): ink at rest, team-red under 15s, golden for "GOLDEN".
- **Title** (Permanent Marker 400, 1.45rem): the TOC heading and h3 at rest; name-roll letters run larger (1.9rem).
- **Title Team** (Permanent Marker 400, clamp(1.5rem, 2.4vw, 1.9rem)): the lobby team-box titles, in ink with a 16px team-colour dot.
- **Title Panel** (Permanent Marker 400, clamp(1.4rem, 2vw, 1.7rem)): comic-panel titles in burgundy, with the step number in ink. The name modal title uses 1.7rem.
- **Sign-off** (Permanent Marker 400, 1.4rem): the bold first line of the footer, in ink.
- **Hand Note** (Permanent Marker 400, 1.2–1.35rem, 1.1–1.2): aside call-outs ("Psiu!"), the finder label, speech bubbles (the home mascot's "bora!" at 1.3rem), signs, the credits-sheet sign-off, faculty signatures (up to 2.15rem) and key caps (1rem in the lobby hint).
- **Hand Link** (Permanent Marker 400, 1.3rem, 1): the marker text link for secondary actions, including "Sair da sala".
- **Code Entry** (Permanent Marker 400, 1.6rem, 1, +0.3em, uppercase, centred): the 5-letter room-code field, in burgundy.
- **Lead** (Montserrat 500, clamp(1.1rem, 1.6vw, 1.3rem)): one-paragraph intro under the h1, max 42–52ch.
- **Body** (Montserrat 500, 17px, 1.6): all running text. Measure 68–72ch in the rules article. Emphasis and status lines in 600–700; slot names 700.
- **Body Small** (Montserrat 600, 0.95rem): the short soft-ink line beside a hero hand-link, max 30ch.
- **Nav Compact** (Montserrat 700, 0.92rem): header nav links on phones (≤640px).
- **Label** (Poppins 800, 1rem, 1, +0.01em): pill text. **Label Compact** (0.9rem) is the header pill on phones, the slot pill and the drawn "＋ CRIAR SALA" fragment.
- **Label Caps** (Poppins 800, 0.85rem, +0.06em): table column headers and the lobby slot roles (ATK / ALA / GOL), in soft ink.
- **Canvas** type: the countdown digit is Permanent Marker 104px in ink, centred 110px above the court's centre; its caption ("Partida começando…" / golden-goal note) is Montserrat 700 22px in burgundy, 130px below; robot name labels are Montserrat 700 12px in ink, 16px under the robot.

### Named Rules
**The Two Voices Rule.** Permanent Marker is for headings, signatures, hand-links, scores, the timer, codes and short asides (a few words). Anything you must read to play goes in Montserrat. Don't use the marker for body text, lists or table cells, except key caps.

## Layout

A centred container (max 1440px) with fluid side gutters (clamp(16px, 4vw, 64px)). Sections are separated by clamp(56px, 8vw, 104px) of top padding, and section heads get 28px below. The body carries a 32px ruled-line rhythm in the background; it is a texture and not a baseline grid.

- **Hero:** two columns, copy left and a robot mascot right (clamp 240–420px), collapsing to one column at 820px. The game home uses a narrower mascot column (clamp(180px, 20vw, 260px)) that shrinks to 96px beside the title at 760px.
- **Panels:** a 4-up comic strip (gap clamp(20px, 2.4vw, 34px)). It drops to 2-up at 1080px and 1-up at 560px, where the tilts are removed and the joining arrows hidden. The game home pairs two action panels (gap clamp(20px, 3vw, 40px)) that stack at 760px.
- **Reference:** a sticky TOC note (190–250px) beside a 72ch article; it stacks at 820px and the TOC stops being sticky.
- **Credits sheet:** the name roll sits on one note-paper sheet in CSS columns (3 × min 260px) with letter groups that never break across columns, closed by a right-aligned sign-off.
- **Lobby:** a top row (title and room line left; "Copiar link" pill and "Sair da sala" hand-link right) that wraps, two team boxes side by side (gap clamp(18px, 3vw, 36px)) stacking at 760px, then the start pill with its soft-ink hint, a status line and the controls hint.
- **Match:** a full-viewport column: the HUD band on top (three columns: blue score, timer and status, red score), the canvas centred in the remaining space and scaled by CSS to fit with a 20px margin (the drawing surface stays 600×800), and the player bar at the bottom.
- **Result:** one note-paper sheet centred in the viewport, max 640px, text centred.
- **Header:** wordmark left and nav plus primary pill right on one row. At 640px the wordmark text is hidden visually, the robot stands in for it, and nav and pill drop to their compact sizes. Game screens (home, lobby) carry the same header; the match and result screens have none.

## Elevation & Depth

Flat. Depth comes from the paper metaphor: frames are ink outlines on paper, notes, sheets, the name modal and the arena use a warmer paper, and pasted items are tilted (−1.5° to +1°; the credits sheet −0.4°, team boxes ∓0.5°, home panels ∓0.6°, the result sheet −0.5°; tilts are removed at ≤760px on game screens and ≤820px on the sheet). Strips of translucent pink tape hold the TOC note (92×24px, +3°) and the credits sheet (110×26px, −4°). Key caps and kbd get a heavier bottom border (4–5px) so they read as physical keys. The name modal sits over Bootstrap's backdrop at 35% opacity. On the court, overlays are white veils, never dark scrims.

### Named Rules
**The Paper Not Plastic Rule.** Depth is shown with tilt, tape, a warmer paper and a heavier bottom stroke. Never with drop shadows or blur. The ground shadows inside the robot and puck drawings belong to that artwork, not to the UI.

## Shapes

Every frame is a hand-drawn outline: a 2.6px ink border drawn on a `::before` layer behind the content and bent by the page's `#rough` filter (fractal noise, baseFrequency 0.035, displacement 3.4). The filter touches only the outline layer, so text inside stays sharp. Corners are deliberately uneven, one radius per corner, drawn from a 5–9px hand set: frames take 6px 9px 5px 8px and key caps 6px 8px 5px 7px. No frame takes a single uniform radius; uniform radii are kept for the pill (1000px), the focus ring (6px), the bare inputs and skip link (8px) and the team dot (circle). Rules and underlines are SVG squiggles (`vector-effect: non-scaling-stroke`), never straight CSS borders: an ink squiggle under the header and the HUD band, over the footer and under each faculty signature; a dashed soft squiggle between rules, under table rows, between lobby slot rows and over the player bar; a half-opacity ink squiggle above the sheet's sign-off; and a burgundy squiggle under section heads, hand-links and the current nav link. Arrows, sparks and pointers are open marker paths with round caps; the panel-to-panel arrows are burgundy 5px strokes. On the canvas the same idea holds: court lines are drawn as segmented paths with a deterministic wobble (amplitude 1.6, 1.4 on the circle, 1 on goal mouths) and round caps and joins.

### Named Rules
**The Drawn Line Rule.** Every visible line is a stroke: an SVG or canvas path, or an outline under `#rough`. An unfiltered CSS border or `hr` is a defect in this world. Focus outlines are the one exception: they stay crisp for accessibility.

**The One Filter Rule.** Each page defines `#rough` once (with `#robo`) in a hidden inline SVG, and every frame refers to it. Don't create per-component filters.

## Components

### Buttons
Hand-inked pills that tilt when touched, kept for the one main action of a region.
- **Shape:** pill (1000px), 2.6px ink outline under `#rough`, drawn on `::before` so the label stays crisp.
- **Primary:** burgundy fill, white Poppins 800 label, 14px 26px; an optional drawn arrow icon (22×14 SVG, `currentColor`). Used for "Jogar agora", "＋ Criar sala", "Entrar", "Copiar link", "Iniciar partida", "Confirmar" and "Voltar ao lobby".
- **Hover:** rotates −1.5° and lifts 2px (0.25s, ease-out-expo); fill darkens to marker-deep.
- **Disabled:** 45% opacity, no tilt, not-allowed cursor (the start and restart pills for non-hosts).
- **Focus:** global 3px burgundy outline, 4px offset, 6px radius.
- **Ghost:** paper fill and ink label; hover fills highlighter pink. Used as the Guia footer's single cross-link ("Ver quem fez"), never beside a filled pill.
- **Phone:** in the header, 10px 15px and 0.9rem, with the arrow icon hidden.

### Slot Pill
The small pill at the end of each lobby slot row: paper fill, ink Poppins 800 0.9rem, 9px 16px, a 2.4px ink outline under `#rough`. Hover fills highlighter pink. A slot taken by someone else disables it with a dashed outline and soft-ink text ("Ocupado"); the player's own slot reads "✓ Você" in burgundy.

### Hand Link
The secondary action written in marker, so the pill stays the one primary action. Permanent Marker 1.3rem in burgundy over a full-width burgundy squiggle (10px tall, 10px bottom padding), optionally followed by a drawn wobbly arrow (26×16 SVG, `currentColor`, 2.8px round stroke). Hover darkens to marker-deep. Used for "Abrir o jogo" in the Guia hero, "Como jogar" in the game footer and the "Sair da sala" button in the lobby (a `button` with no border or fill).

### Cards / Containers (Frame)
- **Corner Style:** uneven (6px 9px 5px 8px).
- **Background:** paper; note-paper for asides, the TOC, the credits sheet, the name modal and the result sheet.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 2.6px ink, displaced by `#rough`.
- **Internal Padding:** panels 22px 20px 20px; home panels 24px 26px 26px; team boxes 20px 22px 14px; asides 14px 20px; TOC 26px 22px 18px; empty state 18px 22px; sheets as in Layout.
- **Tilt:** panels alternate −0.8° / +0.9° / −0.6° / +1°; asides −1° or +0.8°; TOC −1.5°; sheet −0.4°.

### Lobby Team Box
A paper frame per team (Time Azul tilted −0.5°, Time Vermelho +0.5°) titled in ink Title Team with a 16px team-colour dot. It holds three slot rows: a soft-ink Label Caps role (ATK / ALA / GOL, 38px min width), the name in Montserrat 700 (team-coloured when occupied with ★ after the host, soft-ink "livre" when free, ellipsised), and the slot pill. Rows are 12px 4px and divided by the dashed soft squiggle. The player's own row ("mine") sits on the ragged highlighter swipe (100% × 86%).

### Name Modal
The pilot-name prompt as a small note-paper frame (22px 22px 20px) over a 35% backdrop: a burgundy 1.7rem marker title, a framed Montserrat 600 1.05rem input (13px 16px, placeholder-ink) and the "Confirmar" pill.

### Match HUD
A paper band across the top of the match, closed by an ink squiggle (8px top, 16px bottom padding, gutter sides). Scores sit at the outer edges in team-coloured HUD Score marker; the centre stacks the HUD Timer and a burgundy Montserrat 700 0.9rem status line. Below the canvas the player bar (soft-ink Montserrat 600 under a dashed soft squiggle) names the player's robot in burgundy 800.

### Goal Flash
"GOL!" in burgundy Permanent Marker (clamp(3rem, 11vw, 5rem)) on a highlighter swipe, tilted −4°, popped over the court once per goal (0.9s: scale 0.6 → 1.08 → 1, then fades). When the other team scores it reads "Gol deles…" in ink. Reduced motion cuts it to an instant show.

### Result Sheet
The final score on a note-paper sheet tilted −0.5°: the winner's title in Headline Result (team colour, or golden for "Empate!"), the score in Display Score, a soft-ink line, then the "Voltar ao lobby" pill with a soft-ink hint for non-hosts.

### Arena (canvas)
The court as a note-paper sheet, described under Colors › Arena, cached once per size. During the countdown a white veil covers it with the marker digit and burgundy caption; during a goal pause a lighter veil. The player's own robot carries a 3px burgundy ring (6px outside its radius). Robots and puck keep their illustrated drawing; the puck adds a 2px ink outline so it sits in the ink world.

### Robot Aside
A note-paper frame with a robot (72px; 56px on phones) on the left and a hand-note call-out over one or two body lines. Use it for tips and reassurance inside the reference. It never carries a rule that isn't already stated in the main text.

### Inputs / Fields
- **Style:** the input is transparent inside a frame with an 8px radius on the field itself. Montserrat 600 1.05rem for text (finder 14px 18px up to 420px wide; pilot name 13px 16px); the room code is the Code Entry style in burgundy (12px 16px). Labels are a burgundy hand note above (finder) or soft-ink Montserrat 600 (home panel); placeholders use the placeholder pair.
- **Focus:** 3px burgundy outline, 3px offset.
- **Behaviour:** the name finder filters the roll live; matches are wrapped in `mark` (highlighter swipe), and an empty result shows a robot empty-state note.

### Navigation
- **Style:** Montserrat 700 ink links, with no underline at rest; 0.92rem on phones.
- **Hover / Current:** a burgundy squiggle grows under the link from 0 to 100% (0.45s ease-out-expo). The current page also turns burgundy (`aria-current="page"`).
- **TOC:** an ordered list of 700-weight ink links on a taped note; hover turns them burgundy.

### Keys and kbd
Drawn key caps: a frame with a 4–5px bottom border. Letters are Permanent Marker glyphs; arrow keys carry an inline SVG arrow (16px, 2.6px ink round stroke) with an `aria-label` naming the key, never a text arrow character. In the strip they sit in a W/A/S/D cluster (42×44px, frame corners). Inline `kbd` (tables and the lobby controls hint) has a 2.2px stroke, 4px bottom, and 6px 8px 5px 7px corners.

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
- **Do** set anything that must be read to play in Montserrat 17px/1.6, and keep Permanent Marker for headings, scores, the timer, hand-links and short asides.
- **Do** let the game's yellow robots carry the illustration, with team colour via `--team`.
- **Do** ship the page drawn and add the hidden start state only from script (`html.js-anim`), playing draw-on once on entry.
- **Do** quote real game UI labels exactly (for example "＋ CRIAR SALA", ★ for the host), highlighted with `mark`.
- **Do** draw the court in ink on note paper with the wobbly marker stroke, goal mouths in the defending team's colour and burgundy posts, and cache it once.
- **Do** use the zine token names in new game code; the legacy `--blue`/`--red`/`--gold`/`--teal`/`--muted` aliases exist only for `game.js`'s inline colours.

### Don't:
- **Don't** use drop shadows, blur or glassy surfaces; depth is tilt, tape and paper tone.
- **Don't** draw unfiltered CSS borders or `hr` rules; use the squiggle strokes or a `#rough` outline (focus rings excepted).
- **Don't** use robot yellow or the team colours as UI accents, backgrounds or generic emphasis; team colours mark team identity only.
- **Don't** bring back the old dark arena (dark #0b0f14, teal, Orbitron/Rajdhani, glows) on any screen.
- **Don't** put two pills side by side or use a pill for a secondary action.
- **Don't** loop or replay animations, or animate anything except stroke draw-on, swipe reveal, button tilt, nav underline growth and the one-shot goal flash.
- **Don't** set body copy, lists or table cells in Permanent Marker.
- **Don't** darken the court for overlays; countdown and pauses use white veils.
