// Built by scripts/build.ts; edit src/ instead
(function () {
"use strict";

// --- src/core/types.ts ---
                                                                             

                                                         

                                                          

                      
           
                
          
           
          
              
              
              
                
           

                       
                      
                        
                             
                         
                                     
                         
                             
                                                                      
                           
                                
                                          
    
                                                   
 

                                 
                      
                        
                             
                          
                              
                               
                             
                                                             
                         
                               
                                  
                                
                              
 

                                  
                       
                             
                        
                             
                         
                      
                         
                             
                          
                           
                         
                             
                         
                               
                                  
                                        
 

                           
                     
                     
 

                          
                     
                     
                        
 

                           
                         
                          
                                                   
                                     
 

                         
          
                 
                  
               
             
            
            
           

                              
                                        
                                    
                              
                                  
                             
                                                               
                                 
                                
 

                            
                                                              
                               
                                
                             
                                             
                                                                              
                                
                           
                        
                          
                                         
                                      
                               
 


// --- src/core/monsters.ts ---
const MOVES                       = {
  tackle: {
    id: 'tackle',
    name: 'Tackle',
    type: 'Normal',
    power: 35,
    accuracy: 100,
    maxPp: 35,
  },
  quick_strike: {
    id: 'quick_strike',
    name: 'Quick Strike',
    type: 'Normal',
    power: 42,
    accuracy: 100,
    maxPp: 25,
    priority: 1,
  },
  ember_burst: {
    id: 'ember_burst',
    name: 'Ember Burst',
    type: 'Fire',
    power: 45,
    accuracy: 100,
    maxPp: 25,
    statusEffect: { type: 'burn', chance: 0.25 },
  },
  flame_wheel: {
    id: 'flame_wheel',
    name: 'Flame Wheel',
    type: 'Fire',
    power: 65,
    accuracy: 95,
    maxPp: 15,
    statusEffect: { type: 'burn', chance: 0.35 },
  },
  inferno_blast: {
    id: 'inferno_blast',
    name: 'Inferno Blast',
    type: 'Fire',
    power: 85,
    accuracy: 90,
    maxPp: 10,
    statusEffect: { type: 'burn', chance: 0.5 },
  },
  aqua_jet: {
    id: 'aqua_jet',
    name: 'Aqua Jet',
    type: 'Water',
    power: 45,
    accuracy: 100,
    maxPp: 25,
    priority: 1,
  },
  tidal_pulse: {
    id: 'tidal_pulse',
    name: 'Tidal Pulse',
    type: 'Water',
    power: 65,
    accuracy: 95,
    maxPp: 15,
  },
  hydro_cannon: {
    id: 'hydro_cannon',
    name: 'Hydro Cannon',
    type: 'Water',
    power: 85,
    accuracy: 90,
    maxPp: 10,
  },
  vine_lash: {
    id: 'vine_lash',
    name: 'Vine Lash',
    type: 'Grass',
    power: 45,
    accuracy: 100,
    maxPp: 25,
  },
  mega_drain: {
    id: 'mega_drain',
    name: 'Mega Drain',
    type: 'Grass',
    power: 50,
    accuracy: 100,
    maxPp: 15,
    drainRatio: 0.5,
  },
  razor_leaf: {
    id: 'razor_leaf',
    name: 'Razor Leaf',
    type: 'Grass',
    power: 68,
    accuracy: 95,
    maxPp: 15,
  },
  toxic_spore: {
    id: 'toxic_spore',
    name: 'Toxic Spore',
    type: 'Grass',
    power: 35,
    accuracy: 95,
    maxPp: 20,
    statusEffect: { type: 'poison', chance: 0.65 },
  },
  thunder_spark: {
    id: 'thunder_spark',
    name: 'Thunder Spark',
    type: 'Electric',
    power: 45,
    accuracy: 100,
    maxPp: 25,
    statusEffect: { type: 'paralyze', chance: 0.35 },
  },
  volt_bolt: {
    id: 'volt_bolt',
    name: 'Volt Bolt',
    type: 'Electric',
    power: 72,
    accuracy: 92,
    maxPp: 15,
    statusEffect: { type: 'paralyze', chance: 0.4 },
  },
};
const MONSTER_DEX                                 = {
  embercub: {
    id: 'embercub',
    name: 'Embercub',
    type: 'Fire',
    baseHp: 44,
    baseAttack: 54,
    baseDefense: 43,
    baseSpeed: 60,
    catchRate: 0.45,
    color: '#f97316',
    accentColor: '#fde047',
    evolveLevel: 7,
    evolvesTo: 'pyroclaw',
    moves: [MOVES.tackle , MOVES.ember_burst , MOVES.flame_wheel , MOVES.quick_strike ],
  },
  pyroclaw: {
    id: 'pyroclaw',
    name: 'Pyroclaw',
    type: 'Fire',
    baseHp: 68,
    baseAttack: 78,
    baseDefense: 60,
    baseSpeed: 80,
    catchRate: 0.25,
    color: '#dc2626',
    accentColor: '#facc15',
    moves: [MOVES.ember_burst , MOVES.flame_wheel , MOVES.inferno_blast , MOVES.quick_strike ],
  },
  aquafin: {
    id: 'aquafin',
    name: 'Aquafin',
    type: 'Water',
    baseHp: 48,
    baseAttack: 48,
    baseDefense: 62,
    baseSpeed: 45,
    catchRate: 0.45,
    color: '#38bdf8',
    accentColor: '#e0f2fe',
    evolveLevel: 7,
    evolvesTo: 'hydroray',
    moves: [MOVES.tackle , MOVES.aqua_jet , MOVES.tidal_pulse , MOVES.quick_strike ],
  },
  hydroray: {
    id: 'hydroray',
    name: 'Hydroray',
    type: 'Water',
    baseHp: 74,
    baseAttack: 68,
    baseDefense: 82,
    baseSpeed: 62,
    catchRate: 0.25,
    color: '#0284c7',
    accentColor: '#bae6fd',
    moves: [MOVES.aqua_jet , MOVES.tidal_pulse , MOVES.hydro_cannon , MOVES.quick_strike ],
  },
  leafsprout: {
    id: 'leafsprout',
    name: 'Leafsprout',
    type: 'Grass',
    baseHp: 50,
    baseAttack: 49,
    baseDefense: 52,
    baseSpeed: 48,
    catchRate: 0.45,
    color: '#4ade80',
    accentColor: '#fef08a',
    evolveLevel: 7,
    evolvesTo: 'floravine',
    moves: [MOVES.vine_lash , MOVES.mega_drain , MOVES.toxic_spore , MOVES.razor_leaf ],
  },
  floravine: {
    id: 'floravine',
    name: 'Floravine',
    type: 'Grass',
    baseHp: 76,
    baseAttack: 70,
    baseDefense: 74,
    baseSpeed: 66,
    catchRate: 0.25,
    color: '#16a34a',
    accentColor: '#fde047',
    moves: [MOVES.mega_drain , MOVES.razor_leaf , MOVES.toxic_spore , MOVES.quick_strike ],
  },
  voltmouse: {
    id: 'voltmouse',
    name: 'Voltmouse',
    type: 'Electric',
    baseHp: 40,
    baseAttack: 56,
    baseDefense: 40,
    baseSpeed: 75,
    catchRate: 0.5,
    color: '#facc15',
    accentColor: '#ef4444',
    evolveLevel: 7,
    evolvesTo: 'stormtail',
    moves: [MOVES.quick_strike , MOVES.thunder_spark , MOVES.volt_bolt , MOVES.tackle ],
  },
  stormtail: {
    id: 'stormtail',
    name: 'Stormtail',
    type: 'Electric',
    baseHp: 64,
    baseAttack: 82,
    baseDefense: 58,
    baseSpeed: 98,
    catchRate: 0.25,
    color: '#eab308',
    accentColor: '#dc2626',
    moves: [MOVES.quick_strike , MOVES.thunder_spark , MOVES.volt_bolt , MOVES.flame_wheel ],
  },
  pebblet: {
    id: 'pebblet',
    name: 'Pebblet',
    type: 'Normal',
    baseHp: 52,
    baseAttack: 46,
    baseDefense: 58,
    baseSpeed: 38,
    catchRate: 0.7,
    color: '#a8a29e',
    accentColor: '#d6d3d1',
    moves: [MOVES.tackle , MOVES.quick_strike , MOVES.ember_burst , MOVES.vine_lash ],
  },
};

const TYPE_CHART                                                            = {
  Fire: { Grass: 1.5, Water: 0.6, Fire: 0.6 },
  Water: { Fire: 1.5, Grass: 0.6, Water: 0.6 },
  Grass: { Water: 1.5, Fire: 0.6, Grass: 0.6 },
  Electric: { Water: 1.5, Grass: 0.6, Electric: 0.6 },
  Normal: {},
};
function getTypeMultiplier(attackType             , defenderType             )         {
  return TYPE_CHART[attackType]?.[defenderType] ?? 1.0;
}
function createMonster(
  speciesId        ,
  level        ,
  uid = `${speciesId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
)                  {
  const species = MONSTER_DEX[speciesId] ?? MONSTER_DEX.embercub ;
  const maxHp = Math.floor(14 + (species.baseHp * level) / 18);
  const attack = Math.floor(6 + (species.baseAttack * level) / 22);
  const defense = Math.floor(6 + (species.baseDefense * level) / 22);
  const speed = Math.floor(6 + (species.baseSpeed * level) / 22);

  return {
    uid,
    speciesId: species.id,
    name: species.name,
    type: species.type,
    level,
    xp: 0,
    maxHp,
    currentHp: maxHp,
    attack,
    defense,
    speed,
    catchRate: species.catchRate,
    color: species.color,
    accentColor: species.accentColor,
    moves: [...species.moves],
    status: null,
  };
}
function healMonster(monster                 )                  {
  return {
    ...monster,
    currentHp: monster.maxHp,
    status: null,
  };
}
function awardXp(monster                 , xpGain        )   
                                    
                              
                                
  {
  // One big win can be worth several levels.
  if (monster.xp + xpGain >= monster.level * 25 + (monster.level + 1) * 25) {
    const first = awardXp({ ...monster, xp: 0 }, monster.level * 25);
    const rest = awardXp(first.monster, monster.xp + xpGain - monster.level * 25);
    const evolvedFrom = first.evolvedFrom ?? rest.evolvedFrom;
    return { monster: rest.monster, leveledUp: true, ...(evolvedFrom ? { evolvedFrom } : {}) };
  }

  const xpNeeded = monster.level * 25;
  const totalXp = monster.xp + xpGain;

  if (totalXp >= xpNeeded) {
    const newLevel = monster.level + 1;
    const currentSpecies = MONSTER_DEX[monster.speciesId];
    const shouldEvolve =
      currentSpecies?.evolveLevel !== undefined &&
      newLevel >= currentSpecies.evolveLevel &&
      currentSpecies.evolvesTo !== undefined;

    const targetSpeciesId = shouldEvolve ? currentSpecies .evolvesTo  : monster.speciesId;
    const upgraded = createMonster(targetSpeciesId, newLevel, monster.uid);
    const hpDiff = Math.max(2, upgraded.maxHp - monster.maxHp);

    return {
      monster: {
        ...upgraded,
        xp: totalXp - xpNeeded,
        currentHp: Math.min(upgraded.maxHp, monster.currentHp + hpDiff),
        status: monster.status ?? null,
      },
      leveledUp: true,
      ...(shouldEvolve ? { evolvedFrom: monster.name } : {}),
    };
  }

  return {
    monster: {
      ...monster,
      xp: totalXp,
    },
    leveledUp: false,
  };
}


// --- src/core/map.ts ---

// Legend:
// T = tree (solid), B = building (solid), W = water (solid), L = gym_leader (solid)
// . = grass, P = path, G = tall_grass (encounters), H = heal_pad, M = mart_pad, S = sign (solid)
const RAW_MAP_ROWS                    = [
  'TTTTTTTTTTTTTTTT',
  'T..BBB..BBB....T',
  'T..BBB..BBB....T',
  'T...L....P.....T',
  'T..PPPPHPPMP...T',
  'T......PS......T',
  'T......P.......T',
  'T....PPPPPP....T',
  'T..S.P....P..S.T',
  'TGGGGP....PGGGGT',
  'TGGGGP.WW.PGGGGT',
  'TGGGGP.WW.PGGGGT',
  'TGGGGPPPPPPGGGGT',
  'TGGGGGGGGGGGGGGT',
  'TGGGGGGGGGGGGGGT',
  'TTTTTTTTTTTTTTTT',
];

const CHAR_TO_TILE                           = {
  T: 'tree',
  B: 'building',
  W: 'water',
  '.': 'grass',
  P: 'path',
  G: 'tall_grass',
  H: 'heal_pad',
  M: 'mart_pad',
  L: 'gym_leader',
  S: 'sign',
};
const DEFAULT_MAP           = {
  width: 16,
  height: 16,
  tiles: RAW_MAP_ROWS.map((row) =>
    row.split('').map((ch) => CHAR_TO_TILE[ch] ?? 'grass')
  ),
  signs: [
    {
      x: 8,
      y: 5,
      text: 'SUNLEAF TOWN: Pink Pad = Free Heal | Blue Pad (East) = Monster Mart | Arena Champion Blaze (West)!',
    },
    {
      x: 3,
      y: 8,
      text: 'ROUTE 1: Wild monsters evolve at Lv.7! Watch out for Burn, Poison, and Paralyze moves!',
    },
    {
      x: 13,
      y: 8,
      text: 'TRAINER TIP: Defeat wild monsters to earn Gold ($) and challenge Arena Champion Blaze!',
    },
  ],
};
function createInitialGameState()            {
  return {
    mode: 'overworld',
    playerPos: { x: 7, y: 6 },
    playerDir: 'down',
    stepCount: 0,
    party: [
      createMonster('embercub', 5, 'starter-embercub'),
      createMonster('aquafin', 5, 'starter-aquafin'),
    ],
    box: [],
    monsterBalls: 10,
    potions: 5,
    gold: 150,
    badges: 0,
    activeDialogue: null,
    battle: null,
    caughtCount: 0,
  };
}

// Fills in what older saves lack and carries over renamed monsters.
function migrateSave(state           )            {
  const rename = (m                 )                  =>
    m.speciesId === 'raijolt' ? { ...m, speciesId: 'stormtail', name: 'Stormtail' } : m;
  return {
    ...state,
    party: state.party.map(rename),
    box: (state.box ?? []).map(rename),
    battle: state.battle && {
      ...state.battle,
      wildMonster: rename(state.battle.wildMonster),
      ...(state.battle.isGymBattle ? { trainerName: 'Arena Champion Blaze' } : {}),
    },
  };
}

// Trades a boxed monster for a party member, or just adds it while there is room.
function takeFromBox(state           , boxIndex        , partyIndex        )            {
  const incoming = state.box[boxIndex];
  if (state.mode !== 'overworld' || !incoming) return state;
  if (state.party.length < 6) {
    return {
      ...state,
      party: [...state.party, incoming],
      box: state.box.filter((_, i) => i !== boxIndex),
    };
  }
  const outgoing = state.party[partyIndex];
  if (!outgoing) return state;
  return {
    ...state,
    party: state.party.map((m, i) => (i === partyIndex ? incoming : m)),
    box: state.box.map((m, i) => (i === boxIndex ? outgoing : m)),
  };
}
function getNextPosition(pos          , dir           )           {
  switch (dir) {
    case 'up':
      return { x: pos.x, y: pos.y - 1 };
    case 'down':
      return { x: pos.x, y: pos.y + 1 };
    case 'left':
      return { x: pos.x - 1, y: pos.y };
    case 'right':
      return { x: pos.x + 1, y: pos.y };
  }
}
function getTileAt(map          , pos          )                  {
  if (pos.x < 0 || pos.y < 0 || pos.x >= map.width || pos.y >= map.height) {
    return null;
  }
  return map.tiles[pos.y]?.[pos.x] ?? null;
}
function isWalkable(map          , pos          )          {
  const tile = getTileAt(map, pos);
  if (!tile) return false;
  return (
    tile === 'grass' ||
    tile === 'tall_grass' ||
    tile === 'path' ||
    tile === 'heal_pad' ||
    tile === 'mart_pad'
  );
}

const WILD_POOL = ['leafsprout', 'voltmouse', 'aquafin', 'pebblet', 'embercub']         ;
function movePlayer(
  state           ,
  map          ,
  dir           ,
  rng               = Math.random
)            {
  if (state.mode !== 'overworld') {
    return state;
  }

  const targetPos = getNextPosition(state.playerPos, dir);

  if (!isWalkable(map, targetPos)) {
    return {
      ...state,
      playerDir: dir,
    };
  }

  const tile = getTileAt(map, targetPos);
  const nextStepCount = state.stepCount + 1;

  // Check Heal Pad
  if (tile === 'heal_pad') {
    const healedParty = state.party.map(healMonster);
    return {
      ...state,
      mode: 'dialogue',
      playerPos: targetPos,
      playerDir: dir,
      stepCount: nextStepCount,
      party: healedParty,
      box: state.box.map(healMonster),
      activeDialogue: 'Your party was fully healed and cured of all status effects!',
    };
  }

  // Check Monster Mart Pad
  if (tile === 'mart_pad') {
    return {
      ...state,
      mode: 'shop',
      playerPos: targetPos,
      playerDir: dir,
      stepCount: nextStepCount,
      activeDialogue: 'Welcome to Sunleaf Monster Mart! Stock up with your Gold ($).',
    };
  }

  // Check Tall Grass Wild Encounter (24% chance per step)
  if (tile === 'tall_grass' && rng() < 0.24) {
    const speciesIndex = Math.floor(rng() * WILD_POOL.length) % WILD_POOL.length;
    const speciesId = WILD_POOL[speciesIndex] ?? 'pebblet';
    const wildLevel = 3 + (Math.floor(rng() * 4) % 4); // Lv 3-6
    const wildMonster = createMonster(speciesId, wildLevel);
    const firstHealthyIndex = Math.max(
      0,
      state.party.findIndex((m) => m.currentHp > 0)
    );

    return {
      ...state,
      mode: 'battle',
      playerPos: targetPos,
      playerDir: dir,
      stepCount: nextStepCount,
      activeDialogue: null,
      battle: {
        wildMonster,
        activePartyIndex: firstHealthyIndex,
        phase: 'menu',
        log: [`A wild ${wildMonster.name} (Lv.${wildMonster.level}) appeared!`],
        turnCount: 1,
      },
    };
  }

  return {
    ...state,
    playerPos: targetPos,
    playerDir: dir,
    stepCount: nextStepCount,
    activeDialogue: null,
  };
}
function interactAhead(state           , map          )            {
  if (state.mode === 'dialogue' || state.mode === 'shop') {
    return {
      ...state,
      mode: 'overworld',
      activeDialogue: null,
    };
  }

  if (state.mode !== 'overworld') {
    return state;
  }

  const ahead = getNextPosition(state.playerPos, state.playerDir);
  const aheadTile = getTileAt(map, ahead);

  if (aheadTile === 'gym_leader') {
    // Rematches get harder with each win, but stay within reach of your best monster.
    const best = Math.max(...state.party.map((m) => m.level));
    const level = Math.max(7, Math.min(7 + state.badges * 2, best + 3));
    const bossMonster = createMonster('pyroclaw', level, 'gym-pyroclaw');
    const firstHealthyIndex = Math.max(
      0,
      state.party.findIndex((m) => m.currentHp > 0)
    );
    return {
      ...state,
      mode: 'battle',
      activeDialogue: null,
      battle: {
        wildMonster: bossMonster,
        activePartyIndex: firstHealthyIndex,
        phase: 'menu',
        isGymBattle: true,
        trainerName: 'Arena Champion Blaze',
        log: [`Arena Champion Blaze sent out Pyroclaw (Lv.${level})!`],
        turnCount: 1,
      },
    };
  }

  const sign = map.signs.find((s) => s.x === ahead.x && s.y === ahead.y);
  if (sign) {
    return {
      ...state,
      mode: 'dialogue',
      activeDialogue: sign.text,
    };
  }

  const currentTile = getTileAt(map, state.playerPos);
  if (currentTile === 'heal_pad') {
    return {
      ...state,
      mode: 'dialogue',
      party: state.party.map(healMonster),
      box: state.box.map(healMonster),
      activeDialogue: 'Your party was restored to full HP!',
    };
  }

  if (currentTile === 'mart_pad') {
    return {
      ...state,
      mode: 'shop',
      activeDialogue: 'Welcome to Sunleaf Monster Mart!',
    };
  }

  return state;
}
function buyShopItem(state           , item                   )            {
  if (item === 'ball') {
    const cost = 50;
    if (state.gold < cost) {
      return {
        ...state,
        activeDialogue: 'Not enough Gold! Monster Balls cost $50.',
      };
    }
    return {
      ...state,
      gold: state.gold - cost,
      monsterBalls: state.monsterBalls + 1,
      activeDialogue: 'Bought 1 Monster Ball for $50!',
    };
  }

  const cost = 60;
  if (state.gold < cost) {
    return {
      ...state,
      activeDialogue: 'Not enough Gold! Potions cost $60.',
    };
  }
  return {
    ...state,
    gold: state.gold - cost,
    potions: state.potions + 1,
    activeDialogue: 'Bought 1 Potion for $60!',
  };
}


// --- src/core/battle.ts ---
function calculateDamage(
  attacker                 ,
  defender                 ,
  move      
)   
                          
                                                          
  {
  const multiplier = getTypeMultiplier(move.type, defender.type);
  const stab = attacker.type === move.type ? 1.2 : 1.0;
  const burnPenalty = attacker.status === 'burn' ? 0.75 : 1.0;
  const rawDamage =
    (((2 * attacker.level) / 5 + 2) *
      move.power *
      ((attacker.attack * burnPenalty) / defender.defense)) /
      18 +
    2;
  const damage = Math.max(1, Math.round(rawDamage * multiplier * stab));

  const effectiveness =
    multiplier > 1.0 ? 'super' : multiplier < 1.0 ? 'not_very' : 'normal';

  return { damage, effectiveness };
}

const STATUS_WORD = { burn: 'burned', poison: 'poisoned', paralyze: 'paralyzed' }         ;

const foeName = (battle             )         =>
  `${battle.isGymBattle ? "Blaze's" : 'Wild'} ${battle.wildMonster.name}`;

const effectText = (effectiveness                                 )         =>
  effectiveness === 'super'
    ? " It's super effective!"
    : effectiveness === 'not_very'
    ? " It's not very effective..."
    : '';

// Paralysis can cost a turn, and strong moves can miss.
function whyNoHit(
  name        ,
  attacker                 ,
  move      ,
  rng              
)                {
  if (attacker.status === 'paralyze' && rng() < 0.25) {
    return `${name} is paralyzed! It can't move!`;
  }
  if (move.accuracy < 100 && rng() * 100 >= move.accuracy) {
    return `${name} used ${move.name}, but it missed!`;
  }
  return null;
}

function pickEnemyMove(state           , rng              )       {
  const moves = state.battle .wildMonster.moves;
  return moves[Math.floor(rng() * moves.length) % moves.length] ;
}

function enemyAttack(
  state           ,
  move      ,
  logs          ,
  rng              
)            {
  const battle = state.battle ;
  const target = state.party[battle.activePartyIndex] ;
  const failed = whyNoHit(foeName(battle), battle.wildMonster, move, rng);
  if (failed) {
    logs.push(failed);
    return state;
  }

  const { damage, effectiveness } = calculateDamage(battle.wildMonster, target, move);
  const currentHp = Math.max(0, target.currentHp - damage);
  logs.push(`${foeName(battle)} used ${move.name}! (-${damage} HP)${effectText(effectiveness)}`);

  let status = target.status ?? null;
  if (!status && move.statusEffect && currentHp > 0 && rng() < move.statusEffect.chance) {
    status = move.statusEffect.type;
    logs.push(`${target.name} was ${STATUS_WORD[status]}!`);
  }
  return {
    ...state,
    party: state.party.map((m, idx) =>
      idx === battle.activePartyIndex ? { ...m, currentHp, status } : m
    ),
  };
}

function processEnemyCounterAttack(
  state           ,
  logs                   ,
  rng              
)            {
  const nextLogs = [...logs];
  return endTurn(enemyAttack(state, pickEnemyMove(state, rng), nextLogs, rng), nextLogs);
}

function endTurn(state           , logs          )            {
  if (!state.battle) return state;
  let wild = state.battle.wildMonster;
  const activeIndex = state.battle.activePartyIndex;
  let playerMon = state.party[activeIndex] ;

  // End-of-turn Burn / Poison tick on wild monster
  if (wild.currentHp > 0 && (wild.status === 'burn' || wild.status === 'poison')) {
    const dot = Math.max(1, Math.floor(wild.maxHp / 8));
    wild = {
      ...wild,
      currentHp: Math.max(1, wild.currentHp - dot),
    };
    logs.push(`${foeName(state.battle)} took ${dot} ${wild.status} damage!`);
  }

  // End-of-turn Burn / Poison tick on player monster
  if (playerMon.currentHp > 0 && (playerMon.status === 'burn' || playerMon.status === 'poison')) {
    const dot = Math.max(1, Math.floor(playerMon.maxHp / 8));
    playerMon = {
      ...playerMon,
      currentHp: Math.max(0, playerMon.currentHp - dot),
    };
    logs.push(`${playerMon.name} took ${dot} ${playerMon.status} damage!`);
  }

  const updatedParty = state.party.map((m, idx) =>
    idx === activeIndex ? playerMon  : m
  );

  if (playerMon.currentHp <= 0) {
    const nextHealthyIdx = updatedParty.findIndex((m) => m.currentHp > 0);
    if (nextHealthyIdx === -1) {
      return {
        ...state,
        party: updatedParty,
        battle: {
          ...state.battle,
          wildMonster: wild,
          phase: 'defeat',
          log: [...logs, `${playerMon.name} fainted! All your monsters fainted!`],
          turnCount: state.battle.turnCount + 1,
        },
      };
    }

    const replacement = updatedParty[nextHealthyIdx] ;
    return {
      ...state,
      party: updatedParty,
      battle: {
        ...state.battle,
        wildMonster: wild,
        activePartyIndex: nextHealthyIdx,
        phase: 'menu',
        log: [...logs, `${playerMon.name} fainted! Go, ${replacement.name}!`],
        turnCount: state.battle.turnCount + 1,
      },
    };
  }

  return {
    ...state,
    party: updatedParty,
    battle: {
      ...state.battle,
      wildMonster: wild,
      phase: 'menu',
      log: logs,
      turnCount: state.battle.turnCount + 1,
    },
  };
}
function executePlayerMove(
  state           ,
  moveIndex        ,
  rng               = Math.random
)            {
  if (state.mode !== 'battle' || !state.battle) return state;

  const { activePartyIndex } = state.battle;
  const starter = state.party[activePartyIndex];
  if (!starter || starter.currentHp <= 0) return state;

  const move = starter.moves[moveIndex] ?? starter.moves[0] ;
  const enemyMove = pickEnemyMove(state, rng);
  const logs           = [];

  // Quick moves go first, then the faster monster; you win ties.
  const enemyFirst =
    (enemyMove.priority ?? 0) - (move.priority ?? 0) ||
    state.battle.wildMonster.speed - starter.speed;
  if (enemyFirst > 0) {
    state = enemyAttack(state, enemyMove, logs, rng);
    if (state.party[activePartyIndex] .currentHp <= 0) return endTurn(state, logs);
  }
  const reply = (next           )            =>
    endTurn(enemyFirst > 0 ? next : enemyAttack(next, enemyMove, logs, rng), logs);

  const battle = state.battle ;
  const { wildMonster } = battle;
  const playerMon = state.party[activePartyIndex] ;
  const failed = whyNoHit(playerMon.name, playerMon, move, rng);
  if (failed) {
    logs.push(failed);
    return reply({ ...state, battle: { ...battle, lastEffectiveness: 'not_very' } });
  }

  const { damage, effectiveness } = calculateDamage(playerMon, wildMonster, move);
  const nextWildHp = Math.max(0, wildMonster.currentHp - damage);
  logs.push(`${playerMon.name} used ${move.name}! (-${damage} HP)${effectText(effectiveness)}`);

  // Drain healing
  let nextPlayerMon = playerMon;
  if (move.drainRatio && damage > 0) {
    const healed = Math.max(1, Math.round(damage * move.drainRatio));
    const newHp = Math.min(playerMon.maxHp, playerMon.currentHp + healed);
    nextPlayerMon = { ...playerMon, currentHp: newHp };
    logs.push(`${playerMon.name} drained ${newHp - playerMon.currentHp} HP!`);
  }

  // Inflict status effect on wild monster
  let nextWildStatus = wildMonster.status ?? null;
  if (
    !nextWildStatus &&
    move.statusEffect &&
    nextWildHp > 0 &&
    rng() < move.statusEffect.chance
  ) {
    nextWildStatus = move.statusEffect.type;
    logs.push(`${foeName(battle)} was ${STATUS_WORD[nextWildStatus]}!`);
  }

  const updatedWild                  = {
    ...wildMonster,
    currentHp: nextWildHp,
    status: nextWildStatus,
  };

  const partyWithPlayerUpdate = state.party.map((m, idx) =>
    idx === activePartyIndex ? nextPlayerMon : m
  );

  if (nextWildHp <= 0) {
    const xpGain = wildMonster.level * 22;
    const goldGain = battle.isGymBattle ? 200 : wildMonster.level * 12;
    const { monster: leveledMon, leveledUp, evolvedFrom } = awardXp(nextPlayerMon, xpGain);
    const updatedParty = partyWithPlayerUpdate.map((m, idx) =>
      idx === activePartyIndex ? leveledMon : m
    );
    const victoryLogs = [
      ...logs,
      `${wildMonster.name} fainted! +${xpGain} XP & +$${goldGain}!`,
      ...(leveledUp ? [`${leveledMon.name} grew to Lv.${leveledMon.level}!`] : []),
      ...(evolvedFrom
        ? [`✨ What?! ${evolvedFrom} evolved into ${leveledMon.name}!`]
        : []),
      ...(battle.isGymBattle
        ? [
            state.badges === 0
              ? `🏆 Defeated ${battle.trainerName}! Earned the Flame Badge!`
              : `🏆 Beat ${battle.trainerName} again! Win #${state.badges + 1}`,
          ]
        : []),
    ];

    return {
      ...state,
      gold: state.gold + goldGain,
      badges: battle.isGymBattle ? state.badges + 1 : state.badges,
      party: updatedParty,
      battle: {
        ...battle,
        wildMonster: updatedWild,
        phase: 'victory',
        lastEffectiveness: effectiveness,
        log: victoryLogs,
        turnCount: battle.turnCount + 1,
      },
    };
  }

  const intermediateState            = {
    ...state,
    party: partyWithPlayerUpdate,
    battle: {
      ...battle,
      wildMonster: updatedWild,
      lastEffectiveness: effectiveness,
    },
  };

  return reply(intermediateState);
}
function attemptCatchMonster(
  state           ,
  rng               = Math.random
)            {
  if (state.mode !== 'battle' || !state.battle) return state;

  if (state.battle.isGymBattle) {
    return {
      ...state,
      battle: {
        ...state.battle,
        phase: 'menu',
        log: ["You can't catch another Trainer's monster!"],
      },
    };
  }

  if (state.monsterBalls <= 0) {
    return {
      ...state,
      battle: {
        ...state.battle,
        phase: 'menu',
        log: ['No Monster Balls left! Visit the Monster Mart!'],
      },
    };
  }

  const { wildMonster } = state.battle;
  const hpFactor = (3 * wildMonster.maxHp - 2 * wildMonster.currentHp) / (3 * wildMonster.maxHp);
  const statusBonus = wildMonster.status ? 1.25 : 1.0;
  const catchChance = Math.min(
    0.95,
    Math.max(0.15, wildMonster.catchRate * hpFactor * 1.35 * statusBonus)
  );
  const remainingBalls = state.monsterBalls - 1;

  if (rng() <= catchChance) {
    const caughtInstance                  = {
      ...wildMonster,
      uid: `caught-${wildMonster.speciesId}-${Date.now()}`,
    };
    const hasRoom = state.party.length < 6;
    const storageMsg =
      hasRoom
        ? `${wildMonster.name} joined your party!`
        : `${wildMonster.name} was sent to your Box!`;

    return {
      ...state,
      monsterBalls: remainingBalls,
      caughtCount: state.caughtCount + 1,
      gold: state.gold + 25,
      party: hasRoom ? [...state.party, caughtInstance] : state.party,
      box: hasRoom ? state.box : [...state.box, caughtInstance],
      battle: {
        ...state.battle,
        phase: 'caught',
        log: [
          `You threw a Monster Ball! (${remainingBalls} left)`,
          `Gotcha! ${wildMonster.name} was caught! (+$25) ${storageMsg}`,
        ],
        turnCount: state.battle.turnCount + 1,
      },
    };
  }

  const stateAfterThrow            = {
    ...state,
    monsterBalls: remainingBalls,
  };

  return processEnemyCounterAttack(
    stateAfterThrow,
    [
      `You threw a Monster Ball! (${remainingBalls} left)`,
      `Oh no! Wild ${wildMonster.name} broke free!`,
    ],
    rng
  );
}
function usePotionInBattle(
  state           ,
  rng               = Math.random
)            {
  if (state.mode !== 'battle' || !state.battle) return state;

  if (state.potions <= 0) {
    return {
      ...state,
      battle: {
        ...state.battle,
        phase: 'menu',
        log: ['You have no Potions left!'],
      },
    };
  }

  const activeIdx = state.battle.activePartyIndex;
  const playerMon = state.party[activeIdx];
  if (!playerMon) return state;

  if (playerMon.currentHp >= playerMon.maxHp && !playerMon.status) {
    return {
      ...state,
      battle: {
        ...state.battle,
        phase: 'menu',
        log: [`${playerMon.name} is already in top shape!`],
      },
    };
  }

  const healAmount = 22;
  const newHp = Math.min(playerMon.maxHp, playerMon.currentHp + healAmount);
  const actualHealed = newHp - playerMon.currentHp;

  const updatedParty = state.party.map((m, idx) =>
    idx === activeIdx ? { ...m, currentHp: newHp, status: null } : m
  );

  const stateAfterHeal            = {
    ...state,
    potions: state.potions - 1,
    party: updatedParty,
  };

  return processEnemyCounterAttack(
    stateAfterHeal,
    [`Used a Potion on ${playerMon.name}! (+${actualHealed} HP & cured status)`],
    rng
  );
}
function switchActiveMonster(
  state           ,
  newPartyIndex        ,
  rng               = Math.random
)            {
  if (state.mode !== 'battle' || !state.battle) return state;
  const targetMon = state.party[newPartyIndex];
  if (!targetMon || targetMon.currentHp <= 0 || newPartyIndex === state.battle.activePartyIndex) {
    return state;
  }

  const switchedState            = {
    ...state,
    battle: {
      ...state.battle,
      activePartyIndex: newPartyIndex,
      phase: 'menu',
    },
  };

  return processEnemyCounterAttack(
    switchedState,
    [`Go! ${targetMon.name} (Lv.${targetMon.level})!`],
    rng
  );
}
function fleeBattle(state           )            {
  if (state.mode !== 'battle' || !state.battle) return state;
  if (state.battle.isGymBattle) {
    return {
      ...state,
      battle: {
        ...state.battle,
        phase: 'menu',
        log: ["You can't run from an Arena Champion battle!"],
      },
    };
  }
  return {
    ...state,
    mode: 'overworld',
    battle: null,
    activeDialogue: 'Got away safely!',
  };
}
function finishBattle(state           )            {
  if (!state.battle) return state;

  if (state.battle.phase === 'defeat') {
    return {
      ...state,
      mode: 'dialogue',
      playerPos: { x: 7, y: 5 },
      playerDir: 'up',
      party: state.party.map(healMonster),
      box: state.box.map(healMonster),
      battle: null,
      activeDialogue: 'You hurried back to Sunleaf Town and healed your party!',
    };
  }

  return {
    ...state,
    mode: 'overworld',
    battle: null,
    activeDialogue: null,
  };
}


// --- src/client/audio.ts ---
class RetroAudio {
          ctx                      = null;
         muted = false;

          ensureContext()                      {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window                                                          ).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

          playTone(
    freq        ,
    durationMs        ,
    type                 = 'square',
    delayMs = 0,
    volume = 0.06
  )       {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delayMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationMs / 1000);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + durationMs / 1000);
  }

         playStep()       {
    this.playTone(150, 45, 'triangle', 0, 0.04);
  }

         playBump()       {
    this.playTone(90, 90, 'sawtooth', 0, 0.05);
  }

         playEncounter()       {
    const notes = [330, 392, 494, 587, 659, 784];
    notes.forEach((n, idx) => {
      this.playTone(n, 70, 'square', idx * 65, 0.07);
    });
  }

         playAttack(effectiveness                                  = 'normal')       {
    if (effectiveness === 'super') {
      this.playTone(520, 80, 'square', 0, 0.08);
      this.playTone(780, 120, 'square', 75, 0.09);
      this.playTone(1040, 160, 'square', 150, 0.08);
    } else if (effectiveness === 'not_very') {
      this.playTone(240, 110, 'triangle', 0, 0.06);
      this.playTone(180, 140, 'triangle', 90, 0.05);
    } else {
      this.playTone(380, 75, 'square', 0, 0.07);
      this.playTone(260, 110, 'square', 70, 0.07);
    }
  }

         playBallThrow()       {
    this.playTone(440, 80, 'sine', 0, 0.06);
    this.playTone(660, 100, 'sine', 80, 0.06);
  }

         playCaptureSuccess()       {
    this.playTone(523.25, 110, 'square', 0, 0.07);
    this.playTone(659.25, 110, 'square', 120, 0.07);
    this.playTone(783.99, 110, 'square', 240, 0.07);
    this.playTone(1046.5, 280, 'square', 360, 0.08);
  }

         playHeal()       {
    this.playTone(523.25, 120, 'triangle', 0, 0.07);
    this.playTone(659.25, 120, 'triangle', 130, 0.07);
    this.playTone(783.99, 240, 'triangle', 260, 0.08);
  }
}
const soundFX = new RetroAudio();


