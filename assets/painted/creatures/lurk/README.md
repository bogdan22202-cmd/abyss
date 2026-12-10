# Lurk — Засадник

Оригинальные части Codex, встроенный imagegen, 2026-12-10. Прозрачный alpha сохранён; PNG механически обрезаны и уменьшены в WebP. Три файла вместе около 13 КБ. +X вправо, спина -Y вверх. В картинках нет света/внешних теней: глаза и приманка рисуются кодом.

## Формат

Канонические параметры — LURK_PARTS в js/painted.js. Pivot и distal tip — пиксели готового WebP от верхнего левого угла, включая прозрачные поля.

- body.webp: 160×96, pivot [85,56], scale [.35,.38]. Верхняя часть головы/пасть, локальное начало [0,0].
- jaw.webp: 128×48, pivot [14,36], scale [.28,.3]. Нижняя челюсть, прикреплена в [-6,9]. Основание перекрыто щекой верхней части, без открытого технического шарнира.
- stalk.webp: 64×16, pivot [4,8], distal tip [60,8]. Семь отдельных звеньев удочки, каждое длины 5; толщина 1.7. Корень [-2,-17], светящаяся приманка точно в конце последнего звена.

lurkRig — чистая поза: читает состояние, не меняет m/S/сохранение. Иерархия: тело → шарнир челюсти; тело → корень и последовательная цепочка удочки → лампа. Состояния go/hide/ch и bite управляют раскрытием, правила урона/ИИ прежние. Влево сохранён scale(1, sign(cos(ang))) после rotate(ang). Внутри drawIn kind fish вызывает тот же drawMon (_in), новой физики нет. MDEAD убирает активное движение и свечение, нет принудительного переворота. hide ослабляет рисунок, приманка остаётся видимой, как прежде.

Если любая часть не загружена, целиком прежний векторный Засадник. Здоровье/оглушение по-прежнему рисует общий drawMon. GIBS не менялись.

Проверки: node tools/lurk-rig.js; node tools/smoke.js. Просмотр: tools/lurk-preview.html — пауза, замедление, крупные позы и мобильная ширина. Проверены точное совпадение fallback с прежним renderer при отсутствии каждой из трёх частей, чистота painter, MDEAD без света.

## Промпты imagegen

### body
Original hand-painted 2D sprite component for a monstrous deep-sea ambush predator, strict orthographic side profile facing RIGHT (+X), back TOP. Dark charcoal green and muted moss-gray rough leathery flesh, heavy ragged silhouette, bone-ivory fangs with dark crisp contour. Menacing original cave monster, not real seafood, not a robot or copy of another game. Genuine TRANSPARENT background, isolated complete part, no outside shadow, no glow or surrounding haze, no text. Solid fleshy attachment surfaces, no round sockets or technical rings. ONLY the upper BODY and UPPER JAW. Broad squat wedge-shaped head with short jagged tapering rump on LEFT, huge cavernous mouth opens toward RIGHT in the lower half. Thick upper lip at RIGHT projects forward with 5 long irregular ivory fangs pointing DOWN. Thick dark cheek at LEFT forms jaw hinge, one small dark UNLIT recessed eye above mouth near right quarter. Lower-right mouth opening must be EMPTY TRANSPARENT so a separate lower jaw can open there. No lower jaw, no lure, no dangling antenna, no fins or tentacles. Width:height 1.7:1.

### jaw
Original hand-painted 2D sprite component for a monstrous deep-sea ambush predator, strict orthographic side profile facing RIGHT (+X), back TOP. Dark charcoal green and muted moss-gray rough leathery flesh, heavy ragged silhouette, bone-ivory fangs with dark crisp contour. Menacing original cave monster, not real seafood, not a robot or copy of another game. Genuine TRANSPARENT background, isolated complete part, no outside shadow, no glow or surrounding haze, no text. Solid fleshy attachment surfaces, no round sockets or technical rings. ONLY a detached LOWER JAW, horizontal left hinge stump to right chin, wide shallow crescent shape width:height 3:1. Solid muscular dark green root on LEFT, bony chin projects RIGHT. Upper inner edge has 5 long irregular ivory fangs pointing UP; dark red-black gum underneath them. Teeth interlock with the downward teeth of a separate upper jaw. No skull, no eye, no body, no socket, no lure.

### stalk
Original hand-painted 2D sprite component for a monstrous deep-sea ambush predator, strict orthographic side profile facing RIGHT (+X), back TOP. Dark charcoal green and muted moss-gray rough leathery flesh, heavy ragged silhouette, bone-ivory fangs with dark crisp contour. Menacing original cave monster, not real seafood, not a robot or copy of another game. Genuine TRANSPARENT background, isolated complete part, no outside shadow, no glow or surrounding haze, no text. Solid fleshy attachment surfaces, no round sockets or technical rings. ONLY one straight narrow horizontal SECTION of a flexible lure STALK, left root to right tip, width:height 6:1. Smooth dark olive-green organic tendon with subtle pale green upper highlight and fine transverse wrinkles. Both ends rounded solid flesh to overlap neighbouring sections. No light bulb, no eye, no teeth, no whole animal, no glow. One small simple link of a bendable angler antenna.

