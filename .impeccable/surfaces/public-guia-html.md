---
version: 1
slug: "public-guia-html"
primary_target: "public/guia.html"
related_targets: ["public/alunos.html"]
---

# Guia do jogo e Alunos que contribuíram

Scope: two Read-mode pages served next to the game, `public/guia.html` (primary) and `public/alunos.html`. Visitor mode: Read.

Audience and job: the class and its professors who need to start a match fast and find a rule; outside visitors (evaluators, other classes, Católica SC community) who need to understand the project and see who built it. Equal weight.

Action: open the game ("Jogar agora" → `/`). Proof/content: real game flow, real rules from the running server, the 35 student names supplied by the professor, Mirian Bernadete Bertoldi Oberziner (coordenadora da extensão) and Luiz Almeida Junior (professor do PAC), code base by Lucas Heiler. Constraints: Católica SC palette and Montserrat/Poppins are binding; no personal data beyond names; course/discipline/semester still unknown and must not be invented.

## Direction contract

THESIS: The guide is a classmate's zine: the game's own yellow robots draw the way in with marker, panel by panel. It refuses the help-center arrangement of sidebar, title and numbered list.

OWN-WORLD: White notebook paper with faint ruled lines. Ink is #282828 marker strokes with a slight wobble, drawn as SVG. Católica burgundy #9b1536 is the marker colour for headings, step numbers, links and underlines. Pink highlighter #f6d5d8 and #ec928b swipes sit behind key words. Robot yellow #ffd21f appears only on the robots. Display face is Permanent Marker, body is Montserrat 17px and buttons are Poppins 800 pills. Boxes have uneven radii and a 2.5px ink border.

STORY: In four panels the visitor learns link → room → position → play. They then check any rule in the reference below and press "Jogar agora". On the students page they see the whole class signed as the zine's credits, find their own name, and see the extension coordinator, the PAC professor and the code base author.

FIRST VIEWPORT: The header holds the marker wordmark with a mini robot, the Guia and Alunos links (labelled "Como jogar" and "Quem fez" in the build, matching the game home links: cited adaptation), and a burgundy "Jogar agora" pill on the right (the primary action). The left column carries the h1 "Como jogar em 1 minuto" at ~84px with a pink swipe under "jogar", plus a one-line lead. A large robot mascot on the right points at the panels. Below, four equal hand-boxed panels each hold a marker title and a drawn UI fragment: the Criar sala button, the code KWGTS, the slot grid and the W A S D keys. Doodled arrows join the panels.

FORM: catalog challenger hand-drawn-zine-explainer (competitive; chosen by the user over the assigned and pick cards). seed:1a40f3ed2b192e08. Signature interaction: doodle arrows draw on as they scroll into view (stroke-dashoffset). Highlighter swipes run once on headings. Reduced motion renders everything already drawn. On the students page, "Ache seu nome" filters the class and swipes the match.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Open

- Course, discipline and semester names (user to supply).
