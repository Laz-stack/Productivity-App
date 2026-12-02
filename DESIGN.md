---
name: Questbound
description: A quest app for real tasks, drawn as a quiet warm-grey instrument with dot-matrix art and one signal-orange object.
colors:
  page: "#E5E4E1"
  ground: "#C9C6C1"
  ground-hi: "#D6D3CE"
  dot: "#A9A59F"
  rule: "#B5B2AC"
  ink: "#111110"
  ink-hover: "#2B2A28"
  on-ink: "#F2F0EC"
  mid: "#54514D"
  faint: "#706D69"
  signal: "#FF3D14"
  signal-ink: "#1A0600"
  pill: "#151514"
  pill-tick: "#4A4946"
  pill-label: "#A8A6A1"
typography:
  headline:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  numeral-display:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "64px"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
  numeral-card:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "42px"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
  numeral-side:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "36px"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
  title:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    letterSpacing: "-0.01em"
  card-title:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "tnum"
  row-title:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "14.5px"
    fontWeight: 600
    lineHeight: 1.25
  meta:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "12.5px"
    fontWeight: 400
  label:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
  tab-label:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "11.5px"
    fontWeight: 600
  code:
    fontFamily: "DotGothic16, Geist, monospace"
    fontSize: "12px"
    fontWeight: 400
rounded:
  chip: "4px"
  panel: "6px"
  button: "18px"
  pill: "20px"
  button-lg: "25px"
  round: "50%"
spacing:
  hair: "2px"
  tight: "6px"
  sm: "8px"
  row: "11px"
  md: "12px"
  stack: "14px"
  gutter: "16px"
components:
  button-go:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.button}"
    height: "36px"
    width: "56px"
    typography: "{typography.label}"
  button-go-hover:
    backgroundColor: "{colors.ink-hover}"
  button-go-missed:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
  button-collect:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.button-lg}"
    height: "50px"
  card-signal:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
    rounded: "{rounded.panel}"
    padding: "12px"
  card-plain:
    backgroundColor: "{colors.ground-hi}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "12px"
  chip:
    backgroundColor: "{colors.ground-hi}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
    padding: "3px 8px"
    typography: "{typography.label}"
  chip-warn:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
  xp-pill:
    backgroundColor: "{colors.pill}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.pill}"
    height: "40px"
    padding: "0 16px"
  toast:
    backgroundColor: "{colors.pill}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.pill}"
    padding: "9px 16px"
  tab-bar:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.mid}"
    typography: "{typography.tab-label}"
  tab-active:
    textColor: "{colors.ink}"
---

# Design System: Questbound

## Overview

**Creative North Star: "The Printed Instrument"**

Questbound looks like a precise piece of warm-grey hardware with its readout printed in black. The game layer (companions, the weekly boss, chest loot) does not arrive as glow, gradients or fantasy ornament; it arrives as dot-matrix renders sitting on a printed dot grid, and as one signal-orange object that marks what needs the owner right now. Everything else is grey, black and quiet.

Density is a phone's: a 16px gutter, a 14px vertical stack, flat panels a step lighter than the ground, and hairline rules between list rows. Hierarchy comes from scale and from a two-tone voice: a black first line and a grey second line in headings, a black value and a grey denominator in numerals. Motion is small and earned: dots resolve into a picture, a stat ticks up, a toast rises and fades.

The rejected default is the glowing purple fantasy-gacha screen (the discarded `questbound.html` look). The world takes its cues from the user's pinned reference (`frames/pair.png`): grey ground, dot-grid art, split numerals, a single orange card, a dark ruler pill.

**Key Characteristics:**
- Warm grey ground with a printed dot grid that bleeds edge to edge behind the art.
- Companions, boss and loot rendered as ink dots on that grid, never as illustrations or photos.
- Black/grey two-tone headings and split numerals in Geist.
- One signal-orange-red object per view for what needs attention.
- Flat panels with small radii; no shadows inside the app.
- A dark ruler pill carries XP above standard bottom tabs.

## Colors

A near-monochrome warm grey scale with one hot orange-red reserved for urgency.

### Primary
- **Signal Orange** (`signal`): the boss card, the missed quest's Redo button, the Fatigue chip, today's circled day in a stat row, the tab badge count, and the "now" hairline in a ruler. Always a filled shape carrying Signal Ink text.
- **Signal Ink** (`signal-ink`): text and numerals that sit on Signal Orange (5.5:1).

