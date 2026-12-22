# Android Biocomponents visual direction

The student selected an industrial showroom aesthetic inspired by Detroit, with large typography,
matte materials, restrained brass accents and precise rectangular geometry. This document captures
the supplied direction. It does not claim that implementation or accessibility validation is complete.

## Colour palette

Use roughly 75% base surfaces, 20% structure and text, and 5% brass accents as a composition guide.

| Token                | Dark    | Light   | Intended use                               |
| -------------------- | ------- | ------- | ------------------------------------------ |
| --bg-primary         | #0F1113 | #EAE7E1 | Main background                            |
| --bg-surface         | #171A1D | #F4F2EE | Cards and drawer                           |
| --bg-media           | #1F2327 | #DEDAD2 | Image background                           |
| --text-primary       | #E6E4DF | #16181B | Main text                                  |
| --text-secondary     | #8E939B | #5D626A | Metadata and descriptions                  |
| --border-subtle      | #2C3036 | #CBC6BC | Dividers and grid                          |
| --accent-brass       | #C59B5F | #8C6A32 | Active state, badge, focus, primary action |
| --accent-brass-hover | #D4AE74 | #745625 | Hover accent                               |
| --status-rust        | #A84A3A | #8F3728 | Errors and stock warning                   |

Map these values to data-theme="dark" and data-theme="light". Validate actual foreground/background pairs
before using them for text, focus indicators or meaningful control boundaries. Muted borders and rust text
need particular attention. Add accessible semantic variants if the supplied pairs do not pass the selected
contrast checks. Such variants are pending design work.

## Typography

- Display candidates are Oswald, Syne, Clash Display and Archivo Expanded. Use a bold industrial character,
  uppercase collection/hero titles, a suggested clamp(3rem, 7vw, 6.5rem), and line height around 0.95–1.05.
- Body candidates are Inter and Manrope, around 15–16px with line height 1.55.
- Price, reference and counter candidates are JetBrains Mono and IBM Plex Mono. Use tabular numerals.

These are candidate lists, not a final family selection. Check Russian glyphs and loading rights before choosing.
Tabular numerals keep individual digit widths consistent. Reserve sufficient control width for different digit counts.

## Images and composition

Use fictional android components with dramatic side or rim lighting, matte metal and glass, placed against
concrete, steel or a dark studio gradient. The selected direction avoids isolated products on bright white.
Catalogue imagery uses 4:5 framing, with a possible 16:9 hero. Source and quantity of images remain open.

Use 0–2px corner radii, thin divider grids, generous whitespace, 24–32px internal spacing and a desktop
section rhythm around 96–140px. Reduce spacing appropriately on small screens. Optional monospaced indices
such as 01 and 02 may reinforce the catalogue style.

## Interaction

Buttons are rectangular, approximately 48–52px high, with modest letter spacing. Primary controls use brass
and a contrasting foreground. Secondary controls use an outline with restrained hover emphasis. Validate
the light-theme primary button foreground separately from the dark-theme pairing.

The quantity control occupies the same area as Add to Cart. Keep keyboard focus predictable when swapping
controls and provide product-specific accessible names. Minus removes at 1 to 0, plus is disabled at stock, with separate removal.

The right-hand cart drawer overlays a dimmed page, using the supplied 0.65 black overlay and optional 4px blur.
Keep its summary and main action visible as content scrolls. Support Escape, focus containment and returning
focus to the trigger. The agreed main action is Review selection, opening an in-place summary dialog with
components, quantities and total. Explain that ordering is unavailable in this demo and offer Continue browsing.
Closing the dialog preserves the cart.

Use restrained 250–400ms transitions with cubic-bezier(0.22, 1, 0.36, 1), a subtle image zoom around 1.03,
and gentle badge changes. Respect reduced-motion preferences. The light theme should preserve the same
layout and material character through warm concrete, paper and dark graphite.

## Implemented refinements

The latest request selects modular architecture and removal at quantity zero. Small brass text on the light
base uses the semantic --accent-text value #745625, after automated testing measured only 4.02:1 for the
original #8C6A32 pair. Primary fills keep their original token. Error text on dark surfaces uses #D88E7E.

The six component images and hero are original SVG illustrations generated locally, with layered metal/glass
gradients and dark studio backgrounds. Photographic assets were replaced with this self-contained artwork
as an implementation assumption. Fonts are Oswald, Manrope and JetBrains Mono, bundled locally.
