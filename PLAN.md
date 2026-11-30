# Portfolio redesign plan

## Goal

Turn Johnathan Dawber’s portfolio into an interactive star atlas. Every published project has a distinct planet, a preview, and a shareable project page. The opening view introduces Johnathan and immediately shows named worlds, with Voxaga featured. The visitor can select a planet or go directly to All work.

## Current repository

The React, TypeScript, and Vite app is a single scrolling page. `src/components/Hero.tsx` and `About.tsx` establish the current introduction. `ProjectsCarousel.tsx` holds the six project records and their media. `BackgroundFX.tsx` renders a fixed, pointer-disabled Three.js scene whose two planets have no connection to the project data. `vite.config.ts` sets the GitHub Pages base to `/portfolio/`.

## 1. Establish the visual direction

- Open inside the atlas. Put Johnathan’s name, one concrete sentence about his work, and a featured project in the first view. Make All work, About, and Contact easy to find.
- Use astronomical atlases as the visual reference. Try Instrument Serif for display text and a quiet sans serif for body and interface text. Start with near-black and warm off-white. Give each world its own palette, surface, and silhouette.
- Remove the animated job-title treatment, decorative coordinates, competing glows, and placeholder portrait. Replace the long skills grid with a concise bio. Use verified contact and social links.
- Keep project pages editorial and readable. Lead with the strongest project image or video, followed by a plain description and the relevant project links.

### Design direction (decided)

Engraved planets in the original cosmic palette: midnight and nebula blues, violet and lilac, and a sunset orange. Uniqueness comes from the drawing (worlds rendered as line engravings) and from layouts that are not the generic template.

**Tokens**

| Token | Value | Use |
| --- | --- | --- |
| `ink-0` | `#0B1026` | Midnight background, planet fill |
| `ink-1` | `#151A37` | Nebula, raised surfaces |
| `paper` | `#F6EFF0` | Text, rims |
| `paper-dim` | `#A9A3C9` | Secondary text |
| `rule` | `rgba(196,181,253,0.2)` | Hairlines, orbits |
| `sun` | `#FB923C` | Horizon line, featured marks, hover |
| `violet` | `#7C3AED` / `#A78BFA` | Glows, orbit paths |
| World accents | Voxaga `#FB923C`, Embedding Lab `#A78BFA`, Baldwin `#FB7185`, Mandry AI `#8B5CF6`, PollWherever `#FDBA74`, WeFit `#C084FC` | Line work and plate numbers |

- Type: Bodoni Moda (display, with optical sizing so large settings get engraved hairlines) and Schibsted Grotesk (body and interface). Small-caps sans only for interface controls, never as a label above a heading.
- Entries have two tiers only: an italic Bodoni numeral in the world's colour set inline with the roman name ("I. Voxaga"), then one sentence that ends with the tech ("… React, Three.js and Django."). The featured world is marked by size, not a tag.
- Shape: radius 0, 1px hairlines, no box shadows. Glows are soft radial light in the sky only, never on text or cards.
- Motion: camera eases only. No looping UI animation. Reduced motion removes the camera move.
- Planets: a shader turns lighting into line width. Each world has its own pattern (bands and rings, stipple, contours, meridians, cross-hatch, hatching). Project headers use the same shader; the SVG glyph is the fallback and the small-size version.

**Layouts**

- Atlas: the name is the horizon, set huge and cropped by the bottom edge, with the sunset rising behind it and the worlds in the sky. One short line and an All work link sit on the horizon. No hero block and no button row.
- All work: the worlds sit on one dotted orbit that sweeps across the page, each with its name and summary hanging off it.
- Project page: the world is the header, drawn large and cropped by the right edge, with the name across its foot. The summary is the body's opening line.
- About: opens with a statement, not a label and a name.

**Banned patterns**

