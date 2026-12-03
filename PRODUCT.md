# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally:

- **The class and its professors** at Católica SC who play the game during and after class. They need to start a match fast, find a rule mid-game, and see their names in the credits.
- **Visitors from outside the class**: evaluators, other classes and the wider Católica SC community. They arrive with no context and need to understand what the project is, who built it, and how to try it.

## Product Purpose

Hockey de Robôs is a browser-based multiplayer robot hockey game, 3 robots per team, played in rooms that a host creates and shares by code or link. It is a class project at Católica SC (2026). It exists so the class can play together and so the work can be shown as a finished, public project at https://hockey.catolica.digital.

Success: a new player goes from opening the site to playing in about a minute, and a visitor can see who built it, the course coordinator, the extension coordinator and the PAC professor.

## Positioning

A real-time game built by a university class, running publicly under the institution's domain, with rules based on RoboCore robot hockey (revised 15/01/2024). Its credibility comes from being the students' own working software, not a showcase mock-up.

## Operating Context

- Played on desktop browsers with a keyboard (W/A/S/D or arrow keys). Matches last 5 minutes, with golden goal on a tie.
- Rooms: the host creates a room, shares a 5-character code or a `?sala=CODE` link, players pick slots on the Blue or Red team, the host starts the match. Empty slots are played by the computer.
- Server in the United States (Railway); players are in Brazil, so there is ~170 ms of network latency.
- Pages are served as static files by the same Node server as the game.

## Capabilities and Constraints

- Plain HTML, CSS and vanilla JavaScript in `public/`; no build step or framework. Bootstrap 5 is loaded from a CDN by the game page.
- Existing pages: home (create/join room), lobby, game canvas, result. New pages: game guide and contributing students.
- Terminology in the UI is Brazilian Portuguese: sala, anfitrião, Time Azul, Time Vermelho, ATK/ALA/GOL (atacante, ala, goleiro), morte súbita / golden goal.
- **Open decision:** the exact course name, discipline and semester to show on the students page. Not provided yet; do not invent them.

## Brand Commitments

- Use the visual identity of Católica SC (https://catolicasc.org.br/) for the new pages, as the user explicitly requested. Observed on the site: primary burgundy `#9b1536` with a red scale (`#ec928b`, `#cd4a51`, `#c94444`, `#ab002a`, `#89111e`, `#790f2a`), ink `#282828`, grey text `#767676`, light lilac-grey grounds `#e1dfe4` and `#eeedf0`, Montserrat as the main face and Poppins for bold pill buttons.
- Institution name as written by the institution: "Católica SC".

## Evidence on Hand

- The class roster: 35 student names supplied by the professor (list updated 2026-12-03), stored in `public/data/alunos.json`. Only names are published. Enrollment numbers, birth dates and grades were supplied alongside and must never be published or stored in the repository.
- Faculty: Mauricio Henning, coordinator of the Software Engineering course (coordenador do curso de Engenharia de Software); Mirian Bernadete Bertoldi Oberziner, coordinator of the extension program (coordenadora da extensão); Luiz Almeida Junior, PAC professor (professor do PAC).
- Original game code: Lucas Heiler (GitHub `LucasHeiler24`).
- Real game screenshots can be captured from the running app. A top-down robot sprite concept generated with Meshy exists outside the repository.
- No testimonials, metrics, awards or press exist. Do not fabricate any.

## Product Principles

1. Playing beats reading: every page should get a person into a match faster, not slow them down.
2. Credit people accurately: names and roles exactly as supplied (PAC is not expanded until confirmed), no invented roles, no personal data beyond names.
3. The institution's identity frames the project. Decided 2026-12-03 (issue #10): the game home screen adopts the zine design system now (issue #9, user request), and the remaining menus (lobby, result) and the in-match scoreboard follow in issue #10, and the arena becomes light zine paper; the robots and puck keep their current drawing.
4. Everything shown must be true of the running software.

## Accessibility & Inclusion

Pages are read by a whole class on varied machines: keep text legible on projectors and laptops, ensure keyboard navigation, and meet WCAG AA contrast with the burgundy palette.
