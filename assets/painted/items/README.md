# Инвентарь v84

Прозрачные WebP 128×128. Имена соответствуют ключам IT. В исходном атласе по рядам расположены следующие предметы.

- weld — сварочный аппарат, wrench — ключ, screw — отвёртка.
- wire — провод, tank — баллон O₂, fuel — аккумулятор.
- band — бинт, tourn — жгут, mask — противодымная маска.

Координаты хвата и рабочего конца заданы в TOOL_GRIP в js/render.js. В js/painted.js функция installItemIcon обновляет ICON и ICONURL. Для med и ext использованы готовые изображения aid-case.webp и extinguisher-bottle.webp из ship-fixtures. При ошибке загрузки остаётся исходный значок.

## Промпт

Референс стиля — aid-case.webp.

Square 1:1 transparent game inventory sprite atlas. EXACTLY NINE isolated item icons, in strict regular THREE columns by THREE rows equal square cells. One item per cell, centered. Every object fits completely inside its own cell with clear wide transparent gutters. No grid lines, no text, no numerals, no background, no floor, no vignette, no floating shadows. Same high quality hand painted gritty realistic nautical survival game style as reference, chunky saturated colored forms, metallic rim highlights and deep contrasting outlines, chipped enamel, brass hardware. Design silhouettes to read at 36 pixels.
TOP ROW: left a compact orange portable electric welding machine with a black handle above, short loop of cord and attached small welding torch at right, all as a single icon; middle a single chunky bright silver open end spanner wrench diagonal with open jaw at UPPER LEFT and dark teal wrapped grip at LOWER RIGHT; right a yellow and red insulated screwdriver diagonal with long shiny steel shaft tip at UPPER LEFT and thick yellow handle at LOWER RIGHT.
MIDDLE ROW: left one neatly coiled loop of bright red electrical cable with short exposed copper ends and two black retaining straps; middle one upright bright ocean blue scuba oxygen cylinder with white band, brass valve and black base; right one upright chunky graphite rectangular battery cartridge with a brass terminal on top and a large bright lime lightning bolt on the front, absolutely no charge bars.
BOTTOM ROW: left a single ivory gauze bandage roll with a loose cloth tail and a narrow red stripe; middle a compact folded red fabric medical tourniquet strap with black buckle and short horizontal silver windlass; right a rugged charcoal rubber firefighter respirator mask facing forward with two large clear blue glass eye lenses and circular mustard yellow filter canisters. No extra items or decoration.

## Медицина и фильтр v85

Прозрачные WebP 128×128. Раскладка исходного атласа слева направо по рядам.

- hemo — гемостатик, implant — бионический протез, splint — шина, gel — гель от ожогов.
- anti — антитоксин, morph — обезболивающее, adr — адреналин, suture — шовный набор.
- abx — антибиотик, plasma — пакет плазмы, heat — грелка, filter — фильтр опреснителя.

Референс — tourn.webp. Промпт генерации

Landscape 4:3 transparent game inventory asset sheet. Exactly TWELVE isolated objects arranged in STRICT 4 columns and 3 rows equally spaced square cells. Consistent generous transparent margins between objects. Each object centered in its own square, occupies about 78 percent. Absolutely no background, captions, text, numerals, frames, grid lines or floor shadow. Follow the reference detailed hand-painted submarine survival game icon style with dark outlines, sharp metal highlights, tactile details and highly readable bold distinct silhouettes suitable for small mobile inventory. Each item is a standalone object.
TOP ROW left to right:
1. a squat crimson glass vial with silver cap and white blood drop pictogram on its red label.
2. single mechanical prosthetic forearm with articulated metallic hand, worn yellow industrial plating and silver joints, diagonal, detached robot part, no human.
3. padded blue orthopedic splint with two tan wooden supports held together by three white straps, slight diagonal.
4. squeezed bright cyan burn gel tube with silver screw cap and a white snowflake emblem, tilted.
MIDDLE ROW left to right:
1. squat green glass antidote flask with bright lime liquid and brass stopper, round bottom and narrow neck.
2. classic medical syringe with blue liquid, silver plunger and violet grips, diagonal.
3. chunky bright orange adrenaline auto-injector pen with black rubber ends and a bold white lightning pictogram, tilted.
4. small open olive canvas suturing kit containing shiny steel scissors and a spool of black thread.
BOTTOM ROW left to right:
1. rectangular silvery blister pack with six red and ivory antibiotic capsules in two columns, slight tilt.
2. clear hanging medical plasma pouch containing honey yellow fluid, two short white ports at the bottom, blue hanging tab above.
3. red ribbed rubber hot water bottle with a brass stopper and ribbed front.
4. cylindrical industrial water purification cartridge with ivory pleated paper filter core, turquoise blue metal end caps and brass fittings.
No extra items. All twelve separated and fully visible, not touching any edge.
