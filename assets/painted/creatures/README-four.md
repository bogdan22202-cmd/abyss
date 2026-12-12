# Четыре твари глубины

Оригинальные детали ImageGen, 2026-12-11. Листы обрезаны и уменьшены до прозрачных WebP. Параметры привязки в `SMALL_MON_PARTS` и `JELLY_STRAND` в `js/painted.js`. Координаты в пикселях от левого верхнего угла. +X вправо, спина наверху.

| Файл | Размер | Pivot |
| --- | --- | --- |
| `spine/head.webp` | 108×76 | [49,34] |
| `spine/jaw.webp` | 88×45 | [12,21] |
| `spine/trunk.webp` | 256×70 | Средняя линия текстуры |
| `dart/body.webp` | 144×60 | [57,33] |
| `dart/fin.webp` | 75×49 | [68,25] |
| `jelly/bell.webp` | 160×74 | [80,52] |
| `jelly/strand.webp` | 80×20 | [5,10], конец [73,10] |
| `mite/body.webp` | 112×74 | [47,34] |
| `mite/jaw.webp` | 80×44 | [10,14] |

Челюсти двигаются при укусе. Туловище Хребтовика использует одну текстуру вдоль прежней цепочки. Щупальца Разрядницы следуют существующим точкам Verlet и тянутся к цели разряда. При отсутствии любой части вида используется его предыдущая отрисовка.

## Промпты ImageGen

### Хребтовик и Иглорыб

Production sprite atlas original painterly abyssal monsters for a submarine horror game, transparent alpha, five separate isolated parts in exact 3 columns by 2 rows, generous padding, no text, no extra pieces. All side profile facing right. Top row all HREBTOVIK, aggressive spiny segmented sandworm: left cell upper head only, coarse rusty umber carapace, blind angular skull and down-pointing hooked molars, no lower jaw, no neck; middle cell separated matching lower jaw only with hinge LEFT and upward rows of tiny teeth to RIGHT; right cell whole STRAIGHT elongated tapered neck-to-tail body only, thick open end right, slender pointed tail left, armored muddy umber cartilage, jagged long pale ivory vertebral spines all along top, belly narrow copper, no head. Bottom row all IGLORYB predator dart fish: left cell entire fish body facing right with long slender translucent ivory needle snout extending right, cobalt and silver bony streamlined fish, glowing yellow lateral line and indigo cheek swirls, no pectoral fin or tail fin; middle cell a single separate sickle-shaped cobalt swimming fin, solid small ROOT at RIGHT, swept back to LEFT; right cell empty. Professional detailed handpaint, strong broad contrasting shapes, crisp realistic organic material, readable at small game size. True transparency.

### Разрядница и Малёк-грызун

Production sprite atlas original detailed hand-painted abyss monsters for 2D submarine game, transparent alpha. Exact 2 columns by 2 rows, each part isolated with generous gutters, no labels or cast shadow. Upper left ONLY luminous jellyfish asymmetric low umbrella bell in side view, wide violet translucent bell with bold icy cyan conductive branching channels, radial glass ribs and shadowed purple bowl underneath, no hanging tentacles. Upper right ONLY a straight horizontal 5:1 very thin purple translucent gelatinous tentacle segment with bright lavender nodules, sealed rounded ends, along +X, no bulb or other parts. Bottom left ONLY squat little vicious piranha alien, side profile facing right, broad head and enormous upper bite with two dominating downward fangs, opal copper and pale rose gill plates with slate blue back, glowing white eye, tiny swept dorsal fin, tail tapers off on LEFT into a stem, no CAUDAL fin, no lower jaw, jaws hinge near right half, a visibly transparent notch under the muzzle. Bottom right ONLY detached matching lower jaw of that small piranha: stump on left, thick tapered copper jaw on right with pale upward fangs. No extra pieces. Bold silhouettes readable at tiny size, professionally rendered organic details.