### Neutral
- **Page Fog** (`page`): the surface outside the phone (presentation stage only).
- **Warm Ground** (`ground`): the app's base, the dock, sheets, and the cell colour the dot renderer paints behind each dot.
- **Raised Ground** (`ground-hi`): flat panels one step lighter than the ground: plain cards, stat rows, rulers, chips, bag tiles, portrait wells.
- **Grid Dot** (`dot`): the 1.2px printed dots of the field and the thin scrollbar thumb.
- **Hairline** (`rule`): 1px rules above and between list rows; the "gone" segments of a ruler.
- **Ink** (`ink`): primary text, first lines, numeral values, the dark buttons, the dot art itself, active tab and its dot.
- **Ink Hover** (`ink-hover`): Go button hover.
- **Paper on Ink** (`on-ink`): text on any ink or pill surface.
- **Mid Grey** (`mid`): meta lines, roles, stat codes, inactive tabs, secondary links (4.6:1 on ground).
- **Faint Grey** (`faint`): heading second lines and numeral denominators. Set to #706D69 so it reaches 3:1 on Warm Ground; use it only at display sizes.
- **Pill Black** (`pill`), **Pill Tick** (`pill-tick`), **Pill Label** (`pill-label`): the XP ruler pill and toasts, its unfilled ticks, and its dot-font level label.

### Named Rules
**The One Signal Rule.** Each view carries one dominant signal-orange object (the boss card on Quests, the Sat circle and win card on Boss). Smaller signal marks (badge, chip, Redo) only point at the same urgency. Orange never decorates.

**The Fill-Not-Font Rule.** Signal Orange is a fill with Signal Ink on it. Orange text on grey ground reads at 2.1:1 and is not part of the system. Where a signal state must be text on the ground (Fatigue, missed quests, SSR label), use Signal Text #A12000 (about 4.7:1).

**The Two-Tone Rule.** Grey never replaces black for something the owner must act on; it repeats, qualifies or denominates what the black part already says.

## Typography

**Display Font:** Geist (with Helvetica Neue, Arial)
**Body Font:** Geist
**Label/Mono Font:** DotGothic16 (with Geist, monospace)

**Character:** A tight neo-grotesk set bold and slightly negative-tracked for headings, medium-weight for large tabular numerals; a dot-matrix face appears only in tiny code labels, echoing the dot art.

### Hierarchy
- **Numeral Display** (500, 64px, 0.9, -0.04em, tabular): HP and boss HP. Value in Ink, denominator in Faint, 2px apart.
- **Numeral Card / Side** (500, 42px / 36px): numerals inside the signal card and the right-hand Level readout.
- **Headline** (700, 30px, 1.04, -0.025em): screen and sheet titles, always two lines: name in Ink, context in Faint.
- **Title** (700, 17px, -0.01em): list headers ("Today", "Quests that hit it"), paired with a right-aligned Mid meta.
- **Card Title** (700, 15px, 1.15): card headings; Party names run 700 16px.
- **Body** (400, 15px, 1.45): base text; companion speech runs 13.5px/1.35 inside cards.
- **Row Title** (600, 14.5px, 1.25): quest names.
- **Meta** (400, 12.5px): row metadata in Mid, with key facts lifted to Ink 600.
- **Label** (600, 12px): chips, tags, underlined text links; tabs at 11.5px.
- **Code** (DotGothic16, 12-13px): stat codes on quest rows, rarity on loot, the LV label in the pill.

### Named Rules
**The Split Numeral Rule.** Large numbers are value plus denominator or unit, the value in Ink and the rest in a quieter tone, never a separate label stacked above.

**The Dot Font Stays Small Rule.** DotGothic16 is for 12-13px codes only. Headings and numerals are always Geist.

## Layout

A single phone column: 16px side gutter, 8px top, 14px gap between stacked blocks. Dot fields break the gutter with -16px margins so the grid runs edge to edge (150px tall on Quests, 250px on Boss, flexing to fill a sheet). The two-card row bleeds 6px beyond the gutter with a 6px gap, mirroring the reference's paired cards. Lists are full-width rows with 11px vertical padding and a three-column grid: a 36px code column, the text, and the action. Stat rows split into five equal columns.

The dock is fixed below the scroll: the 40px XP pill, then four equal tabs (46px min height). Safe-area insets pad the dock bottom and stage sides.

Responsive: the app is one column, max 480px wide. Below 560px it fills the viewport edge to edge on Warm Ground. From 560px up it sits centred on the paler Page colour, up to 900px tall, with 28px corners.

## Elevation & Depth

Flat. Depth inside the app comes only from tone: Raised Ground panels on Warm Ground, Ink and Pill surfaces as the darkest layer. The only shadow is on the app panel on wide screens (`0 24px 50px -24px #0005`), and it disappears at phone width. Sheets and toasts sit above content by z-order and solid fill, not shadow.

