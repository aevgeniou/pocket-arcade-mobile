import type { ElementType, MonsterInstance, MonsterSpecies, Move } from './types.ts';

export const MOVES: Record<string, Move> = {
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

export const MONSTER_DEX: Record<string, MonsterSpecies> = {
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
    moves: [MOVES.tackle!, MOVES.ember_burst!, MOVES.flame_wheel!, MOVES.quick_strike!],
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
    moves: [MOVES.ember_burst!, MOVES.flame_wheel!, MOVES.inferno_blast!, MOVES.quick_strike!],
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
    moves: [MOVES.tackle!, MOVES.aqua_jet!, MOVES.tidal_pulse!, MOVES.quick_strike!],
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
    moves: [MOVES.aqua_jet!, MOVES.tidal_pulse!, MOVES.hydro_cannon!, MOVES.quick_strike!],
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
    moves: [MOVES.vine_lash!, MOVES.mega_drain!, MOVES.toxic_spore!, MOVES.razor_leaf!],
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
    moves: [MOVES.mega_drain!, MOVES.razor_leaf!, MOVES.toxic_spore!, MOVES.quick_strike!],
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
    moves: [MOVES.quick_strike!, MOVES.thunder_spark!, MOVES.volt_bolt!, MOVES.tackle!],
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
    moves: [MOVES.quick_strike!, MOVES.thunder_spark!, MOVES.volt_bolt!, MOVES.flame_wheel!],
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
    moves: [MOVES.tackle!, MOVES.quick_strike!, MOVES.ember_burst!, MOVES.vine_lash!],
  },
};

const TYPE_CHART: Record<ElementType, Partial<Record<ElementType, number>>> = {
  Fire: { Grass: 1.5, Water: 0.6, Fire: 0.6 },
  Water: { Fire: 1.5, Grass: 0.6, Water: 0.6 },
  Grass: { Water: 1.5, Fire: 0.6, Grass: 0.6 },
  Electric: { Water: 1.5, Grass: 0.6, Electric: 0.6 },
  Normal: {},
};

export function getTypeMultiplier(attackType: ElementType, defenderType: ElementType): number {
  return TYPE_CHART[attackType]?.[defenderType] ?? 1.0;
}

export function createMonster(
  speciesId: string,
  level: number,
  uid = `${speciesId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
): MonsterInstance {
  const species = MONSTER_DEX[speciesId] ?? MONSTER_DEX.embercub!;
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

export function healMonster(monster: MonsterInstance): MonsterInstance {
  return {
    ...monster,
    currentHp: monster.maxHp,
    status: null,
  };
}

export function awardXp(monster: MonsterInstance, xpGain: number): {
  readonly monster: MonsterInstance;
  readonly leveledUp: boolean;
  readonly evolvedFrom?: string;
} {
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

    const targetSpeciesId = shouldEvolve ? currentSpecies!.evolvesTo! : monster.speciesId;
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
