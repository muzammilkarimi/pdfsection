# Create PDF: Canva feature inventory

What Canva offers, what Create PDF has today, and where each gap sits in the plan.
Checked against the code on 2026-11-12 (branch `edit-pdf-phase-1`).

**Status key:** ✅ have it · 🟡 partly · ❌ missing · 🚫 needs a server, out of scope.
**Plan** column = step number in [../../CREATE_PDF_PLAN.md](../../CREATE_PDF_PLAN.md).
**Value** = how much a typical Canva user would miss it (H / M / L).

---

## 1. Start and templates

| Canva feature | Status | Value | Plan | Notes |
|---|---|---|---|---|
| Page size presets | ✅ | H | | A4, Letter, A3, Square, A4 landscape, plus custom size and units |
| Templates gallery | 🟡 | H | 50, 51 | 9 templates in 8 categories (`lib/designTemplates.js`). Canva has thousands |
| Template search and category filter | 🟡 | M | 50 | Categories exist; check search |
| Multi-page templates | ❌ | M | 50 | All templates are one page |
| Fill-in form for `[placeholders]` | ❌ | M | 24 | |
| One-click colour/font themes | ❌ | M | 52 | |
| Brand kit (logo, colours, fonts) | ❌ | M | 53 | Browser storage + export/import |
| Open saved drafts | ✅ | H | 57 | Autosave in IndexedDB; no rename or folders yet |

## 2. Text

| Canva feature | Status | Value | Plan | Notes |
|---|---|---|---|---|
| Add heading, subheading, body | ✅ | H | | |
| Font list with search | ✅ | H | 42 | Only 8 fonts plus Noto fallbacks for Hindi, Arabic, Hebrew |
| Font combinations | ✅ | M | | 4 presets |
| Size, colour, bold, italic, align | ✅ | H | | |
| Line height, letter spacing | ✅ | M | | |
| Mixed styles inside one box | ❌ | H | 38 | One style per box today. The biggest text gap |
| Bullet and numbered lists | ❌ | H | 39 | |
| Underline, strikethrough, justify | ❌ | M | 39 | |
| Upload your own font | ❌ | M | 41 | |
| Curved text, text effects | ❌ | L | 40 | |
| Hindi / Arabic / RTL text | ✅ | H | | A real strength; protect it in every text change |
| Text links | ❌ | M | 26 | |

## 3. Shapes, graphics and images

| Canva feature | Status | Value | Plan | Notes |
|---|---|---|---|---|
| Basic shapes | ✅ | H | | Square, rounded, circle, triangle, star, arrow, line |
| Fill, stroke, corner radius | ✅ | H | | |
| Opacity | ✅ | H | | |
| Upload images (PNG/JPG/WebP/GIF) | ✅ | H | | Converted to PNG/JPG on load |
| Image as page background | ✅ | M | | |
| Crop an image | ❌ | H | 28 | Centre-cropped only |
| Replace image, keep position | ❌ | M | 28 | |
| Flip horizontal / vertical | ❌ | M | 28 | |
| Picture frames (circle, star) | ❌ | H | 29 | Needed for resume photos |
| Image filters and adjustments | ❌ | M | 30 | |
| Background remover | ❌ | M | 31 | Model runs in browser |
| Gradients | ❌ | H | 32 | |
| Shadow, blur, outline effects | ❌ | M | 33 | |
| Icons and stickers library | ❌ | H | 34 | Bundled and openly licensed only |
| SVG upload | ❌ | M | 35 | Must be sanitised |
| Charts | ❌ | M | 36 | |
| QR code | ❌ | M | 25 | Also an SEO opportunity |
| Stock photo search | 🚫 | | | Would call a third party, breaks the privacy promise |
| AI image generation | 🚫 | | | Server needed |

## 4. Selecting and arranging

| Canva feature | Status | Value | Plan | Notes |
|---|---|---|---|---|
| Drag, resize, rotate | ✅ | H | | |
| Snap guides to page and elements | ✅ | H | | |
| Arrow-key nudge (Shift = 10) | ✅ | M | | |
| Duplicate, delete, lock | ✅ | H | | |
| Bring forward / send backward | ✅ | H | 16 | Add front/back and drag to reorder |
| Undo / redo | ✅ | H | | |
| Multi-select (Shift+click, drag box) | 🟡 | H | 18 | Selection is a list of ids; no UI to select several yet |
| Copy, cut, paste (also images, across pages) | ❌ | H | 15 | |
| Group / ungroup | ❌ | H | 19 | Flat element list today |
| Align and distribute | ❌ | H | 20 | |
| Layers panel (hide, rename) | ❌ | M | 21 | |
| Rulers and guides, grids | ❌ | L | 59 | |
| Keyboard shortcuts help | ❌ | L | 22 | |

## 5. Pages and documents

| Canva feature | Status | Value | Plan | Notes |
|---|---|---|---|---|
| Add, duplicate, delete, reorder pages | ✅ | H | | |
| Page background colour | ✅ | H | | |
| Resize design to a new size | 🟡 | M | 12, 55 | Scales only; no smart re-layout |
| Zoom to fit, zoom in/out | ✅ | H | 17 | Add Ctrl+scroll and space-drag pan |
| Page numbers, headers, footers | ❌ | H | 46 | Document mode |
| Tables | ❌ | H | 43 | Needed for invoices |
| Text flowing across pages | ❌ | M | 45 | |
| Master pages | ❌ | L | 47 | |
| Table of contents, bookmarks | ❌ | L | 48 | |
| Bulk create from CSV | ❌ | M | 54 | `exceljs` already installed |

## 6. Export and sharing

| Canva feature | Status | Value | Plan | Notes |
|---|---|---|---|---|
| Download PDF (real text, vector shapes) | ✅ | H | | Selectable text option |
| PNG / JPG, page range, DPI | ✅ | H | | |
| Print: bleed and crop marks | 🟡 | M | 6 | Bleed only extends page colour, not elements |
| Preview before download | ✅ | M | | |
| Save editable copy (design file) | ✅ | M | | |
| Export a selection only | ❌ | L | 27 | |
| Check before download (warnings) | ❌ | M | 23 | |
| Clickable links in the PDF | ❌ | M | 26 | |
| Accessible (tagged) PDF | ❌ | L | 49 | Hard with pdf-lib |
| Share by link, collaboration, comments | 🚫 | | | Server needed. Closest: share the design file |
| Cloud sync, accounts | 🚫 | | | Server needed |

## 7. Phone and polish

| Canva feature | Status | Value | Plan | Notes |
|---|---|---|---|---|
| Works on a phone | 🟡 | H | 67, 70 | Pinch zoom, touch page reorder still missing |
| Autosave | ✅ | H | | |
| Version history | ❌ | L | 58 | |
| Keyboard / screen-reader use | ❌ | L | 68 | |

---

## Reading the table

- **High-value gaps (❌ or 🟡 with H):** mixed text styles, lists, multi-select UI, copy/paste, group, align, crop, picture frames, gradients, icons, tables, page numbers, more templates.
- **Strengths to protect:** multilingual text, real PDF output, snapping, autosave, browser-only privacy.