// --- src/client/sprites.ts ---
function drawTile(
  ctx                          ,
  tile          ,
  px        ,
  py        ,
  size        ,
  timeMs        
)       {
  // Base grass under everything
  ctx.fillStyle = '#58b858';
  ctx.fillRect(px, py, size, size);

  // Subtle grass blade detail
  ctx.fillStyle = '#4ca64c';
  ctx.fillRect(px + size * 0.2, py + size * 0.25, 3, 3);
  ctx.fillRect(px + size * 0.7, py + size * 0.65, 3, 3);

  switch (tile) {
    case 'path': {
      ctx.fillStyle = '#e5c07b';
      ctx.fillRect(px, py, size, size);
      ctx.fillStyle = '#d1ac66';
      ctx.fillRect(px + 4, py + 4, 4, 4);
      ctx.fillRect(px + size - 10, py + size - 10, 4, 4);
      break;
    }

    case 'tall_grass': {
      const sway = Math.sin(timeMs / 320 + px * 0.1) * 1.5;
      ctx.fillStyle = '#2d7a36';
      ctx.fillRect(px + 2, py + 4, size - 4, size - 6);
      ctx.fillStyle = '#1e5c26';
      for (let i = 0; i < 3; i++) {
        const bx = px + 6 + i * 9 + sway;
        ctx.fillRect(bx, py + 6, 4, size - 10);
        ctx.fillRect(bx - 2, py + 4, 4, 5);
      }
      break;
    }

    case 'water': {
      const wave = Math.sin(timeMs / 400 + (px + py) * 0.05) * 2;
      ctx.fillStyle = '#2589e6';
      ctx.fillRect(px, py, size, size);
      ctx.fillStyle = '#7cc4fa';
      ctx.fillRect(px + 5 + wave, py + 8, size * 0.45, 3);
      ctx.fillRect(px + 10 - wave, py + 20, size * 0.45, 3);
      break;
    }

    case 'tree': {
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(px + size * 0.34, py + size * 0.62, size * 0.32, size * 0.35);
      ctx.fillStyle = '#1b5e20';
      ctx.beginPath();
      ctx.arc(px + size / 2, py + size * 0.45, size * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2e7d32';
      ctx.beginPath();
      ctx.arc(px + size / 2 - 2, py + size * 0.38, size * 0.33, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'building': {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 1, py + 8, size - 2, size - 9);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(px, py, size, 12);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(px, py + 10, size, 3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px + size * 0.28, py + 16, size * 0.44, 10);
      break;
    }

    case 'heal_pad': {
      ctx.fillStyle = '#e5c07b';
      ctx.fillRect(px, py, size, size);
      const pulse = 0.7 + 0.3 * Math.sin(timeMs / 200);
      ctx.fillStyle = `rgba(244, 63, 94, ${pulse})`;
      ctx.beginPath();
      ctx.arc(px + size / 2, py + size / 2, size * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + size / 2 - 3, py + size / 2 - 8, 6, 16);
      ctx.fillRect(px + size / 2 - 8, py + size / 2 - 3, 16, 6);
      break;
    }

    case 'mart_pad': {
      ctx.fillStyle = '#e5c07b';
      ctx.fillRect(px, py, size, size);
      const pulse = 0.75 + 0.25 * Math.sin(timeMs / 240);
      ctx.fillStyle = `rgba(37, 99, 235, ${pulse})`;
      ctx.beginPath();
      ctx.arc(px + size / 2, py + size / 2, size * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('$', px + size / 2 - 4, py + size / 2 + 5);
      break;
    }

    case 'gym_leader': {
      ctx.fillStyle = '#e5c07b';
      ctx.fillRect(px, py, size, size);
      const cx = px + size / 2;
      const cy = py + size / 2;
      // Leader Cape & Armor
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(cx - 9, cy - 2, 18, 12);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(cx - 7, cy - 12, 14, 10);
      // Spiky Gold Hair / Crown
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 8, cy - 16, 16, 5);
      ctx.fillStyle = '#111827';
      ctx.fillRect(cx - 4, cy - 8, 2, 3);
      ctx.fillRect(cx + 2, cy - 8, 2, 3);
      break;
    }

    case 'sign': {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + size / 2 - 3, py + size * 0.55, 6, size * 0.38);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(px + 5, py + 6, size - 10, size * 0.52);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px + 8, py + 10, size - 16, 3);
      ctx.fillRect(px + 8, py + 15, size - 20, 3);
      break;
    }

    case 'grass':
    default:
      break;
  }
}
function drawPlayer(
  ctx                          ,
  px        ,
  py        ,
  size        ,
  dir           ,
  isMoving         ,
  timeMs        
)       {
  const bounce = isMoving ? Math.abs(Math.sin(timeMs / 90)) * 3 : 0;
  const cx = px + size / 2;
  const cy = py + size / 2 - bounce;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, py + size - 4, size * 0.3, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = isMoving ? Math.sin(timeMs / 75) * 3 : 0;
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(cx - 6, cy + 5 + stride, 5, 7);
  ctx.fillRect(cx + 1, cy + 5 - stride, 5, 7);

  ctx.fillStyle = '#2563eb';
  ctx.fillRect(cx - 8, cy - 3, 16, 10);

  ctx.fillStyle = '#fde68a';
  ctx.fillRect(cx - 7, cy - 12, 14, 10);

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(cx - 8, cy - 15, 16, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 4, cy - 13, 8, 2);

  ctx.fillStyle = '#111827';
  if (dir === 'down') {
    ctx.fillRect(cx - 4, cy - 8, 2, 3);
    ctx.fillRect(cx + 2, cy - 8, 2, 3);
  } else if (dir === 'left') {
    ctx.fillRect(cx - 6, cy - 8, 2, 3);
  } else if (dir === 'right') {
    ctx.fillRect(cx + 4, cy - 8, 2, 3);
  }
}
function drawMonsterSprite(
  ctx                          ,
  monster                 ,
  cx        ,
  cy        ,
  radius        ,
  timeMs        ,
  isBackSprite = false
)       {
  const bob = Math.sin(timeMs / 260) * 3;
  const y = cy + bob;
  const isEvolved = ['pyroclaw', 'hydroray', 'floravine', 'stormtail'].includes(
    monster.speciesId
  );
  const scale = isEvolved ? 1.15 : 1.0;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + radius * 0.85, radius * 1.05 * scale, radius * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, y);
  ctx.scale(isBackSprite ? -scale : scale, scale);

  if (monster.speciesId === 'embercub' || monster.speciesId === 'pyroclaw') {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(radius * 0.75, radius * 0.1, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(radius * 0.8, radius * 0.05, radius * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (monster.speciesId === 'leafsprout' || monster.speciesId === 'floravine') {
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.95, radius * 0.45, radius * 0.22, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (monster.speciesId === 'voltmouse' || monster.speciesId === 'stormtail') {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-radius * 0.65, -radius * 1.15, radius * 0.28, radius * 0.6);
    ctx.fillRect(radius * 0.35, -radius * 1.15, radius * 0.28, radius * 0.6);
    ctx.fillStyle = '#111827';
    ctx.fillRect(-radius * 0.65, -radius * 1.15, radius * 0.28, radius * 0.2);
    ctx.fillRect(radius * 0.35, -radius * 1.15, radius * 0.28, radius * 0.2);
  } else if (monster.speciesId === 'aquafin' || monster.speciesId === 'hydroray') {
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.moveTo(-6, -radius * 0.7);
    ctx.lineTo(4, -radius * 1.2);
    ctx.lineTo(12, -radius * 0.7);
    ctx.fill();
  }

  // Evolved Gold Crest
  if (isEvolved) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-10, -radius * 0.72);
    ctx.lineTo(0, -radius * 1.18);
    ctx.lineTo(10, -radius * 0.72);
    ctx.fill();
  }

  ctx.fillStyle = monster.color;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1e293b';
  ctx.stroke();

  ctx.fillStyle = monster.accentColor;
  ctx.beginPath();
  ctx.arc(-radius * 0.12, radius * 0.2, radius * 0.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-radius * 0.32, -radius * 0.15, radius * 0.13, 0, Math.PI * 2);
  ctx.arc(radius * 0.12, -radius * 0.15, radius * 0.13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-radius * 0.35, -radius * 0.19, radius * 0.05, 0, Math.PI * 2);
  ctx.arc(radius * 0.09, -radius * 0.19, radius * 0.05, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}


// --- src/client/main.ts ---




const STORAGE_KEY = 'pocket_monsters_save_v2';
const TILE_SIZE = 32;

function loadSavedState()            {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw)             ;
    if (parsed && parsed.party && parsed.playerPos && typeof parsed.gold === 'number') {
      return migrateSave(parsed);
    }
  } catch {
    // Ignore storage errors
  }
  return createInitialGameState();
}

