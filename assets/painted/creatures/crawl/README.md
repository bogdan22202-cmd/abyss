# Crawl — пилот составного монстра

Оригинальная графика Codex, 2026-12-10. Создана встроенным imagegen; прозрачный alpha сохранён. PNG-оригиналы уменьшены и закодированы в WebP, без дорисовки содержимого скриптами. Три файла вместе — около 9 КБ.

## Формат частей

Все картинки смотрят вправо (+X); спина сверху (-Y). Координаты pivot/tip — пиксели итогового WebP, от левого верхнего угла, включая прозрачные поля. Канонические параметры находятся в CRAWL_PARTS в js/painted.js.

- body.webp: 128×56, pivot [64,36], масштаб XY [.25,.32]; pivot совпадает с локальным [0,0] drawCrawl. Бур крепится в [13,0], глаз [10.5,-4.6].
- drill.webp: 64×32, pivot [4,16], масштаб XY [.25,.35]; ось направлена вправо. Вращение вокруг продольной оси показано сменой видимой стороны и движущимся винтовым бликом, без поворота острия в плоскости экрана.
- leg.webp: 64×20, pivot [7,10], distal tip [58,10]. Один и тот же сегмент используется дважды на ногу. Поворот — atan2(B-A), масштаб по X — длина AB / 51, толщина отдельно по Y. Суставы обеих частей точно совпадают в B.

Восемь ног: четыре ближних и четыре дальних. Координаты и фазы суставов сохранены из старого drawCrawl. Для будущих видов: отдельный WebP на часть, пиксельный pivot, для сегмента distal tip; размеры небольшие, без запечённого свечения. Разрывание на новые части в пилоте не добавляется: GIBS/gibBody не менялись.

Если хотя бы одна часть не загрузилась — весь буравчик рисуется старым кодом. drawMon и drawIn используют общий drawCrawl; существующий переворот трупа остаётся у вызывающего кода. MDEAD останавливает ноги и бур, убирает свечение/искры. Для поворота влево сохранён scale(sc, sc * sign(cos(ang))).

## Промпты встроенного imagegen

### Тело
Game asset, hand-painted 2D side-view monster sprite for an original deep-sea survival game. ONLY the armored main BODY of a small monstrous drill-crawler, facing RIGHT, strict orthographic profile. Wide low silhouette, back on TOP, layered jagged slate-blue chitin plates with pale bone chipped edges, dark fleshy underside, heavy head on right with one small dark recessed eye socket at upper front. Menacing alien burrowing organism, NOT shrimp, lobster, seafood, robot or machinery. Body only: NO legs, NO drill, NO antennae, NO floating accessories. Right head has a blunt circular attachment collar for a separate drill. Clearly defined chunky forms readable at 32 pixels wide, restrained detailed brush texture, strong dark contour, soft top lighting, no cast shadow. No glow, no text, no border. Centered entire isolated body on TRANSPARENT background with generous empty margin. Horizontal body aspect about 1.8:1.

### Бур
Game sprite asset matching the preceding hand-painted slate-blue armored alien drill-crawler: ONLY its detached organic drill, strict side profile pointing RIGHT. A stout horizontal conical twisted BONE drill, wide round root at LEFT tapering to a dangerous sharp point at RIGHT. Three strong spiraling ivory ridges, deep dark blue-violet chitin grooves. Biological monstrous boring horn, NOT industrial rust or metal, not a seashell, not seafood. Chunky hand-painted forms, crisp dark contour, pale bone highlights under soft top light; readable at 14 pixels wide. No body, no legs, no eye, no text, no glow, no cast shadow. Entire isolated single component centered on a transparent background, horizontal aspect 2:1. Root flat and perpendicular to axis, tip along horizontal centerline.

### Сегмент ноги
Single isolated game sprite component: one straight SEGMENT of a monstrous deep-sea crawler LEG, horizontal LEFT to RIGHT, strict side profile. Short tapered armored bone-chitin shank with a rounded dark violet ball joint on LEFT, narrowing to a smaller rounded hinge at RIGHT. One piece only, NO bent leg, NO second segment, no foot, no body. Slate blue jagged chitin outer armor with pale ivory chipped edge highlights and dark violet tendon underside, same hand-painted chunky style as alien drill-crawler. Organic monster anatomy, not real seafood, not machinery, not rust. Rounded joint at left suitable for rotation pivot, centerline along horizontal. Crisp silhouette readable at 8 pixels length; details broad and clear. Entire single component centered with empty margin on TRANSPARENT background. No glow, no cast shadow, no text. Overall aspect 4:1.

