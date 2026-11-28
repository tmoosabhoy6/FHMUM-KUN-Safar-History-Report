---
name: Kun Safar History
description: Trips to Karbala and Najaf for any ITS, and the FHMUM arrivals report, read from NKERP.
colors:
  white: "#FFFFFF"
  wash: "#F6F4F8"
  wash-deep: "#ECE9F0"
  line: "#E4E0E9"
  edge: "#8F889A"
  ink: "#221C26"
  ink-soft: "#5A5362"
  ink-faint: "#6F6878"
  gold-thread: "#B98A2C"
  gold-deep: "#84600F"
  gold-tint: "#FBF3DC"
  gold-line: "#E4CD95"
  rose: "#BE2459"
  rose-deep: "#8C1440"
  rose-tint: "#FCE5ED"
  red: "#B3261E"
  red-tint: "#FCEBEA"
  ok: "#1E7A4F"
typography:
  title:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "16.5px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  section:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "12.5px"
    fontWeight: 500
    lineHeight: 1.3
rounded:
  tile: "6px"
  control: "8px"
  block: "10px"
  group: "12px"
  sheet: "14px"
  dialog: "16px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "20px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    height: "38px"
    padding: "0 16px"
  button-primary-hover:
    backgroundColor: "#3A3041"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "38px"
    padding: "0 16px"
  button-secondary-hover:
    backgroundColor: "{colors.wash}"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "38px"
    padding: "0 10px"
  sheet:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.sheet}"
  chip:
    backgroundColor: "{colors.wash-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "34px"
  chip-found:
    backgroundColor: "{colors.gold-tint}"
  chip-missing:
    backgroundColor: "{colors.red-tint}"
    textColor: "{colors.red}"
  year-tile-visited:
    backgroundColor: "{colors.rose}"
    textColor: "{colors.white}"
    rounded: "5px"
    height: "22px"
  count-tile:
    backgroundColor: "{colors.rose-tint}"
    textColor: "{colors.rose-deep}"
    rounded: "{rounded.block}"
---

# Design System: Kun Safar History

## Overview

**Creative North Star: "White and gold thread"**

The look comes from white libas and the gold-thread topi: a bright white working surface, plum-black ink, and one fine gold crochet band as the only ornament. Colour is saved for meaning. Rose is a visit to Iraq: a filled rose tile is a year someone went, an outlined rose tile or tag is a trip booked ahead, and the count sits on rose tint. Red is reserved for an ITS that NKERP does not have. The same system is shared by Ziyarat quotes, its marketing copy and Kun Safar History, so the three read as one FHMUM toolset.

This is a working tool for office staff at a desk. Controls are the standard ones (boxed inputs, tick chips, buttons, tabs, tables, dialogs); the world contributes type, palette, density and one signature move, the year band. It replaced a teal-and-eight-point-star look; that look is not to be brought back.

**Key Characteristics:**
- White sheets on a faint violet-grey wash; never cream.
- One gold band, once per screen, as the hem of the top bar.
- Colour means something every time it appears.
- One typeface, Figtree, with tabular figures wherever numbers line up.
- Ink-filled primary buttons; selection is drawn in ink, never in a colour.

## Colors

A white ground, a plum-black ink, a gold thread, and rida colours that each carry one meaning.

