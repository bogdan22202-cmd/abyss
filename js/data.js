'use strict';
/* ===== константы и данные ===== */
// журнал событий и ошибок: хранится в браузере, скачивается из меню паузы (для отчёта о багах)
// настройки игрока (меню паузы): стик, громкость, качество графики, счётчик кадров
const SET=Object.assign({stick:'dyn',vol:1,mus:.8,q:'auto',fps:false,ctl:'auto',ui:'m'},(()=>{try{return JSON.parse(localStorage.getItem('abyss-set')||'{}')}catch(e){return{}}})());
function setSave(){try{localStorage.setItem('abyss-set',JSON.stringify(SET))}catch(e){}}
const GLOG=(()=>{try{return JSON.parse(localStorage.getItem('abyss-log')||'[]')}catch(e){return[]}})();
function glog(s,kind){const d=new Date(),ts=d.toISOString().slice(5,19).replace('T',' ');GLOG.push(ts+(kind?' ['+kind+'] ':' ')+s);if(GLOG.length>600)GLOG.splice(0,GLOG.length-600)}
function glogSave(){try{localStorage.setItem('abyss-log',JSON.stringify(GLOG))}catch(e){}}
addEventListener('error',e=>{glog((e.message||'?')+' @ '+(e.filename||'').split('/').pop()+':'+(e.lineno||0),'ОШИБКА');glogSave()});
addEventListener('unhandledrejection',e=>{glog(String(e.reason&&e.reason.message||e.reason),'ОШИБКА');glogSave()});
addEventListener('pagehide',glogSave);setInterval(glogSave,15000);
const T=24,LX=19.5*T,LX2=55.5*T,LADS=[19.5*24,55.5*24],PRY=7*T+40;let GH=14,SCY=7*T;// PRY — ось винта: напротив двигателя в машинном
// длина корпуса меняется конструктором (удлинение носа): всё, что от неё зависит, пересчитывает setLen
let GW=61,SCX=30.5*T,HR=GW-2,NOSE=(GW+1)*T;
// высота: 14 рядов у заводской лодки, у свободной постройки — до HTMAX рядов больше
const HTMAX=24;
function setHt(n){n=Math.max(0,Math.min(HTMAX,n|0));if(GH===14+n)return;GH=14+n;SCY=GH*T/2;if(typeof botsLen==='function')botsLen()}
function setLen(n){n=Math.max(0,n|0);if(GW===61+n)return;GW=61+n;HR=GW-2;NOSE=(GW+1)*T;SCX=GW/2*T;if(typeof lenSync==='function')lenSync();if(typeof botsLen==='function')botsLen()}
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),hyp=Math.hypot,pick=a=>a[Math.random()*a.length|0],lerp=(a,b,t)=>a+(b-a)*t;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);

const ROOMS=[
 ['Шлюз',2,6,1,4,0],['Кубрик',8,15,1,4,0],['Коридор',17,21,1,4,0],['Орудийная',23,29,1,4,1],['Рубка',40,45,1,4,4],
 ['Машинное',2,7,6,9,2],['Реактор',9,16,6,9,2],['Шахта',18,21,6,9,2],['Жизнеобесп.',23,29,6,9,3],['Медотсек',31,36,6,9,3],
 ['Балласт 1',2,9,11,12,2,1],['Трюм',18,21,11,12,2],['Балласт 2',40,50,11,12,5,1],['Насосная 1',11,16,11,12,2],['Насосная 2',29,38,11,12,3],
 ['Мастерская',38,43,6,9,5],['Столовая',31,38,1,4,1],['Кладовая',23,27,11,12,3],['Караульная',45,50,6,9,5],['Каюта капитана',47,50,1,4,4],['Склад боеприпасов',52,58,1,4,4],['Арсенал',52,58,6,9,5],['Тюрьма',52,58,11,12,5]
].map(a=>{const r={n:a[0],x0:a[1],x1:a[2],y0:a[3],y1:a[4],box:a[5],bal:!!a[6]};r.wd=r.x1-r.x0+1;r.ht=r.y1-r.y0+1;r.vol=r.wd*r.ht;r.floor=(r.y1+1)*T;r.top=r.y0*T;r.cx=(r.x0+r.x1+1)/2*T;r.L=r.x0*T;r.R=(r.x1+1)*T;r.nc=r.wd*4;return r});