### Named Rules
**The Tone-Not-Shadow Rule.** A surface rises by getting lighter (Ground to Raised Ground) or darker (Ink, Pill). No box-shadows inside the screen.

## Shapes

Small, quiet corners on anything flat: 6px panels and tiles, 4px chips and tags. Anything you press to act is a full capsule (36px Go at 18px radius, 50px Collect at 25px, the 40px pill at 20px). Circles mark today or a selection (54px signal circle in a stat row, 5px dot over the active tab). Ruler segments are 1px-rounded bars. Dots in the art are true circles whose radius scales with darkness.

## Components

### Buttons
Dark, round, decisive.
- **Shape:** capsule (18px radius at 36px height; 25px at 50px).
- **Go:** Ink fill, Paper-on-Ink 600 13px label, 56px minimum width; hover to Ink Hover, press scales to 0.95.
- **Redo (missed):** same capsule in Signal Orange with Signal Ink.
- **Done:** transparent with a 1px Grid Dot border and Mid text, row at 50% opacity with the title struck through.
- **Collect:** full-width 50px Ink capsule at the bottom of a sheet.
- **Text link:** 600 12-13px, underlined with a 3px offset (Change companion, Reset demo).
- **Focus:** 2px Signal Orange outline, 2px offset, on every control.

### Chips
- **Style:** Raised Ground, 4px radius, 3px 8px padding, 600 12px.
- **Warn:** Signal fill with Signal Ink, used for an active debuff.
- **Tag (Party):** same shape; selected state flips to Ink with Paper on Ink.

### Cards / Containers
- **Corner Style:** 6px.
- **Signal card:** the one urgent object (boss); Signal fill, Signal Ink title, split numeral at 42px with the unit in a quieter tone (the shipped 55% white unit is too faint on orange and is not part of the system).
- **Plain card:** Raised Ground beside it, carrying the companion's name, role in Mid, and their line.
- **Internal Padding:** 12px; 150px minimum height, content pushed to top and bottom.
- **Bag tile:** Raised Ground, 6px radius, dot-rendered gem, rarity in dot font over the name.

### Navigation
- **Tabs:** four equal standard bottom tabs, 22px line icons (2px stroke, inline SVG) over a 600 11.5px label. Inactive Mid, active Ink with a 5px Ink dot above the icon. A Signal badge counts open boss quests.
- **XP pill:** see signature components.

### Lists
- 1px Hairline above the list and under each row; no cards, no fills. Code column in DotGothic16 Mid; title 600 Ink; meta Mid with "hits boss" lifted to Ink 600.

### Dot Field (signature)
A canvas grid of 1.2px Grid Dot points on a 4-7px cell. Subjects (companions, boss, gems) are greyscale SVGs sampled into the grid; darker cells draw larger Ink dots (radius up to half a cell), lighter mid-tones are ordered-dithered with a 4x4 Bayer matrix, and pure signal-red source pixels survive as Signal dots. On entry the dots resolve in random order over 700-1100ms with an ease-out cubic; reduced motion draws them at once.

### XP Ruler Pill (signature)
A 40px Pill Black capsule pinned above the tabs: the level in dot font, 40 tick bars (filled ticks Paper on Ink, empty ticks Pill Tick, every tenth tick double height), and the XP count in 600 13px. Toasts reuse the same capsule.

### Ruler Bars
A Raised Ground panel of thin Ink bars; spent bars turn Hairline grey, and a 2px Signal hairline marks the current position. Used for boss HP (48 bars) and chest luck (10 bars).

### Stat Row
Five equal columns on Raised Ground: value 600 17px Ink over a 12px Mid code. The active cell becomes a 54px Signal circle; a gained stat ticks up 4px once.

## Do's and Don'ts

### Do:
- **Do** render every character, boss and item as dots on the printed grid, using the dot renderer and greyscale source art.
- **Do** keep exactly one dominant Signal Orange object per view, as a filled shape with Signal Ink on it.
- **Do** write headings as two lines, Ink then Faint, and numerals as Ink value plus quieter denominator.
- **Do** separate list rows with 1px Hairline rules rather than cards.
- **Do** keep panels flat at 6px and actions as Ink capsules.
- **Do** honour `prefers-reduced-motion` by drawing dot art instantly and dropping ticks and toasts' motion.

### Don't:
- **Don't** bring back the glowing purple fantasy-gacha look: no gradients, glows or ornamental frames.
- **Don't** add shadows inside the app screen; depth is tonal.
- **Don't** set text in Signal Orange on the grey ground; orange is a fill.
- **Don't** use DotGothic16 above 13px or for headings and numerals.
- **Don't** add a second accent colour; rarity and state use tone, the dot font and the one signal.
