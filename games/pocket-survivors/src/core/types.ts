export interface Vector2 {
  readonly x: number;
  readonly y: number;
}

export type WeaponId = 'fireball' | 'volt_aura' | 'aqua_blades' | 'vine_whip';

export interface WeaponInstance {
  readonly id: WeaponId;
  readonly name: string;
  readonly level: number;
  readonly evolved: boolean;
  readonly damage: number;
  readonly cooldown: number; // seconds
  readonly timer: number; // seconds remaining until next fire
  readonly range: number;
}

export type EnemyKind = 'slime' | 'bat' | 'golem' | 'boss';

export interface EnemyInstance {
  readonly id: string;
  readonly kind: EnemyKind;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly speed: number;
  readonly damage: number;
  readonly xpValue: number;
  readonly color: string;
  readonly shootTimer?: number;
}

export interface Projectile {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
  readonly radius: number;
  readonly damage: number;
  readonly ttl: number; // seconds left
  readonly color: string;
  readonly pierce: number;
}

export interface EnemyProjectile {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
  readonly radius: number;
  readonly damage: number;
  readonly ttl: number;
}

export interface XpGem {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly value: number;
  readonly color: string;
}

export interface UpgradeOption {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: 'weapon' | 'passive';
  readonly color: string;
}

export type MetaUpgradeKey = 'damageRank' | 'healthRank' | 'speedRank' | 'greedRank';

export interface MetaProgression {
  readonly bankedGold: number;
  readonly damageRank: number;
  readonly healthRank: number;
  readonly speedRank: number;
  readonly greedRank: number;
}

export interface PlayerState {
  readonly x: number;
  readonly y: number;
  readonly facingX: number;
  readonly facingY: number;
  readonly radius: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly speed: number;
  readonly magnetRadius: number;
  readonly level: number;
  readonly xp: number;
  readonly xpToNext: number;
  readonly dashCooldown: number;
  readonly dashActiveTimer: number;
  readonly invulnTimer: number;
  readonly weapons: readonly WeaponInstance[];
}

export interface SurvivalState {
  readonly mode: 'playing' | 'level_up' | 'game_over';
  readonly arenaWidth: number;
  readonly arenaHeight: number;
  readonly elapsedTime: number;
  readonly wave: number;
  readonly kills: number;
  readonly gold: number;
  readonly spawnTimer: number;
  readonly bladeAngle: number;
  readonly meta: MetaProgression;
  readonly player: PlayerState;
  readonly enemies: readonly EnemyInstance[];
  readonly projectiles: readonly Projectile[];
  readonly enemyProjectiles: readonly EnemyProjectile[];
  readonly gems: readonly XpGem[];
  readonly upgradeChoices: readonly UpgradeOption[];
}
