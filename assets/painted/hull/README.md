# Наружные детали лодки

Прозрачные WebP, вид сбоку. Слева направо в верхнем ряду исходного атласа — tower (рубка), sonar-dome (носовой обтекатель), headlamp (прожектор). В нижнем — shaft (вал), blade (лопасть), hub (ступица).

Рубка и обтекатель отрисовываются в paintHull. Каждый из двух прожекторов получает собственное свечение. Винт использует пять экземпляров одной лопасти. Корень лопасти расположен примерно на 83% ширины у верхнего края. Если отсутствует любая из трёх частей винта, используется прежнее изображение всего винта. Вращение учитывает тягу и питание двигателя.

## Промпт генерации

Референс — ship-fixtures/small-pump.webp.

Landscape 3:2 transparent background game sprite atlas for a gritty deep sea research submarine. STRICT 3 columns x 2 rows grid of six isolated parts, ONE PER CELL centered with clear gutters, no shadows or background. Each square cell independent, NO grid lines. Side view orthographic technical elevation, zero perspective. Hand painted realistic game art like reference, rich worn blue-grey gunmetal and aged brass, chunky rivets, subdued industrial yellow highlights, bright edges, deep shadows. Strong silhouettes for small mobile sprite. Only these SIX objects. No letters, no numbers.
TOP LEFT: low wide submarine conning tower ONLY, no submarine underneath, flat bottom resting edge, sloping rear on left, rounded front on right. Narrow horizontal body 4 times wider than tall with three dark round portholes, thin railing on roof, small bent periscope and thin antenna mast rising from roof. Overall width twice total height including masts.
TOP MIDDLE: submarine bow sonar fairing alone, a vertical half-oval metal D shape, perfectly flat vertical bolted attachment flange at left and a convex rounded dark rubber acoustic dome bulging to RIGHT with horizontal steel protective ribs, twice as tall as wide.
TOP RIGHT: ONE marine sealed circular searchlight facing directly toward viewer, thick iron bezel with brass bolts, big pale warm cream glass lens, no cast glow or beams.
BOTTOM LEFT: a long HORIZONTAL cylindrical marine propeller drive shaft, 3 times wider than high, dark steel and brass collar bands, straight narrow steel axle sticking out on left, wide ribbed sleeve to right. NO blades.
BOTTOM MIDDLE: ONE single isolated curved swept bronze marine propeller blade, narrow mounting root at TOP CENTER, flaring to wide curved rounded paddle tip at bottom left, polished copper highlights, subtle blue green patina. No other blades, no hub, just ONE single blade vertical.
BOTTOM RIGHT: a short chunky bronze propeller hub cap in strict side view, rounded bullet-like domed nose pointing LEFT and flat vertical flanged base at right, horizontal axis of symmetry. No shaft or blades.
Each sprite must fit in its own cell, all isolated on true transparent alpha.

## Материалы корпуса v87

Квадратные WebP 128×128, верхний ряд — plate (обычная броня), reinforced (усиленная), нижний — porthole (иллюминатор), glass (панель). Для общего окна hullSurface выделяет по 9 пикселей текстуры на рамки, оставляет блик в верхнем левом углу, а внутренние кромки скрывает по маске соседей. Повреждения выводятся поверх целой плитки.

Референс — headlamp.webp. Промпт генерации

Create a SQUARE game sprite atlas, exactly FOUR individual SQUARE submarine hull tiles arranged in a strict regular 2x2 grid. Transparent background and even slim transparent gutters. Each tile is an equal size perfect square, corners barely beveled, straight edges, almost touching its quadrant boundaries but no overlaps. Front orthographic view, no perspective, no ground, no shadows outside objects. Hand painted realistic gritty deep submarine survival game art matching reference, strong silhouettes, worn edges, restrained scratches, small scale legibility as 24 pixel tiles. NO writing or numbers, NO symbols.
Top left: simple medium blue-grey naval steel plate, flat, subtle brushed steel, thin dark beveled rim, small rivet at each corner; simple and quiet because this tile repeats a lot.
Top right: darker heavy armored square metal plate, prominent thick raised worn golden brass X reinforcement struts running corner to corner, bronze corner bolts, thick brass edge, bold contrast.
Bottom left: square blue grey steel tile containing a single huge ROUND submarine PORTHOLE, weathered brass ring with evenly spaced bolts, very clear dark ocean blue teal glass with a white soft specular crescent reflection upper left. No scenery, just glass.
Bottom right: square panoramic submarine window panel entirely made of deep cyan glass with a thin straight brass border around all four sides. Minimal diagonal reflection across dark blue glass, no crossbars, no screws in the glass.
All four square tiles must be pristine intact with NO cracks, NO dents, NO holes. Same size and alignment.