const IT={
 weld:{n:'Сварочный аппарат',s:'Сварка',d:'Заваривает пробоины и двери; дугой можно обжечь тварь вплотную. Работает от аккумулятора: перетащи заряженный на сварку — разряженный вернётся к тебе.',c:'#ffb84a'},
 wrench:{n:'Гаечный ключ',s:'Ключ',d:'Чинит механику: двигатель, насосы, балласт, реактор.',c:'#b8c4c8'},
 screw:{n:'Отвёртка',s:'Отвёртка',d:'Чинит электрику: щиты, пульты, генератор O₂, аккумулятор. Сгоревший щит требует провод в инвентаре.',c:'#e8c840'},
 hose:{n:'Пожарный шланг',s:'Шланг',d:'Тянется от катушки. Держи «Действие»: тушит пожар сильнее огнетушителя, но в отсек набирается вода. Далеко от катушки не уйти.',c:'#c23a2c'},
 ext:{n:'Огнетушитель',s:'Огнетуш.',d:'Держи «Действие», чтобы тушить пожар в отсеке.',c:'#e03a3a'},
 suit:{n:'Водолазный скафандр',s:'Скафандр',d:'Защищает от давления и воды, светит фонарём. Дышит из баллона внутри: перетащи баллон на скафандр.',c:'#ff8c2a'},
 tank:{n:'Баллон O₂',s:'Баллон O₂',d:'Кислород для скафандра. Пустые баллоны заправляются в заправщике в шлюзе.',c:'#4a9cff'},
 fuel:{n:'Аккумулятор',s:'Аккумулятор',d:'Питание для сварочного аппарата и фонаря: перетащи на прибор — разряженный вернётся. Заряжается в зарядной станции (Реакторная).',c:'#6ac84a'},
 rod:{n:'Топливный стержень',s:'Стержень',d:'Топливо реактора. Клади в гнёзда реактора.',c:'#6cc94a'},
 med:{n:'Аптечка',s:'Аптечка',d:'+35 здоровья, останавливает кровь, приводит в сознание. Действие — лечит ближайшего раненого или тебя.',c:'#f0f0f0',st:3},
 band:{n:'Бинт',s:'Бинт',d:'Останавливает кровотечение, +10 здоровья.',c:'#e8e0d0',st:6},
 ammo:{n:'Ящик снарядов',s:'Снаряды',d:'10 выстрелов. Клади в заряжатель в орудийной.',c:'#c9a227'},
 wire:{n:'Провод',s:'Провод',d:'Нужен, чтобы восстановить сгоревший электрощит.',c:'#d87a3a',st:4},
 brk:{n:'Автомат',s:'Автомат',d:'Ставится в слот линии внутри щитка. Выбивает при перегрузе и замыкании на корпус — провод не горит, пожара нет.',c:'#e8ecee',st:4},
 tst:{n:'Прозвонка',s:'Прозвонка',d:'Клипса цепляется на линию в щитке («📎» в списке линий). Держи прозвонку в руке и веди рукой (взгляд) вдоль трассы — пищит тем чаще, чем ближе провод под током. Так находят, где идёт кабель и какой провод от какого прибора.',c:'#e0b040',st:1},
 rel:{n:'Реле с датчиком',s:'Реле',d:'Ставится в слот линии внутри щитка. Само замыкает линию по датчику: вода, мало O₂, лишний ток, люди в отсеке или «нет пожара». Режим — нажатием на нижнюю часть реле.',c:'#4a9a72',st:4},
 tgl:{n:'Тумблер',s:'Тумблер',d:'Ставится в слот линии внутри щитка. Включает и выключает линию без отвёртки.',c:'#8a9aa0',st:4},
 harp:{n:'Гарпунное ружьё',s:'Гарпунник',d:'Оружие против тварей. Заряжается гарпунами: перетащи их на ружьё.',c:'#8a9aa0'},
 spear:{n:'Гарпуны',s:'Гарпуны',d:'Заряды для гарпунного ружья.',c:'#c0c8cc',st:12},
 baton:{n:'Шокер-дубинка',s:'Шокер',d:'Удар током оглушает тварей (мелких надолго). Заряд восстанавливается сам.',c:'#6a8aff'},
 tourn:{n:'Жгут',s:'Жгут',d:'Останавливает кровь из культи или сильное кровотечение на руке/ноге.',c:'#d8402a',st:3},
 hemo:{n:'Кровоостанавливающее',s:'Гемостатик',d:'Укол: уменьшает кровотечение по всему телу, немного восполняет кровь.',c:'#e06070',st:3},
 implant:{n:'Бионический протез',s:'Протез',d:'Заменяет потерянную руку или ногу. Установить может только хирург (медик с навыком медицины ★★★) или хирург госпиталя.',c:'#9aa4aa'},
 splint:{n:'Шина',s:'Шина',d:'Фиксирует перелом руки или ноги.',c:'#d8c8a0',st:3},
 gel:{n:'Гель от ожогов',s:'Ожог-гель',d:'Лечит ожоги.',c:'#ffb070',st:3},
 anti:{n:'Антитоксин',s:'Антитоксин',d:'Выводит яд тварей из крови.',c:'#7ad870',st:3},
 morph:{n:'Обезболивающее',s:'Обезбол.',d:'Снимает боль: с переломом можно двигаться почти нормально. +10 здоровья.',c:'#d0d0ff',st:3},
 defib:{n:'Дефибриллятор',s:'Дефиб.',d:'Два разряда. При остановке сердца открой осмотр пациента и нажми «Разряд». Заряжается на зарядной станции.',c:'#ffbd55'},
 adr:{n:'Адреналин',s:'Адреналин',d:'Мгновенно приводит в сознание и даёт воздух на время.',c:'#ff5a7a',st:3},
 suture:{n:'Шовный набор',s:'Швы',d:'Зашивает глубокие рваные раны, останавливает сильное кровотечение.',c:'#c0e0ff',st:3},
 abx:{n:'Антибиотик',s:'Антибиотик',d:'Лечит инфекцию в незакрытых ранах.',c:'#f0e070',st:3},
 plasma:{n:'Пакет плазмы',s:'Плазма',d:'Восполняет потерю крови.',c:'#d02040',st:2},
 heat:{n:'Грелка',s:'Грелка',d:'Снимает переохлаждение после воды.',c:'#ff9040',st:3},
 jug:{n:'Ручной водосборник',s:'Водосборник',d:'Держи «Действие» в воде — плавно набирает до 8 т воды. Быстро сливается у решётки насоса, у сточной цистерны, в шлюзе или снаружи.',c:'#3a8ad8'},
 mask:{n:'Противодымная маска',s:'Маска',d:'Защищает от дыма, пока лежит у тебя на поясе или в рюкзаке.',c:'#5a6066'},
 valu:{n:'Ценный груз',s:'Ценности',d:'Добыча с затонувших судов. Продаётся на торговых и научных станциях.',c:'#e0c060'},
 bbox:{n:'Чёрный ящик',s:'Чёрный ящик',d:'Бортовой самописец пропавшей лодки. Нужен незнакомцу из бара.',c:'#e06020'},
 sample:{n:'Образец кристалла',s:'Образец',d:'Светящийся кристалл из ледяных каньонов. Нужен учёным.',c:'#9ae0ff',st:5},
 pkg:{n:'Опечатанный пакет',s:'Пакет',d:'Груз незнакомца. Не вскрывать. Довези до нужной станции.',c:'#8a6a4a'},
 hullkit:{n:'Ремкомплект корпуса',s:'Ремкомпл.',d:'Редкий. «Действие» рядом с пробоиной — мгновенно заделывает её полностью.',c:'#5ac8ff'},
 stim:{n:'Боевой стимулятор',s:'Стимулятор',d:'Редкий. На минуту: быстрее движения, перелом не мешает, боль не чувствуется.',c:'#ff6a3a',st:3},
 shotgun:{n:'Дробовик',s:'Дробовик',d:'Оружие для боя внутри лодки: веер дроби. Заряжается патронами (перетащи их на дробовик).',c:'#6a5a4a'},
 shells:{n:'Патроны',s:'Патроны',d:'Дробь для дробовика.',c:'#c8402a',st:12},
 card_cap:{n:'Ключ-карта капитана',s:'Карта кап.',d:'Открывает все запертые двери.',c:'#e0c040'},
 card_sec:{n:'Ключ-карта охраны',s:'Карта охр.',d:'Каюта капитана, арсенал, склад боеприпасов, тюрьма.',c:'#4a7ae0'},
 card_gun:{n:'Ключ-карта стрелка',s:'Карта стр.',d:'Арсенал и склад боеприпасов.',c:'#5ab05a'},
 crate:{n:'Ящик с грузом',s:'Груз',d:'Груз по заданию. Довези до станции сухим: в воде портится.',c:'#a8803a'},
 art:{n:'Древний артефакт',s:'Артефакт',d:'Странный светящийся предмет со дна. Учёные станции хорошо заплатят.',c:'#c86bff'},
 sos:{n:'Аварийный маяк',s:'Маяк SOS',d:'Личный маяк: носи с собой. Включи — «действие» с маяком в руке или кнопка «Включить SOS» в рюкзаке: каждые пару секунд подаёт сигнал SOS. Сонар рубки и ручной сонар показывают, где ты, если сигнал не глушит аномалия. Тратит заряд — перетащи на маяк аккумулятор.',c:'#ff5a4a'},
 foamg:{n:'Пенный пистолет',s:'Пена',d:'Залп ремонтной пены сразу заделывает все трещины и пробоины вокруг точки прицела. Баллона хватает на 4 залпа. Перезарядки нет: перетащи на пистолет новый баллон с пеной, пустой выброси.',c:'#e8d070'},
 foamc:{n:'Баллон с пеной',s:'Баллон пены',d:'Сменный баллон ремонтной пены. Перетащи на пенный пистолет — встанет вместо старого.',c:'#e8d070'},
 glow:{n:'Химсвет',s:'Химсвет',d:'Палочка химического света. Возьми в руку и нажми «действие» — переломишь и бросишь вперёд: светит около четырёх минут, пока не погаснет. Не нужен аккумулятор — выручит, когда на лодке погас свет.',c:'#7dff8a',st:5},
 glowl:{n:'Горящий химсвет',s:'Химсвет',d:'Сломанная палочка: светит зелёным, пока не погаснет. Можно подобрать и переложить. Погасшую — в мусорку.',c:'#7dff8a'},
 light:{n:'Фонарь',s:'Фонарь',d:'Светит, пока в руке (в левой или правой). Тратит заряд аккумулятора — перетащи на фонарь заряженный.',c:'#ffe066'},
 hlamp:{n:'Налобный фонарь',s:'Налобник',d:'Светит вперёд, пока лежит в поясе или рюкзаке — руки свободны. Тратит заряд медленнее ручного; заряжается аккумулятором, как фонарь.',c:'#ffd27a'},
 hsonar:{n:'Ручной сонар',s:'Сонар',d:'Маленький сонар водолаза. Держи в руке снаружи — в углу экрана круг с эхом скал и тварей рядом. Пинг — по кнопке «действие» с сонаром в правой руке (выдаёт тебя).',c:'#6effb0'},
 cutter:{n:'Кислородный резак',s:'Резак',d:'Режет двери (даже запертые) и обжигает тварей вплотную. Работает на баллоне сжатого кислорода: перетащи баллон на резак.',c:'#d86a2a'},
 oxy:{n:'Баллон сжатого кислорода',s:'Кислород',d:'Для резака. ВЗРЫВООПАСЕН: в огне может рвануть, повредив корпус и людей рядом. Продаётся только на шахтёрских аванпостах.',c:'#e8e8e8'},
 ore:{n:'Кристаллы руды',s:'Руда',d:'Светящиеся кристаллы со стен пещеры. Собираются снаружи, продаются на станциях (Скупка).',c:'#7ae0c8',st:6},
 trophy:{n:'Части тварей',s:'Части',d:'Клыки, хитин, железы. Собираются снаружи после разрыва твари, продаются в Скупке.',c:'#c86b8a',st:8},
 pipe:{n:'Кусок трубы',s:'Труба',d:'Тяжёлый обрезок трубы: бьёт сильнее кулака, громко стучит по металлу.',c:'#8a9096'},
 pistol:{n:'Пистолет',s:'Пистолет',d:'Огнестрельное оружие для боя внутри лодки. 12 патронов, точный одиночный выстрел. Заряжается патронами 9 мм (перетащи их на пистолет). Под водой не стреляет.',c:'#4a5056'},
 smg:{n:'Пистолет-пулемёт',s:'ПП',d:'Автоматическое оружие охраны: держи «Огонь» — очередь. 30 патронов 9 мм. Под водой не стреляет.',c:'#3a4046'},
 rounds:{n:'Патроны 9 мм',s:'Патроны 9мм',d:'Для пистолета и пистолета-пулемёта.',c:'#d0a040',st:30},
 vest:{n:'Бронежилет',s:'Бронежилет',d:'Защищает тело: урон по корпусу, рукам и ногам меньше на треть. Работает, когда надет: ячейка «Тело» в снаряжении.',c:'#4a5440'},
 gloves:{n:'Резиновые перчатки',s:'Перчатки',d:'Диэлектрические: защищают от удара током при работе в щите под напряжением и у приборов. Мокрые щиты всё равно опасны, но реже. Работают, когда надеты: ячейка «Руки» в снаряжении. Боту хватает носить их с собой.',c:'#c8a030'},
 helmet:{n:'Каска',s:'Каска',d:'Защищает голову: урон по голове вдвое меньше. Работает, когда надета: ячейка «Голова» в снаряжении.',c:'#5a6048'},
 ration:{n:'Сухой паёк',s:'Паёк',d:'Еда на один приём: «Действие» — съесть (сытость +55). Хранится в холодильнике столовой, продаётся в лавке.',c:'#b89a5a',st:5},
 spoil:{n:'Испорченная еда',s:'Испорч.',d:'Паёк или обед, размокший в воде. Есть можно, но сытость +10 и ты отравишься (−8 здоровья).',c:'#6a7a4a',st:5},
 flask:{n:'Фляга',s:'Фляга',d:'Металлическая фляга на 3 глотка: «Действие» — отпить (жажда −40%). Наполняется у опреснителя кнопкой «Наполнить флягу». Капитан берёт её в рейс.',c:'#8a9aa0'},
 bread:{n:'Хлеб',s:'Хлеб',d:'Буханка: «Действие» — съесть (сытость +40). В воде размокает и портится.',c:'#c89050',st:4},
 water:{n:'Бутылка воды',s:'Вода',d:'Пресная вода из опреснителя: «Действие» — выпить (жажда утолена на 60%). Хранится в холодильнике и в лотке опреснителя.',c:'#5ab0e0',st:4},
 filter:{n:'Фильтр опреснителя',s:'Фильтр',d:'Ставится в опреснитель столовой: хватает на 8 бутылок. Потом забивается солью.',c:'#d8d0b0'},
 filtd:{n:'Забитый фильтр',s:'Заб. фильтр',d:'Фильтр, забитый солью. Выбрось в мусорку мастерской или сразу разбери в фабрикаторе — получишь техническую соль.',c:'#8a8270'},
 salt:{n:'Техническая соль',s:'Соль',d:'Соль из забитых фильтров — сырьё для фабрикатора (химические грелки). Не пищевая: такую ещё надо очищать.',c:'#e8e8e0',st:10},
 batd:{n:'Испорченный аккумулятор',s:'Исп. акк.',d:'Аккумулятор замкнуло в воде — больше не заряжается. Выбрось в мусорку или разбери в фабрикаторе: металлолом и провод.',c:'#6a5a48'},
 scrap:{n:'Металлолом',s:'Лом',d:'Обрезки металла из разобранного хлама — сырьё для фабрикатора.',c:'#8a8070',st:10},
 meal:{n:'Горячий обед',s:'Обед',d:'Приготовлен на плите столовой: «Действие» — съесть (сытость +100). Не портится в воде (в контейнере).',c:'#e0a050',st:4},
 can:{n:'Консервы',s:'Консервы',d:'Сытные консервы: «Действие» — съесть (сытость +80).',c:'#a8b0b4',st:5}
};
// огнестрел: ёмкость, перезарядка, урон, скорость пули, разброс, автоогонь
const FA={pistol:{cap:12,cd:.38,dmg:24,sp:900,spr:.03,auto:false,sh:.1},smg:{cap:30,cd:.11,dmg:13,sp:850,spr:.09,auto:true,sh:.07}};
const FOOD={ration:55,can:80,meal:100,bread:40},DRINK={water:60};
// разборка хлама в фабрикаторе: что во что разбирается (секунды, выход)
const DIS={filtd:{t:20,out:[['salt',3]]},batd:{t:25,out:[['scrap',1],['wire',1]]},pipe:{t:10,out:[['scrap',2]]}};
// что принимает мусорка мастерской
const JUNK=['glowl','filtd','batd','spoil','scrap','pipe','salt'];
// название предмета с учётом вариантов (боевой скафандр — это скафандр с бронёй)
function itN(it,f){if(it&&it.k==='suit'&&it.hv)return f==='s'?'Тяж. скафандр':f==='d'?'Тяжёлый скафандр — как силовая броня: урон втрое меньше, струя из пробоины почти не сносит. Но медленный, и носить его тяжело: воздух из баллона уходит быстрее, а при беге, плавании и работе — ещё быстрее; быстрее приходят голод, жажда и усталость.':'Тяжёлый скафандр';if(it&&it.k==='suit'&&it.arm)return f==='s'?'Боев. скафандр':f==='d'?'Бронированный скафандр охраны: держит воду и давление и вдвое снижает урон. Дышит из баллона.':'Боевой скафандр';return IT[it.k][f]}
function mk(k,n){const it={k,v:k==='filtd'||k==='batd'?0:k==='ammo'?10:k==='harp'||k==='shotgun'?6:FA[k]?FA[k].cap:k==='jug'?0:100,n:n||1};if(k==='suit')it.tank=mk('tank');return it}
const ROLES={
 cap:{n:'Капитан',c:'#2f5fb8',d:'Ведёт лодку: сонар, тяга, глубина',hat:'cap'},
 eng:{n:'Инженер',c:'#c89a1a',d:'Реактор, щиты, электрика',hat:'hard'},
 mech:{n:'Механик',c:'#d0581c',d:'Сварка, насосы, двигатель, выходы наружу',hat:'beanie'},
 med:{n:'Медик',c:'#e8eef0',d:'Лечит и вытаскивает раненых',hat:'band'},
 gun:{n:'Охранник',c:'#4a5266',d:'Шокер и пистолет-пулемёт, орудия на корпусе: твари снаружи и беглецы внутри',hat:'sec'},
 pris:{n:'Заключённый',c:'#e07020',d:'',hat:'none'},
 // стрелок и охранник — одна роль «Охранник» (v128); id 'sec' — пост внутри лодки
 sec:{n:'Охранник',c:'#4a5266',d:'Охранник на посту внутри лодки: шокер и пистолет-пулемёт',hat:'sec'}
};
const DN={ebox:'Аварийный щиток',chest:'Ящик',medkit:'Аптечка',purif:'Опреснитель',trash:'Мусорка',locker:'Шкаф',rack:'Стенд скафандров',dive:'Шкаф водолаза',stove:'Плита',charger:'Зарядная станция',fridge:'Холодильник',o2fill:'Заправщик O₂',airlock:'Пульт шлюза',loader:'Заряжатель орудий',turret:'Пульт орудий',nav:'Навигация и сонар',engine:'Двигатель',bat:'Аккумулятор',reactor:'Реактор',o2:'Генератор O₂',pump:'Трюмные насосы',med:'Медшкаф',balA:'Насос балласта 1',balB:'Насос балласта 2',cargo:'Грузовой ящик',fab:'Фабрикатор',magazine:'Боекомплект',firectl:'Пульт управления огнём',bilge:'Сточная цистерна',box:'Электрощит'};
const REC=[['glow',3,15],['mask',1,20],['jug',1,20],['band',3,15],['suture',2,25],['plasma',1,40],['abx',2,30],['heat',2,15,{salt:1}],['splint',2,20],['gel',2,25],['anti',2,30],['morph',2,30],['adr',1,40],['wire',2,20],['gloves',1,25],['brk',1,30,{scrap:1}],['tgl',1,20,{scrap:1}],['rel',1,35,{scrap:1,wire:1}],['tst',1,30,{scrap:1}],['fuel',1,30],['spear',6,25],['ammo',1,45],['med',1,40],['tank',1,35],['ext',1,40],['filter',1,40],['pipe',1,20,{scrap:2}],['rod',1,100]];
// роли отсеков (на заводской лодке — заводские номера; на пустой их считает shipRI)
let RI={bal:[10,12],cargo:11,cell:22,bridge:4,sec:18,med:9,air:1,dockT:2,dockB:11};
const SLOTS=[['cap','cap',4],['eng','eng',6],['mech','mech',5],['med','med',9],['eng2','eng',5],['mech2','mech',13],['med2','med',9],['g0','gun',3,0],['g1','gun',17,1],['g2','gun',4,2],['g3','gun',1,3],['sec','sec',18],['sec2','sec',21]];
const DEFN=['Орлов','Вера','Тимур','Лиза','Глеб','Роман','Майя','Гордей','Савва','Ника','Захар','Мирон','Борис'];
const DIFFV={easy:{m:.7,d:.65,n:'Лёгкая'},norm:{m:1,d:1,n:'Нормальная'},hard:{m:1.3,d:1.3,n:'Тяжёлая'}};
const DF=()=>DIFFV[(typeof SAVE!=='undefined'&&SAVE&&SAVE.diff)||'norm'];
const LOCKS={cap:['card_cap','card_sec'],gun:['card_cap','card_sec','card_gun'],sec:['card_cap','card_sec'],pris:['card_cap']};const LOCKN={cap:'капитана или охраны',gun:'стрелка, охраны или капитана',sec:'охраны или капитана',pris:'капитана (заблокировано изнутри — или прорежь резаком)'};
const TTYPE={std:{n:'Пушка',d:'Обычное орудие.',p:0},rail:{n:'Рельсотрон',d:'Пробивает насквозь несколько тварей, огромный урон, медленная перезарядка.',p:450},heavy:{n:'Тяжёлая пушка',d:'Медленная, но снаряд разрывается: урон по площади, рвёт тварей на части — потом части можно собрать снаружи.',p:520},flak:{n:'Картечница',d:'Веер картечи на ближней дистанции, быстрая стрельба. Против стай и буравчиков.',p:320}};
const MT={spine:{hp:40,sp:150,r:13},dart:{hp:30,sp:330,r:11},jelly:{hp:55,sp:42,r:24},levi:{hp:300,sp:95,r:42},crawl:{hp:50,sp:150,r:12},mite:{hp:8,sp:270,r:6},lurk:{hp:130,sp:440,r:20},grab:{hp:460,sp:85,r:50},pry:{hp:480,sp:120,r:34}};
const MN={spine:'Хребтовик',dart:'Иглорыб',jelly:'Разрядница',levi:'Пастырь',crawl:'Буравчик',mite:'Малёк-грызун',lurk:'Засадник',grab:'Хвататель',pry:'Взломщик'};

