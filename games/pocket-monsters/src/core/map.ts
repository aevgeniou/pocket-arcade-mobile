import type { Direction, GameState, MonsterInstance, Position, TileType, WorldMap } from './types.ts';
import { createMonster, healMonster } from './monsters.ts';

// Legend:
// T = tree (solid), B = building (solid), W = water (solid), L = gym_leader (solid)
// . = grass, P = path, G = tall_grass (encounters), H = heal_pad, M = mart_pad, S = sign (solid)
const RAW_MAP_ROWS: readonly string[] = [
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

const CHAR_TO_TILE: Record<string, TileType> = {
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

export const DEFAULT_MAP: WorldMap = {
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

export function createInitialGameState(): GameState {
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
export function migrateSave(state: GameState): GameState {
  const rename = (m: MonsterInstance): MonsterInstance =>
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
export function takeFromBox(state: GameState, boxIndex: number, partyIndex: number): GameState {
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

export function getNextPosition(pos: Position, dir: Direction): Position {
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

export function getTileAt(map: WorldMap, pos: Position): TileType | null {
  if (pos.x < 0 || pos.y < 0 || pos.x >= map.width || pos.y >= map.height) {
    return null;
  }
  return map.tiles[pos.y]?.[pos.x] ?? null;
}

export function isWalkable(map: WorldMap, pos: Position): boolean {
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

const WILD_POOL = ['leafsprout', 'voltmouse', 'aquafin', 'pebblet', 'embercub'] as const;

export function movePlayer(
  state: GameState,
  map: WorldMap,
  dir: Direction,
  rng: () => number = Math.random
): GameState {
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

export function interactAhead(state: GameState, map: WorldMap): GameState {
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

export function buyShopItem(state: GameState, item: 'ball' | 'potion'): GameState {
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
