# Исполинский краб

Девять оригинальных спрайтов ImageGen. Профиль направлен вправо, +Y вниз. Точки крепления отсчитываются в пикселях от левого верхнего угла WebP.

| Файл | Размер | Pivot | Tip |
| --- | --- | --- | --- |
| `shell.webp` | 200×125 | [92,83] | — |
| `head.webp` | 108×72 | [30,42] | — |
| `flank.webp` | 155×66 | [71,35] | — |
| `thigh.webp` | 112×44 | [9,22] | [104,22] |
| `shin.webp` | 112×39 | [8,19] | [102,30] |
| `arm.webp` | 130×66 | [10,33] | [120,33] |
| `crusher.webp` | 122×92 | [16,52] | — |
| `cutter.webp` | 125×81 | [16,49] | — |
| `finger.webp` | 89×38 | [13,22] | — |

У каждой ноги два звена. Положение стопы в опорной фазе вычисляется в мировых координатах. Задний ряд затемнён. Клешни имеют отдельные плечи и предплечья, корпус клешни и подвижный нижний палец. В игре краб встречается на дне маршрутов через Светящийся лес и Бездну. Просмотр ходьбы и поднятых клешней в `tools/crab-preview.html`.

## Промпт ImageGen

Production sprite atlas for an original COLOSSAL ANCIENT ABYSSAL CRAB kaiju, for an illustrated 2D submarine game. Nine separate fully isolated components arranged exactly in a 3x3 grid, generous gutters, no text or dividing lines, true transparent background, every part entirely visible. Strict flat orthographic side profile of the creature facing RIGHT (+X); components for articulated 2D animation. A distinctive palette of midnight petrol-blue and sea-green armor, pink-orange coral, aged pale calcified bone edges, burnt copper, tiny luminous amber eyes. Extremely detailed visibly hand-painted textures: cracks, layers, black mussels and clusters of little orange tube worms, realistic crustacean anatomy and powerful majestic silhouette. ROW 1: [1] only a massive wide asymmetrical dorsal carapace with stacked irregular flared shell plates, crown of big thorny calcified ridges and coral patches, no head and no legs; [2] only a smaller forward-facing short head with a pair of amber eyes in raised ridges and interlocking mandibles close below, flat overlapping root on left; [3] only a tapering plate for belly and flank, isolated elongated ridge on left flat right attachment, barnacles. ROW 2: [4] only thick straight horizontal upper walking leg segment, dark teal armor plates with orange organic flexure at both ends, overlapping closed tapered stumps; [5] only straight horizontal slender lower walking leg, curved pale edge and jagged tapered pointed toe at right, chunky closed root on left; [6] only a stubby massive arm segment leading from shoulder to pincer, bristly sculpted broad oval copper plates, horizontally aligned, solid overlapping stumps left and right. ROW 3: [7] only massive crusher claw palm plus IMMOBILE UPPER FINGER, angled slightly down, long attached toothy horn extending RIGHT, open space BELOW it for separate lower finger, dark copper and cream, solid flesh stump on left; [8] only a separate curved LOWER pincer finger with root left and pointed hooked tip at right, upper edge has small pale teeth; [9] only a sleeker longer serrated cutter claw palm and IMMOBILE UPPER FINGER, distinctly different narrow jagged hooked silhouette, teal with warm highlights, with room below for separate lower finger. No full crab, no fog, no shadow, no detached fragments, no metal machinery.