/* ===== иконки предметов ===== */
const ICON={},ICONURL={};
function drawIcon(g,k,s){
 g.save();g.scale(s/48,s/48);g.lineJoin='round';g.lineCap='round';
 const ol=(w=2)=>{g.strokeStyle='#0a1418';g.lineWidth=w;g.stroke()};
 const gr=(x0,y0,x1,y1,a,b)=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
 switch(k){
 case'weld':g.fillStyle=gr(0,14,0,38,'#ffc870','#c8701a');g.beginPath();g.roundRect(6,16,24,20,4);g.fill();ol();g.fillStyle='#333';g.fillRect(10,20,8,5);g.fillStyle='#7af';g.fillRect(11,21,6,3);
  g.strokeStyle='#333';g.lineWidth=3;g.beginPath();g.moveTo(30,24);g.quadraticCurveTo(38,22,38,14);g.stroke();g.fillStyle='#9aa';g.fillRect(35,8,6,8);g.fillStyle='#ffe';g.beginPath();g.arc(38,6,3,0,7);g.fill();g.fillStyle='rgba(120,200,255,.8)';g.beginPath();g.arc(38,6,5,0,7);g.fill();break;
 case'wrench':g.translate(24,24);g.rotate(-.8);g.fillStyle=gr(-4,0,4,0,'#dfe6e8','#8a979c');g.beginPath();g.roundRect(-4,-14,8,30,3);g.fill();ol();g.beginPath();g.arc(0,-16,9,0,7);g.fill();ol();g.fillStyle='#16242a';g.fillRect(-4,-26,8,10);g.beginPath();g.arc(0,17,5,0,7);g.fillStyle='#b8c4c8';g.fill();ol();break;
 case'screw':g.translate(24,24);g.rotate(-.8);g.fillStyle=gr(-6,0,6,0,'#ffe066','#c89a1a');g.beginPath();g.roundRect(-6,4,12,18,5);g.fill();ol();g.fillStyle='#e03a3a';g.fillRect(-6,10,12,4);g.fillStyle='#c8d0d4';g.fillRect(-1.5,-20,3,24);g.strokeStyle='#0a1418';g.lineWidth=1;g.strokeRect(-1.5,-20,3,24);break;
 case'hose':g.strokeStyle='#3a0f0c';g.lineWidth=7;g.beginPath();g.arc(20,26,12,0,7);g.stroke();g.strokeStyle='#c23a2c';g.lineWidth=4;g.beginPath();g.arc(20,26,12,0,7);g.stroke();g.beginPath();g.moveTo(32,26);g.lineTo(40,14);g.stroke();g.fillStyle='#d8b050';g.fillRect(37,6,6,10);break;
 case'ext':g.fillStyle=gr(12,0,30,0,'#ff6a6a','#a81818');g.beginPath();g.roundRect(13,12,18,32,7);g.fill();ol();g.fillStyle='#eee';g.fillRect(15,24,14,8);g.fillStyle='#222';g.fillRect(18,6,8,7);g.strokeStyle='#222';g.lineWidth=3;g.beginPath();g.moveTo(26,9);g.quadraticCurveTo(38,10,36,22);g.stroke();break;
 case'suit':g.fillStyle=gr(0,20,0,46,'#ff9a3a','#b04a10');g.beginPath();g.roundRect(10,22,28,22,8);g.fill();ol();g.fillStyle=gr(0,4,0,26,'#e8eef0','#8a9aa0');g.beginPath();g.arc(24,16,12,0,7);g.fill();ol();g.fillStyle='#1b3a44';g.beginPath();g.ellipse(26,16,7,7.5,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(23,13,2.5,3.5,.4,0,7);g.fill();g.fillStyle='#c9a227';g.fillRect(12,24,24,3);break;
 case'fuel':g.fillStyle=gr(12,0,36,0,'#4a5458','#22282a');g.beginPath();g.roundRect(12,12,24,30,4);g.fill();ol();g.fillStyle='#8a9498';g.fillRect(19,7,10,6);g.fillStyle='#6ac84a';g.fillRect(16,18,16,4);g.fillRect(16,25,16,4);g.fillRect(16,32,16,4);g.fillStyle='#ffe066';g.beginPath();g.moveTo(26,14);g.lineTo(20,25);g.lineTo(24,25);g.lineTo(21,36);g.lineTo(29,22);g.lineTo(25,22);g.closePath();g.globalAlpha=.85;g.fill();g.globalAlpha=1;break;
 case'tank':g.fillStyle=k==='tank'?gr(14,0,34,0,'#7ab8ff','#2a5ab8'):gr(14,0,34,0,'#ff9a5a','#b83a10');g.beginPath();g.roundRect(15,10,18,34,8);g.fill();ol();g.fillStyle='#444';g.fillRect(20,4,8,7);g.fillStyle='#fff';g.font='700 10px Inter';g.textAlign='center';g.fillText(k==='tank'?'O₂':'Г',24,31);break;
 case'rod':g.translate(24,24);g.rotate(-.6);g.shadowColor='#6eff6a';g.shadowBlur=10;g.fillStyle=gr(-5,0,5,0,'#a0ff8a','#2a8a2a');g.fillRect(-5,-16,10,32);g.shadowBlur=0;g.strokeStyle='#0a1418';g.lineWidth=2;g.strokeRect(-5,-16,10,32);g.fillStyle='#8a9aa0';g.fillRect(-7,-20,14,6);g.fillRect(-7,14,14,6);break;
 case'med':g.fillStyle=gr(0,10,0,42,'#ffffff','#c8d0d4');g.beginPath();g.roundRect(8,12,32,26,4);g.fill();ol();g.fillStyle='#e03a4a';g.fillRect(21,16,6,18);g.fillRect(15,22,18,6);g.fillStyle='#888';g.fillRect(19,8,10,5);break;
 case'band':g.fillStyle=gr(0,12,0,38,'#fffaf0','#c8bca8');g.beginPath();g.ellipse(24,26,14,12,0,0,7);g.fill();ol();g.fillStyle='#d8ccb8';g.beginPath();g.ellipse(24,26,5,4,0,0,7);g.fill();g.fillStyle='#fffaf0';g.fillRect(34,22,10,8);break;
 case'ammo':for(let i=0;i<5;i++){g.fillStyle='#e0b840';g.beginPath();g.roundRect(5+i*7.8,9,6,14,[3,3,0,0]);g.fill();g.strokeStyle='#0a1418';g.lineWidth=1;g.stroke()}g.fillStyle=gr(0,17,0,44,'#9a8846','#4a4018');g.beginPath();g.roundRect(2,17,44,27,3);g.fill();ol();g.fillStyle='#222';g.fillRect(6,24,36,3);g.fillStyle='#e0b840';g.fillRect(6,34,12,5);g.fillStyle='#4a4018';g.fillRect(30,34,12,5);break;
 case'brk':g.fillStyle=gr(0,8,0,42,'#ffffff','#c8d0d4');g.beginPath();g.roundRect(13,7,22,35,3);g.fill();ol();g.fillStyle='#2a3236';g.fillRect(19,13,10,14);g.fillStyle='#3ac060';g.fillRect(20,14,8,6);g.fillStyle='#e0b040';g.fillRect(16,32,16,5);g.fillStyle='#8a9aa0';g.fillRect(9,22,4,6);g.fillRect(35,22,4,6);break;
 case'tst':g.fillStyle=gr(0,6,0,44,'#f0c040','#b08020');g.beginPath();g.roundRect(15,6,18,34,4);g.fill();ol();g.fillStyle='#1a2226';g.fillRect(18,10,12,9);g.fillStyle='#6effb0';g.fillRect(19,11,6,7);g.fillStyle='#e03a3a';g.beginPath();g.arc(24,26,3,0,7);g.fill();g.strokeStyle='#d03030';g.lineWidth=2.5;g.beginPath();g.moveTo(24,40);g.quadraticCurveTo(24,46,34,44);g.stroke();g.fillStyle='#d03030';g.fillRect(33,40,7,6);break;
 case'rel':g.fillStyle=gr(0,8,0,42,'#3e6a58','#22392f');g.beginPath();g.roundRect(13,7,22,35,3);g.fill();ol();g.fillStyle='#14201a';g.fillRect(17,24,14,9);g.fillStyle='#6effb0';g.fillRect(19,26,4,5);g.fillStyle='#d8e0e4';g.fillRect(20,11,8,9);g.fillStyle='#8a9aa0';g.fillRect(9,22,4,6);g.fillRect(35,22,4,6);break;
 case'tgl':g.fillStyle=gr(0,10,0,40,'#5a646a','#2a3034');g.beginPath();g.roundRect(10,14,28,26,5);g.fill();ol();g.fillStyle='#1a1e20';g.beginPath();g.arc(24,30,6,0,7);g.fill();g.strokeStyle='#d8e0e4';g.lineWidth=4;g.beginPath();g.moveTo(24,30);g.lineTo(30,8);g.stroke();g.fillStyle='#e03a3a';g.beginPath();g.arc(30,8,3.5,0,7);g.fill();break;
 case'wire':g.strokeStyle='#d87a3a';g.lineWidth=4;for(let i=0;i<3;i++){g.beginPath();g.ellipse(24,24,15-i*4,11-i*3,0,0,7);g.stroke()}g.strokeStyle='#ffcc88';g.lineWidth=1;g.beginPath();g.ellipse(24,24,15,11,0,0,7);g.stroke();g.strokeStyle='#d87a3a';g.lineWidth=4;g.beginPath();g.moveTo(39,24);g.lineTo(46,34);g.stroke();break;
 case'harp':g.translate(24,26);g.rotate(-.35);g.fillStyle=gr(0,-6,0,6,'#b8c4c8','#4a5a62');g.beginPath();g.roundRect(-20,-5,30,10,3);g.fill();ol();g.fillStyle='#5a3a1a';g.beginPath();g.moveTo(-20,-3);g.lineTo(-26,10);g.lineTo(-18,10);g.lineTo(-12,4);g.fill();ol(1.5);g.fillStyle='#ddd';g.fillRect(8,-1.5,14,3);g.beginPath();g.moveTo(22,-4);g.lineTo(28,0);g.lineTo(22,4);g.fill();break;
 case'spear':for(let i=0;i<3;i++){g.save();g.translate(24,24);g.rotate(-.7+i*.15);g.fillStyle='#c0c8cc';g.fillRect(-18,-1.5+i*3-3,34,3);g.fillStyle='#e8eef0';g.beginPath();g.moveTo(16,-5+i*3-3+1.5);g.lineTo(23,i*3-3+1.5);g.lineTo(16,5+i*3-3+1.5);g.fill();g.restore()}break;
 case'crate':g.fillStyle=gr(0,10,0,42,'#c89a4a','#6a4a1a');g.beginPath();g.roundRect(7,12,34,28,3);g.fill();ol();g.strokeStyle='#4a3010';g.lineWidth=2;g.beginPath();g.moveTo(7,12);g.lineTo(41,40);g.moveTo(41,12);g.lineTo(7,40);g.stroke();g.fillStyle='#e0d0a0';g.fillRect(18,22,12,7);break;
 case'art':g.shadowColor='#d08aff';g.shadowBlur=14;g.fillStyle=gr(10,6,38,42,'#f0c0ff','#6a2aa0');g.beginPath();g.moveTo(24,4);g.lineTo(40,20);g.lineTo(32,44);g.lineTo(16,44);g.lineTo(8,20);g.closePath();g.fill();g.shadowBlur=0;ol();g.strokeStyle='#fff8';g.lineWidth=1.5;g.beginPath();g.moveTo(24,10);g.lineTo(24,38);g.moveTo(14,22);g.lineTo(34,22);g.stroke();break;
 case'baton':g.translate(24,24);g.rotate(-.75);g.fillStyle=gr(-4,0,4,0,'#3a3a46','#16161e');g.beginPath();g.roundRect(-4,-2,8,24,3);g.fill();ol();g.fillStyle=gr(-5,0,5,0,'#8aa0ff','#3a4ab8');g.beginPath();g.roundRect(-5,-22,10,22,4);g.fill();ol();g.strokeStyle='#cfe0ff';g.lineWidth=2;g.beginPath();g.moveTo(-8,-24);g.lineTo(-2,-18);g.lineTo(-7,-14);g.moveTo(8,-24);g.lineTo(3,-19);g.lineTo(8,-13);g.stroke();break;
 case'splint':g.fillStyle=gr(0,8,0,40,'#e8dcc0','#a89470');for(const x of[12,30]){g.beginPath();g.roundRect(x,6,7,36,3);g.fill();ol()}g.fillStyle='#fff';g.fillRect(9,14,30,5);g.fillRect(9,30,30,5);break;
 case'gel':g.fillStyle=gr(14,0,34,0,'#ffd0a0','#d0703a');g.beginPath();g.roundRect(15,14,18,28,5);g.fill();ol();g.fillStyle='#555';g.fillRect(19,7,10,8);g.fillStyle='#fff';g.font='700 9px Inter';g.textAlign='center';g.fillText('ОЖ',24,32);break;
 case'anti':case'morph':case'adr':{const col={anti:['#a0ffa0','#2a8a2a'],morph:['#e8e8ff','#7a7ac8'],adr:['#ffa0b0','#c02040']}[k];g.translate(24,24);g.rotate(-.7);g.fillStyle=gr(-5,0,5,0,col[0],col[1]);g.beginPath();g.roundRect(-5,-14,10,24,3);g.fill();ol();g.fillStyle='#ccc';g.fillRect(-1,-22,2,8);g.fillStyle='#555';g.fillRect(-7,10,14,3);g.fillRect(-2,13,4,7);break}
 case'suture':g.fillStyle=gr(0,10,0,40,'#eef6ff','#9ab0c8');g.beginPath();g.roundRect(8,14,32,22,4);g.fill();ol();g.strokeStyle='#335';g.lineWidth=2;g.beginPath();g.arc(20,25,7,Math.PI*1.1,Math.PI*1.9);g.stroke();g.strokeStyle='#888';g.beginPath();g.moveTo(28,18);g.lineTo(36,32);g.stroke();break;
 case'abx':g.fillStyle=gr(14,0,34,0,'#fff8c0','#c8a020');g.beginPath();g.roundRect(15,12,18,30,4);g.fill();ol();g.fillStyle='#fff';g.fillRect(17,20,14,10);g.fillStyle='#c33';g.font='700 8px Inter';g.textAlign='center';g.fillText('АБ',24,28);g.fillStyle='#ddd';g.fillRect(18,6,12,7);break;
 case'defib':{
  g.fillStyle=gr(0,6,0,42,'#ffdc80','#af5d19');g.beginPath();g.roundRect(3,7,42,35,6);g.fill();ol();
  g.fillStyle='#12262a';g.fillRect(8,12,32,18);g.strokeStyle='#74ffd4';g.lineWidth=2;
  g.beginPath();g.moveTo(10,22);for(const [x,y] of [[17,22],[20,15],[24,27],[28,20],[31,22],[38,22]])g.lineTo(x,y);g.stroke();
  g.fillStyle='#9c3722';g.fillRect(11,33,9,5);g.fillStyle='#284746';g.fillRect(25,33,12,5);break}
 case'plasma':g.fillStyle=gr(0,8,0,40,'#ff6080','#900020');g.beginPath();g.roundRect(11,8,26,28,7);g.fill();ol();g.fillStyle='rgba(255,255,255,.4)';g.fillRect(15,12,5,18);g.strokeStyle='#ccc';g.lineWidth=2;g.beginPath();g.moveTo(24,36);g.lineTo(24,46);g.stroke();break;
 case'heat':g.fillStyle=gr(0,10,0,40,'#ffb070','#d05010');g.beginPath();g.roundRect(9,12,30,26,9);g.fill();ol();g.strokeStyle='#fff8';g.lineWidth=2;for(const x of[18,24,30]){g.beginPath();g.moveTo(x,30);g.quadraticCurveTo(x-3,24,x,18);g.stroke()}break;
 case'jug':g.fillStyle=gr(10,0,38,0,'#5ab0ff','#1a5aa8');g.beginPath();g.roundRect(10,12,28,32,5);g.fill();ol();g.fillStyle='#333';g.fillRect(18,5,12,8);g.strokeStyle='#333';g.lineWidth=3;g.beginPath();g.moveTo(30,9);g.quadraticCurveTo(42,8,40,22);g.stroke();g.fillStyle='rgba(255,255,255,.5)';g.fillRect(14,16,4,22);break;
 case'gloves':g.fillStyle=gr(0,8,0,42,'#e0b040','#8a6010');for(const s of[-1,1]){g.save();g.translate(24+s*9,24);g.scale(s,1);g.beginPath();g.roundRect(-7,2,14,18,3);g.fill();g.beginPath();g.roundRect(-7,-12,3.2,15,1.6);g.roundRect(-3.4,-15,3.2,18,1.6);g.roundRect(.2,-14,3.2,17,1.6);g.roundRect(3.8,-10,3.2,13,1.6);g.roundRect(5,-2,6,3.4,1.7);g.fill();g.restore()}ol();g.fillStyle='#5a3e08';g.fillRect(8,40,14,3);g.fillRect(26,40,14,3);break;
 case'flask':g.fillStyle=gr(0,6,0,44,'#b8c4c8','#4a5458');g.beginPath();g.roundRect(12,12,24,32,8);g.fill();ol();g.fillStyle='#3a4044';g.fillRect(19,4,10,9);g.fillStyle='#7a5a30';g.fillRect(13,24,22,8);break;
 case'bread':g.fillStyle=gr(0,14,0,40,'#e0a860','#8a5020');g.beginPath();g.ellipse(24,28,19,12,0,0,7);g.fill();ol();g.strokeStyle='#f0d0a0';g.lineWidth=2;for(const x of[15,23,31]){g.beginPath();g.moveTo(x,20);g.lineTo(x+5,30);g.stroke()}break;
 case'mask':g.fillStyle=gr(0,10,0,40,'#7a8288','#2a3036');g.beginPath();g.roundRect(10,12,28,24,10);g.fill();ol();g.fillStyle='#1a2a30';g.beginPath();g.ellipse(18,22,5,4,0,0,7);g.ellipse(30,22,5,4,0,0,7);g.fill();g.fillStyle='#5a6066';g.beginPath();g.arc(24,38,7,0,7);g.fill();ol();g.strokeStyle='#222';g.lineWidth=3;g.beginPath();g.moveTo(10,20);g.lineTo(3,16);g.moveTo(38,20);g.lineTo(45,16);g.stroke();break;
 case'valu':g.fillStyle=gr(0,12,0,40,'#f0d070','#a07818');g.beginPath();g.roundRect(8,16,32,22,4);g.fill();ol();g.fillStyle='#fff6c0';g.beginPath();g.moveTo(24,8);g.lineTo(30,16);g.lineTo(18,16);g.fill();ol(1.5);g.fillStyle='#6a4a10';g.fillRect(20,24,8,6);break;
 case'bbox':g.fillStyle=gr(0,10,0,40,'#ff8a3a','#a03a10');g.beginPath();g.roundRect(9,12,30,26,4);g.fill();ol();g.fillStyle='#222';g.fillRect(13,16,22,6);g.fillStyle='#fff';g.font='700 7px Inter';g.textAlign='center';g.fillText('REC',24,33);break;
 case'sample':g.shadowColor='#9ae0ff';g.shadowBlur=12;g.fillStyle=gr(14,6,34,42,'#e0f8ff','#3a9ad0');g.beginPath();g.moveTo(24,4);g.lineTo(34,20);g.lineTo(28,44);g.lineTo(18,44);g.lineTo(14,20);g.closePath();g.fill();g.shadowBlur=0;ol();break;
 case'pkg':g.fillStyle=gr(0,12,0,40,'#b08a5a','#6a4a2a');g.beginPath();g.roundRect(9,14,30,24,3);g.fill();ol();g.strokeStyle='#c33';g.lineWidth=3;g.beginPath();g.moveTo(9,26);g.lineTo(39,26);g.moveTo(24,14);g.lineTo(24,38);g.stroke();g.fillStyle='#c33';g.beginPath();g.arc(24,26,4,0,7);g.fill();break;
 case'hullkit':g.fillStyle=gr(0,10,0,40,'#7ad0ff','#2a6a9a');g.beginPath();g.roundRect(8,14,32,24,4);g.fill();ol();g.fillStyle='#ddd';g.fillRect(12,20,10,12);g.fillStyle='#ffd040';g.beginPath();g.moveTo(30,16);g.lineTo(26,26);g.lineTo(30,26);g.lineTo(27,36);g.lineTo(35,24);g.lineTo(31,24);g.lineTo(34,16);g.fill();break;
 case'stim':g.translate(24,24);g.rotate(-.7);g.fillStyle=gr(-5,0,5,0,'#ffb080','#c03a10');g.beginPath();g.roundRect(-5,-15,10,26,3);g.fill();ol();g.fillStyle='#ccc';g.fillRect(-1,-23,2,8);g.fillStyle='#ff0';g.fillRect(-3,-6,6,3);break;
 case'shotgun':g.translate(24,26);g.rotate(-.3);g.fillStyle=gr(0,-5,0,5,'#9aa0a6','#4a5056');g.beginPath();g.roundRect(-6,-5,30,5,2);g.fill();ol();g.beginPath();g.roundRect(-6,0,26,4,2);g.fill();ol();g.fillStyle='#6a4a2a';g.beginPath();g.moveTo(-6,-5);g.lineTo(-24,0);g.lineTo(-22,8);g.lineTo(-6,4);g.fill();ol(1.5);break;
 case'shells':for(let i=0;i<4;i++){g.fillStyle=gr(0,10,0,40,'#ff6a4a','#a0200a');g.beginPath();g.roundRect(9+i*8,12,7,24,2);g.fill();ol(1.2);g.fillStyle='#d0a040';g.fillRect(9+i*8,32,7,6)}break;
 case'card_cap':case'card_sec':case'card_gun':{const col={card_cap:'#e0c040',card_sec:'#4a7ae0',card_gun:'#5ab05a'}[k];g.fillStyle=gr(0,12,0,38,'#f0f0f0','#b0b8c0');g.beginPath();g.roundRect(6,12,36,24,4);g.fill();ol();g.fillStyle=col;g.fillRect(6,16,36,7);g.fillStyle='#c8a030';g.fillRect(10,26,9,7);g.fillStyle='#555';g.fillRect(22,28,16,2);g.fillRect(22,32,12,2);break}
 case'sos':{g.translate(24,24);g.fillStyle=gr(0,-14,0,14,'#ffb070','#c8401a');g.beginPath();g.roundRect(-10,-14,20,28,5);g.fill();ol();g.fillStyle='#1a1a1a';g.fillRect(-7,-4,14,12);g.fillStyle='#ff3a2a';g.beginPath();g.arc(0,-9,4,0,7);g.fill();ol(1.2);g.fillStyle='#ffe0a0';g.font='700 7px Inter';g.textAlign='center';g.fillText('SOS',0,5);g.textAlign='start';g.strokeStyle='#2a2a2a';g.lineWidth=2;g.beginPath();g.moveTo(6,-14);g.lineTo(9,-21);g.stroke();break}
 case'foamc':{g.translate(24,24);g.fillStyle=gr(-9,0,9,0,'#f4e08a','#b89a30');g.beginPath();g.roundRect(-9,-14,18,30,6);g.fill();ol();g.fillStyle='#3a3a3a';g.fillRect(-4,-20,8,7);ol(1.2);g.fillStyle='#fff6d0';g.fillRect(-6,-4,12,8);g.fillStyle='#6a5a20';g.font='700 6px Inter';g.textAlign='center';g.fillText('ПЕНА',0,2);g.textAlign='start';break}
 case'foamg':{g.translate(24,24);g.rotate(-.15);g.fillStyle=gr(0,-8,0,8,'#7a8890','#3a454c');g.beginPath();g.roundRect(-16,-8,28,12,3);g.fill();ol();g.fillStyle='#2a3034';g.fillRect(12,-6,10,6);ol(1.2);g.fillStyle='#4a545a';g.fillRect(-10,4,8,13);ol(1.2);g.fillStyle=gr(-6,0,6,0,'#f4e08a','#b89a30');g.beginPath();g.roundRect(-3,-19,10,13,3);g.fill();ol(1.2);g.fillStyle='#fff6d0';g.beginPath();g.arc(24,-3,3,0,7);g.arc(27,-7,2,0,7);g.fill();break}
 case'glow':case'glowl':{g.translate(24,24);g.rotate(-.7);const on=k==='glowl';if(on){const h=g.createRadialGradient(0,0,2,0,0,22);h.addColorStop(0,'rgba(125,255,138,.55)');h.addColorStop(1,'rgba(125,255,138,0)');g.fillStyle=h;g.fillRect(-24,-24,48,48)}g.fillStyle=gr(0,-5,0,5,on?'#d8ffd0':'#9ad8a0',on?'#5adc6a':'#3a7a48');g.beginPath();g.roundRect(-17,-5,30,10,5);g.fill();ol();g.fillStyle='#2a3034';g.fillRect(13,-3,6,6);g.beginPath();g.arc(19,0,3,0,7);g.strokeStyle='#2a3034';g.lineWidth=1.5;g.stroke();if(!on){g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-13,-3,18,2)}break}
 case'light':g.translate(24,24);g.rotate(-.5);g.fillStyle=gr(0,-6,0,6,'#ffe066','#b88a10');g.beginPath();g.roundRect(-16,-6,24,12,3);g.fill();ol();g.fillStyle='#ccc';g.beginPath();g.moveTo(8,-9);g.lineTo(16,-11);g.lineTo(16,11);g.lineTo(8,9);g.fill();ol(1.5);g.fillStyle='rgba(255,255,200,.9)';g.fillRect(15,-9,3,18);break;
 case'hlamp':g.strokeStyle='#3a3026';g.lineWidth=5;g.beginPath();g.ellipse(22,26,15,10,0,0,7);g.stroke();g.strokeStyle='#6a5640';g.lineWidth=2.5;g.stroke();g.fillStyle=gr(0,18,0,34,'#ffe066','#b88a10');g.beginPath();g.roundRect(30,18,12,14,3);g.fill();ol();g.fillStyle='rgba(255,255,210,.95)';g.beginPath();g.arc(42,25,4,0,7);g.fill();ol(1.2);break;
 case'hsonar':g.fillStyle=gr(0,8,0,42,'#5a6a70','#28343a');g.beginPath();g.roundRect(9,8,30,34,6);g.fill();ol();g.fillStyle='#021c14';g.beginPath();g.arc(24,23,11,0,7);g.fill();g.strokeStyle='rgba(110,255,176,.5)';g.lineWidth=1;g.beginPath();g.arc(24,23,6,0,7);g.stroke();g.strokeStyle='#6effb0';g.lineWidth=2;g.beginPath();g.moveTo(24,23);g.lineTo(32,17);g.stroke();g.fillStyle='#ffb84a';g.beginPath();g.arc(19,27,2,0,7);g.fill();g.fillStyle='#e0a940';g.fillRect(16,37,16,3);break;
 case'pistol':g.translate(22,24);g.rotate(-.15);g.fillStyle=gr(0,-7,0,2,'#9aa4aa','#3e464c');g.beginPath();g.roundRect(-14,-8,30,9,2);g.fill();ol();g.fillStyle='#2a2e32';g.beginPath();g.moveTo(-12,1);g.lineTo(-2,1);g.lineTo(-6,18);g.lineTo(-16,16);g.closePath();g.fill();ol();g.strokeStyle='#0a1418';g.lineWidth=2;g.beginPath();g.arc(1,4,4,0,Math.PI);g.stroke();g.fillStyle='#c8d0d4';g.fillRect(10,-7,5,2);break;
 case'smg':g.translate(24,24);g.rotate(-.12);g.fillStyle=gr(0,-7,0,3,'#7a848a','#30383e');g.beginPath();g.roundRect(-16,-7,34,10,2);g.fill();ol();g.fillStyle='#22262a';g.fillRect(18,-4,6,3);g.beginPath();g.moveTo(-14,3);g.lineTo(-6,3);g.lineTo(-9,15);g.lineTo(-16,14);g.closePath();g.fill();ol();g.fillStyle='#3a3f44';g.beginPath();g.roundRect(2,3,5,16,1);g.fill();ol(1.5);g.strokeStyle='#5a6268';g.lineWidth=2;g.beginPath();g.moveTo(-16,-4);g.lineTo(-24,-2);g.lineTo(-24,6);g.stroke();break;
 case'rounds':g.fillStyle=gr(0,22,0,42,'#5a6a4a','#2a3420');g.beginPath();g.roundRect(8,24,32,18,3);g.fill();ol();for(let i=0;i<5;i++){g.fillStyle='#d8b040';g.beginPath();g.roundRect(11+i*6,10,5,15,[3,3,0,0]);g.fill();g.strokeStyle='#0a1418';g.lineWidth=1;g.stroke()}g.fillStyle='#e8e0c0';g.font='700 8px Inter';g.textAlign='center';g.fillText('9мм',24,37);break;
 case'ration':g.fillStyle=gr(0,10,0,40,'#d8bc7a','#8a6a30');g.beginPath();g.roundRect(8,12,32,26,3);g.fill();ol();g.fillStyle='#5a7a3a';g.fillRect(8,20,32,7);g.fillStyle='#fff6d8';g.font='700 7px Inter';g.textAlign='center';g.fillText('ПАЁК',24,26);g.strokeStyle='#6a4a20';g.lineWidth=1;g.beginPath();g.moveTo(12,32);g.lineTo(36,32);g.stroke();break;
 case'can':g.fillStyle=gr(12,0,36,0,'#e0e6ea','#7a868c');g.beginPath();g.roundRect(13,12,22,28,3);g.fill();ol();g.fillStyle='#c8402a';g.fillRect(13,19,22,13);g.fillStyle='#fff';g.font='700 6px Inter';g.textAlign='center';g.fillText('МЯСО',24,28);g.strokeStyle='#5a6266';g.lineWidth=1;g.beginPath();g.ellipse(24,13,10,2.5,0,0,7);g.stroke();break;
 case'vest':g.fillStyle=gr(0,8,0,42,'#6a7458','#323a28');g.beginPath();g.moveTo(12,8);g.lineTo(20,8);g.lineTo(24,14);g.lineTo(28,8);g.lineTo(36,8);g.lineTo(40,20);g.lineTo(38,42);g.lineTo(10,42);g.lineTo(8,20);g.closePath();g.fill();ol();g.fillStyle='#262c20';g.fillRect(14,22,8,8);g.fillRect(26,22,8,8);g.fillRect(14,32,20,5);break;
 case'helmet':g.fillStyle=gr(0,10,0,36,'#7a8060','#3a3e2c');g.beginPath();g.ellipse(24,28,17,14,0,Math.PI,0);g.lineTo(43,30);g.lineTo(5,30);g.closePath();g.fill();ol();g.fillStyle='rgba(140,200,255,.55)';g.fillRect(12,28,24,5);g.fillStyle='#2a2e22';g.fillRect(22,14,4,6);break;
 case'cutter':g.translate(24,26);g.rotate(-.35);g.fillStyle=gr(0,-6,0,6,'#e08040','#904010');g.beginPath();g.roundRect(-18,-5,22,10,3);g.fill();ol();g.fillStyle='#5a6268';g.fillRect(4,-3,14,6);g.fillStyle='#c8d0d4';g.fillRect(18,-1.5,6,3);g.fillStyle='#ffd080';g.beginPath();g.moveTo(24,0);g.lineTo(30,-3);g.lineTo(30,3);g.fill();g.strokeStyle='#333';g.lineWidth=2;g.beginPath();g.moveTo(-14,5);g.quadraticCurveTo(-14,16,-4,16);g.stroke();break;
 case'oxy':g.fillStyle=gr(14,0,34,0,'#f4f4f4','#9aa0a4');g.beginPath();g.roundRect(15,10,18,34,8);g.fill();ol();g.fillStyle='#2a5ab8';g.fillRect(15,18,18,5);g.fillStyle='#444';g.fillRect(20,4,8,7);g.fillStyle='#c82a2a';g.font='700 9px Inter';g.textAlign='center';g.fillText('O₂',24,36);g.fillStyle='#ffd040';g.beginPath();g.moveTo(24,25);g.lineTo(28,31);g.lineTo(20,31);g.fill();break;
 case'pipe':g.translate(24,24);g.rotate(-.7);g.fillStyle=gr(0,-5,0,5,'#b8c0c4','#5a6268');g.fillRect(-20,-5,40,10);g.strokeStyle='#0a1418';g.lineWidth=2;g.strokeRect(-20,-5,40,10);g.fillStyle='#2a3034';g.beginPath();g.ellipse(20,0,2.5,5,0,0,7);g.fill();g.fillStyle='rgba(120,60,20,.5)';g.fillRect(-8,-5,6,10);break;
 case'ore':g.shadowColor='#7ae0c8';g.shadowBlur=10;for(const[x,y,h,a]of[[18,40,22,-.3],[26,40,28,.1],[33,40,18,.4]]){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=gr(-4,0,4,0,'#c8fff0','#2a9a88');g.beginPath();g.moveTo(-5,0);g.lineTo(0,-h);g.lineTo(5,0);g.closePath();g.fill();g.restore()}g.shadowBlur=0;g.fillStyle='#3a3430';g.beginPath();g.ellipse(25,41,15,4,0,0,7);g.fill();break;
 case'spoil':g.fillStyle=gr(0,10,0,40,'#8a9a5a','#4a5a2a');g.beginPath();g.moveTo(8,14);g.lineTo(40,12);g.lineTo(38,38);g.lineTo(10,40);g.closePath();g.fill();ol();g.fillStyle='rgba(60,90,30,.8)';for(const[x,y,r]of[[16,22,4],[30,30,5],[24,16,3]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.strokeStyle='#d8e8a0';g.lineWidth=1.5;for(const x of[18,28]){g.beginPath();g.moveTo(x,10);g.quadraticCurveTo(x+4,5,x,0);g.stroke()}break;
 case'water':g.fillStyle='#1a3a50';g.fillRect(19,5,10,5);g.fillStyle=gr(12,0,36,0,'rgba(120,200,240,.95)','rgba(40,110,170,.95)');g.beginPath();g.moveTo(20,10);g.lineTo(28,10);g.lineTo(28,15);g.quadraticCurveTo(35,17,35,24);g.lineTo(35,41);g.quadraticCurveTo(35,44,32,44);g.lineTo(16,44);g.quadraticCurveTo(13,44,13,41);g.lineTo(13,24);g.quadraticCurveTo(13,17,20,15);g.closePath();g.fill();ol();g.fillStyle='rgba(255,255,255,.45)';g.fillRect(16,22,3,18);g.fillStyle='#e8f6ff';g.fillRect(13,28,22,7);g.fillStyle='#2a6aa0';g.font='700 6px Inter';g.textAlign='center';g.fillText('H₂O',24,34);break;
 case'filter':case'filtd':{const cl=k==='filtd';g.fillStyle=gr(10,0,38,0,cl?'#8a8270':'#efe8d0',cl?'#4a4438':'#b8ae88');g.beginPath();g.roundRect(12,8,24,34,4);g.fill();ol();g.fillStyle=cl?'#3a362c':'#7a7458';for(let i=0;i<6;i++)g.fillRect(14,12+i*5,20,2);g.fillStyle='#5a6a70';g.fillRect(10,5,28,5);g.fillRect(10,40,28,5);if(cl){g.fillStyle='rgba(240,240,230,.85)';for(const[x,y]of[[16,18],[29,24],[20,31],[31,14],[24,37]]){g.beginPath();g.arc(x,y,2.2,0,7);g.fill()}}break}
 case'batd':g.fillStyle=gr(12,0,36,0,'#5a4a3a','#2a2018');g.beginPath();g.roundRect(12,12,24,30,4);g.fill();ol();g.fillStyle='#6a6458';g.fillRect(19,7,10,6);g.fillStyle='#3a2e24';g.fillRect(16,18,16,4);g.fillRect(16,25,16,4);g.fillRect(16,32,16,4);g.fillStyle='rgba(160,90,40,.75)';for(const[x,y,r]of[[17,15,4],[31,34,5],[29,20,3]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.strokeStyle='#ff5a3a';g.lineWidth=3;g.beginPath();g.moveTo(14,14);g.lineTo(34,40);g.stroke();break;
 case'scrap':g.fillStyle=gr(0,10,0,42,'#a8a49a','#5a5850');g.beginPath();g.moveTo(6,36);g.lineTo(14,18);g.lineTo(24,24);g.lineTo(30,12);g.lineTo(42,30);g.lineTo(36,42);g.lineTo(12,42);g.closePath();g.fill();ol();g.fillStyle='rgba(140,80,40,.6)';g.fillRect(16,30,8,6);g.fillRect(30,24,5,8);g.strokeStyle='#2a2a26';g.lineWidth=2;g.beginPath();g.moveTo(14,24);g.lineTo(22,34);g.moveTo(32,18);g.lineTo(36,30);g.stroke();g.fillStyle='#d8d4c8';g.beginPath();g.arc(22,27,2,0,7);g.arc(34,33,2,0,7);g.fill();break;
 case'salt':g.fillStyle=gr(0,14,0,42,'#c8c0a8','#7a7058');g.beginPath();g.moveTo(8,40);g.lineTo(12,18);g.lineTo(36,18);g.lineTo(40,40);g.closePath();g.fill();ol();g.fillStyle='#f4f4ee';g.beginPath();g.moveTo(12,20);g.quadraticCurveTo(24,6,36,20);g.fill();for(const[x,y]of[[18,13],[27,11],[31,16]]){g.fillRect(x,y,3,3)}g.fillStyle='#4a4030';g.font='700 7px Inter';g.textAlign='center';g.fillText('NaCl',24,34);break;
 case'meal':g.fillStyle=gr(0,26,0,42,'#e8e4dc','#8a8478');g.beginPath();g.ellipse(24,30,17,7,0,0,Math.PI);g.lineTo(7,30);g.fill();ol();g.fillStyle='#c8803a';g.beginPath();g.ellipse(24,30,15,4,0,0,7);g.fill();g.fillStyle='#e8c060';for(const[x,y]of[[18,29],[26,31],[30,28]]){g.beginPath();g.arc(x,y,2.2,0,7);g.fill()}g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.5;for(const x of[17,24,31]){g.beginPath();g.moveTo(x,22);g.quadraticCurveTo(x-3,16,x,10);g.stroke()}break;
 case'trophy':g.fillStyle=gr(0,10,0,40,'#e8dcc0','#8a7a5a');g.beginPath();g.moveTo(10,40);g.quadraticCurveTo(14,14,30,8);g.quadraticCurveTo(22,22,22,40);g.closePath();g.fill();ol();g.fillStyle=gr(0,20,0,42,'#8a4a6a','#3a1a2a');g.beginPath();g.ellipse(32,34,10,7,0,0,7);g.fill();ol();g.fillStyle='rgba(255,200,240,.6)';g.beginPath();g.arc(30,32,2,0,7);g.fill();break;
 case'tourn':g.fillStyle='#d8402a';g.beginPath();g.roundRect(8,20,32,8,3);g.fill();ol();g.fillStyle='#2a2a2a';g.fillRect(20,16,8,16);g.strokeStyle='#e8e0d0';g.lineWidth=2;g.beginPath();g.moveTo(24,12);g.lineTo(24,36);g.stroke();break;
 case'hemo':g.translate(24,24);g.rotate(-.7);g.fillStyle=gr(-5,0,5,0,'#ff8a9a','#a02030');g.beginPath();g.roundRect(-5,-14,10,24,3);g.fill();ol();g.fillStyle='#ccc';g.fillRect(-1,-22,2,8);g.fillStyle='#fff';g.fillRect(-3,-4,6,2);g.fillRect(-1,-6,2,6);break;
 case'implant':g.strokeStyle='#5a6268';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(12,10);g.lineTo(22,24);g.lineTo(34,36);g.stroke();g.strokeStyle='#c8d0d4';g.lineWidth=3;g.stroke();g.fillStyle='#3a8ad8';for(const[x,y]of[[12,10],[22,24]]){g.beginPath();g.arc(x,y,3.4,0,7);g.fill()}g.fillStyle='#9aa4aa';g.beginPath();g.arc(36,38,5,0,7);g.fill();ol(1.5);break;
 }
 g.restore();
}
for(const k in IT){const c=document.createElement('canvas');c.width=c.height=96;drawIcon(c.getContext('2d'),k,96);ICON[k]=c;ICONURL[k]=c.toDataURL()}
