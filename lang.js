/* Localisation — Russian dictionary, live DOM translation and a language switch. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const RU = {
    /* ------- chrome & title ------- */
    'A Chronicle of Embers & Void': 'Хроника Углей и Пустоты',
    'The old sigils are failing. Something stirs beneath the Hollow Barrow, and the moon over Emberfall burns too bright.':
      'Древние печати слабеют. Под Пустым Курганом что-то шевелится, а луна над Эмберфоллом горит слишком ярко.',
    'Continue Chronicle': 'Продолжить хронику',
    'No chronicle found': 'Хроника не найдена',
    'New Chronicle': 'Новая хроника',
    'How to Play': 'Как играть',
    'WASD to move · J to strike · R dash · 1–5 skills': 'WASD — движение · J — удар · R — рывок · 1–5 — навыки',
    'WASD to move · J strike · Q ultimate · 1–4 arts · R dash': 'WASD — движение · J — удар · Q — ультимативная · 1–4 — искусства · R — рывок',
    'Playable in Telegram': 'Доступно в Telegram',
    'v0.9.0 · Beta · Playable in Telegram': 'v0.9.0 · Бета · Доступно в Telegram',
    'v0.10.0 · Beta · Playable in Telegram': 'v0.10.0 · Бета · Доступно в Telegram',
    'Close': 'Закрыть',
    'Back': 'Назад',
    'Leave': 'Уйти',
    'Understood': 'Понятно',
    'Resume': 'Продолжить',
    'Settings': 'Настройки',
    'Options': 'Параметры',
    'Tune the experience.': 'Настройте игру под себя.',
    'Music': 'Музыка',
    'Sound effects': 'Звуковые эффекты',
    'Left-handed controls': 'Управление для левшей',
    'Auto-aim': 'Автонаведение',
    'Reset chronicle': 'Сбросить хронику',
    'Erase': 'Стереть',
    'Saves live in this browser and, inside Telegram, in your cloud storage.':
      'Сохранения хранятся в этом браузере, а в Telegram — ещё и в облаке.',
    'Language': 'Язык',
    'Erase this chronicle and start over? This cannot be undone.': 'Стереть эту хронику и начать заново? Это нельзя отменить.',
    'Start a new chronicle? Your current progress will be overwritten.': 'Начать новую хронику? Текущий прогресс будет потерян.',
    'Wider realms await': 'Впереди — просторные земли',
    'Turn your phone sideways': 'Поверните телефон горизонтально',
    'The dungeons, corridors and skill bar are built for a landscape view. Rotate the phone, or let the game request it for you.':
      'Подземелья, коридоры и панель навыков рассчитаны на горизонтальный экран. Поверните телефон или разрешите игре сделать это.',
    'Open landscape': 'Открыть горизонтально',
    'Play in portrait': 'Играть вертикально',
    'Screen orientation': 'Ориентация экрана',
    'Landscape': 'Горизонтально',

    /* ------- class selection ------- */
    'Choose your path': 'Выберите свой путь',
    'A beginning, not a cage. Every class can learn every art.': 'Начало, а не клетка. Любой класс может освоить любое искусство.',
    'Four callings stand at the edge of the chronicle. Each lends a different strength to the first steps — none closes a road forever.':
      'Четыре призвания стоят у начала хроники. Каждое даёт свою силу на первых шагах — и ни одно не закрывает путь навсегда.',
    'Begin chronicle': 'Начать хронику',
    'A calling is a beginning, not a limit.': 'Призвание — начало, а не предел.',
    'Your current chronicle will be overwritten only when you begin.': 'Текущая хроника будет перезаписана только после начала.',
    'Warrior': 'Воин',
    'Mage': 'Маг',
    'Assassin': 'Ассасин',
    'Ranger': 'Лучник',
    'Steel and endurance': 'Сталь и стойкость',
    'Flame and hidden lore': 'Пламя и тайные знания',
    'Shadow and precision': 'Тень и точность',
    'Bow and cunning': 'Лук и хитрость',
    'A shield between the dark and the people behind you. Slow to fall, heavy to answer.':
      'Щит между тьмой и теми, кто за спиной. Падает неохотно, отвечает тяжело.',
    'Knowledge sharpened into fire. Fragile, but the world bends around a spoken word.':
      'Знание, заострённое в пламя. Хрупок, но мир гнётся вокруг сказанного слова.',
    'The strike that lands before the warning. Speed, precision and a short way out.':
      'Удар, что приходит раньше предупреждения. Скорость, точность и короткий путь отхода.',
    'Distance is the safest armour. Every arrow finds the seam in the plate.':
      'Расстояние — самая надёжная броня. Каждая стрела находит шов в доспехе.',
    'High health and defence': 'Много здоровья и защиты',
    'Heavy physical strikes': 'Тяжёлые физические удары',
    'Chance to counter melee blows': 'Шанс контратаковать в ближнем бою',
    'Extra mana and magic power': 'Больше маны и силы магии',
    'Elemental arts hit harder': 'Стихийные искусства бьют сильнее',
    'More casts before the well runs dry': 'Больше заклинаний до истощения',
    'Higher critical chance': 'Выше шанс крита',
    'Faster movement': 'Выше скорость',
    'Shorter dash recovery': 'Быстрее восстанавливается рывок',
    'Basic attacks fire arrows': 'Базовая атака выпускает стрелы',
    'Long reach and sure aim': 'Дальний радиус и точное прицеливание',
    'Heightened critical eye': 'Обострённое чувство крита',
    'Class': 'Класс',
    'Counter': 'Контратака',

    /* ------- field manual ------- */
    'Field Manual': 'Полевое руководство',
    'A short guide to staying alive in the realms.': 'Краткое руководство по выживанию в этих землях.',
    'Move': 'Движение',
    'WASD / arrow keys / joystick': 'WASD / стрелки / джойстик',
    'Strike': 'Удар',
    'J or Space — tap the world on mobile': 'J или пробел — на телефоне коснитесь мира',
    'Dash': 'Рывок',
    'K, R or Shift — brief invulnerability': 'K, R или Shift — короткая неуязвимость',
    'Skills': 'Навыки',
    '1–5 · unlock as you level': '1–5 · открываются с уровнем',
    '1–4 · Q ultimate · unlock as you level': '1–4 — искусства · Q — ультимативная · открываются с уровнем',
    'Potion': 'Зелье',
    'H — health potion · 3s cooldown': 'H — зелье здоровья · перезарядка 3с',
    'Interact': 'Взаимодействие',
    'E — talk, enter portals, use shrines': 'E — говорить, входить в порталы, использовать святилища',
    'Panels': 'Панели',
    'I inventory · C character · K skills · M map · Esc menu':
      'I инвентарь · C персонаж · K навыки · T задания · M карта · Esc меню',
    "Follow Elder Maren's chronicle. Wolves first, then the barrow beneath Whisperwood. Shrines restore health and mana; Brann in the village sells steel and draughts. Your progress saves automatically — locally, and in Telegram cloud storage when available.":
      'Следуйте хронике старейшины Марен. Сначала волки, затем курган под Шёпотным Лесом. Святилища восстанавливают здоровье и ману, а Бранн в деревне продаёт сталь и зелья. Прогресс сохраняется автоматически — локально и, в Telegram, в облаке.',
    'Tip: dash through a wind-up attack, then punish.': 'Совет: уйдите рывком от замаха, затем бейте в ответ.',

    /* ------- hud / panels ------- */
    'Wanderer': 'Странник',
    'Spellcaster': 'Заклинатель',
    'Hunter': 'Охотник',
    'Chronicle': 'Хроника',
    'Character': 'Персонаж',
    'Inventory': 'Инвентарь',
    'Satchel': 'Сумка',
    'Quests': 'Задания',
    'Map of the Realms': 'Карта земель',
    'The Known World': 'Известный мир',
    'Paused': 'Пауза',
    'Respite': 'Передышка',
    'Arts': 'Искусства',
    'The Forge & Ledger': 'Кузница и счётная книга',
    'The road has changed you.': 'Дорога изменила вас.',
    'Crit': 'Крит',
    'Steel is honest. These are not.': 'Сталь честна. Эти искусства — нет.',
    'Unlocks at level': 'Откроется на уровне',
    'Threshold': 'Порог',
    'Guardian': 'Хранитель',
    'Foes before the guardian': 'Врагов до хранителя',
    'Tribute': 'Добыча',
    'Not yet': 'Не сейчас',
    'Enter': 'Войти',
    'Buy': 'Купить',
    'Equip': 'Надеть',
    'Use': 'Использовать',
    'Sell': 'Продать',
    'Weapon': 'Оружие',
    'Armor': 'Броня',
    'Trinket': 'Талисман',
    'empty': 'пусто',
    'Attack': 'Атака',
    'Defense': 'Защита',
    'Critical': 'Критический удар',
    'Health': 'Здоровье',
    'Mana': 'Мана',
    'Movement': 'Скорость',
    'Open Satchel': 'Открыть сумку',
    'Equipment shapes every stat above.': 'Экипировка определяет все характеристики выше.',
    'Press 1–5 in the world to cast.': 'Нажмите 1–5 в мире, чтобы применить навык.',
    'Press 1–4 to cast an active art. Press Q for your ultimate.': 'Нажмите 1–4, чтобы применить активное искусство. Q — ультимативная способность.',
    'Shrines restore health and mana. Portals lead to dungeons.': 'Святилища восстанавливают здоровье и ману. Порталы ведут в подземелья.',
    'You': 'Вы',
    'No use for this.': 'Бесполезно.',
    'Your pack is empty. The road ahead is generous with loot — and with teeth.':
      'Сумка пуста. Дорога щедра на добычу — и на клыки.',
    'Foes Felled': 'Врагов повержено',
    'Falls': 'Падений',
    'Journey': 'В пути',
    'Save & Return to Title': 'Сохранить и выйти в меню',
    'Retreat to Emberfall': 'Отступить в Эмберфолл',
    'Progress saves whenever you close a panel, level up, or finish a chapter.':
      'Прогресс сохраняется при закрытии панели, повышении уровня и завершении главы.',
    'Brann buys ore, relics and old stories.': 'Бранн скупает руду, реликвии и старые истории.',
    'Complete': 'Завершено',
    'In progress': 'В процессе',
    'Sealed': 'Запечатано',
    'cleared': 'зачищено',
    'Speak': 'Говорить',
    'Warden': 'Хранитель',
    'Unknown': 'Неизвестно',
    'No chronicle found': 'Хроника не найдена',

    /* ------- stats / rarity / kinds ------- */
    'common': 'обычное', 'fine': 'хорошее', 'rare': 'редкое', 'epic': 'эпическое', 'legend': 'легендарное',
    'weapon': 'оружие', 'armor': 'броня', 'helmet': 'шлем', 'cloak': 'плащ', 'trinket': 'талисман', 'consumable': 'расходник', 'material': 'материал',

    'Weapons': 'Оружие',
    'Armor': 'Броня',
    'Helmet': 'Шлем',
    'Cloak': 'Плащ',
    'Trinket': 'Талисман',
    'Nothing owned yet.': 'Пока ничего нет.',
    'worn': 'надето',
    'Your hero': 'Ваш герой',
    'Leather Cap': 'Кожаный шлем',
    'Boiled leather over a wooden frame. It will not stop a maul, but it stops the rain.':
      'Вываренная кожа на деревянном каркасе. От молота не спасёт, но от дождя — вполне.',
    'Iron Helm': 'Железный шлем',
    'A plain soldier’s helm. Dented twice, and both times the head beneath it was grateful.':
      'Простой солдатский шлем. Дважды помят — и дважды голова под ним была благодарна.',
    'Emberforged Helm': 'Шлем эмберховки',
    'Forged with a horn of the Cinder Crypt’s beasts. The metal still remembers the heat.':
      'Выкован с рогом зверя из Пепельного склепа. Металл до сих пор помнит жар.',
    'Crown of the Silent Void': 'Венец Безмолвной Пустоты',
    'A circlet of night that never touches the brow. Thoughts arrive quieter beneath it.':
      'Обруч ночи, что не касается лба. Под ним мысли приходят тише.',
    'Worn Cloak': 'Потрёпанный плащ',
    'Heavy wool, patched at the hem. It keeps the wind off, and that is enough.':
      'Тяжёлая шерсть, подшитая по краю. Держит ветер — и довольно.',
    'Whisperwood Cloak': 'Плащ Шёпот-леса',
    'Woven from moss-dyed wool. Hunters swear the trees lean in to listen when it is worn.':
      'Соткан из мхом окрашенной шерсти. Охотники клянутся, что деревья склоняются слушать.',
    'Cinder Cloak': 'Пепельный плащ',
    'Charred at the edges, warm to the touch. Ash never quite settles on it.':
      'Обожжён по краям, тёплый на ощупь. Пепел на нём не задерживается.',
    'Mantle of the Void': 'Мантия Пустоты',
    'It casts no shadow of its own. The fabric drinks the light and gives back a colder one.':
      'Не отбрасывает собственной тени. Ткань пьёт свет и возвращает его холоднее.',
    /* ------- items ------- */
    'Rusted Shortsword': 'Ржавый короткий меч',
    'Pitted, notched, and older than the village well. It has kept a dozen watchmen alive.':
      'Щербатый, выщербленный и старше деревенского колодца. Он спас не одного стража.',
    'Iron Longsword': 'Железный длинный меч',
    'Brann’s best work in years. Balanced, honest steel for an honest blade.':
      'Лучшая работа Бранна за годы. Уравновешенная честная сталь для честного клинка.',
    "Warden's Edge": 'Клинок Хранителя',
    'Taken from the Hollow Warden. The runes along the fuller still remember the light.':
      'Снят с Пустого Хранителя. Руны вдоль дола всё ещё помнят свет.',
    'Emberfang': 'Угольный Клык',
    'Forged in the Cinder Crypt. The blade runs warm even in deep winter.':
      'Выкован в Пепельном Склепе. Клинок тёплый даже в лютую зиму.',
    'Voidreaver': 'Разрыватель Пустоты',
    'A sword made from the silence between stars. It cuts what should not be cuttable.':
      'Меч из тишины между звёздами. Режет то, что резать нельзя.',
    "Traveler's Coat": 'Плащ странника',
    'Waxed canvas and a warm hood. It smells faintly of woodsmoke and rain.':
      'Промасленный холст и тёплый капюшон. Пахнет дымом и дождём.',
    'Studded Leather Vest': 'Клёпаный кожаный жилет',
    'Boiled leather with iron studs. Lighter than plate, and far more forgiving.':
      'Вываренная кожа с железными заклёпками. Легче лат и куда снисходительнее.',
    "Warden's Plate": 'Латы Хранителя',
    'Barrow-iron, cold to the touch. The dead warden wore it for three hundred years.':
      'Курганное железо, холодное на ощупь. Мёртвый хранитель носил их триста лет.',
    'Ember Mail': 'Угольная кольчуга',
    'Links of blackened steel that glow like coals when struck. It does not rust.':
      'Кольца чернёной стали, тлеющие от удара. Не ржавеет.',
    'Aegis of the Void': 'Эгида Пустоты',
    'A mantle of night sky. Arrows seem to forget it is there.':
      'Мантия ночного неба. Стрелы будто забывают, что она здесь.',
    'Wolf-Fang Charm': 'Оберег из волчьего клыка',
    'A gloom-wolf fang on a leather cord. The forest respects it, grudgingly.':
      'Клык сумрачного волка на кожаном шнуре. Лес уважает его — скрепя сердце.',
    'Sigil of Embers': 'Печать Углей',
    'The Emberlord’s heart, cooled into a sigil. It answers to no one now.':
      'Сердце Владыки Углей, остывшее в печать. Теперь оно никому не служит.',
    'Heart of the Void': 'Сердце Пустоты',
    'A single point of absolute dark. Looking at it too long makes your ears ring.':
      'Одна точка абсолютной тьмы. Если смотреть долго, начинает звенеть в ушах.',
    'Crimson Draught': 'Багровое зелье',
    'Bitter herbs and honey. Restores 40% of your health.': 'Горькие травы и мёд. Восстанавливает 40% здоровья.',
    'Azure Phial': 'Лазурный флакон',
    'Cold as river water. Restores 50% of your mana.': 'Холоден как речная вода. Восстанавливает 50% маны.',
    'Elixir of Dawn': 'Эликсир Рассвета',
    'Bottled sunrise. Fully restores health and mana.': 'Рассвет в бутылке. Полностью восстанавливает здоровье и ману.',
    'Rune Shard': 'Осколок руны',
    'A splinter of humming stone. Brann pays well for these.': 'Щепка гудящего камня. Бранн хорошо за них платит.',
    'Ash Relic': 'Пепельная реликвия',
    'A blackened disc etched with a forgotten house sigil.': 'Почерневший диск с гербом забытого дома.',

    /* ------- skills ------- */
    'Cleave': 'Рассечение',
    'A wide sweeping cut that strikes every foe around you.': 'Широкий размашистый удар по всем врагам вокруг.',
    'Emberbolt': 'Угольная стрела',
    'Hurl a shard of living flame at a distant enemy.': 'Бросьте осколок живого пламени в далёкого врага.',
    'Mending Light': 'Целящий свет',
    'Draw warm light into your wounds and close them.': 'Влейте тёплый свет в раны, чтобы закрыть их.',
    'Whirlwind': 'Вихрь',
    'Become a storm of steel, cutting everything nearby twice.': 'Станьте бурей стали, дважды рассекая всё вокруг.',
    'Starfall': 'Звёздный дождь',
    'Call a shard of the night sky down upon your enemies.': 'Обрушьте осколок ночного неба на врагов.',

    /* ------- quests ------- */
    'Wolves at the Woodline': 'Волки у опушки',
    'Gloom-wolves have been dragging off goats — and now children — from the edge of Whisperwood. Thin the pack before it grows bold enough to test the palisade.':
      'Сумрачные волки таскают коз — а теперь и детей — с опушки Шёпотного Леса. Проредите стаю, пока она не осмелела настолько, чтобы пробовать частокол.',
    'Slay gloom-wolves in Whisperwood': 'Убить сумрачных волков в Шёпотном Лесу',
    'The Hollow Warden': 'Пустой Хранитель',
    'The barrow beneath Whisperwood has opened, and something in rusted plate walks its halls. End it, and bring back proof. The old sigil on its chest will do.':
      'Курган под Шёпотным Лесом открылся, и что-то в ржавых латах бродит по его залам. Покончите с ним и принесите доказательство. Сгодится старая печать с его груди.',
    'Defeat the Hollow Warden in the Hollow Barrow': 'Победить Пустого Хранителя в Пустом Кургане',
    'Ashes on the Wind': 'Пепел по ветру',
    'Ash falls on Emberfall though no fire burns nearby. The Cinder Wastes are waking. Cut down what crawls out of them and learn what stirs.':
      'Пепел падает на Эмберфолл, хотя огня поблизости нет. Пепельные Пустоши пробуждаются. Рубите то, что из них выползает, и узнайте, что там шевелится.',
    'Defeat cinder creatures in the Wastes': 'Победить пепельных тварей в Пустошах',
    'The Emberlord': 'Владыка Углей',
    'Beneath the Cinder Crypt, the Emberlord wears a crown of coals and calls himself king of a dead country. Take his sigil. Burn nothing on the way down.':
      'Под Пепельным Склепом Владыка Углей носит корону из углей и зовёт себя королём мёртвой страны. Заберите его печать. Не сожгите ничего по пути вниз.',
    'Defeat the Emberlord in the Cinder Crypt': 'Победить Владыку Углей в Пепельном Склепе',
    'The Void Gate': 'Врата Пустоты',
    'Two sigils burn in your pack and the third gate has opened at the world’s edge. Whatever waits behind it has been waiting a very long time. Go finish the story.':
      'Две печати горят в вашей сумке, и третьи врата открылись на краю мира. То, что ждёт за ними, ждало очень долго. Идите и закончите историю.',
    'Defeat the Void Sovereign in the Void Sanctum': 'Победить Владыку Пустоты в Святилище Пустоты',
    'Elder Maren': 'Старейшина Марен',
    'Brann Coalfist': 'Бранн Углекуз',
    'Keeper of Emberfall': 'Хранительница Эмберфолла',
    'Smith & Merchant': 'Кузнец и торговец',

    /* ------- dungeons ------- */
    'The Hollow Barrow': 'Пустой Курган',
    'A barrow that was sealed for good reason.': 'Курган, который запечатали не зря.',
    'The Cinder Crypt': 'Пепельный Склеп',
    'Where a dead king keeps a burning court.': 'Где мёртвый король держит горящий двор.',
    'The Void Sanctum': 'Святилище Пустоты',
    'The last door. It was never locked — only waiting.': 'Последняя дверь. Она никогда не была заперта — только ждала.',
    'Seal the Hollow Barrow first': 'Сначала запечатайте Пустой Курган',
    'Both sigils must burn': 'Обе печати должны гореть',
    'Hollow Barrow': 'Пустой Курган',
    'Cinder Crypt': 'Пепельный Склеп',
    'Void Sanctum': 'Святилище Пустоты',
    'This place has already fallen to you. It can be cleared again.':
      'Это место уже пало перед вами. Его можно зачистить снова.',

    /* ------- the six thresholds ------- */
    'The Forgotten Forest': 'Забытый лес',
    'An old wood where the trees remember every trespass.': 'Старый лес, где деревья помнят каждое вторжение.',
    'Moss has swallowed the pilgrim road and the barrow beneath the roots has opened again. Something in rusted plate walks its halls, and the forest grows quieter wherever it passes. Find the old sigil and end the watch.':
      'Мох поглотил паломническую дорогу, и курган под корнями снова открылся. Нечто в ржавых латах бродит по его залам, и лес затихает там, где оно проходит. Найдите древнюю печать и прекратите эту стражу.',
    'The Cursed Catacombs': 'Проклятые катакомбы',
    'A dead court keeps its candles burning underground.': 'Мёртвый двор поддерживает свечи под землёй.',
    'The catacombs were sealed with iron and prayer, and both have failed. A king who refused the grave holds court among the bones, and his subjects still answer the bell. Take his crown and the crypt will finally go quiet.':
      'Катакомбы запечатали железом и молитвой — и то и другое не выдержало. Король, отказавшийся от могилы, держит двор среди костей, и его подданные до сих пор отвечают на звон. Заберите его корону, и склеп наконец умолкнет.',
    'The Ice Fortress': 'Ледяная крепость',
    'A citadel grown from a single frozen heartbeat.': 'Цитадель, выросшая из одного замёрзшего сердцебиения.',
    'Beyond the pass, a fortress of blue ice rises where no stone was ever quarried. Its lord wears winter like a crown, and the halls are kept at a temperature that kills the living slowly. Bring fire in your blood and a blade that does not shatter.':
      'За перевалом поднимается крепость из синего льда там, где никогда не добывали камень. Её владыка носит зиму как корону, а залы держатся при температуре, что медленно убивает живых. Возьмите с собой огонь в крови и клинок, который не расколется.',
    'The Fire Ruins': 'Огненные руины',
    'A city that burned for a hundred years and never went out.': 'Город, горевший сто лет и так и не погас.',
    'The ruins still glow from within. Ash falls like snow and the stones are warm to the touch, because something vast sleeps beneath them and breathes. Wake it carefully, or it will wake the whole waste with it.':
      'Руины до сих пор светятся изнутри. Пепел падает как снег, а камни тёплые на ощупь, потому что под ними спит и дышит нечто огромное. Будите его осторожно — иначе оно разбудит вместе с собой всю пустошь.',
    'The Lost Dimension': 'Потерянное измерение',
    'A place that was never meant to have a door.': 'Место, которому никогда не полагалось иметь дверь.',
    'The gate opens on nothing at all, and the nothing is looking back. Islands of broken world drift in a violet dark, and the keeper of the abyss counts every step you take. Whatever it offers you, do not accept.':
      'Врата открываются в ничто, и это ничто смотрит в ответ. Острова разбитого мира дрейфуют в фиолетовой тьме, а хранитель бездны считает каждый ваш шаг. Что бы он вам ни предложил — не соглашайтесь.',
    'The Sky Citadel': 'Небесная цитадель',
    'The last throne, hanging above a broken heaven.': 'Последний трон, подвешенный над расколотым небом.',
    'The citadel drifted free of the earth when its god fell, and it has been falling upward ever since. Broken bells ring without wind, and a winged shape sits the throne with a halo it no longer deserves. End the oldest story in the realms.':
      'Цитадель оторвалась от земли, когда пал её бог, и с тех пор падает вверх. Разбитые колокола звонят без ветра, а крылатая фигура сидит на троне с ореолом, которого больше не заслуживает. Завершите самую древнюю историю этих земель.',
    'The Ashen Reach': 'Пепельные пределы',
    'Frostvein Peaks': 'Морозные пики',
    'The Sundered Sky': 'Расколотое небо',
    'The Drowned Abbey': 'Затонувшее аббатство',
    'Whisperwood Marsh': 'Болота Шёпотного Леса',
    'The bells still ring beneath the black water.': 'Колокола всё ещё звонят под чёрной водой.',
    'An abbey sank into the marsh with its congregation still inside. Cold water fills every nave, and a pale figure walks the flooded choir stalls ringing a bell that no living hand touches. The sisters below have kept their vigil far too long.':
      'Аббатство затонуло в болоте вместе с прихожанами. Холодная вода залила каждый неф, и бледная фигура ходит по затопленным хорам, звоня в колокол, к которому не прикасается ни одна живая рука. Сёстры внизу слишком долго несут свою стражу.',
    'The Obsidian Pit': 'Обсидиановая яма',
    'A wound in the waste that breathes hot glass.': 'Рана в пустоши, дышащая горячим стеклом.',
    'The pit was dug by no mortal hand. Black glass lines its walls in sheets, and something made of the same stone moves at the bottom with the patience of a landslide. Every step down is a step into a furnace that has been waiting to close.':
      'Яму вырыла не рука смертного. Чёрное стекло покрывает её стены листами, и нечто из того же камня движется на дне с терпением оползня. Каждый шаг вниз — шаг в печь, которая ждала, чтобы сомкнуться.',
    'The Mirror Sanctum': 'Зеркальное святилище',
    'Every reflection here has its own intentions.': 'У каждого отражения здесь свои намерения.',
    'A sanctum of black mirrors hangs at the edge of the void, and none of the reflections agree on who is standing before them. Their queen wears a hundred faces and offers each visitor the one they most want to see. Break the glass before it learns your name.':
      'Святилище чёрных зеркал висит на краю пустоты, и ни одно отражение не согласно с тем, кто стоит перед ним. Их королева носит сотню лиц и предлагает каждому то, что он больше всего хочет увидеть. Разбейте стекло, пока оно не узнало ваше имя.',
    'The Ancient Warden': 'Древний страж',
    'The Dead King': 'Король мёртвых',
    'The Frost Lord': 'Повелитель мороза',
    'The Ashen Dragon': 'Пепельный дракон',
    'The Abyss Keeper': 'Хранитель бездны',
    'The Fallen God': 'Павший бог',
    'The Tidebound Abbess': 'Привязанная к приливу аббатиса',
    'The Obsidian Colossus': 'Обсидиановый колосс',
    'The Mirror Queen': 'Зеркальная королева',
    'Defeat the Ancient Warden first': 'Сначала победите Древнего стража',
    'Defeat the Dead King first': 'Сначала победите Короля мёртвых',
    'Defeat the Frost Lord first': 'Сначала победите Повелителя мороза',
    'Defeat the Ashen Dragon first': 'Сначала победите Пепельного дракона',
    'Defeat the Abyss Keeper first': 'Сначала победите Хранителя бездны',
    'The gate remembers every place you have bled in. Six doors hang in its light — some open, some still waiting for a name. Nothing opens until you choose it, and nothing follows you in.':
      'Врата помнят каждое место, где вы пролили кровь. Шесть дверей висят в их свете — одни открыты, другие всё ещё ждут своего имени. Ничто не откроется, пока вы не выберете, и ничто не пойдёт за вами следом.',
    'Six thresholds, one choice': 'Шесть порогов, один выбор',
    '9 thresholds, one choice': 'Девять порогов, один выбор',
    'The gate remembers every place you have bled in. 9 doors hang in its light — some open, some still waiting for a name. Nothing opens until you choose it, and nothing follows you in.':
      'Врата помнят каждое место, где вы пролили кровь. Девять дверей висят в их свете — одни открыты, другие всё ещё ждут своего имени. Ничто не откроется, пока вы не выберете, и ничто не пойдёт за вами следом.',
    'Foes': 'Противники',
    'Recommended level': 'Рекомендуемый уровень',
    'Main foes': 'Основные противники',
    'Rewards': 'Награды',
    'Difficulty': 'Сложность',
    'Begin the descent': 'Начать прохождение',
    'Already cleared once.': 'Уже зачищено однажды.',
    'The gate is open to you.': 'Врата открыты для вас.',
    'Boss of this place. It will not share the hall.': 'Босс этого места. Он не уступит зал.',
    'Coin and experience': 'Золото и опыт',
    'The gate opens only on your word. Select a difficulty, then begin the descent — nothing starts by standing near the portal.':
      'Врата открываются только по вашему слову. Выберите сложность и начните спуск — ничего не начнётся оттого, что вы просто стоите у портала.',
    'Open': 'Открыто',
    'Veteran': 'Ветеран',
    'Legend': 'Легенда',
    'Legends': 'Legends',
    'Foes at their written level · tribute ×1': 'Свой уровень · добыча ×1',
    'Foes 2 levels higher · tribute ×1.5': 'Выше на 2 уровня · добыча ×1.5',
    'Foes 4 levels higher · tribute ×2.2': 'Выше на 4 уровня · добыча ×2.2',
    'The Fallen God is unmade. Six sigils cool in your pack, and for the first time in an age the night over Emberfall is only night. The bards will get most of it wrong, but they will sing it anyway.':
      'Павший бог уничтожен. Шесть печатей остывают в вашей сумке, и впервые за век ночь над Эмберфоллом — просто ночь. Барды почти всё переврут, но петь всё равно будут.',
    'The old forest has opened around a barrow, and something in rusted plate walks its halls. End it, and bring back proof. The old sigil on its chest will do.':
      'Старый лес расступился вокруг кургана, и нечто в ржавых латах бродит по его залам. Покончите с ним и принесите доказательство. Древняя печать на его груди подойдёт.',
    'Defeat the Ancient Warden in the Forgotten Forest': 'Победите Древнего стража в Забытом лесу',
    'Beneath the Cursed Catacombs, the Dead King wears a crown of coals and calls himself king of a dead country. Take his sigil. Burn nothing on the way down.':
      'Под Проклятыми катакомбами Король мёртвых носит корону из углей и называет себя королём мёртвой страны. Заберите его печать. Ничего не сожгите по пути вниз.',
    'Defeat the Dead King in the Cursed Catacombs': 'Победите Короля мёртвых в Проклятых катакомбах',
    'Defeat the Abyss Keeper in the Lost Dimension': 'Победите Хранителя бездны в Потерянном измерении',

    /* ------- world places ------- */
    'Emberfall': 'Эмберфолл',
    'Whisperwood': 'Шёпотный Лес',
    'Cinder Wastes': 'Пепельные Пустоши',
    'The Void Gate': 'Врата Пустоты',
    'The Green Reach': 'Зелёный Предел',
    'Shrine of the Hearth': 'Святилище Очага',
    'Shrine of Cinders': 'Святилище Углей',
    'Shrine of Roots': 'Святилище Корней',

    /* ------- foes ------- */
    'Gloom Wolf': 'Сумрачный волк',
    'Thornback Brute': 'Шипастый громила',
    'Ash Imp': 'Пепельный бес',
    'Stone Sentinel': 'Каменный страж',
    'Barrow Wisp': 'Курганный огонёк',
    'Crypt Horror': 'Склепный ужас',
    'Emberlord': 'Владыка Углей',
    'Void Sovereign': 'Владыка Пустоты',

    /* ------- toasts & notices ------- */
    'Already at full strength': 'Силы уже полны',
    'No draughts left': 'Зелья закончились',
    'Not enough gold': 'Не хватает золота',
    'Not enough mana': 'Не хватает маны',
    'Your pack is full': 'Сумка переполнена',
    'Pack is full': 'Сумка переполнена',
    'You are unharmed': 'Вы не ранены',
    'The shrine is still quiet': 'Святилище пока молчит',
    'Objective advanced': 'Цель задания продвинулась',
    'Found ': 'Найдено: ',
    'Sold ': 'Продано: ',
    'Bought ': 'Куплено: ',
    'Equipped ': 'Экипировано: ',
    'for ': 'за ',
    'gold': 'золота',
    'just now': 'только что',
    'yesterday': 'вчера',
    'Lv': 'Ур.',
    'Lv ': 'Ур. ',
    'The last page is written, wanderer. Emberfall sleeps easier, and the moon no longer burns so bright. Whatever you do now, you do for yourself.':
      'Последняя страница дописана, странник. Эмберфолл спит спокойнее, и луна больше не горит так ярко. Что бы вы ни делали теперь — вы делаете это для себя.',
    'The road is long and the night is longer. Keep your blade close.':
      'Дорога длинна, а ночь ещё длиннее. Держите клинок под рукой.',
    'Steel, leather, and something for the road. Coin first, questions later — my forge does not run on goodwill.':
      'Сталь, кожа и кое-что в дорогу. Сначала монета, потом вопросы — моя кузница не работает на доброй воле.',
    'I will see it done': 'Я сделаю это',
    'Show me the chronicle': 'Покажи хронику',
    'Rest a while': 'Отдохну немного',
    'Read the chronicle': 'Прочитать хронику',
    'Show me your wares': 'Покажи товар',
    'Another time': 'В другой раз',
    'Farewell': 'Прощайте',
    'You Have Fallen': 'Вы пали',
    'The dark takes what it can. You wake in Elyria, lighter by a tenth of your coin — but alive, and wiser.':
      'Тьма берёт что может. Вы просыпаетесь в Элирии, легче на десятую часть монет — но живым и поумневшим.',
    'Level': 'Уровень',
    'Foes felled': 'Врагов повержено',
    'Falls': 'Падений',
    'Rise at Emberfall': 'Подняться в Элирии',
    'Rise in Elyria': 'Подняться в Элирии',
    'Elyria is a safe haven — no foes walk these streets.': 'Элирия — безопасная гавань. Врагов на этих улицах нет.',
    'Return to Title': 'Выйти в меню',
    'The Chronicle Is Complete': 'Хроника завершена',
    'The Void Sovereign is unmade. The three sigils cool in your pack, and for the first time in an age the night over Emberfall is only night. The bards will get most of it wrong, but they will sing it anyway.':
      'Владыка Пустоты уничтожен. Три печати остывают в вашей сумке, и впервые за век ночь над Эмберфоллом — просто ночь. Барды почти всё переврут, но петь всё равно будут.',
    'Gold': 'Золото',
    'Keep exploring': 'Продолжить путь',
    'Return to Emberfall': 'Вернуться в Эмберфолл',
    'Cleared': 'зачищено',

    /* ---------------- Elyria, the city ---------------- */
    'Elyria': 'Элирия',
    'Hall of Whispers': 'Зал Шёпота',
    'The Vault': 'Сокровищница',
    'The Gilded Scale': 'Позолоченные Весы',
    'The Forge': 'Кузница',
    'Hall of Arts': 'Зал Искусств',
    'Hall of Paths': 'Зал Путей',
    'Dungeon Gate': 'Врата Подземелий',
    'Open the dungeon gate': 'Открыть врата подземелий',
    'Walk the wilds': 'Выйти в дикие земли',
    'Return to Elyria': 'Вернуться в Элирию',
    'Retreat to Elyria': 'Отступить в Элирию',
    'Reward awaits in Elyria': 'Награда ждёт в Элирии',
    'The Gate': 'Врата',
    'Step back': 'Назад',
    'Reset arts · 120': 'Сбросить искусства · 120',
    'Reset path · 100': 'Сбросить путь · 100',
    'Ilya Voss': 'Илья Восс',
    'Dorn Hammerfall': 'Дорн Хаммерфолл',
    'Veya Starweave': 'Вея Звёздная Нить',
    'Kael Ironroot': 'Каэл Железный Корень',
    'Orin Vaultkeep': 'Орин Хранитель Сокровищницы',
    'Merchant of Elyria': 'Торговец Элирии',
    'Master Smith': 'Мастер-кузнец',
    'Mistress of Arts': 'Наставница искусств',
    'Master of Paths': 'Наставник путей',
    'Keeper of the Vault': 'Хранитель сокровищницы',
    'Keeper of the Chronicle': 'Хранительница хроники',
    'Coin, herbs and honest steel — Elyria runs on all three. Have a look, and mind the prices.':
      'Монеты, травы и честная сталь — на этих трёх стоит вся Элирия. Смотрите товар и не торгуйтесь слишком рьяно.',
    'Give me your blade and enough coin, and I will make it remember what it was forged for.':
      'Дайте мне клинок и достаточно монет — и я напомню ему, для чего его ковали.',
    'Arts are not learned in a hurry. Pay for the lesson, and I will shorten the road for you.':
      'Искусства не учатся в спешке. Заплатите за урок — и я сокращу вам дорогу.',
    'Every scar is a lesson, but chosen training is better. Where shall your strength go?':
      'Каждый шрам — урок, но выбранная тренировка лучше. Куда направим вашу силу?',
    'What you cannot carry, I will keep. Nothing walks out of this vault but by your word.':
      'Что не можете унести — сохраню я. Ничто не покинет эту сокровищницу без вашего слова.',
    'Temper my gear': 'Закалить снаряжение',
    'Teach me an art': 'Научите искусству',
    'Shape my path': 'Направить мой путь',
    'Open the vault': 'Открыть сокровищницу',
    'Coin, herbs and honest steel. Ilya pays half the listed price for anything you no longer need.':
      'Монеты, травы и честная сталь. Илья платит половину цены за всё, что вам больше не нужно.',
    'Wares': 'Товары',
    'Sell from your pack': 'Продать из сумки',
    'Prices are fixed. Ilya has a family.': 'Цены твёрдые. У Ильи есть семья.',
    'Nothing in your pack is worth coin to Ilya.': 'Илье неинтересно ничего из вашей сумки.',
    'Draught': 'Зелье',
    'Gear': 'Снаряжение',
    'Tempering is not enchantment. It is patience, coal and a hammer that knows its work. Every rank holds.':
      'Закалка — не чары. Это терпение, уголь и молот, который знает своё дело. Каждый ранг остаётся навсегда.',
    'Nothing equipped': 'Ничего не надето',
    'Masterwork': 'Высший класс',
    'Temper': 'Закалить',
    'Current attack': 'Текущая атака',
    'Current defence': 'Текущая защита',
    'Upgrades apply to whatever you have equipped, now and later.':
      'Улучшения действуют на то, что надето сейчас, и на будущее снаряжение.',
    'Every art can be taught early, for a price. Every art can be mastered, for a greater one. Mastery lends twelve percent of power per rank.':
      'Любое искусство можно изучить раньше срока — за плату. И довести до мастерства — за большую. Каждый ранг мастерства добавляет двенадцать процентов силы.',
    'taught': 'изучено',
    'Learn': 'Изучить',
    'Mastered': 'Мастерство',
    'Resetting forgets taught arts and mastery, but never the levels you earned.':
      'Сброс забывает изученные искусства и мастерство, но не отнимает заработанные уровни.',
    'Reset arts ·': 'Сбросить искусства ·',
    'Each point lends 2.4 attack, and steel answers to it.': 'Каждое очко даёт 2,4 атаки — сталь это чувствует.',
    'Each point lends 16 health. The body remembers.': 'Каждое очко даёт 16 здоровья. Тело помнит.',
    'Each point lends 1.2 defence and a touch more critical chance.': 'Каждое очко даёт 1,2 защиты и немного шанса крита.',
    'Each point lends 9 mana. The arts drink deep.': 'Каждое очко даёт 9 маны. Искусства пьют глубоко.',
    'Strength': 'Сила',
    'Vitality': 'Живучесть',
    'Agility': 'Ловкость',
    'Spirit': 'Дух',
    'Intelligence': 'Интеллект',
    'Precision': 'Меткость',
    'Endurance': 'Выносливость',
    'Physical power': 'Физическая сила',
    'Magic power': 'Магическая сила',
    'Attack speed': 'Скорость атаки',
    'Dodge': 'Уклонение',
    'Dodge chance': 'Шанс уклонения',
    'Health regen': 'Регенерация здоровья',
    'Mana regen': 'Регенерация маны',
    'Attributes': 'Характеристики',
    'Spent': 'Вложено',
    'Unspent points': 'Свободные очки',
    'Total earned': 'Всего получено',
    'Resets': 'Сбросы',
    'Final attributes': 'Итоговые характеристики',
    'What you carry, with and without the weight of your gear.':
      'Что вы несёте с собой — в снаряжении и без него.',
    'Without gear': 'Без снаряжения',
    'With gear': 'Со снаряжением',
    'Physical power. Each point lends 2.4 to weapon blows.':
      'Физическая сила. Каждое очко даёт +2,4 к ударам оружием.',
    'Attack speed and evasion. Each point quickens the hand and the step.':
      'Скорость атаки и уклонение. Каждое очко ускоряет руку и шаг.',
    'Magic power. Each point lends 2.4 to fire, frost, storm and arcane arts.':
      'Магическая сила. Каждое очко даёт +2,4 к огню, льду, молниям и тайным искусствам.',
    'A keen eye. Each point lends critical chance and armour penetration.':
      'Зоркий глаз. Каждое очко даёт шанс критического удара и пробитие брони.',
    'A body that endures. Each point lends 16 health and 1.2 defence.':
      'Тело, которое терпит. Каждое очко даёт 16 здоровья и 1,2 защиты.',
    'The well within. Each point restores health and mana more quickly.':
      'Источник внутри. Каждое очко ускоряет восстановление здоровья и маны.',
    'Every scar is a lesson, but chosen training is better. Three points answer each level. Steel can lend its own strength — but only the path you choose is yours.':
      'Каждый шрам — урок, но выбранная тренировка лучше. Каждый уровень приносит три очка. Сталь тоже даёт силу, но лишь выбранный путь принадлежит вам.',
    'Return every spent attribute point?': 'Вернуть все вложенные очки характеристик?',
    'This reset is free.': 'Этот сброс бесплатный.',
    'Your equipment and levels are untouched.': 'Снаряжение и уровни останутся прежними.',
    'Keep points': 'Оставить очки',
    'Confirm reset': 'Подтвердить сброс',
    'Nothing to reset': 'Нечего сбрасывать',
    'Free': 'Бесплатно',
    'Kael in Elyria can reset your path': 'Каэль в Элирии может сбросить ваш путь',
    'Every scar is a lesson, but chosen training is better. Spend what your road has given you.':
      'Каждый шрам — урок, но выбранная тренировка лучше. Потратьте то, что дала вам дорога.',
    'Attack · Defence': 'Атака · Защита',
    'Critical chance': 'Шанс крита',
    'Resetting returns every spent point.': 'Сброс вернёт все потраченные очки.',
    'Reset path ·': 'Сбросить путь ·',
    'The vault is empty. It keeps what you cannot.': 'Сокровищница пуста. Она хранит то, что вы не можете унести.',
    'Your pack is empty.': 'Ваша сумка пуста.',
    'In the vault': 'В сокровищнице',
    'In your pack': 'В сумке',
    'Take': 'Забрать',
    'Store': 'Сложить',
    'Stacks move whole. Equipment in the vault is safe from loss.':
      'Стопки перемещаются целиком. Снаряжение в сокровищнице не теряется.',
    'The gate remembers every place you have bled in. Choose one, and it will ask you once more before it opens.':
      'Врата помнят каждое место, где вы пролили кровь. Выберите одно — и они спросят ещё раз, прежде чем открыться.',
    'Every descent begins with a choice': 'Каждый спуск начинается с выбора',
    'Choose': 'Выбрать',
    'Sealed': 'Запечатано',
    'The wilds of Emberfall are still open to you.': 'Дикие земли Эмберфолла по-прежнему открыты для вас.',
    'Claim the reward': 'Забрать награду',
    'You have done what was asked, and the chronicle has already written it down. The reward is yours to take.':
      'Вы сделали то, о чём просили, и хроника уже записала это. Награда ждёт вас.',
    'Reward claimed:': 'Награда получена:',
    'Not enough gold': 'Не хватает золота',
    'Already masterwork': 'Уже высший класс',
    'The vault is full': 'Сокровищница заполнена',
    'Your pack is full': 'Сумка заполнена',
    'Already at full strength': 'Силы уже полны',
    'The gate opens only on your word. Nothing follows you in.':
      'Врата открываются только по вашему слову. Никто не пойдёт за вами.',
    'Confirm descent': 'Подтвердить спуск',
    'Return to Elyria': 'Вернуться в Элирию',
    'Chapter finished:': 'Глава завершена:',
    'claim your reward in Elyria': 'заберите награду в Элирии',
    'Arts reset': 'Искусства сброшены',
    'Path reset': 'Путь сброшен',
    'The road is long and the night is longer. Keep your blade close.': 'Дорога длинна, а ночь ещё длиннее. Держите клинок под рукой.',

    /* ---------------- dungeon materials ---------------- */
    'Forest Amber': 'Лесной янтарь',
    "Tree sap that set around a moth's wing. The old wood remembers what it trapped.":
      'Древесная смола, застывшая вокруг крыла мотылька. Старое дерево помнит, что поймало.',
    'Grave Iron': 'Могильное железо',
    'Cold iron pried from a coffin hinge. It rings like a bell when struck.':
      'Холодное железо, выломанное из петли гроба. Оно звенит как колокол от удара.',
    'Frost Crystal': 'Морозный кристалл',
    'A shard of blue ice that never melts, even over an open flame.':
      'Осколок синего льда, который не тает даже над открытым огнём.',
    'Ember Core': 'Угольное ядро',
    'A coal that has burned for a century and is still warm to the touch.':
      'Уголь, что горит уже век и всё ещё тёплый на ощупь.',
    'Void Dust': 'Пыль пустоты',
    'Fine black grit that falls upward when you are not looking.':
      'Мелкая чёрная пыль, которая падает вверх, стоит отвернуться.',
    'Sky Marble': 'Небесный мрамор',
    'White stone veined with gold, broken from the floor of a fallen heaven.':
      'Белый камень с золотыми прожилками, отколотый от пола павшего неба.',

    /* ---------------- dungeon run ---------------- */
    'Dungeon Cleared': 'Подземелье пройдено',
    'Guardian defeated': 'Страж повержен',
    'Experience earned': 'Получено опыта',
    'Gold earned': 'Получено золота',
    'Chests opened': 'Сундуков открыто',
    'Foes felled': 'Врагов повержено',
    'Spoils': 'Добыча',
    'Materials': 'Материалы',
    'No equipment was recovered.': 'Снаряжение не найдено.',
    'No materials were recovered.': 'Материалы не найдены.',
    'Achievements': 'Достижения',
    'Rewards have been added to your character.': 'Награды добавлены вашему персонажу.',
    'Entrance': 'Вход',
    'First Hall': 'Первый зал',
    'Second Hall': 'Второй зал',
    'Third Hall': 'Третий зал',
    'Elite Guardian': 'Элитный страж',
    'Boss Arena': 'Арена босса',
    'Hall cleared': 'Зал зачищен',
    'Elite guardian fallen': 'Элитный страж повержен',
    'Open chest': 'Открыть сундук',
    'Chest opened': 'Сундук открыт',
    'Leave dungeon': 'Покинуть подземелье',
    'Leave the dungeon?': 'Покинуть подземелье?',
    'You will keep the gold, items and materials you have already found, but you will forfeit the completion reward and the guardian\'s tribute.':
      'Золото, предметы и материалы, найденные ранее, останутся у вас, но награда за полное прохождение и дань стража будут потеряны.',
    'Stay': 'Остаться',
    'No falls': 'Без падений',
    'Every chest opened': 'Все сундуки открыты',
    'Elite guardian slain': 'Элитный страж повержен',
    'Legend of the realm': 'Легенда королевства',
    'First clear': 'Первое прохождение',
    'Chronicle complete': 'Хроника завершена',
    /* ------- skill trees, mixed classes & loadout ------- */
    'Skill trees': 'Деревья навыков',
    'Common arts': 'Общие искусства',
    'Skill points': 'Очки навыков',
    'Tree arts': 'Искусства деревьев',
    'Branch': 'Ветвь',
    'Passive': 'Пассивное',
    'Active': 'Активное',
    'Learned': 'Изучено',
    'Equipped': 'В слоте',
    'Ready': 'Готово',
    'Quick slots': 'Быстрые слоты',
    'Choose which five learned arts answer the 1–5 keys.': 'Выберите пять изученных искусств для клавиш 1–5.',
    'Active slots': 'Активные слоты',
    'Choose four learned arts for the 1–4 keys. Your ultimate answers Q.': 'Выберите четыре изученных искусства для клавиш 1–4. Ультимативная способность вызывается клавишей Q.',
    'Class ultimate': 'Ультимативная способность класса',
    'Ultimate': 'Ультимативная',
    'Ultimate ability': 'Ультимативная способность',
    'ULT': 'УЛЬТ',
    'Health potion': 'Зелье здоровья',
    'No health potions left': 'Зелья здоровья закончились',
    'The potion is still cooling down': 'Зелье ещё восстанавливается',
    'Wrath of the Mountains': 'Гнев гор',
    'Crown of Cinders': 'Венец пепла',
    'Thousand Shadows': 'Тысяча теней',
    'Rain of the Hunt': 'Дождь охоты',
    'The mountain answers your call. Stone and fury break everything around you.': 'Гора отвечает на ваш зов. Камень и ярость сокрушают всё вокруг.',
    'Deals 320% physical attack damage in a wide ring and restores 15% health. 55s cooldown.': 'Наносит 320% физического урона атаки в широком кольце и восстанавливает 15% здоровья. Перезарядка 55с.',
    'Open the sky and let a crown of fire fall upon your enemies.': 'Раскройте небо и обрушьте венец огня на врагов.',
    'Deals 420% fire attack damage in a large area after a short delay. 65s cooldown.': 'Наносит 420% огненного урона атаки по большой области после короткой задержки. Перезарядка 65с.',
    'Step through a thousand shadows and strike from every one.': 'Шагните сквозь тысячу теней и ударьте из каждой.',
    'Blinks up to 260 distance and deals 360% physical attack damage nearby. 50s cooldown.': 'Переносит до 260 расстояния и наносит 360% физического урона атаки рядом. Перезарядка 50с.',
    'Loose a storm of arrows that darkens the sky.': 'Выпустите бурю стрел, затмевающую небо.',
    'Fires nine arrows, each dealing 145% physical attack damage. 55s cooldown.': 'Выпускает девять стрел, каждая наносит 145% физического урона атаки. Перезарядка 55с.',
    'Change learned arts · 150 gold': 'Сменить изученные искусства · 150 золота',
    'No tree points spent': 'В деревьях нет вложенных очков',
    'No attribute requirement': 'Без требований к характеристикам',
    'Learn the branch root first': 'Сначала изучите основу ветви',
    'Requirements not met': 'Характеристики не подходят',
    'Unavailable': 'Недоступно',
    'Not enough skill points': 'Не хватает очков навыков',
    'Cannot learn this art': 'Нельзя изучить это искусство',
    'Skill path reset': 'Путь навыков сброшен',
    'Refund every spent skill point?': 'Вернуть все вложенные очки навыков?',
    'This costs 150 gold. Tree arts and their mastery will be forgotten. Common arts remain.': 'Это стоит 150 золота. Искусства деревьев и их мастерство будут забыты. Общие искусства останутся.',
    'Keep arts': 'Оставить искусства',
    'Confirm change': 'Подтвердить смену',
    'No tree points spent.': 'В деревьях нет вложенных очков.',
    '— Empty —': '— Пусто —',
    'Any art can share a build. A branch\'s strong art requires the root before it.': 'Любое искусство уживается в одном билде. Сильное искусство ветви требует сначала изучить её основу.',
    'Discipline of Iron': 'Дисциплина железа',
    'Discipline of Flame': 'Дисциплина пламени',
    'Discipline of Shadow': 'Дисциплина тени',
    'Discipline of the Wild': 'Дисциплина дикой природы',
    'Every art is open. Four disciplines share one body, and no path is locked to you. Strong arts ask for attributes and skill points.': 'Открыто каждое искусство. Четыре дисциплины делят одно тело, и ни один путь не заперт. Сильные искусства требуют характеристик и очков навыков.',
    'These five arts belong to no single discipline. They may be bought early, mastered for greater power, and placed in any active slot.': 'Эти пять искусств не принадлежат одной дисциплине. Их можно купить заранее, усилить мастерством и поставить в любой активный слот.',
    'Weapon style': 'Стиль боя',
    'Blade': 'Клинок',
    'Greatblade': 'Двуручный клинок',
    'Axe': 'Топор',
    'Daggers': 'Кинжалы',
    'Bow': 'Лук',
    'Staff': 'Посох',
    'Bare hands': 'Голые руки',
    'Ultimate slot': 'Слот ультимативной способности',
    'Nothing learned yet': 'Пока ничего не изучено',
    'Great enemies teach signature arts. Only one ultimate can ever be carried.': 'Великие враги открывают особые искусства. Носить можно только одну ультимативную способность.',
    '— None —': '— Нет —',
    '1–4 · Q ultimate · arts are learned in Elyria': '1–4 — искусства · Q — ультимативная · искусства изучаются в Элирии',
    'Ultimate learned': 'Ультимативная изучена',
    'Hunting Bow': 'Охотничий лук',
    'Ash and sinew, drawn a thousand times in the Whisperwood. It asks for patience, not strength.': 'Ясень и сухожилие, натянутые тысячи раз в Шепчущем лесу. Он требует терпения, а не силы.',
    'Ashwood Staff': 'Ясеневый посох',
    'A staff of grey ash with a rune burnt into the crown. The rune is still warm.': 'Посох серого ясеня с выжженной на вершине руной. Руна всё ещё тёплая.',
    'Twin Daggers': 'Парные кинжалы',
    'A matched pair, short and wicked. Made for the space between two heartbeats.': 'Пара коротких злых клинков. Созданы для мгновения между двумя ударами сердца.',
    'Cross-class learning is always open. A branch\'s strong art requires the root before it.': 'Изучение чужих классов всегда открыто. Сильное искусство ветви требует сначала изучить её основу.',
    'Every calling may borrow from every other. Four trees stand open to all, and no class bars the road. Strong arts ask for attributes and skill points.': 'Каждое призвание может заимствовать у другого. Четыре дерева открыты всем, и ни один класс не преграждает путь. Сильные искусства требуют характеристик и очков навыков.',
    'These five arts belong to no single calling. They may be bought early, mastered for greater power, and placed in any active slot.': 'Эти пять искусств не принадлежат одному призванию. Их можно купить заранее, усилить мастерством и поставить в любой активный слот.',
    'Resetting common arts forgets their teaching and mastery, but never the levels you earned.': 'Сброс общих искусств забывает их изучение и мастерство, но не отнимает заработанные уровни.',
    '1 skill point': '1 очко навыка',
    '2 skill points': '2 очка навыка',

    'Warrior': 'Воин',
    'Bulwark': 'Оплот',
    'Bladecraft': 'Владение клинком',
    'Command': 'Приказ',
    'Flame': 'Пламя',
    'Frost': 'Лёд',
    'Storm': 'Буря',
    'Shadow': 'Тень',
    'Venom': 'Яд',
    'Execution': 'Казнь',
    'Marksman': 'Меткий стрелок',
    'Traps': 'Ловушки',

    'Iron Hide': 'Железная шкура',
    'Keen Edge': 'Острый край',
    'Unyielding': 'Несгибаемый',
    'Inner Flame': 'Внутреннее пламя',
    'Deep Well': 'Глубокий источник',
    'Storm Focus': 'Сосредоточение бури',
    'Night Veil': 'Ночная вуаль',
    'Cruel Eye': 'Жестокий глаз',
    'Swift Death': 'Быстрая смерть',
    'Steady Aim': 'Верный прицел',
    'Pathfinder': 'Следопыт',
    'Wild Heart': 'Дикое сердце',
    'Iron Bulwark': 'Железный оплот',
    'Rending Arc': 'Разрывающая дуга',
    'Battle Roar': 'Боевой рёв',
    'Firestorm': 'Огненная буря',
    'Frost Nova': 'Ледяная вспышка',
    'Storm Chain': 'Цепь бури',
    'Shadowstep': 'Шаг тени',
    'Venom Burst': 'Ядовитый взрыв',
    'Death Mark': 'Метка смерти',
    'Piercing Shot': 'Пробивающий выстрел',
    'Snare Trap': 'Опутывающая ловушка',
    'Hawk Volley': 'Соколиный залп',

    'Scarred skin and stubborn bone. Maximum health rises by 8%.': 'Израненная кожа и упрямая кость. Максимальное здоровье повышается на 8%.',
    'Every blow finds a weaker line. Physical power rises by 6%.': 'Каждый удар находит слабую линию. Физическая сила повышается на 6%.',
    'You bend, but do not break. Defence rises by 10%.': 'Вы гнётесь, но не ломаетесь. Защита повышается на 10%.',
    'The fire answers sooner. Magic power rises by 6%.': 'Огонь отвечает быстрее. Магическая сила повышается на 6%.',
    'A deeper reserve behind every spell. Maximum mana rises by 12%.': 'Глубокий запас за каждым заклинанием. Максимальная мана повышается на 12%.',
    'Stillness before the strike. Critical chance rises by 4%.': 'Тишина перед ударом. Шанс критического удара повышается на 4%.',
    'The dark closes around you. Dodge chance rises by 4%.': 'Тьма смыкается вокруг вас. Шанс уклонения повышается на 4%.',
    'You see where the wound will open. Critical chance rises by 5%.': 'Вы видите, где откроется рана. Шанс критического удара повышается на 5%.',
    'Finish it before it answers. Physical power rises by 8%.': 'Закончите до ответа. Физическая сила повышается на 8%.',
    'Breath, string and target become one. Critical chance rises by 4%.': 'Дыхание, тетива и цель становятся единым. Шанс критического удара повышается на 4%.',
    'No ground is too rough. Movement speed rises by 6%.': 'Любая земля проходима. Скорость передвижения повышается на 6%.',
    'The old wilds lend their endurance. Maximum health rises by 10%.': 'Древние чащи дают свою выносливость. Максимальное здоровье повышается на 10%.',

    'Wrap yourself in unyielding steel, closing wounds and turning aside blows.': 'Окутайте себя несгибаемой сталью, закрывая раны и отражая удары.',
    'Restores 22% health and grants 2.4 seconds of invulnerability.': 'Восстанавливает 22% здоровья и даёт 2,4 секунды неуязвимости.',
    'A brutal crescent of steel that tears through everything close.': 'Жестокий серп стали, разрывающий всё вблизи.',
    'Deals 240% physical attack damage in a wide ring.': 'Наносит 240% физического урона атаки в широком кольце.',
    'A command that shakes the field, breaking nearby foes and steadying you.': 'Приказ, сотрясающий поле: ломает врагов рядом и укрепляет вас.',
    'Deals 130% physical attack damage around you and restores 10% health.': 'Наносит 130% физического урона атаки вокруг вас и восстанавливает 10% здоровья.',
    'Break the sky open and pour living flame onto a chosen place.': 'Раскройте небо и обрушьте живое пламя на выбранное место.',
    'Deals 300% fire attack damage in a large area after a short delay.': 'Наносит 300% огненного урона атаки по большой области после короткой задержки.',
    'Release a ring of killing cold from your feet.': 'Выпустите кольцо смертельного холода из-под ног.',
    'Deals 180% frost attack damage around you.': 'Наносит 180% ледяного урона атаки вокруг вас.',
    'Loose three forks of storm light that hunt across the field.': 'Выпустите три разветвления света бури, что рыщут по полю.',
    'Three projectiles, each dealing 145% arcane attack damage.': 'Три снаряда, каждый наносит 145% тайного урона атаки.',
    'Vanish through the space between heartbeats and strike from behind.': 'Исчезните в пространстве между ударами сердца и ударьте со спины.',
    'Blinks up to 200 distance and deals 200% physical attack damage nearby.': 'Переносит до 200 расстояния и наносит 200% физического урона атаки рядом.',
    'Shatter a flask of black venom beneath your enemies.': 'Разбейте флакон чёрного яда под врагами.',
    'Deals 190% physical attack damage as poison in a small area.': 'Наносит 190% физического урона атаки ядом по малой области.',
    'Mark a soul for the final cut. Distance offers no mercy.': 'Отметьте душу для последнего удара. Расстояние не даёт пощады.',
    'A shadow projectile dealing 310% physical attack damage on impact.': 'Теневой снаряд, наносящий 310% физического урона атаки при попадании.',
    'A full-draw arrow meant to find the seam in any armour.': 'Стрела полного натяжения, созданная найти шов в любой броне.',
    'Deals 260% physical attack damage with a fast, heavy arrow.': 'Наносит 260% физического урона атаки быстрой тяжёлой стрелой.',
    'Set a hidden ring of teeth and cord where the enemy will step.': 'Поставьте скрытое кольцо зубьев и шнура там, куда шагнёт враг.',
    'After a pause, deals 170% physical attack damage in the marked area.': 'После паузы наносит 170% физического урона атаки в отмеченной области.',
    'Five arrows leave the string as one, sweeping a wide arc.': 'Пять стрел срываются с тетивы как одна, охватывая широкую дугу.',
    'Fires five arrows, each dealing 120% physical attack damage.': 'Выпускает пять стрел, каждая наносит 120% физического урона атаки.',

  };

  const RULES = [
    [/^(\d+) MP · ([\d.]+)s$/, (m) => `${m[1]} МП · ${m[2]}с`],
    [/^(.+) first$/, (m) => `${t(m[1])} — сначала`],
    [/^Quick slot (\d+)$/, (m) => `Быстрый слот ${m[1]}`],
    [/^Active slot (\d+)$/, (m) => `Активный слот ${m[1]}`],
    [/^(\d+) arts known$/, (m) => `Изучено искусств: ${m[1]}`],
    [/^Level (\d+)$/, (m) => 'Уровень ' + m[1]],
    [/^Lv (\d+)$/, (m) => 'Ур. ' + m[1]],
    [/^(\d+) of (\d+) slots · ([\d,]+) gold$/, (m) => `${m[1]} из ${m[2]} слотов · ${m[3]} золота`],
    [/^([\d,]+) gold pieces$/, (m) => `${m[1]} золотых`],
    [/^([\d,]+) gold in your purse$/, (m) => `${m[1]} золота в кошеле`],
    [/^(.+) · (\d+)\/(\d+)$/, (m) => `${t(m[1])} · ${m[2]} из ${m[3]}`],
    [/^(.+) · level (\d+)$/, (m) => `${t(m[1])} · уровень ${m[2]}`],
    [/^(\d+) of (\d+) chapters complete$/, (m) => `${m[1]} из ${m[2]} глав завершено`],
    [/^(.+) — (\d+) of (\d+)\.$/, (m) => `${t(m[1])} — ${m[2]} из ${m[3]}.`],
    [/^(.+) — (\d+) of (\d+)$/, (m) => `${t(m[1])} — ${m[2]} из ${m[3]}`],
    [/^Found (.+)$/, (m) => `Найдено: ${t(m[1])}`],
    [/^Bought (.+)$/, (m) => `Куплено: ${t(m[1])}`],
    [/^Equipped (.+)$/, (m) => `Экипировано: ${t(m[1])}`],
    [/^Sold (.+) for (\d+) gold$/, (m) => `Продано: ${t(m[1])} за ${m[2]} золота`],
    [/^Level (\d+) — fully restored$/, (m) => `Уровень ${m[1]} — силы восстановлены`],
    [/^Locked until level (\d+)$/, (m) => `Откроется на уровне ${m[1]}`],
    [/^Unlocks at level (\d+)$/, (m) => `Откроется на уровне ${m[1]}`],
    [/^Chronicle complete: (.+)$/, (m) => `Хроника завершена: ${t(m[1])}`],
    [/^Speak with (.+)$/, (m) => `Поговорить: ${t(m[1])}`],
    [/^Enter (.+)$/, (m) => `Войти: ${t(m[1])}`],
    [/^(\d+) MP$/, (m) => `${m[1]} МП`],
    [/^(\d+\.?\d*)s cooldown$/, (m) => `${m[1]}с перезарядка`],
    [/^(.+) Cleared$/, (m) => `${t(m[1])} — зачищено`],
    [/^Sealed — (.+)\.$/, (m) => `Запечатано — ${t(m[1])}.`],
    [/^(.+) · cleared$/, (m) => `${t(m[1])} · зачищено`],
    [/^(.+) · (\d+) gold · (\d+) xp$/, (m) => `${t(m[1])} · ${m[2]} золота · ${m[3]} опыта`],
    [/^([\d,]+) gold · (\d+) xp(?: · (.+))?$/, (m) => `${m[1]} золота · ${m[2]} опыта${m[3] ? ' · ' + t(m[3]) : ''}`],
    [/^The guardian is dust and the way behind you is quiet\. Tribute is yours:$/, () => 'Страж обращён в прах, и путь за спиной тих. Добыча твоя:'],
    [/^\s*and\s*$/, () => ' и '],
    [/^([\d,]+) experience$/, (m) => `${m[1]} опыта`],
    [/^Six thresholds, one choice$/, () => 'Шесть порогов, один выбор'],
    [/^(\d+) of (\d+)$/, (m) => `${m[1]} из ${m[2]}`],
    [/^([\d,]+) \/ ([\d,]+) to next$/, (m) => `${m[1]} / ${m[2]} до следующего`],
    [/^Sell (\d+)$/, (m) => `Продать ${m[1]}`],
    [/^\+(\d+) (Attack|Defense|Health|Mana)$/, (m) => `${t(m[2])} +${m[1]}`],
    [/^\+(\d+)% (Crit)$/, (m) => `Крит +${m[1]}%`],
    [/^\+(\d+)% health$/, (m) => `+${m[1]}% здоровья`],
    [/^\+(\d+)% mana$/, (m) => `+${m[1]}% маны`],
    [/^(.+) · (\d+)\/(\d+)$/, (m) => `${t(m[1])} · ${m[2]}/${m[3]}`],
    [/^Shrine restored (\d+) health, (\d+) mana$/, (m) => `Святилище восстановило ${m[1]} здоровья и ${m[2]} маны`],
    [/^(\d+)m$/, (m) => `${m[1]} мин`],
    [/^(\d+)h$/, (m) => `${m[1]} ч`],
    [/^(\d+)d ago$/, (m) => `${m[1]} дн. назад`],
    [/^(\d+)m ago$/, (m) => `${m[1]} мин назад`],
    [/^(\d+) of 40 vault slots$/, (m) => `${m[1]} из 40 ячеек`],
    [/^1 point unspent$/, () => '1 очко не распределено'],
    [/^This reset costs (\d+) gold\.$/, (m) => `Этот сброс стоит ${m[1]} золота.`],
    [/^Reset path · Free$/, () => 'Сбросить путь · Бесплатно'],
    [/^Reset path · (\d+) gold$/, (m) => `Сбросить путь · ${m[1]} золота`],
    [/^Increase (.+)$/, (m) => `Увеличить: ${t(m[1])}`],
    [/^\+(\d+) (Strength|Agility|Intelligence|Precision|Endurance|Spirit)$/, (m) => `+${m[1]} ${t(m[2])}`],
    [/^(\d+) points unspent$/, (m) => {
      const n = +m[1], word = n % 10 === 1 && n % 100 !== 11 ? 'очко' : ([2,3,4].includes(n % 10) && ![12,13,14].includes(n % 100) ? 'очка' : 'очков');
      return `${m[1]} ${word} не распределено`;
    }],
    [/^(.+) · level (\d+) · (.+)$/, (m) => `${t(m[1])} · уровень ${m[2]} · ${t(m[3])}`],
    [/^\+([\d.]+) attack$/, (m) => `+${m[1]} атаки`],
    [/^\+([\d.]+) defence$/, (m) => `+${m[1]} защиты`],
    [/^\+([\d.]+) health$/, (m) => `+${m[1]} здоровья`],
    [/^\+([\d.]+) defence · \+([\d.]+) health$/, (m) => `+${m[1]} защиты · +${m[2]} здоровья`],
    [/^Mastery (\d+) of 5 · \+(\d+)% power$/, (m) => `Мастерство ${m[1]} из 5 · +${m[2]}% силы`],
    [/^Requires level (\d+) · (.+)$/, (m) => `Требуется уровень ${m[1]} · ${t(m[2])}`],
    [/^Tempered to rank (\d+)$/, (m) => `Закалено до ранга ${m[1]}`],
    [/^Mastery raised to (\d+)$/, (m) => `Мастерство повышено до ${m[1]}`],
    [/^Learned (.+)$/, (m) => `Изучено: ${t(m[1])}`],
    [/^Stored (.+)$/, (m) => `Сложено: ${t(m[1])}`],
    [/^Retrieved (.+)$/, (m) => `Забрано: ${t(m[1])}`],
    [/^Reward claimed: (.+)$/, (m) => `Награда получена: ${t(m[1])}`],
    [/^Chapter finished: (.+) — claim your reward in Elyria$/, (m) => `Глава завершена: ${t(m[1])} — заберите награду в Элирии`],
    [/^(.+) · temper (\d+) of (\d+) · (.+)$/, (m) => `${t(m[1])} · закалка ${m[2]} из ${m[3]} · ${t(m[4])}`],
    [/^Weapon · (.+)$/, (m) => `Оружие · ${t(m[1])}`],
    [/^Armor · (.+)$/, (m) => `Броня · ${t(m[1])}`],
    [/^Rank (\d+) → (\d+)$/, (m) => `Ранг ${m[1]} → ${m[2]}`],
    [/^just now$/, () => 'только что'],
    [/^yesterday$/, () => 'вчера']

  ];

  let lang = 'ru';
  let observer = null;
  const tracked = new Map();

  function t(input) {
    if (input == null) return input;
    if (lang !== 'ru') return input;
    const s = String(input);
    // already Russian?
    if (/[\u0400-\u04FF]/.test(s)) return s;
    const direct = RU[s];
    if (direct) return direct;
    if (/[.!?]$/.test(s)) {
      const stem = s.slice(0, -1);
      if (RU[stem]) return RU[stem] + s.slice(-1);
    }
    const trimmed = s.trim();
    if (trimmed !== s) {
      const inner = t(trimmed);
      if (inner !== trimmed) return s.replace(trimmed, inner);
    }
    for (let i = 0; i < RULES.length; i++) {
      const m = RULES[i][0].exec(s);
      if (m) {
        try { return RULES[i][1](m); } catch (e) { return s; }
      }
    }
    // composed strings: translate known nouns inside
    let out = s;
    let hit = false;
    Object.keys(RU).sort((a, b) => b.length - a.length).forEach((k) => {
      if (k.length < 3) return;
      if (out.indexOf(k) < 0) return;
      if (/^[A-Za-z]/.test(k) && /[A-Za-z]$/.test(k)) {
        const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp('(^|[^A-Za-z])(' + escaped + ')(?=[^A-Za-z]|$)', 'g');
        const next = out.replace(re, (_, pre) => pre + RU[k]);
        if (next !== out) { out = next; hit = true; }
      } else {
        out = out.split(k).join(RU[k]); hit = true;
      }
    });
    return hit ? out : s;
  }

  const SKIP_TAGS = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1, TEXTAREA: 1 };

  function inRaw(node) {
    let el = node && (node.nodeType === 1 ? node : node.parentElement);
    return !!(el && el.closest && el.closest('[data-rol-raw]'));
  }

  function translateElement(root) {
    if (!root) return;
    if (root.nodeType === 3) { translateTextNode(root); return; }
    if (root.nodeType !== 1) return;
    if (SKIP_TAGS[root.tagName]) return;
    if (root.closest && root.closest('[data-rol-raw]')) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let n = walker.nextNode();
    const list = [];
    while (n) { list.push(n); n = walker.nextNode(); }
    list.forEach(translateTextNode);
    ['aria-label', 'placeholder', 'title', 'alt'].forEach((attr) => {
      root.querySelectorAll('[' + attr + ']').forEach((el) => translateAttr(el, attr));
    });
    if (root.hasAttribute && root.hasAttribute('aria-label')) translateAttr(root, 'aria-label');
  }

  function translateTextNode(node) {
    if (!node || !node.parentNode || SKIP_TAGS[node.parentNode.tagName]) return;
    if (node.__rolSkip) return;
    if (inRaw(node)) return;
    const value = node.nodeValue;
    if (!value || !value.trim()) return;
    let rec = tracked.get(node);
    if (!rec) { rec = { en: value }; tracked.set(node, rec); }
    else if (rec.ru === value) return;
    else if (value !== rec.en && value !== rec.ru) rec.en = value;
    const ru = lang === 'ru' ? t(rec.en) : rec.en;
    if (ru !== value) node.nodeValue = ru;
    rec.ru = ru;
  }

  function translateAttr(el, attr) {
    const value = el.getAttribute(attr);
    if (!value) return;
    const key = 'data-rol-' + attr;
    let en = el.getAttribute(key);
    if (!en) { en = value; el.setAttribute(key, en); }
    const ru = lang === 'ru' ? t(en) : en;
    if (ru !== value) el.setAttribute(attr, ru);
  }

  function startObserver() {
    if (observer) return;
    observer = new MutationObserver((muts) => {
      if (lang !== 'ru') return;
      muts.forEach((mu) => {
        if (mu.type === 'characterData') translateTextNode(mu.target);
        else mu.addedNodes.forEach((n) => translateElement(n));
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function refresh() {
    if (!document.body) return;
    translateElement(document.body);
  }

  function setLang(next) {
    lang = next === 'en' ? 'en' : 'ru';
    tracked.forEach((rec, node) => {
      if (!node || !node.parentNode) { tracked.delete(node); return; }
      const want = lang === 'ru' ? t(rec.en) : rec.en;
      if (node.nodeValue !== want) node.nodeValue = want;
      rec.ru = want;
    });
    if (lang === 'ru') { refresh(); startObserver(); }
    if (ROL.state && ROL.state.data) {
      ROL.state.data.settings = ROL.state.data.settings || {};
      ROL.state.data.settings.lang = lang;
      if (ROL.save && ROL.save.write) ROL.save.write(ROL.state.data);
    }
    document.documentElement.setAttribute('lang', lang === 'ru' ? 'ru' : 'en');
  }

  ROL.lang = {
    t,
    extend(extra) {
      if (!extra) return;
      Object.keys(extra).forEach((k) => { RU[k] = extra[k]; });
    },
    get current() { return lang; },
    set: setLang,
    refresh,
    start() {
      refresh();
      startObserver();
      if (lang === 'ru') document.documentElement.setAttribute('lang', 'ru');
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => ROL.lang.start());
  else ROL.lang.start();
})();
