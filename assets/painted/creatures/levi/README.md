# Пастырь

Оригинальные детали ImageGen, 2026-12-11. Лист обрезан и уменьшен до прозрачных WebP. +X вправо, спина наверху. Pivot отсчитывается от левого верхнего угла файла.

| Файл | Размер | Pivot |
| --- | --- | --- |
| `head.webp` | 160×96 | [74, 52] |
| `jaw.webp` | 112×48 | [14, 28] |
| `segment.webp` | 120×36 | [60, 18] |
| `fin.webp` | 80×64 | [36, 58] |

Привязки в `LEVI_PARTS` в `js/painted.js`. Челюсть закреплена в [-18, 15] и реагирует на текущие атаку и укус. Звенья перекрываются и ориентируются по существующему `m.seg`. Поза трупа использует сохранённое направление без активной анимации челюсти и плавников. При сбое загрузки любой детали используется прежняя модель целиком.

Просмотр в `tools/levi-preview.html`.

## Промпт ImageGen

Production sprite atlas for an original giant abyssal sea-serpent monster for a hand-painted dark submarine game. Genuine transparent background. Landscape 2x2 grid with generous gutters, exactly four distinct isolated pieces, no labels or cast shadows. Strict orthographic profile, +X faces RIGHT and dorsal side TOP. Ancient deep-navy and desaturated bone-gray scales, near-black shadows, torn orange-gold membranes, subtle luminous amber accents, bold readable silhouettes. Upper left ONLY upper head and upper jaw, horizontal long broad brutal predatory serpent skull, thick solid hind cheek left, huge long toothed beak points RIGHT, ivory teeth protrude DOWN into fully transparent open mouth underneath front half, one amber eye under a swept armored brow. NO LOWER JAW. Upper right ONLY matching detached narrow LOWER JAW, thick rounded hinge stub LEFT, long tapered upward hooked chin RIGHT, small ivory needle teeth point UP, must attach to left cheek. Lower left ONLY a horizontal isolated straight snake body segment, 4:1, blunt overlapping ends, broad pale ribbed belly along bottom and indigo armor ridges along top; no fins and no standalone eye or head, centerline horizontal. Lower right ONLY a swept orange-brown torn triangular dorsal fin, tilts toward LEFT, translucent membrane, thick solid horizontal root along bottom. Organic, ancient, enormous alien eel-like dragon. No full monster, no scenery, no machinery.

## Вторая версия

Четыре новых спрайта ImageGen. Для туловища используется одна текстура от шеи до острия хвоста. Перекрывающиеся полосы текстуры следуют сглаженным точкам прежней физической цепочки. Первая версия сохранена в файлах без суффикса.

| Файл | Размер | Pivot |
| --- | --- | --- |
| `head-v2.webp` | 198×110 | [89,75] |
| `jaw-v2.webp` | 150×66 | [20,31] |
| `trunk-v2.webp` | 400×92 | Ось проходит по середине высоты |
| `fin-v2.webp` | 125×70 | [62,61] |

Челюсть крепится в [-22,18]. В движении два спинных плавника покачиваются у своих узлов. Прозрачные части обрезаны и уменьшены из листа.

### Промпт второй версии

Original premium hand-painted 2D game sprite sheet of the giant ancient abyssal sea serpent PASTYR for a submarine horror game. TRUE TRANSPARENT background, landscape, 2 by 2 layout of four fully isolated components, generous gutters, no other pieces, no typography. Exact orthographic SIDE PROFILE all facing right +X dorsal side up. Distinctive color palette: dark petroleum blue, slate teal, chalky pale bone skull-plates, and selective rusty red fins and tiny amber eye. Strong graphic silhouette and large shapes legible at mobile game scale. TOP LEFT ONLY upper head + part of neck: monstrous heavy steep-browed skull, tall crown of backward swept ridges, pale asymmetric bone armor around amber eye, bulky muscular cheek, tremendous wide toothed gaping upper half of mouth right-facing. Upper jaw with long hooked teeth extending DOWN into transparent gap. No lower jaw, no detached teeth. Head is tall and massive, more ancient armored moray than crocodile. TOP RIGHT ONLY matching thick muscular lower jaw, hinge stub on LEFT, black and pale bone underside, chin extends right with sharp angular raised tip and uneven ivory teeth point up. BOTTOM LEFT ONLY perfectly horizontal long tapered organic eel trunk and pointed whip tail, thick end RIGHT, tail tip far LEFT. Straight centerline, thickness falls gradually from right to left, smooth curved top and bottom silhouette, a sparse broken dorsal fringe and subtle overlapping flowing scales, NO segmented mechanical rings, no head or jaw, single uninterrupted creature body. Full width of cell. BOTTOM RIGHT ONLY long swept crimson dorsal sail with tapered bony rays and torn membrane, swept toward LEFT, root along bottom; a strong organic shape. No ground, no particles, no lighting outside artwork.

## Классический вариант

В просмотрщике есть первый облик с прежними головой, челюстью и янтарными плавниками. `trunk-classic.webp` (440×92) собран из исходной чешуи `segment.webp` и имеет непрерывный силуэт с заострённым хвостом. Используется та же деформация текстуры, что у второй версии.
