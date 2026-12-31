# Create PDF: roadmap to "like Canva"

The 70-step detail lives in [../../CREATE_PDF_PLAN.md](../../CREATE_PDF_PLAN.md). That plan is ordered by technical dependency. This roadmap re-orders it by what makes the tool *feel* like Canva soonest, and groups it into releases that each ship on their own.

Feature-by-feature status: [FEATURES.md](FEATURES.md).

## Rules for every release

1. Browser only. No uploads, no accounts. Copy says "in your browser".
2. Screen and PDF must match, including thumbnails, preview, PNG and JPG.
3. Old saved designs keep opening. New fields get defaults and a migration (`lib/designMigrations.js`).
4. Each feature has a phone control, or a written reason it doesn't.
5. Hindi, Arabic and Hebrew text still render and export correctly after any text change.
6. One branch and PR per release. `npm test` passes and `tests/MANUAL_CHECKLIST.md` is run.
7. Read the Next.js guide in `node_modules/next/dist/docs/` before touching routing or page files.

## Adding a new element property

Touch all of these: `lib/designModel.js` (create + `cleanElement` + `resizeDesign`), `DesignRenderer.js`, `lib/designExport.js`, `DesignProperties.js` (desktop and mobile).

---

## Release A: Editing that feels fast (plan steps 15–22)

**Why first:** Every later feature is more useful once users can select, move and arrange many things at once. Most of the groundwork (selection stored as a list) is already in.

| # | Feature | Plan | Size |
|---|---|---|---|
| A1 | Copy, cut, paste, paste image from clipboard | 15 | S |
| A2 | Bring to front / send to back, drag to reorder | 16 | S |
| A3 | Ctrl+scroll zoom, space-drag pan, Enter to edit text | 17 | S |
| A4 | Multi-select: Shift+click, drag a box, move/resize/rotate/delete together | 18 | L |
| A5 | Align and distribute, equal-spacing guides | 20 | M |
| A6 | Group / ungroup | 19 | L |
| A7 | Layers panel with hide and rename | 21 | S |
| A8 | Shortcuts help | 22 | S |

**Done when:** a whole invoice row can be selected, moved and duplicated in one action.
**Risk:** groups (A6) change the flat element list. Do A1–A5 and ship before starting A6.

## Release B: Make it look designed (plan steps 28–33, 37)

| # | Feature | Plan | Size |
|---|---|---|---|
| B1 | Gradients (linear, radial) on shapes and backgrounds | 32 | M |
| B2 | Image crop, replace, flip | 28 | M |
| B3 | Picture frames (circle, rounded, star) | 29 | M |
| B4 | Shadows, outlines (blur later) | 33 | M |
| B5 | Colour tools: saved colours, hex input, eyedropper | 37 | S |
| B6 | Image adjustments and filters | 30 | M |

**Risk:** shadows and blur may need to be rasterised in the PDF. Keep the affected area small and keep text selectable.

## Release C: Content to start from (plan steps 25, 34, 35, 50–52)

| # | Feature | Plan | Size |
|---|---|---|---|
| C1 | Icon and sticker library (check each licence) | 34 | M |
| C2 | QR code element | 25 | S |
| C3 | SVG upload, sanitised | 35 | M |
| C4 | 40+ more templates, some multi-page, plus India-specific ones (biodata, GST invoice, rent receipt) | 50, 51 | L |
| C5 | Fill-in form for `[placeholders]` | 24 | S |
| C6 | One-click themes | 52 | M |

**Also good for SEO:** each template category and the QR/biodata/invoice templates can have a landing page that opens the editor with that template loaded.

## Release D: Real text (plan steps 38–42)

| # | Feature | Plan | Size |
|---|---|---|---|
| D1 | Start with a small trial of styled runs (Hindi and Arabic included) | 38 | S |
| D2 | Mixed styles in one text box | 38 | L |
| D3 | Lists, underline, strikethrough, justify | 39 | M |
| D4 | More fonts, especially Hindi | 42 | S |
| D5 | Upload your own font | 41 | M |
| D6 | Curved text | 40 | M |

**Risk:** largest change in the plan. It touches editing, measuring, PDF drawing and migration.

## Release E: Documents (plan steps 43–49, 26)

| # | Feature | Plan | Size |
|---|---|---|---|
| E1 | Clickable links | 26 | M |
| E2 | Page numbers, headers, footers | 46 | M |
| E3 | Tables | 43 | L |
| E4 | Formulas for invoice totals | 44 | M |
| E5 | Text flowing across pages | 45 | L |
| E6 | Master pages, TOC and bookmarks | 47, 48 | M |

Add a "Write a document" option to the start page when E2 ships.

## Release F: Power features (plan steps 54–58)

Bulk create from CSV, smart resize, import PDF pages as backgrounds, brand kit, draft management, version history.

## Later, only if users ask

Figma-style features (plan phase 8): rulers, frames, components, auto layout, pen tool, boolean shapes. Accessible PDFs (step 49) needs an early feasibility test.

---

## Fixes to slot in alongside (plan phase 1)

Small, high-impact; do them between releases:

- Real bleed: elements touching a page edge must extend into the bleed (step 6)
- Pixel designs default to exact size, not "Double size" (step 7)
- New items offset so they don't stack (step 8)
- "Back to my design" after download (step 9)
- Browser back button returns to the start screen (step 13)
- Check phone-photo rotation (EXIF) in exports (step 14)

## Not doing (needs a server)

Live collaboration, comments, cloud sync, accounts, share-by-link, AI generation, stock photo search. Closest browser-only options are in the main plan.

## Open decision

Browser-only is assumed. If a server is ever added, collaboration and cloud sync become possible, but accounts, hosting costs and the privacy wording all change. Decide before Release F.
