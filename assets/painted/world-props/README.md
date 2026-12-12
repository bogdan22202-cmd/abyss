# Декорации биомов и объекты рейса

Четырнадцать оригинальных прозрачных WebP. Листы обрезаны, слабые отдельные пиксели альфа-канала убраны при экспорте. Сборник изображений в `tools/world-props-preview.html`.

В `eachBiomeProp` варианты, масштаб и отражение определяются координатами. Дальние декорации движутся с параллаксом, ближние стоят на дне или своде. Свет задаётся для конкретного декора, а маяки капсулы, мин и обломков рисуются поверх спрайтов. При недоступности изображения интерактивный объект использует прежний рисунок.

| Ассеты | Где используются |
| --- | --- |
| `kelp`, `reef` | Шельф |
| `ice-spires`, `ice-slab` | Дно и своды Ледяных каньонов |
| `vent-chimney`, `vent-fissure` | Действующие жерла и базальт с трещинами |
| `glow-coral`, `glow-colony` | Светящийся лес |
| `abyss-ribs`, `abyss-rock` | Дно и своды Бездны |
| `wreck`, `pod`, `mine`, `rock` | Затонувший корпус, капсула, мина, камнепад |

## Промпты ImageGen

### Шельф, лёд и жерла

Create an original transparent PNG production sprite sheet for the foreground of a beautifully painted original 2D side view submarine exploration game called Abyss. EXACTLY 3 columns by 2 rows with 6 completely disconnected isolated objects separated by generous clear gutters and padding, no words, no frames. Orthographic strict side view with flat base at the bottom of each object. The items will be placed on the seabed or mirrored to the ceiling. Detailed rich hand-painted materials, volumetric shading, compact readable silhouettes, dark muted blue shadows and controlled highlights. Row 1: first a tall cluster of thick twisting brown-olive ribbon kelp anchored to a tiny dark rock; second a cluster of salmon coral fans and rough chalk barnacles attached to a small dark rock; third a jagged asymmetric cluster of 4 huge thick weathered submerged BLUE ICE crystals, naturally fractured faceted shapes, pale cyan rims, visually sculptural, no glow. Row 2: first a low flat bluish glacier slab with layers of chipped ice and little crystal splinters pointing up; second an abyssal black-smoker hydrothermal vent formation of three irregular dark charcoal mineral chimneys of differing heights on a jagged basalt base, subtle warm orange crust and small inner glow, no smoke; third a flat rough seam of basalt rubble with branching rust-orange geothermal fissures and sulfide deposits. No painted backgrounds, no sand edges beyond object footprint, no lighting outside object, no shadows outside objects, no bubbles. Real alpha.

### Светящийся лес и Бездна

Original painted detailed 2D game prop sheet for the foreground of a deep-sea submarine cave. Genuine transparent alpha. Exactly TWO columns by TWO rows, four completely isolated disconnected assets, wide transparent gutters and generous outer padding, no labels, no backgrounds. All strict orthographic side silhouettes with flat base at bottom. Painterly tactile materials, rich cool shadows and restrained local light. Top left: branching tall dark indigo tree-coral fan with pale mint bioluminescent polyps along branches and a compact rocky root. Top right: cluster of broad low purple mushroom-like living marine colonies with translucent gill rims and subtle cyan tips attached to a dark plum stony base. Bottom left: ancient bleached giant skeletal rib arch partly buried in a small charcoal stone patch, three curved rib prongs organically connected to broken spine, pale worn bone charcoal shades, seated on the bottom. Bottom right: high jagged ancient hadal basalt outcrop, split black slate plates and dark cobalt mineral fractures, wide stable base, rugged asymmetrical silhouette. Beautiful hand-painted material definition, spare luminous detail, strongly readable outlines. No surrounding mist, no external light, no added particles, no shadows cast outside objects, no full scene.

### Объекты рейса

Original hand-painted 2D game asset atlas for a deep sea submarine exploration game, genuine transparent background. Exactly TWO columns TWO rows, four isolated objects with ample empty gutters. No lettering, no symbols, no outside glow, no background and no frame. Strict flat orthographic SIDE PROFILE. Top left: broad low ruined submarine hull fragment 3:1 width height, broken prow left, torn corroded rail ribs, dark round porthole rims, collapsed plates and one small broken antenna stub. Overgrown sea green rusted scrap, base sits horizontal on seabed, no cargo or rescue marker painted. Top right: compact oval submarine emergency escape capsule 2:1, old cream finish, a short faded red band, dark teal armored window towards RIGHT, black latch seam, small dark unlit antenna stub at the top left, believable used surfaces. Bottom left: round old fictional underwater hazard buoy, rusty dark iron orb with blunt stumpy protrusions, sea encrustations, unlit small dark red status lens, no tether or external accessories. Bottom right: only one jagged compact basalt rock fragment with split shale layers, irregular asymmetric shape, cold charcoal with brown undertone, no dust. Game-ready polished illustrative industrial materials and coherent deep ocean palette, strong silhouettes readable at 25px.