### Primary
- **Ink** (#221C26): text, primary buttons, checked tick boxes, focused input borders.
- **Gold thread** (#B98A2C): the hem band, the mark, progress and saving indicators. Never used for text.
- **Gold deep** (#84600F): focus rings, the caret, gold text on white or gold tint.
- **Gold tint** (#FBF3DC) with **gold line** (#E4CD95): the grand-total row only. Selection is never gold: ticked, current and found states use an ink border on white, because a cream fill reads as Cairo's saffron.

### Secondary
- **Rose** (#BE2459, deep #8C1440, tint #FCE5ED): a visit to Iraq. Filled year tiles, the count tile, and, as a 1.5px outline, anything booked ahead.

### Neutral
- **White** (#FFFFFF): sheets, inputs, the top bar.
- **Wash** (#F6F4F8): the page behind the sheets, table headers, inset groups.
- **Wash deep** (#ECE9F0): hover fills, empty tiles, the tab track.
- **Line** (#E4E0E9): hairlines between rows and sections.
- **Edge** (#8F889A): input, chip and secondary-button borders (3.5:1 on white).
- **Ink soft** (#5A5362) and **ink faint** (#6F6878): secondary text and placeholders; both pass 4.5:1 on white and on wash.
- **Red** (#B3261E) on **red tint** (#FCEBEA): errors and "not found" only.

### Named Rules
**The Meaning Rule.** A rida colour appears only where its meaning is true. Filled rose is a completed visit, outlined rose is booked ahead, gold tint is found or first visit, red is not found.
**The One Band Rule.** The gold crochet band (a chain of linked loops with a picot between each) is drawn once per screen, under the top bar. Elsewhere gold is a 1px line, a hairline between price groups, or the grand-total tint.
**The Ink Selection Rule.** What is ticked, current or found gets an ink border on white (2px effective), never a colour fill.
**The No Grey-on-Colour Rule.** Text on a tinted field uses that hue's deep shade, not grey.

## Typography

**Display Font:** Figtree (with system-ui, -apple-system, Segoe UI, Roboto)
**Body Font:** Figtree
**Label/Mono Font:** none; figures use Figtree's tabular numerals.

**Character:** One round, even, open sans for everything, chosen because it carries the rupee sign and true tabular figures. Hierarchy comes from weight (400, 500, 600, 700) and a tight fixed scale, not from a second face.

### Hierarchy
- **Title** (700, 16.5px, 1.2, -0.01em): the app name in the top bar.
- **Headline** (700, 20px, 1.2, -0.015em): the results count, day headings in the arrivals report, tour numbers.
- **Section** (700, 17px, 1.3): section headings inside a sheet.
- **Body** (400, 15px, 1.5): field values and running text; helper text is capped near 62 to 70 characters.
- **Small** (400 to 600, 13 to 13.5px): helper lines, fact details, table cells.
- **Label** (500 to 600, 12.5px): field labels and column headings, in sentence case. Nothing smaller than 11.5px, and that only on tiles.

### Named Rules
**The Tabular Rule.** Any column of money, dates or counts sets `font-variant-numeric: tabular-nums`.
**The Sentence Case Rule.** Labels are sentence case, never tracked capitals.

## Layout

One column, capped at 1200px: a composer sheet, then results. The ITS results are a ledger with a header row and fixed columns (count, name, most recent trip, booked next, year band, trips button) so the bands line up down the page. Below 1100px the header row goes and each cell carries its own label; below 700px the tabs move under the app name and controls grow to 44px.

The arrivals report groups tours under a day heading; each tour is a sheet with a wash header (tour number, flights, reference) and a fixed-layout table whose column widths are the same in every tour, so names and counts line up down the page. Below 700px each person becomes a small block instead of a table row.

Spacing steps are 4, 8, 12, 20 and 28px. Sections inside a sheet are separated by a hairline and 26 to 28px of padding; a heading sits closer to its own content (16px) than to the section above.

## Elevation & Depth

Flat, with one soft lift. Sheets carry `0 1px 2px rgba(34,28,38,.05), 0 12px 28px -16px rgba(34,28,38,.18)` over the wash. Dialogs and the toast carry `0 2px 6px rgba(34,28,38,.08), 0 28px 70px -20px rgba(34,28,38,.38)`. The hem band casts a short shadow down the page so the sticky bar reads as above the content. Nothing else has a shadow; groups inside a sheet are separated by hairlines, tints or the wash.

## Shapes

Tiles 5 to 6px, controls 8px, inset blocks 10px, bordered groups 12px, sheets 14px, dialogs 16px. Borders are 1px. Icons are authored SVG at one stroke weight (1.9 on a 24 grid) with round caps; no glyphs stand in for icons. The mark is four interlocking loops in gold thread, the repeat of a crochet rosette; the hem repeats the same loop as a chain.

## Components

- **Top bar:** white, 56px, sticky, hemmed by the gold band. Left: the mark and the app name, then the two tabs as a segmented control. Right: a green dot and "Read-only from NKERP" ("Read-only" on phones).
- **Buttons:** primary is ink with white text; secondary is white with an edge border; both 38px tall, 8px radius, 600 weight. Hover darkens or washes; active nudges 1px; disabled is 50 to 55% opacity. Dashed-border buttons add something (a flight, a family, a line item).
- **Inputs:** white, 1px edge border, 38px tall (44px on phones, 16px text). Hover darkens the border; focus is an ink border with a 3px gold glow; an invalid value turns red on red tint.
- **Focus:** a 2px gold-deep outline, 2px off the control.
- **ITS field:** a bordered field that holds chips and a text input. Chips are wash; after a search a found ITS gets an ink border on white and a missing one turns red tint. Each chip has a 26px remove button (36px on phones).
- **Year band:** one 22px tile per year across the whole result set, so every row shares the same years. Filled rose is a year they went (with the number of trips when more than one), outlined rose is booked ahead, wash is nothing. Two-digit years (12px) sit under the tiles, and a key above the results says filled is visited, outlined is booked ahead.
- **Count tile:** the number of visits at 22px bold on rose tint, with "visits" under it.
- **Tags:** small rounded labels: outlined rose for Booked, white with an edge border for First visit, wash for Not counted.
- **Visits in the arrivals report:** the count sits in a small rose-tint pill, the same mark as the ledger's count tile.
- **Opened trips:** a table on desktop; under 700px each trip is a block (date and status, then tour, office, package and flights).
- **Status:** a 6px gold progress bar while NKERP is read; errors are a red-tint box with a triangle icon.
- **Busy button:** the label gives way to a small ring spinner in the button's own colour.
- **Dialogs:** native `<dialog>`, white, 16px radius, sticky header with the title and one closing button.
- **Motion:** 150 to 250ms state transitions on an exponential ease-out. The one authored moment is the band of tiles stitching in. Reduced motion removes the animations and keeps every state.

## Do's and Don'ts

- Do keep the price or the count readable at a glance; it is why the screen exists.
- Do reuse the tile band for anything that is a run of days or years.
- Do keep every new control at 38px (44px on phones) with a visible label.
- Don't add a second ornament, a second typeface, or a gradient.
- Don't use a rida colour as decoration or for a primary button.
- Don't use cream, teal, or the eight-point star; those belonged to the look this replaced.
- Don't put grey text on a tinted field, or text smaller than 12.5px outside tiles.