function saveState(state           )       {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

class PocketMonstersApp {
          state            = loadSavedState();
          canvas                   ;
          ctx                          ;

          renderX = this.state.playerPos.x;
          renderY = this.state.playerPos.y;
          isInterpolating = false;
          hitFlashUntil = 0;
          boxOpen = false;
          boxPick                = null;

  constructor() {
    const canvasEl = document.getElementById('game-canvas')                            ;
    if (!canvasEl) {
      throw new Error('Missing #game-canvas element');
    }
    this.canvas = canvasEl;
    const context = this.canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D context');
    }
    this.ctx = context;

    this.bindInputs();
    this.renderActionPanel();
    this.updateHud();
    requestAnimationFrame((t) => this.loop(t));
  }

          setState(next           )       {
    const prevMode = this.state.mode;
    this.state = next;
    if (next.mode !== 'overworld') this.boxOpen = false;
    saveState(this.state);
    this.updateHud();

    if (
      prevMode !== next.mode ||
      next.mode === 'battle' ||
      next.mode === 'dialogue' ||
      next.mode === 'shop'
    ) {
      this.renderActionPanel();
    }
  }

         handleMoveInput(dir           )       {
    if (this.state.mode !== 'overworld' || this.isInterpolating) return;

    const prevPos = this.state.playerPos;
    const next = movePlayer(this.state, DEFAULT_MAP, dir);

    if (next.playerPos.x !== prevPos.x || next.playerPos.y !== prevPos.y) {
      this.isInterpolating = true;
      soundFX.playStep();
      if (next.mode === 'battle') {
        soundFX.playEncounter();
      } else if (next.activeDialogue?.includes('healed')) {
        soundFX.playHeal();
      }
    } else {
      soundFX.playBump();
    }

    this.setState(next);
  }

         handleActionA()       {
    if (
      this.state.mode === 'overworld' ||
      this.state.mode === 'dialogue' ||
      this.state.mode === 'shop'
    ) {
      const next = interactAhead(this.state, DEFAULT_MAP);
      if (next.mode === 'battle') {
        soundFX.playEncounter();
      } else if (next.activeDialogue?.includes('restored')) {
        soundFX.playHeal();
      }
      this.setState(next);
      return;
    }

    if (this.state.mode === 'battle' && this.state.battle) {
      const phase = this.state.battle.phase;
      if (phase === 'victory' || phase === 'caught' || phase === 'defeat') {
        this.setState(finishBattle(this.state));
      } else if (phase === 'menu') {
        this.setBattlePhase('move_select');
      }
    }
  }

         handleActionB()       {
    if (this.boxOpen) {
      this.toggleBox(false);
      return;
    }
    if (this.state.mode === 'dialogue' || this.state.mode === 'shop') {
      this.setState({
        ...this.state,
        mode: 'overworld',
        activeDialogue: null,
      });
      return;
    }

    if (this.state.mode === 'battle' && this.state.battle) {
      const phase = this.state.battle.phase;
      if (phase === 'move_select' || phase === 'party_select') {
        this.setBattlePhase('menu');
      } else if (phase === 'victory' || phase === 'caught' || phase === 'defeat') {
        this.setState(finishBattle(this.state));
      }
    }
  }

          toggleBox(open         )       {
    this.boxOpen = open;
    this.boxPick = null;
    this.renderActionPanel();
  }

          renderBox(panel             )       {
    const choosing = this.boxPick === null ? this.state.box : this.state.party;
    const wrap = document.createElement('div');
    wrap.className = 'battle-controls';
    wrap.innerHTML = `
      <div style="font-size:12px;margin-bottom:6px;color:#fde047;">${
        this.boxPick === null
          ? 'Your Box: pick a monster to take'
          : `Swap ${this.state.box[this.boxPick] .name} with who?`
      }</div>
      <div class="battle-grid" style="max-height:190px;overflow-y:auto;">
        ${choosing
          .map(
            (m, idx) => `
          <button class="action-btn move-btn" data-pick="${idx}">
            <strong>${m.name} (Lv.${m.level})</strong>
            <small>${m.type} • HP ${m.currentHp}/${m.maxHp}</small>
          </button>
        `
          )
          .join('')}
        <button class="action-btn back-btn" id="close-box">← Close (B)</button>
      </div>
    `;
    panel.appendChild(wrap);
    wrap.querySelectorAll('button[data-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number((btn               ).dataset.pick);
        if (this.boxPick === null && this.state.party.length >= 6) {
          this.boxPick = idx;
        } else {
          soundFX.playHeal();
          this.setState(takeFromBox(this.state, this.boxPick ?? idx, idx));
          this.boxPick = null;
          this.boxOpen = this.state.box.length > 0;
        }
        this.renderActionPanel();
      });
    });
    wrap.querySelector('#close-box')?.addEventListener('click', () => this.toggleBox(false));
  }

          setBattlePhase(phase                                           )       {
    if (!this.state.battle) return;
    this.setState({
      ...this.state,
      battle: {
        ...this.state.battle,
        phase,
      },
    });
  }

          buy(item                   )       {
    const next = buyShopItem(this.state, item);
    if (next.gold < this.state.gold) soundFX.playHeal();
    else soundFX.playBump();
    this.setState(next);
  }

          updateHud()       {
    const hudParty = document.getElementById('hud-party');
    const hudItems = document.getElementById('hud-items');
    if (hudParty) {
      const healthyCount = this.state.party.filter((m) => m.currentHp > 0).length;
      hudParty.textContent = `Party:${healthyCount}/${this.state.party.length} | Caught:${this.state.caughtCount} | 🏆:${this.state.badges}`;
    }
    if (hudItems) {
      hudItems.textContent = `$${this.state.gold} | Balls:${this.state.monsterBalls} | Potions:${this.state.potions}`;
    }
  }

          renderActionPanel()       {
    const panel = document.getElementById('context-panel');
    if (!panel) return;
    panel.innerHTML = '';

    if (this.state.mode === 'shop') {
      const shopBox = document.createElement('div');
      shopBox.className = 'battle-controls';
      shopBox.innerHTML = `
        <div style="font-size:12px;margin-bottom:6px;color:#fde047;">
          ${this.state.activeDialogue ?? 'Monster Mart'} (Gold: $${this.state.gold})
        </div>
        <div class="battle-grid">
          <button class="action-btn ball" id="buy-ball-btn">Buy Ball ($50)</button>
          <button class="action-btn potion" id="buy-potion-btn">Buy Potion ($60)</button>
          <button class="action-btn back-btn" id="close-shop-btn">Leave Mart (B)</button>
        </div>
      `;
      panel.appendChild(shopBox);
      document.getElementById('buy-ball-btn')?.addEventListener('click', () => {
        this.buy('ball');
      });
      document.getElementById('buy-potion-btn')?.addEventListener('click', () => {
        this.buy('potion');
      });
      document.getElementById('close-shop-btn')?.addEventListener('click', () => {
        this.handleActionB();
      });
      return;
    }

    if (this.state.mode === 'dialogue' && this.state.activeDialogue) {
      const box = document.createElement('div');
      box.className = 'dialogue-box';
      box.innerHTML = `
        <p>${this.state.activeDialogue}</p>
        <button class="action-btn primary" id="dialogue-ok-btn">Continue (A)</button>
      `;
      panel.appendChild(box);
      document.getElementById('dialogue-ok-btn')?.addEventListener('click', () => {
        this.handleActionA();
      });
      return;
    }

    if (this.state.mode === 'overworld' && this.boxOpen) {
      this.renderBox(panel);
      return;
    }

    if (this.state.mode === 'overworld') {
      const info = document.createElement('div');
      info.className = 'overworld-bar';
      info.innerHTML = `
        <div class="party-strip">
          ${this.state.party
            .map(
              (m) => `
            <div class="mini-card">
              <span class="dot" style="background:${m.color}"></span>
              <div>
                <strong>${m.name}</strong> <small>Lv.${m.level}${
                  m.status ? ` [${m.status.toUpperCase()}]` : ''
                }</small>
                <div class="mini-hp">HP ${m.currentHp}/${m.maxHp}</div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        ${
          this.state.box.length > 0
            ? `<button class="action-btn back-btn full-width" style="margin-top:6px" id="open-box">📦 Box (${this.state.box.length})</button>`
            : ''
        }
      `;
      panel.appendChild(info);
      info.querySelector('#open-box')?.addEventListener('click', () => this.toggleBox(true));
      return;
    }

    if (this.state.mode === 'battle' && this.state.battle) {
      const battle = this.state.battle;
      const activeMon = this.state.party[battle.activePartyIndex] ?? this.state.party[0] ;

      const container = document.createElement('div');
      container.className = 'battle-controls';

      if (battle.phase === 'menu') {
        container.innerHTML = `
          <div class="battle-grid">
            <button class="action-btn fight" data-cmd="fight">FIGHT</button>
            <button class="action-btn ball" data-cmd="ball">BALL (${this.state.monsterBalls})</button>
            <button class="action-btn potion" data-cmd="potion">POTION (${this.state.potions})</button>
            <button class="action-btn party" data-cmd="party">PARTY (${this.state.party.length})</button>
            <button class="action-btn run" data-cmd="run">RUN</button>
          </div>
        `;
        container.querySelectorAll('button[data-cmd]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const cmd = (btn               ).dataset.cmd;
            if (cmd === 'fight') this.setBattlePhase('move_select');
            if (cmd === 'ball') {
              soundFX.playBallThrow();
              const next = attemptCatchMonster(this.state);
              if (next.battle?.phase === 'caught') {
                soundFX.playCaptureSuccess();
              }
              this.setState(next);
            }
            if (cmd === 'potion') {
              const next = usePotionInBattle(this.state);
              if (next.potions < this.state.potions) soundFX.playHeal();
              else soundFX.playBump();
              this.setState(next);
            }
            if (cmd === 'party') this.setBattlePhase('party_select');
            if (cmd === 'run') this.setState(fleeBattle(this.state));
          });
        });
      } else if (battle.phase === 'move_select') {
        container.innerHTML = `
          <div class="battle-grid">
            ${activeMon.moves
              .map(
                (mv, idx) => `
              <button class="action-btn move-btn" data-move="${idx}">
                <strong>${mv.name}</strong>
                <small>${mv.type} • PWR ${mv.power}${
                  mv.statusEffect ? ` • ${mv.statusEffect.type.toUpperCase()}` : ''
                }${mv.drainRatio ? ' • DRAIN' : ''}</small>
              </button>
            `
              )
              .join('')}
            <button class="action-btn back-btn" id="cancel-move">← Back (B)</button>
          </div>
        `;
        container.querySelectorAll('button[data-move]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number((btn               ).dataset.move ?? 0);
            const next = executePlayerMove(this.state, idx);
            soundFX.playAttack(next.battle?.lastEffectiveness ?? 'normal');
            this.hitFlashUntil = performance.now() + 260;
            this.setState(next);
          });
        });
        container.querySelector('#cancel-move')?.addEventListener('click', () => {
          this.setBattlePhase('menu');
        });
      } else if (battle.phase === 'party_select') {
        container.innerHTML = `
          <div class="battle-grid">
            ${this.state.party
              .map(
                (m, idx) => `
              <button class="action-btn move-btn" data-switch="${idx}" ${
                  m.currentHp <= 0 || idx === battle.activePartyIndex ? 'disabled' : ''
                }>
                <strong>${m.name} (Lv.${m.level})</strong>
                <small>HP ${m.currentHp}/${m.maxHp}</small>
              </button>
            `
              )
              .join('')}
            <button class="action-btn back-btn" id="cancel-party">← Back (B)</button>
          </div>
        `;
        container.querySelectorAll('button[data-switch]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number((btn               ).dataset.switch ?? 0);
            this.setState(switchActiveMonster(this.state, idx));
          });
        });
        container.querySelector('#cancel-party')?.addEventListener('click', () => {
          this.setBattlePhase('menu');
        });
      } else {
        container.innerHTML = `
          <button class="action-btn primary full-width" id="battle-finish-btn">
            Continue to Overworld (A)
          </button>
        `;
        container.querySelector('#battle-finish-btn')?.addEventListener('click', () => {
          this.setState(finishBattle(this.state));
        });
      }

      panel.appendChild(container);
    }
  }

          bindInputs()       {
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (key === 'arrowup' || key === 'w') {
        e.preventDefault();
        this.handleMoveInput('up');
      } else if (key === 'arrowdown' || key === 's') {
        e.preventDefault();
        this.handleMoveInput('down');
      } else if (key === 'arrowleft' || key === 'a') {
        e.preventDefault();
        this.handleMoveInput('left');
      } else if (key === 'arrowright' || key === 'd') {
        e.preventDefault();
        this.handleMoveInput('right');
      } else if (key === 'enter' || key === ' ' || key === 'z') {
        e.preventDefault();
        this.handleActionA();
      } else if (key === 'escape' || key === 'x' || key === 'backspace') {
        e.preventDefault();
        this.handleActionB();
      } else if (/^[1-9]$/.test(key)) {
        // Number keys press the buttons shown under the screen, in order.
        document
          .querySelectorAll                   ('#context-panel .battle-grid button')
          [Number(key) - 1]?.click();
      }
    });

    const bindHoldButton = (id        , dir           ) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      let intervalId                = null;

      const start = (ev       ) => {
        ev.preventDefault();
        this.handleMoveInput(dir);
        if (intervalId !== null) clearInterval(intervalId);
        intervalId = window.setInterval(() => this.handleMoveInput(dir), 170);
      };

      const stop = () => {
        if (intervalId !== null) {
          clearInterval(intervalId);
          intervalId = null;
        }
      };

      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointerleave', stop);
      btn.addEventListener('pointercancel', stop);
    };

    bindHoldButton('btn-up', 'up');
    bindHoldButton('btn-down', 'down');
    bindHoldButton('btn-left', 'left');
    bindHoldButton('btn-right', 'right');

    document.getElementById('btn-a')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.handleActionA();
    });

    document.getElementById('btn-b')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.handleActionB();
    });

    document.getElementById('btn-mute')?.addEventListener('click', (e) => {
      soundFX.muted = !soundFX.muted;
      (e.currentTarget               ).textContent = soundFX.muted ? '🔇 Muted' : '🔊 SFX On';
    });

    document.getElementById('btn-reset')?.addEventListener('click', (e) => {
      // Wiping the save takes a second tap.
      const btn = e.currentTarget               ;
      if (!btn.dataset.sure) {
        const label = btn.textContent;
        btn.dataset.sure = '1';
        btn.textContent = 'Erase save?';
        setTimeout(() => {
          delete btn.dataset.sure;
          btn.textContent = label;
        }, 3000);
        return;
      }
      delete btn.dataset.sure;
      this.boxOpen = false;
      localStorage.removeItem(STORAGE_KEY);
      const fresh = createInitialGameState();
      this.renderX = fresh.playerPos.x;
      this.renderY = fresh.playerPos.y;
      this.setState(fresh);
      this.renderActionPanel();
    });
  }

          loop(timeMs        )       {
    const speed = 0.22;
    const dx = this.state.playerPos.x - this.renderX;
    const dy = this.state.playerPos.y - this.renderY;

    if (Math.abs(dx) < 0.03 && Math.abs(dy) < 0.03) {
      this.renderX = this.state.playerPos.x;
      this.renderY = this.state.playerPos.y;
      this.isInterpolating = false;
    } else {
      this.renderX += dx * speed;
      this.renderY += dy * speed;
    }

    if (this.state.mode === 'battle' && this.state.battle) {
      this.drawBattleScene(timeMs);
    } else {
      this.drawOverworldScene(timeMs);
    }

    requestAnimationFrame((t) => this.loop(t));
  }

          drawOverworldScene(timeMs        )       {
    const { width, height } = this.canvas;
    this.ctx.clearRect(0, 0, width, height);

    const worldW = DEFAULT_MAP.width * TILE_SIZE;
    const worldH = DEFAULT_MAP.height * TILE_SIZE;
    const camX = Math.max(
      0,
      Math.min(worldW - width, this.renderX * TILE_SIZE + TILE_SIZE / 2 - width / 2)
    );
    const camY = Math.max(
      0,
      Math.min(worldH - height, this.renderY * TILE_SIZE + TILE_SIZE / 2 - height / 2)
    );

    this.ctx.save();
    this.ctx.translate(-Math.round(camX), -Math.round(camY));

    for (let y = 0; y < DEFAULT_MAP.height; y++) {
      for (let x = 0; x < DEFAULT_MAP.width; x++) {
        const tile = DEFAULT_MAP.tiles[y]?.[x] ?? 'grass';
        drawTile(this.ctx, tile, x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, timeMs);
      }
    }

    drawPlayer(
      this.ctx,
      this.renderX * TILE_SIZE,
      this.renderY * TILE_SIZE,
      TILE_SIZE,
      this.state.playerDir,
      this.isInterpolating,
      timeMs
    );

    this.ctx.restore();
  }

          drawHpBar(
    x        ,
    y        ,
    w        ,
    h        ,
    current        ,
    max        
  )       {
    const ratio = Math.max(0, Math.min(1, current / max));
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(x, y, w, h);
    this.ctx.fillStyle =
      ratio > 0.5 ? '#22c55e' : ratio > 0.2 ? '#eab308' : '#ef4444';
    this.ctx.fillRect(x + 1, y + 1, Math.round((w - 2) * ratio), h - 2);
  }

          drawBattleScene(timeMs        )       {
    const battle = this.state.battle;
    if (!battle) return;

    const { width, height } = this.canvas;
    const wild = battle.wildMonster;
    const playerMon =
      this.state.party[battle.activePartyIndex] ?? this.state.party[0] ;

    const grad = this.ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, battle.isGymBattle ? '#fecaca' : '#bae6fd');
    grad.addColorStop(0.55, '#dcfce7');
    grad.addColorStop(1, '#86efac');
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, width, height);

    if (timeMs < this.hitFlashUntil && Math.floor(timeMs / 45) % 2 === 0) {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      this.ctx.fillRect(0, 0, width, height);
    }

    if (battle.phase !== 'caught') {
      drawMonsterSprite(this.ctx, wild, width * 0.73, height * 0.31, 32, timeMs, false);
    } else {
      this.ctx.fillStyle = '#ef4444';
      this.ctx.beginPath();
      this.ctx.arc(width * 0.73, height * 0.34, 14, Math.PI, 0);
      this.ctx.fill();
      this.ctx.fillStyle = '#ffffff';
      this.ctx.beginPath();
      this.ctx.arc(width * 0.73, height * 0.34, 14, 0, Math.PI);
      this.ctx.fill();
    }

    drawMonsterSprite(this.ctx, playerMon, width * 0.26, height * 0.62, 36, timeMs, true);

    // Wild Status Card
    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    this.ctx.fillRect(10, 10, 185, 52);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 11px monospace';
    const wildStatusTag = wild.status ? ` [${wild.status.toUpperCase()}]` : '';
    this.ctx.fillText(`${wild.name} Lv.${wild.level}${wildStatusTag}`, 16, 27);
    this.drawHpBar(16, 34, 166, 8, wild.currentHp, wild.maxHp);
    this.ctx.font = '11px monospace';
    this.ctx.fillText(`HP: ${wild.currentHp}/${wild.maxHp} (${wild.type})`, 16, 55);

    // Player Status Card
    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    this.ctx.fillRect(width - 195, height * 0.48, 185, 56);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 11px monospace';
    const playerStatusTag = playerMon.status ? ` [${playerMon.status.toUpperCase()}]` : '';
    this.ctx.fillText(
      `${playerMon.name} Lv.${playerMon.level}${playerStatusTag}`,
      width - 187,
      height * 0.48 + 17
    );
    this.drawHpBar(
      width - 187,
      height * 0.48 + 24,
      166,
      8,
      playerMon.currentHp,
      playerMon.maxHp
    );
    this.ctx.font = '11px monospace';
    this.ctx.fillText(
      `HP: ${playerMon.currentHp}/${playerMon.maxHp} XP:${playerMon.xp}`,
      width - 187,
      height * 0.48 + 46
    );

    const logY = height - 66;
    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(6, logY, width - 12, 60);
    this.ctx.strokeStyle = '#38bdf8';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(6, logY, width - 12, 60);

    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = '11px monospace';
    battle.log.slice(-4).forEach((line, idx) => {
      this.ctx.fillText(line, 14, logY + 14 + idx * 14, width - 28);
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new PocketMonstersApp();
});

})();
