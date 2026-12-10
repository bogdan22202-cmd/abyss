# Grab — Хвататель, составная рисованная модель

Оригинальные части Codex, встроенный imagegen, 2026-12-10. Прозрачные PNG механически обрезаны по alpha и уменьшены в WebP; пять файлов вместе около 21 КБ. +X вправо, спина -Y вверх. Без запечённого свечения и внешних теней; глаз рисуется кодом, у MDEAD не светится.

## Формат частей

Канонические параметры — GRAB_PARTS в js/painted.js. Pivot и distal tip — пиксели итогового WebP от левого верхнего угла, включая поля.

- mantle.webp: 192×112, pivot [150,56], scale [.5,.5]. Основная мантия, локальное начало [0,0].
- head.webp: 96×80, pivot [20,40], scale [.32,.36]. Крепится к мантии в [14,0], ткань скрывает корни щупалец.
- fin.webp: 96×56, pivot [78,48], scale [.45,.45]. Два плавника от мантии: [-22,-13] и [-20,13]; нижний отражён по Y. Корни скрыты перекрытием ткани.
- tentacle.webp: 64×24, pivot [4,12], distal tip [60,12]. Отдельное прямое звено мягкого щупальца, с присосками снизу. Рисунок слегка перекрывает соседнее звено.
- tip.webp: 64×28, pivot [5,12], distal tip [59,12]. Последнее звено с загнутым костяным крючком.

## Поза и физика

Существующий render.js по-прежнему обновляет шесть Verlet-цепочек через ropeHost/ropeStep, сохраняет хват корпуса и перенос ropes в труп. Новая grabRig — чистая функция, получает готовые ropes, не меняет m/S/сохранение. Переводит мировые координаты цепочек в локальные с тем же отражением спины при движении влево. grabChain строит копию с постоянной длиной звеньев (обычно 11); последний двухзвенный IK сохраняет достижимую конечную точку физической цепочки. Недостижимый конец ограничен суммой длин, исходные ropes не меняются.

Иерархия: мантия → голова/плавники; цепочки щупалец держатся у корней головы. MDEAD прекращает активную анимацию головы/плавников и гасит глаз; существующая гравитация мягких ropes продолжает физическое оседание. Принудительного переворота нет. Внутри лодки _in запрещает применять мировое дно/корпус к локальным координатам щупалец. Баланс, ИИ, урон, геометрия лодки и GIBS не менялись; рисованные оторванные части — отдельная задача.

Если хотя бы одна из пяти картинок не загрузилась, весь Хвататель рисуется старым Canvas-кодом, включая щупальца. Модель не заменяет общую отрисовку здоровья/оглушения.

Проверки: node tools/grab-rig.js; node tools/crawl-rig.js; node tools/smoke.js. Просмотр настоящего paintedGrab и ropeStep: tools/grab-preview.html (пауза, замедление, крупные позы, мобильная ширина).

## Промпты imagegen

### mantle
Original hand-painted 2D game sprite component for a gigantic alien abyssal squid MONSTER, strict orthographic side view, facing RIGHT (+X), dorsal side TOP (-Y). Dark aubergine leathery flesh, muted deep teal ridges, sparse bone-gray scars, broad readable shapes with dark crisp outline. Organic living predator, not a real edible squid, not seafood, no robot, no metal. Completely isolated genuine TRANSPARENT background. No glow, no outside shadow, no atmospheric haze, no text. No open round attachment sockets; ends are solid fleshy overlapping stumps. ONLY the rear mantle BODY. Long heavy torpedo-shaped muscular sack, tapered hooked rear on LEFT, broad blunt neck stump at RIGHT. Width:height 1.9:1. Overlapping leathery muscle folds, 3 large irregular teal dorsal ridges, dark plum belly. No head, no eye, no tentacles, no fins or extra parts.

### head
Original hand-painted 2D game sprite component for a gigantic alien abyssal squid MONSTER, strict orthographic side view, facing RIGHT (+X), dorsal side TOP (-Y). Dark aubergine leathery flesh, muted deep teal ridges, sparse bone-gray scars, broad readable shapes with dark crisp outline. Organic living predator, not a real edible squid, not seafood, no robot, no metal. Completely isolated genuine TRANSPARENT background. No glow, no outside shadow, no atmospheric haze, no text. No open round attachment sockets; ends are solid fleshy overlapping stumps. ONLY the detached compact HEAD, bulbous broad cheek on LEFT and short hooked ivory BEAK pointing RIGHT center, angry thick brow and one small dark unlit eye socket in the upper right quarter. Width:height 1.2:1. Solid muscular neck on LEFT, thick fleshy curtain below beak to conceal tentacle roots. No body, no tentacles, no fins, no other eyes, no baked light.

### fin
Original hand-painted 2D game sprite component for a gigantic alien abyssal squid MONSTER, strict orthographic side view, facing RIGHT (+X), dorsal side TOP (-Y). Dark aubergine leathery flesh, muted deep teal ridges, sparse bone-gray scars, broad readable shapes with dark crisp outline. Organic living predator, not a real edible squid, not seafood, no robot, no metal. Completely isolated genuine TRANSPARENT background. No glow, no outside shadow, no atmospheric haze, no text. No open round attachment sockets; ends are solid fleshy overlapping stumps. ONLY one detached membranous dorsal FIN. Low long swept triangular wing tapering to pointed rear on LEFT, wide solid fleshy root along BOTTOM, curved raised point on upper RIGHT. Dark teal membrane with thick aubergine fleshy veins, slightly tattered trailing edge. Width:height 2:1. No body, no eye, no tentacles.

### tentacle
Original hand-painted 2D game sprite component for a gigantic alien abyssal squid MONSTER, strict orthographic side view, facing RIGHT (+X), dorsal side TOP (-Y). Dark aubergine leathery flesh, muted deep teal ridges, sparse bone-gray scars, broad readable shapes with dark crisp outline. Organic living predator, not a real edible squid, not seafood, no robot, no metal. Completely isolated genuine TRANSPARENT background. No glow, no outside shadow, no atmospheric haze, no text. No open round attachment sockets; ends are solid fleshy overlapping stumps. ONLY one straight horizontal midsection LINK of a thick tentacle, LEFT root to RIGHT distal end, width:height 4:1. Muscular tapered aubergine flesh, broad muted teal upper ridge, one row of 3 pale solid sucker pads along BOTTOM. The pads are fleshy teeth-like bumps, no hollow rings, no visible holes. Both ends solid rounded flesh for seamless overlap, NO ball joints, no socket, no whole arm, no curled loop.

### tip
Original hand-painted 2D game sprite component for a gigantic alien abyssal squid MONSTER, strict orthographic side view, facing RIGHT (+X), dorsal side TOP (-Y). Dark aubergine leathery flesh, muted deep teal ridges, sparse bone-gray scars, broad readable shapes with dark crisp outline. Organic living predator, not a real edible squid, not seafood, no robot, no metal. Completely isolated genuine TRANSPARENT background. No glow, no outside shadow, no atmospheric haze, no text. No open round attachment sockets; ends are solid fleshy overlapping stumps. ONLY the distal TIP of one muscular tentacle. Thick short LEFT root, extends straight RIGHT and narrows into an inward DOWNWARD curving ivory hooked talon at RIGHT. Dark plum leathery flesh and muted teal ridge, 2 blunt pale fleshy sucker teeth on underside. Width:height 3:1. No eye, no head, no body, no other arms, no hollow holes or technical joints.

