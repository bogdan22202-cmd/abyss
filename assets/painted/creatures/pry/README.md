# Взломщик

Оригинальные спрайты ImageGen, 2026-12-11. Четыре детали вырезаны из листа и уменьшены до прозрачных WebP. +X вправо, спина наверху. Координаты в пикселях от левого верхнего угла готового файла.

| Файл | Размер | Pivot | Tip |
| --- | --- | --- | --- |
| `body.webp` | 160×74 | [103, 49] | — |
| `head.webp` | 112×74 | [20, 46] | — |
| `link.webp` | 80×24 | [7, 12] | [73, 12] |
| `claw.webp` | 88×50 | [9, 27] | [86, 27] |

`PRY_PARTS` в `js/painted.js` хранит привязки. Кончики клешней совпадают с концами текущих физических цепочек. Звенья заканчиваются у основания клешни, сохраняя просвет между пальцами. Глаза трупа без дополнительного свечения. При сбое загрузки комплекта используются прежние рисованные детали Хватателя. Временный рисунок тела доступен и до их загрузки.

Просмотр четырёх состояний в `tools/pry-preview.html`.

## Промпт ImageGen

Production sprite atlas of an original abyssal window-prying alien crustacean monster for a dark hand-painted 2D submarine game. True transparent background. Landscape canvas, exactly 2 columns x 2 rows, each cell holds one large fully isolated part, generous clear borders and gutters, no labels, no cast shadows. Strict orthographic SIDE PROFILE facing right +X, dorsal side up, painterly dark plum chitin and oxblood mottling with muted jade highlights and narrow ivory highlights, readable organic silhouettes. Top left: ONLY compact broad low domed scalloped overlapping armor carapace, jagged plates and a short falling skirt, no head or appendages, broad flattened crab-like organic shell, not a squid mantle. Top right: ONLY compact wedge-shaped head with LEFT fleshy root and RIGHT jagged short beak, three green eyes clustered on visible side, green-black armored cheek, no appendages. Bottom left: ONLY horizontal straight armored limb LINK, 4:1, aligned to middle axis, solid chunky overlapping chitin, left and right ends blunt and solid to overlap adjacent links, with a leather flexure between broad armor plates, no claws or sockets. Bottom right: ONLY one big organic crab pincer, left fleshy stub and broad palm, then two distinct hooked fingers pointing horizontally RIGHT, partially open with a clear triangular transparent gap. Pale worn contact edges, prominent dark armored palm, no extra appendages. No machinery, no text.
