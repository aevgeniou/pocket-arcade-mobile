export type ElementType = 'Fire' | 'Water' | 'Grass' | 'Electric' | 'Normal';

export type Direction = 'up' | 'down' | 'left' | 'right';

export type StatusEffect = 'burn' | 'paralyze' | 'poison';

export type TileType =
  | 'grass'
  | 'tall_grass'
  | 'path'
  | 'water'
  | 'tree'
  | 'building'
  | 'heal_pad'
  | 'mart_pad'
  | 'gym_leader'
  | 'sign';

export interface Move {
  readonly id: string;
  readonly name: string;
  readonly type: ElementType;
  readonly power: number;
  readonly accuracy: number; // 1-100
  readonly maxPp: number;
  readonly priority?: number;
  readonly drainRatio?: number; // e.g., 0.5 heals 50% of damage dealt
  readonly statusEffect?: {
    readonly type: StatusEffect;
    readonly chance: number; // 0.0 to 1.0
  };
  readonly attackBoost?: number; // +1 attack stage
}

export interface MonsterSpecies {
  readonly id: string;
  readonly name: string;
  readonly type: ElementType;
  readonly baseHp: number;
  readonly baseAttack: number;
  readonly baseDefense: number;
  readonly baseSpeed: number;
  readonly catchRate: number; // 0.1 to 1.0 base catchability
  readonly color: string;
  readonly accentColor: string;
  readonly moves: readonly Move[];
  readonly evolveLevel?: number;
  readonly evolvesTo?: string;
}

export interface MonsterInstance {
  readonly uid: string;
  readonly speciesId: string;
  readonly name: string;
  readonly type: ElementType;
  readonly level: number;
  readonly xp: number;
  readonly maxHp: number;
  readonly currentHp: number;
  readonly attack: number;
  readonly defense: number;
  readonly speed: number;
  readonly catchRate: number;
  readonly color: string;
  readonly accentColor: string;
  readonly moves: readonly Move[];
  readonly status?: StatusEffect | null;
}

export interface Position {
  readonly x: number;
  readonly y: number;
}

export interface NpcSign {
  readonly x: number;
  readonly y: number;
  readonly text: string;
}

export interface WorldMap {
  readonly width: number;
  readonly height: number;
  readonly tiles: readonly (readonly TileType[])[];
  readonly signs: readonly NpcSign[];
}

export type BattlePhase =
  | 'menu'
  | 'move_select'
  | 'party_select'
  | 'animating'
  | 'victory'
  | 'caught'
  | 'defeat'
  | 'fled';

export interface BattleState {
  readonly wildMonster: MonsterInstance;
  readonly activePartyIndex: number;
  readonly phase: BattlePhase;
  readonly log: readonly string[];
  readonly turnCount: number;
  readonly lastEffectiveness?: 'super' | 'not_very' | 'normal';
  readonly isGymBattle?: boolean;
  readonly trainerName?: string;
}

export interface GameState {
  readonly mode: 'overworld' | 'battle' | 'dialogue' | 'shop';
  readonly playerPos: Position;
  readonly playerDir: Direction;
  readonly stepCount: number;
  readonly party: readonly MonsterInstance[];
  readonly box: readonly MonsterInstance[]; // caught while the party was full
  readonly monsterBalls: number;
  readonly potions: number;
  readonly gold: number;
  readonly badges: number;
  readonly activeDialogue: string | null;
  readonly battle: BattleState | null;
  readonly caughtCount: number;
}
