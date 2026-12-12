# Орудия «Бездны»

Оригинальные растровые спрайты Codex, 2026-12-11. Палитра и отделка ориентированы на `console.webp` и `cabinet.webp`. Слои нарисованы как отдельные детали, сведены в прозрачный WebP с антиалиасингом. Магазинные иконки собраны из тех же деталей.

Канонические параметры находятся в `TURRET_PARTS` в `js/painted.js`. Точки в пикселях от левого верхнего угла WebP, включая поля. +X направлен вправо, в игре масштаб 0,5. Основание следует сектору, ствол вращается вокруг pivot. Вспышка привязана к tip ствола, с учётом его отката.

| Деталь | Размер | Pivot | Tip |
| --- | --- | --- | --- |
| Все `mount.webp` | 58×64 | [24, 32] | [54, 32] |
| `std/barrel.webp` | 98×48 | [24, 24] | [94, 24] |
| `rail/barrel.webp`, `rail/rail-glow.webp` | 120×48 | [24, 24] | [116, 24] |
| `heavy/barrel.webp` | 104×48 | [24, 24] | [100, 24] |
| `flak/barrel.webp` | 82×48 | [24, 24] | [78, 24] |
| `muzzle.webp` | 64×48 | [6, 24] | [60, 24] |

## Промпты для воспроизведения

Спрайты отрисованы растровыми слоями по этим описаниям. Общий промпт для каждой детали: *Original 2D game sprite, strict orthographic side profile, facing right (+X), isolated on true transparent alpha. Dark petrol steel and worn brass, bevelled plate edges, a few rivets, restrained wear, crisp charcoal outline. Palette of an industrial deep-sea console. Strong silhouette legible at 40 px. No environment, text, reflection, perspective or cast shadow.*

- **Основания.** *A low, rounded outward-facing turret housing with a flat vertical backplate on the left, recessed centre and brass fasteners. Keep the central pivot area clear for overlap by a separate barrel. Dark steel for std, cool blue steel for rail, broad brass trim for heavy, and a compact brass rim for flak.*
- **Пушка.** *Single tapered steel barrel with a short dark breech on the left and a bright brass collar at the right tip.*
- **Рельсотрон.** *Long thin dark-blue beam with four evenly spaced vertical coil jackets and a squared, forked muzzle. In a separate transparent layer, paint four aligned cyan filaments and a soft halo.*
- **Тяжёлая пушка.** *Blunt, thick, ribbed iron tube with a broad brass muzzle shroud and stepped barrel profile.*
- **Картечница.** *Two clearly separated short tubes stacked vertically, with matching brass tips and a shared solid breech.*
- **Вспышка.** *Compact horizontal starburst with a white-hot core, amber lobes and a soft orange rim, rooted at the left. Transparent beyond the glow.*

## Будущие орудия

Концепты в `future/`, 160×72. Они не загружаются игрой.

| Файл | Описание и дополнение к общему промпту |
| --- | --- |
| `torpedo-tube.webp` | Торпедный аппарат. *Broad sealed horizontal tube with brass collars and a squared muzzle cap.* |
| `cable-harpoon.webp` | Гарпунная пушка с тросом. *Slender launcher, visible arrowhead on the right, cable spool below and a strand leading to the head.* |
| `arc-emitter.webp` | Электроразрядник с дугой по ближней цели. *Pair of wide blue-steel electrodes with brass tips and a short cyan arc between them.* |
| `depth-charge-rack.webp` | Сбрасыватель глубинных бомб. *Low horizontal rack with three dark rounded capsules beneath it, held by brass bands.* |
