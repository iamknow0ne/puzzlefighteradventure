// All game content: heroes, relics, items, enemies, events, upgrades.
const HEROES = [
  { n: 'Ren', job: 'Firework maker', hp: 80, col: 0, relic: 'ember', sup: 'Grand Finale', supd: 'Turns 6 gems into bombs and lights every one of them.', cost: 0 },
  { n: 'Umi', job: 'Festival drummer', hp: 95, col: 1, relic: 'fan', sup: 'Taiko Quake', supd: 'Shatters every counter gem, stone and ice block, gains 20 guard, and delays the enemy 3 drops.', cost: 30 },
  { n: 'Kota', job: 'Masked trickster', hp: 72, col: 2, relic: 'comb', sup: 'Shapeshift', supd: 'Repaints your rarest colour into your most common one and adds 3 crash gems.', cost: 50 },
  { n: 'Raiko', job: 'Storm drum', hp: 68, col: 3, relic: 'moon', sup: 'Thunder Row', supd: 'Lightning clears your 3 fullest rows with double power.', cost: 80 }
];
// rarity 0 common, 1 uncommon, 2 rare. Hooks get c (clear context) or a (attack context).
const RELICS = {
  ember: { k: '火', n: 'Ember charm', r: 0, d: 'Fire gems give +1 power each.', clear: c => { c.p += c.n[0]; return c.n[0]; } },
  tide: { k: '水', n: 'Tide charm', r: 0, d: 'Tide gems give +1 extra guard each.', clear: c => { gainGuard(c.n[1]); return c.n[1]; } },
  leaf: { k: '葉', n: 'Leaf charm', r: 0, d: 'Leaf gems heal twice as much.' },
  storm: { k: '雷', n: 'Storm charm', r: 0, d: 'Storm gems charge your super twice as fast.' },
  drum: { k: '鼓', n: 'Big drum', r: 0, d: 'Power gems deal 50% more.', clear: c => { c.p += c.pw * .5; return c.pw; } },
  beads: { k: '珠', n: 'Prayer beads', r: 0, d: 'Chains of 3 or more get +2 mult.', clear: c => { if (c.chain == 3) { T.am += 2; return 1; } } },
  cat: { k: '猫', n: 'Beckoning cat', r: 0, d: 'Earn 30% more coins.' },
  rice: { k: '米', n: 'Rice ball', r: 0, d: 'Heal 8 after every fight.', win: () => { heal(8); return 1; } },
  fan: { k: '扇', n: 'Iron fan', r: 0, d: 'Start every fight with 15 guard.', start: () => { gainGuard(15); return 1; } },
  geta: { k: '下', n: 'Wooden sandals', r: 0, d: 'A hard drop adds +2 power if it starts a clear.', clear: c => { if (F.hard && c.chain == 1) { c.p += 2; return 1; } } },
  crack: { k: '面', n: 'Cracked mask', r: 0, d: 'Below 40% health, +2 mult.', attack: a => { if (R.hp < R.max * .4) { a.m += 2; return 1; } } },
  chisel: { k: '石', n: 'Mason’s chisel', r: 0, d: 'Each counter gem or stone you break adds +3 power.', clear: c => { c.p += c.junk * 3; return c.junk; } },
  spark: { k: '花', n: 'Sparkler', r: 0, d: 'Clearing 2 or more colours in one chain gives +2 mult.', attack: a => { if (T.cols.size > 1) { a.m += 2; return 1; } } },
  tea: { k: '茶', n: 'Tea whisk', r: 0, d: 'Using an item charges 25% super.' },
  net: { k: '網', n: 'Fishing net', r: 0, d: 'The first enemy move comes 3 drops later.', start: () => { E.cd += 3; return 1; } },
  fox: { k: '銭', n: 'Fox coin', r: 1, d: '+1 mult for every 60 coins you hold (up to 5).', attack: a => { const m = Math.min(5, R.coins / 60 | 0); a.m += m; return m; } },
  string: { k: '糸', n: 'Red string', r: 1, d: 'Your first attack each fight deals triple damage.', attack: a => { if (!F.hits) { a.x *= 3; return 1; } } },
  jelly: { k: '爆', n: 'Blast jelly', r: 1, d: 'Bombs blast a 5×5 area. Adds 2 bombs to your pouch.', get: () => { R.pouch.bomb += 2; } },
  kite: { k: '凧', n: 'Storm kite', r: 1, d: 'Each bolt gem cleared adds +10 power. Adds 2 bolts to your pouch.', get: () => { R.pouch.bolt += 2; }, clear: c => { c.p += c.bolts * 10; return c.bolts; } },
  comb: { k: '晶', n: 'Prism comb', r: 1, d: 'Diamonds come every 16 drops, not 25.' },
  mirror: { k: '鏡', n: 'Hand mirror', r: 1, d: 'Parries reflect three times the damage.' },
  blades: { k: '双', n: 'Twin blades', r: 1, d: 'Every 4th attack deals triple damage.', attack: a => { if (F.hits % 4 == 3) { a.x *= 3; return 1; } } },
  bell: { k: '鈴', n: 'Festival bell', r: 1, d: 'Fever fills 60% faster.' },
  dream: { k: '夢', n: 'Fever dream', r: 1, d: 'Fever lasts 4 drops longer and triples damage.' },
  glass: { k: '砂', n: 'Broken hourglass', r: 1, d: 'Counter gem timers run twice as fast.' },
  lid: { k: '蓋', n: 'Iron pot lid', r: 1, d: 'Ring-outs hurt half as much and hit the enemy for 40.' },
  brush: { k: '筆', n: 'Ink brush', r: 1, d: 'You draw noticeably more crash gems.' },
  snow: { k: '雪', n: 'Snowball', r: 1, d: 'Every clear gives +1 power for the rest of the fight.', clear: c => { c.p += F.snow; F.snow++; return F.snow > 1; } },
  tooth: { k: '金', n: 'Gold tooth', r: 1, d: 'Coin gems add +8 power. Adds 3 coin gems to your pouch.', get: () => { R.pouch.gold += 3; }, clear: c => { c.p += c.gold * 8; return c.gold; } },
  silk: { k: '蜘', n: 'Spider silk', r: 1, d: 'Chains of 3 or more delay the enemy by 2 drops.', attack: a => { if (F.chain >= 3) { E.cd += 2; return 1; } } },
  spike: { k: '盾', n: 'Spiked shield', r: 1, d: 'Attacks add a third of your guard as power.', attack: a => { a.p += R.guard / 3; return R.guard > 2; } },
  pearl: { k: '竜', n: 'Dragon pearl', r: 2, d: 'All damage ×1.5.', attack: a => { a.x *= 1.5; return 1; } },
  crane: { k: '鶴', n: 'Thousand cranes', r: 2, d: 'Once per run, survive a killing blow with 50% health.' },
  demon: { k: '鬼', n: 'Demon mask', r: 2, d: 'Deal double damage. Take 40% more.', attack: a => { a.x *= 2; return 1; } },
  rainbow: { k: '虹', n: 'Rainbow scroll', r: 2, d: 'Adds 6 wild gems to your pouch. Wilds give +3 power.', get: () => { R.pouch.wild += 6; }, clear: c => { c.p += c.wild * 3; return c.wild; } },
  moon: { k: '月', n: 'Moon mirror', r: 2, d: 'Chains count as one step higher.' },
  clock: { k: '時', n: 'Stopped clock', r: 2, d: 'Gems fall 40% slower and enemies wait 1 more drop between moves.' }
};
const ITEMS = {
  cracker: { k: '爆', n: 'Firecracker', d: 'Blows up the bottom 2 rows.' },
  sake: { k: '酒', n: 'Sweet sake', d: 'Heal 25 health.' },
  smoke: { k: '煙', n: 'Smoke bomb', d: 'The enemy loses 5 drops.' },
  paint: { k: '染', n: 'Paint pot', d: 'Repaints your rarest colour into your most common.' },
  dice: { k: '賽', n: 'Loaded dice', d: 'Your next 3 pairs each carry a crash gem.' },
  jewel: { k: '玉', n: 'Magatama', d: 'Fills your super.' },
  charm: { k: '札', n: 'Paper talisman', d: 'Your next attack deals double damage.' },
  thaw: { k: '湯', n: 'Hot spring water', d: 'Counter gems, ice and poison all become normal gems.' }
};
const POUCH = {
  bomb: { k: '爆', n: 'Bomb gems', d: 'Blast a 3×3 area when cleared.', add: 2 },
  bolt: { k: '電', n: 'Bolt gems', d: 'Clear a whole row and column when cleared.', add: 2 },
  wild: { k: '虹', n: 'Wild gems', d: 'Match any crash gem colour.', add: 3 },
  gold: { k: '金', n: 'Coin gems', d: 'Pay 3 coins when cleared.', add: 3 }
};
// moves: [type, value, drops until it lands]. pat = counter gem colours, per column, repeating upward
const FOES = {
  chochin: { n: 'Chochin', s: 'Lantern ghost', hp: 46, w: 1, r: 0, pat: ['001100', '110011'], mv: [['gems', 4, 6], ['hit', 7, 5]] },
  karakasa: { n: 'Karakasa', s: 'One-legged umbrella', hp: 42, w: 0, r: 2, pat: ['012301', '230123'], mv: [['hit', 6, 5], ['haste', 5, 5], ['gems', 5, 5]] },
  kappa: { n: 'Kappa', s: 'River imp', hp: 54, w: 3, r: 1, pat: ['111222', '222111'], mv: [['gems', 5, 6], ['guard', 12, 4], ['hit', 9, 5]] },
  daruma: { n: 'Daruma', s: 'Grudge doll', hp: 60, w: 1, r: 0, pat: ['000000', '333333'], mv: [['charge', 0, 5], ['hit', 16, 4]] },
  tanuki: { n: 'Tanuki', s: 'Rival prankster', hp: 95, w: 0, r: 2, rival: 1, spd: 2.6, pat: ['220022', '002200'], mv: [['swap', 0, 8], ['hit', 7, 7]] },
  oni: { n: 'Great Oni', s: 'Gatecrasher of Lantern Street', hp: 210, w: 1, r: 0, boss: 1, pat: ['000333', '333000'], mv: [['gems', 6, 6], ['hit', 11, 5], ['stone', 3, 5], ['charge', 0, 4], ['hit', 20, 4]] },
  tengu: { n: 'Tengu', s: 'Mountain braggart', hp: 135, w: 3, r: 0, pat: ['012012', '120120'], mv: [['swap', 0, 4], ['hit', 13, 5], ['gems', 7, 5]] },
  jorogumo: { n: 'Jorogumo', s: 'Silk weaver', hp: 125, w: 0, r: 3, pat: ['313131', '131313'], mv: [['poison', 4, 5], ['ice', 4, 5], ['hit', 12, 5]] },
  onibi: { n: 'Onibi', s: 'Drifting fires', hp: 115, w: 1, r: 0, pat: ['100001', '010010'], mv: [['poison', 3, 4], ['gems', 6, 5], ['ink', 5, 5]] },
  nurikabe: { n: 'Nurikabe', s: 'The wall that walks', hp: 180, w: 2, r: 3, pat: ['222222', '000000'], mv: [['stone', 4, 6], ['guard', 30, 5], ['rise', 1, 5], ['hit', 14, 5]] },
  kitsune: { n: 'Kitsune', s: 'Rival fox', hp: 260, w: 1, r: 3, rival: 1, spd: 2.1, pat: ['012321', '123210'], mv: [['ink', 5, 7], ['hit', 13, 7], ['steal', 20, 6]] },
  gasha: { n: 'Gashadokuro', s: 'Hunger of the bamboo shrine', hp: 560, w: 0, r: 1, boss: 1, pat: ['111111', '333333', '000000'], mv: [['ice', 5, 5], ['hit', 17, 5], ['rise', 2, 5], ['drain', 14, 5], ['gems', 10, 5]] },
  umibozu: { n: 'Umibozu', s: 'Shape under the waves', hp: 360, w: 3, r: 1, pat: ['111000', '000111'], mv: [['rise', 2, 5], ['ink', 6, 4], ['hit', 21, 5]] },
  raiju: { n: 'Raiju', s: 'Thunder beast', hp: 320, w: 2, r: 3, pat: ['303030', '030303'], mv: [['haste', 7, 4], ['hit', 15, 4], ['gems', 9, 4]] },
  bakeneko: { n: 'Bakeneko', s: 'Dancing cat', hp: 340, w: 1, r: 0, pat: ['023023', '302302'], mv: [['steal', 25, 4], ['swap', 0, 4], ['hit', 18, 4], ['heal', 40, 5]] },
  tako: { n: 'Akkoro', s: 'Harbour octopus', hp: 390, w: 0, r: 1, pat: ['120120', '021021'], mv: [['ink', 6, 4], ['ice', 6, 5], ['gems', 10, 5], ['hit', 20, 5]] },
  ronin: { n: 'The Ronin', s: 'Rival without a face', hp: 640, w: 2, r: 0, rival: 1, spd: 1.7, pat: ['031203', '120312'], mv: [['charge', 0, 6], ['hit', 22, 5], ['guard', 60, 6]] },
  ryujin: { n: 'Ryujin', s: 'Dragon of the storm sea', hp: 1500, w: 3, r: 1, boss: 1, pat: ['012301', '301230', '123012'], mv: [['rise', 2, 5], ['hit', 22, 4], ['gems', 12, 5], ['poison', 5, 4], ['charge', 0, 4], ['hit', 32, 4]] }
};
const ACTS = [
  { n: 'Lantern Street', foes: ['chochin', 'karakasa', 'kappa', 'daruma'], elite: 'tanuki', boss: 'oni', pal: [[.77, .19, .12], [.52, .09, .1], [1, .74, .2]] },
  { n: 'Bamboo Shrine', foes: ['tengu', 'jorogumo', 'onibi', 'nurikabe'], elite: 'kitsune', boss: 'gasha', pal: [[.05, .42, .34], [.02, .24, .24], [.95, .85, .4]] },
  { n: 'Storm Sea', foes: ['umibozu', 'raiju', 'bakeneko', 'tako'], elite: 'ronin', boss: 'ryujin', pal: [[.1, .3, .58], [.05, .14, .34], [1, .42, .3]] }
];
const MOVE = {
  hit: v => ['拳', `Hits for ${v}`], gems: v => ['落', `Drops ${v} counter gems`], ice: v => ['氷', `Freezes ${v} gems`], stone: v => ['岩', `Drops ${v} stones`],
  ink: v => ['墨', `Inks your board`], haste: v => ['速', `Speeds up gems`], poison: v => ['毒', `Poisons ${v} gems`], guard: v => ['盾', `Guards ${v}`], heal: v => ['癒', `Heals ${v}`],
  charge: v => ['溜', `Charging up…`], swap: v => ['替', `Shuffles your board`], steal: v => ['盗', `Steals ${v} coins`], rise: v => ['昇', `Raises ${v} rows`], drain: v => ['吸', `Drains ${v} health`]
};
const EVENTS = [
  { k: '占', n: 'Fortune stall', d: 'An old woman rattles a box of paper fortunes. “One draw. No refunds.”', o: [['Draw a fortune', 'Half the time a relic, half the time lose 12 health', () => { if (rnd() < .5) return giveRelic(); hurtRun(12); return 'Great misfortune. You lose 12 health.'; }], ['Tie it to the tree and leave', 'Heal 10', () => { heal(10); return 'You feel lighter. Healed 10.'; }]] },
  { k: '匠', n: 'Gem cutter', d: 'She studies your fighting stance, then your gems. “I can make one colour sing.”', o: COLS.map((c, i) => [`Polish ${c.n}`, `${c.n} level +1`, () => { R.lv[i]++; return `${c.n} gems shine brighter.`; }]).concat([['Pay 40 coins for two random colours', 'Two levels', () => { if (R.coins < 40) return 'You can’t cover it. She shrugs and packs up.'; R.coins -= 40; R.lv[ri(4)]++; R.lv[ri(4)]++; return 'Two colours gleam.'; }]]) },
  { k: '影', n: 'Shadow bargain', d: 'Your shadow steps out of line and holds out a hand.', o: [['Shake it', 'Lose 15 max health, gain a rare relic', () => { R.max -= 15; R.hp = Math.min(R.hp, R.max); return giveRelic(2); }], ['Outrun it', 'Nothing happens', () => 'You run until dawn. It keeps up, but it keeps quiet.']] },
  { k: '賭', n: 'Dice den', d: 'Two cups, one bean, a crowd of masks pretending not to watch.', o: [['Bet 30 coins', 'Even odds to win 75', () => { if (R.coins < 30) return 'Your pockets are too light to sit down.'; if (rnd() < .5) { R.coins += 45; return 'The crowd roars. You walk off with 75.'; } R.coins -= 30; return 'The bean was never there.'; }], ['Palm the bean', 'Gain an item, lose 6 health', () => { hurtRun(6); return giveItem(); }]] },
  { k: '泉', n: 'Moonlit spring', d: 'Steam curls over black water. Something at the bottom is glowing.', o: [['Soak', 'Heal 30% of your health', () => { heal(R.max * .3); return 'Every bruise lets go at once.'; }], ['Dive for the glow', 'Add 3 wild gems to your pouch', () => { R.pouch.wild += 3; return 'You surface with a fistful of rainbow.'; }]] },
  { k: '祭', n: 'Firework crew', d: 'They are two people short and the finale is in ten minutes.', o: [['Carry the shells', 'Lose 8 health, add 4 bombs', () => { hurtRun(8); R.pouch.bomb += 4; return 'Singed, but you kept the spares.'; }], ['Hold the lightning rod', 'Lose 8 health, add 4 bolts', () => { hurtRun(8); R.pouch.bolt += 4; return 'Your hair may never lie flat again.'; }], ['Pass the hat round', 'Gain 30 coins', () => { R.coins += 30; return 'A generous crowd. +30 coins.'; }]] },
  { k: '鳥', n: 'Locked torii', d: 'A gate with no wall. The seal on it is warm.', o: [['Break the seal', 'Gain a relic; the next enemy has 30% more health', () => { R.curse = 1; return giveRelic(1); }], ['Bow and go around', '+6 max health', () => { R.max += 6; R.hp += 6; return 'The gate hums approval.'; }]] },
  { k: '子', n: 'Lost child', d: 'A small kappa is crying next to a goldfish stall.', o: [['Buy it a goldfish', 'Costs 15 coins, +10 max health', () => { if (R.coins < 15) return 'You have no coins, so you sit with it a while instead.'; R.coins -= 15; R.max += 10; R.hp += 10; return 'It gives you a river blessing. +10 max health.'; }], ['Find its mother', 'Gain an item', () => giveItem()]] }
];
const UPS = [
  { id: 'hp', k: '命', n: 'Hearty meals', d: '+8 starting health', c: [10, 20, 35, 55] }, { id: 'coin', k: '銭', n: 'Coin purse', d: '+30 starting coins', c: [8, 18, 30] },
  { id: 'edge', k: '刃', n: 'Sharper edges', d: '+5% damage', c: [12, 24, 40, 60, 85] }, { id: 'reroll', k: '回', n: 'Second opinions', d: '+1 free reroll per run', c: [15, 30] },
  { id: 'relic', k: '宝', n: 'Heirloom', d: 'Start by choosing a relic', c: [45] }, { id: 'item', k: '袋', n: 'Deeper sleeves', d: 'Start with a random item', c: [15, 35] },
  { id: 'crash', k: '砕', n: 'Crash course', d: 'Slightly more crash gems', c: [25, 50] }, { id: 'sup', k: '気', n: 'Warm-up', d: 'Start fights with 20% super', c: [20, 45] }
];
const HEAT = ['No extra heat', 'Enemies have 15% more health', 'Enemies move 1 drop sooner', 'Enemy hits are 25% harder', 'Fights start with 3 stones on your board', 'Healing is halved'];
const ACHS = [
  { id: 'c4', n: 'Four on the floor', d: 'Reach a 4 chain', v: 5 }, { id: 'c6', n: 'Domino master', d: 'Reach a 6 chain', v: 15 }, { id: 'p12', n: 'Immovable gem', d: 'Fuse a 12-gem power gem', v: 10 },
  { id: 'd300', n: 'Heavy hand', d: 'Deal 300 damage in one attack', v: 10 }, { id: 'd2000', n: 'Splits the sky', d: 'Deal 2,000 damage in one attack', v: 25 }, { id: 'par', n: 'Not today', d: 'Land a perfect parry', v: 5 },
  { id: 'emp', n: 'Clean sweep', d: 'Empty your board by clearing 12 or more gems in one go', v: 10 }, { id: 'riv', n: 'Best of rivals', d: 'Beat a rival in a duel', v: 5 }, { id: 'oni', n: 'Gate closed', d: 'Defeat the Great Oni', v: 10 },
  { id: 'win', n: 'Calm seas', d: 'Defeat Ryujin', v: 30 }, { id: 'r12', n: 'Pack rat', d: 'Hold 12 relics at once', v: 10 }
];
