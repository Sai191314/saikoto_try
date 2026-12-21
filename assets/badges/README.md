# SaiKoto Badge Images

Place your custom badge artwork in this folder. Supported formats: PNG, JPG, SVG, WebP.

## How to add your badge images

1. Copy your badge image file into this folder (e.g., `fuji_guardian.png`)
2. Open `assets/achievements.js`
3. Find the achievement with the matching `id` and update its `image` path:
   ```js
   image: 'assets/badges/fuji_guardian.png',
   ```
4. Reload `profile.html` — your artwork appears automatically.

## Official 8-badge collection

| Badge ID | Suggested filename | Rarity | Unlock condition |
|---|---|---|---|
| `fuji_guardian` | `fuji_guardian.png` | Rare | Complete 50 lessons |
| `ryujin` | `ryujin.png` | Epic | 30-day consecutive streak |
| `tsuru_spirit` | `tsuru_spirit.png` | Rare | Master 100 vocabulary words |
| `oni_slayer` | `oni_slayer.png` | Epic | Complete 20 challenging quizzes |
| `hoo` | `hoo.png` | Mythic | 100% in 5 mock tests |
| `koi_ascendant` | `koi_ascendant.png` | Epic | Complete 100 learning sessions |
| `daruma_resolve` | `daruma_resolve.png` | Epic | Recover + 7-day streak |
| `byakko` | `byakko.png` | Legendary | Complete JLPT N5 curriculum |

## Placeholder behavior

If an image path does not exist, the system displays an elegant CSS-styled
placeholder badge in the rarity color. No images are required for the system
to function — just add them when you're ready.

## Image recommendations

- Square aspect ratio (1:1) works best
- Minimum 128×128 px, recommended 256×256 px
- Transparent background (PNG) recommended for best results

## Rarity tiers

- **Rare** — Vermilion #D94A38
- **Epic** — Purple #9B59D6
- **Mythic** — Gold #FFD700
- **Legendary** — Orange-Red #FF4500