Instrument Serif and other current trend faces, the eyebrow-label + big heading + subheading + button-row hero, uniform card grids and stacked bordered rows, gradient text, text glows, glass cards, pill badges with sparkle icons, icons beside every heading, animated job titles, fake HUD readouts, scanlines and corner brackets, unverified stats, skill-chip walls, code-file labels, "I don't just X, I Y" copy, scroll indicators, cursor trails, smooth-scroll hijacking.

**Copy voice**: first person, plain, specific. Say what a thing does and what Johnathan did on it.

## 2. Prototype one complete journey

Build the Voxaga path first in the existing React/Vite app. Show a labeled planet in the atlas, support selection by pointer, touch, and keyboard, focus the camera on selection, and reveal a project preview. The preview should open a shareable case-study page. Back should return to the atlas without replaying the opening.

Borrow Voxaga’s continuity across views. Its sign-in chamber and Sanctum share a mounted scene, and its home scene uses selectable shards that lead to previews or destinations. Use that sequence as the interaction reference. [Voxaga home](https://github.com/JPD18/voxaga/blob/master/frontend/src/pages/Home.jsx) · [Shared Sanctum scene](https://github.com/JPD18/voxaga/blob/master/frontend/src/components/SanctumLayout.jsx)

Try Vercel Labs’ `vgpu` for one effect that needs it, such as planet lighting or atmosphere. Compare the result with the existing Three.js approach on desktop and mobile before selecting the renderer. Voxaga’s reviewed landing and Sanctum scenes use Three.js WebGL. The Vercel examples provide the WebGPU rendering reference. [Optimized Black Hole](https://vgpu.sh/examples/optimized-black-hole) · [Earth](https://vgpu.sh/examples/earth)

## 3. Build out the atlas and pages

- Use one typed project record to drive each planet, preview, work-index entry, and project page. Include a stable slug, name, summary, media, links, and planet appearance. Support optional case-study details such as role, decisions, and outcomes.
- Keep the labels, selection controls, previews, and links in HTML. Use a static composition or the All work index when the canvas is unavailable. With reduced motion, select a project and show its preview immediately.
- Make All work a complete, scannable project index. Keep the opening composition focused on a few worlds as the collection grows.
- Make project URLs open directly and survive refresh under the GitHub Pages base path. Verify browser Back and Forward and asset paths in the production build.
- Load the GPU scene and large media separately from the first view. Use a poster and click-to-play playback for Voxaga. Replace the roughly 103 MB trailer with suitable current media.

## 4. Prepare the launch content

| Project | Treatment |
| --- | --- |
| Voxaga | Feature it on arrival. Update the puzzle-game copy to reflect natural-language spell duels, the Spell Factory, and playable 3D dimensions. Show the current player experience and explain how spell intent turns into game mechanics. Verify Johnathan’s role and any outcome claims. Use media from the current build. |
| Holly AI | Include it in the redesigned lineup. Obtain its summary, Johnathan’s role, approved media, and links before publishing its entry. Use that material to inform its planet appearance. |
| Embedding Lab, Baldwin, Mandry AI, PollWherever, and WeFit | Carry over the existing descriptions, media, and links. Give each project a planet and project page with a layout that fits its current material. |
| Future projects | Add through the same project records after the redesign. |

[Voxaga repository and current project description](https://github.com/JPD18/voxaga/blob/master/README.md)

## Acceptance criteria

- The first view explains whose portfolio this is and makes a named project visibly selectable.
- A visitor can select Voxaga, read its preview, and open its case study on desktop and mobile. The same path works with a keyboard and with reduced motion enabled.
- Every published project is reachable from All work when WebGPU or the canvas is unavailable. A project page can be linked, opened directly, and refreshed under `/portfolio/`.
- Voxaga reflects the current game. Holly AI uses supplied material. The five other projects retain their existing content and links.
- A new project can be added without editing navigation or camera logic.
- The production build succeeds. Check desktop and mobile layouts, keyboard focus, browser history, fallback behavior, and asset loading on a production-style preview.
