# Что сгенерировать картинками (для владельца, через ChatGPT)

Это вещи, которые в игре нарисованы кодом и которых нет у брата. Остальное (41 предмет и 12 машин/дверей) берём из набора брата.

## Как генерировать
Каждую вещь — отдельной картинкой. Общий текст (вставлять в начало каждого запроса):

> Game item sprite for a 2D side-view submarine survival game. Single object, centered, full object visible, plain TRANSPARENT background (PNG with alpha), no shadow on the ground, no text, no frame. Strict side view (orthographic profile), object lying horizontally unless noted. Hand-painted illustrative game style with clear readable silhouette at 48 px, worn but maintained industrial look: painted steel, dark rubber, small brass details, subtle scratches. Not photo, not glossy 3D, not flat vector. Square canvas 1024×1024, object fills ~80%.

Предметы — квадрат 1024 (в игре 128×128). Машина (сточная цистерна) — вид спереди, ширина ~1.6 высоты.

## Список
| Ключ (имя файла) | Что | Добавка к запросу |
|---|---|---|
| harp | Гарпунное ружьё | underwater speargun, long barrel, loaded barbed spear tip at the front, pistol grip, rubber bands |
| spear | Гарпуны | bundle of three steel harpoon spears with barbed tips, tied with cord |
| baton | Шокер-дубинка | police stun baton, black rubber grip, metal shaft with two electrode prongs at the tip, faint blue spark |
| shotgun | Дробовик | pump-action shotgun, short barrel, wooden stock and fore-end, dark steel |
| shells | Патроны (дробь) | four red shotgun shells with brass bases standing in a row |
| sos | Аварийный маяк | orange emergency distress beacon, rugged handheld, short antenna, red lamp on top, "SOS" stencil allowed |
| foamg | Пенный пистолет | repair foam gun, chunky nozzle, yellow canister slot on top, trigger grip |
| foamc | Баллон с пеной | small yellow pressurized foam canister with valve nozzle |
| glow | Химсвет | unlit chemical glow stick, pale green translucent tube with black cap and loop, lying diagonally |
| glowl | Горящий химсвет | the same glow stick activated, bright green glowing core (glow inside the tube only, transparent background) |
| pistol | Пистолет | compact 9 mm service pistol, dark steel, muzzle pointing RIGHT |
| smg | Пистолет-пулемёт | compact submachine gun, folding stock, straight magazine, muzzle pointing RIGHT |
| rounds | Патроны 9 мм | small olive ammo box, open, brass 9 mm rounds visible |
| bilge | Сточная цистерна (машина) | front view of a horizontal cylindrical bilge waste tank on two saddle legs, pipe going up from the top, small level window and valve, steel grey-blue paint; leave a small EMPTY dark rectangle on the front for a level gauge |

### Добавлено после разбора листов (v136)
| Ключ | Что | Добавка к запросу |
|---|---|---|
| pkg | Опечатанный пакет → опечатанная коробка | small sealed cardboard/metal parcel box with wax seal and paper tag, strapped with tape |
| valu | Ценный груз | small sturdy wooden crate with metal corners and a lock, valuable cargo |
| bbox | Чёрный ящик | flight-recorder style orange "black box" data recorder with handle and connectors |
| ration | Сухпаёк | military ration pack, olive foil pouch with a printed label area (no text) |
| bread | Хлеб (новый, к испорченному хлебу брата) | loaf of dark bread, fresh, side view — match the style of the moldy bread icon |
| filter | Фильтр чистый (пара к забитому брата) | clean water filter cartridge, cylindrical, white pleated core visible, same shape as the clogged one |
| flask | Фляга (капитану) | dented metal canteen flask with screw cap and strap ring |
| can_side | Консерва вид сбоку (в руку) | tin can strictly side view, red label band |
| hose_hand | Шланг в руке | coiled dark rubber fire hose with a polished BRASS nozzle |
| gloves | Резиновые перчатки электрика | thick yellow dielectric rubber gloves, pair |

## Трофеи тварей (v145, пока значки кодом)
| ключ | что | запрос |
|---|---|---|
| tr_spine | Хребет хребтовика | short segment of bony spine vertebrae with bone spikes, pale ivory |
| tr_dart | Игла иглорыба | long hollow fish needle with a venom groove, pale blue-grey |
| tr_jelly | Разрядная железа | glowing translucent bioelectric gland, cyan light inside |
| tr_levi | Клык пастыря | huge curved monster fang with dried blood at the root |
| tr_crawl | Хитин буравчика | ribbed brown chitin shell plate |
| tr_mite | Зубы малька | handful of tiny sharp fish teeth |
| tr_lurk | Глаз засадника | large deep-sea monster eye, yellow iris with slit pupil |
| tr_grab | Присоска хватателя | single tentacle sucker disk, purple-pink flesh |
| tr_pry | Клюв взломщика | hard dark cephalopod beak |

Готовые файлы класть в `assets/painted/items/<ключ>.webp` (машину — `assets/painted/bilge.webp`) или просто прислать в чат — Claude подключит.
