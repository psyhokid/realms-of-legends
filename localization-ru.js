/* Russian names for the loot-driven spellcraft, aura and equipment systems.
   The base game translates by exact phrase, so registering full names here
   keeps codex titles and aura names from turning into half-English hybrids. */
(function () {
  const ROL = (window.ROL = window.ROL || {});
  if (!ROL.lang || !ROL.lang.extend) return;

  const spells = {
    'Fireball': 'Огненный шар',
    'Fire Rain': 'Огненный дождь',
    'Fire Wave': 'Огненная волна',
    'Flame Burst': 'Вспышка пламени',
    'Fire Lance': 'Огненное копьё',
    'Meteor': 'Метеор',
    'Cinder Halo': 'Пепельный ореол',
    'Dragon Breath': 'Дыхание дракона',
    'Ice Shards': 'Ледяные осколки',
    'Ice Spike': 'Ледяной шип',
    'Ice Storm': 'Ледяная буря',
    'Freezing Wave': 'Морозная волна',
    'Ice Barrier': 'Ледяной барьер',
    'Glacial Lance': 'Ледниковое копьё',
    'Frost Nova': 'Кольцо мороза',
    'Blizzard': 'Метель',
    'Chain Lightning': 'Цепная молния',
    'Thunderfall': 'Громовой удар',
    'Electric Discharge': 'Электрический разряд',
    'Thunderstorm': 'Гроза',
    'Storm Bolt': 'Громовая стрела',
    'Thunder Step': 'Громовой шаг',
    'Static Snare': 'Статичная ловушка',
    'Shadow Bolt': 'Стрела тени',
    'Shadow Burst': 'Взрыв тени',
    'Curse': 'Проклятие',
    'Dark Spikes': 'Тёмные шипы',
    'Shadow Dash': 'Теневой рывок',
    'Void Rift': 'Разлом пустоты',
    'Life Drain': 'Похищение жизни',
    'Night Terror': 'Ночной ужас',
    'Power Strike': 'Сильный удар',
    'Blade Whirl': 'Вихрь клинков',
    'Charge': 'Натиск',
    'Earthquake': 'Землетрясение',
    'Circular Slash': 'Круговой удар',
    'Rend': 'Разрыв',
    'Spear Thrust': 'Удар копьём',
    'Execute': 'Казнь',
    'Shockwave': 'Ударная волна',
    'Holy Lance': 'Святое копьё',
    'Radiant Burst': 'Сияющий взрыв',
    'Healing Light': 'Целебный свет',
    'Sanctuary': 'Святилище',
    'Arcane Beam': 'Чародейный луч',
    'Arcane Orb': 'Чародейная сфера',
    'Rune Mine': 'Руническая мина',
    'Time Freeze': 'Остановка времени',
    'Poison Cloud': 'Ядовитое облако',
    'Thorn Vines': 'Терновые лозы',
    'Swarm': 'Рой',
    'Venom Burst': 'Вспышка яда'
  };

  const auras = {
    'Aura of the Wild': 'Аура дикой природы',
    'Aura of Flame': 'Аура пламени',
    'Aura of Frost': 'Аура льда',
    'Aura of Storms': 'Аура штормов',
    'Aura of Shadow': 'Аура тени',
    'Aura of Light': 'Аура света',
    'Aura of Order': 'Аура порядка',
    'Aura of the Void': 'Аура пустоты'
  };

  const ultimates = {
    'Verdant Wrath': 'Гнев леса',
    'Inferno Crown': 'Корона ада',
    "Winter's Grip": 'Хватка зимы',
    'Thunder Judgment': 'Суд грома',
    'Devouring Dark': 'Пожирающая тьма',
    'Dawnbreak': 'Рассвет',
    'Absolute Geometry': 'Абсолютная геометрия',
    'Unmaking': 'Развоплощение'
  };

  const labels = {
    'Common': 'Обычное', 'Uncommon': 'Необычное', 'Rare': 'Редкое',
    'Epic': 'Эпическое', 'Legendary': 'Легендарное', 'Mythic': 'Мифическое',
    'All': 'Все', 'Weapons': 'Оружие', 'Armor': 'Броня', 'Skills': 'Навыки',
    'Auras': 'Ауры', 'Materials': 'Материалы', 'Potions': 'Зелья',
    'Weapon': 'Оружие', 'Helmet': 'Шлем', 'Chest': 'Нагрудник', 'Gloves': 'Перчатки',
    'Boots': 'Сапоги', 'Ring': 'Кольцо', 'Amulet': 'Амулет', 'Aura': 'Аура',
    'WEAPON': 'ОРУЖИЕ', 'HELMET': 'ШЛЕМ', 'CHEST': 'НАГРУДНИК', 'GLOVES': 'ПЕРЧАТКИ',
    'BOOTS': 'САПОГИ', 'RING': 'КОЛЬЦО', 'AMULET': 'АМУЛЕТ', 'AURA': 'АУРА',
    'weapon': 'оружие', 'skill': 'навык', 'aura': 'аура', 'chest': 'нагрудник',
    'helmet': 'шлем', 'gloves': 'перчатки', 'boots': 'сапоги', 'ring': 'кольцо',
    'amulet': 'амулет', 'material': 'материал', 'potion': 'зелье',
    'Codex': 'Кодекс', 'Ultimate': 'Ультимативное', 'Slot': 'Слот',
    'MP': 'МП', 'Cooldown': 'Перезарядка',
    'Fire': 'Огонь', 'Frost': 'Лёд', 'Storm': 'Шторм', 'Shadow': 'Тень',
    'Light': 'Свет', 'Arcane': 'Тайное', 'Poison': 'Яд', 'Physical': 'Физическое',
    'fire': 'огонь', 'frost': 'лёд', 'storm': 'шторм', 'shadow': 'тень',
    'light': 'свет', 'arcane': 'тайное', 'poison': 'яд', 'physical': 'физическое',
    'Jewelry': 'Украшения', 'Nothing owned yet.': 'Пока ничего нет.',
    'No use for this.': 'Это нельзя использовать.',
    'Found as codices, learned once, mastered by finding them again.':
      'Находятся как кодексы: изучите один раз, а повторная находка повышает ранг.',
    'Found equipment': 'Найденное снаряжение', 'Tempered spells': 'Закалённые искусства',
    'Spell': 'Искусство', 'equipped': 'надето', 'untempered': 'не закалено',
    'Equipment': 'Снаряжение', 'Provisions': 'Припасы',
    'Tempering is not enchantment. It is patience, coal and a hammer that knows its work. Bring me the piece and the makings, and the rank stays with that piece alone.':
      'Закалка — не чары. Это терпение, уголь и молот, который знает своё дело. Принеси вещь и припасы, и ранг останется только на этой вещи.',
    'Each rank belongs to the item you tempered. Rarity and name never change, and no second copy is made. The forge needs gold, rune shards and rarer materials from deeper dungeons.':
      'Каждый ранг принадлежит закалённой вещи. Редкость и название не меняются, а вторая копия не создаётся. Кузне нужны золото, осколки рун и редкие материалы из глубоких подземелий.',
    'Draughts, bandages and a fair price for what you haul back. Ilya does not trade in steel or spells — those are earned on the road, or tempered at the forge.':
      'Зелья, бинты и честная цена за то, что ты принесёшь. Илья не торгует сталью и чарами — их добывают в пути или закаляют в кузнице.',
    'Veya keeps no stock for sale. Codices fall from enemies, elites and bosses; bring her what you find and she will teach or deepen it.':
      'Вея не держит товар на продажу. Кодексы выпадают из врагов, элиты и боссов; принеси найденное, и она научит или углубит знание.',
    'Steel and spellwork are not for sale. Brann keeps draughts for the road, and pays half the listed price for anything you drag back.':
      'Сталь и чары не продаются. Бранн держит зелья для дороги и платит половину цены за всё, что ты притащишь.',
    'Gear, codices and auras come from enemies alone.':
      'Снаряжение, кодексы и ауры добываются только с врагов.',
    'Merchants do not sell gear, codices or auras':
      'Торговцы не продают снаряжение, кодексы или ауры'
  };

  const dict = {};
  Object.keys(spells).forEach((en) => {
    dict[en] = spells[en];
    dict[en + ' Codex'] = 'Кодекс: ' + spells[en];
  });
  Object.keys(auras).forEach((en) => { dict[en] = auras[en]; });
  Object.keys(ultimates).forEach((en) => { dict[en] = ultimates[en]; });
  Object.keys(labels).forEach((en) => { dict[en] = labels[en]; });

  ROL.lang.extend(dict);
})();
