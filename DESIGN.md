# Design

Design tokens and visual language for Calico Corner, extracted from the design source in `.prototype/design/calico-corner.fig`.

## Foundations

The brand is a tricolor Calico palette - orange, ink, and white - with a neutral gray for secondary content and the Outfit type family.

```mermaid
flowchart LR
  Fig[".prototype/design/calico-corner.fig"] --> Brand["Brand palette"]
  Fig --> Type["Type scale"]
  Fig --> Shape["Radii and spacing"]
  Brand --> App["App UI"]
  Type --> App
  Shape --> App
```

### Colors

| Token | Value | Use |
| --- | --- | --- |
| `color.brand.orange` | `#F47B20` | Primary accent and brand markings |
| `color.brand.ink` | `#212121` | Primary text and dark surfaces |
| `color.brand.white` | `#FAFAFA` | Backgrounds and inverse text |
| `color.neutral.gray` | `#757575` | Secondary text and borders |
| `color.neutral.gray-light` | `#EEEEEE` | Card surfaces |
| `color.brand.orange-light` | `#FDE4CE` | Product image placeholders |

### Typography

Font family: **Outfit** (Regular and Medium).

| Token | Font | Size |
| --- | --- | --- |
| `type.caption` | Outfit Regular | 13 |
| `type.body-1` | Outfit Regular | 15 |
| `type.body-2` | Outfit Medium | 15 |
| `type.subheading` | Outfit Regular | 18 |
| `type.title` | Outfit Medium | 20 |
| `type.headline` | Outfit Regular | 40 |

### Shape

| Token | Value | Use |
| --- | --- | --- |
| `radius.sm` | 5 | Inputs and small components |
| `radius.md` | 8 | Cards and containers |
| `radius.pill` | 999 | Pills and circular controls |

### Spacing

| Token | Value |
| --- | --- |
| `space.xs` | 8 |
| `space.sm` | 12 |
| `space.md` | 16 |

## Responsive

The prototype expresses layout changes as component variants (Default/Alternate/Overlay). The implementation uses real breakpoints instead: each screen in `src/app/` reads `useWindowDimensions()` directly and branches on its width.

| Breakpoint | Width | Layout |
| --- | --- | --- |
| `compact` | < 600 | Hamburger header; vertical hero with logo above intro, socials, and copyright |
| `medium` | 600-899 | Same vertical layout as compact |
| `wide` | >= 900 | Prototype header; horizontal hero with logo beside the intro |

## Sources

The tokens come from the Lunacy design system in `.prototype/design/calico-corner.fig` (Logo, Icon, Text, Button, and Text field components). Re-extract them with the Lunacy MCP when the design changes.
