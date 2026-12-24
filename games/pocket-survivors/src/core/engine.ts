import type {
  EnemyInstance,
  EnemyKind,
  EnemyProjectile,
  MetaProgression,
  MetaUpgradeKey,
  Projectile,
  SurvivalState,
  UpgradeOption,
  Vector2,
  WeaponId,
  WeaponInstance,
  XpGem,
} from './types.ts';

export const WEAPON_CATALOG: Record<
  WeaponId,
  {
    readonly name: string;
    readonly evolvedName: string;
    readonly baseDamage: number;
    readonly baseCooldown: number;
    readonly baseRange: number;
    readonly color: string;
    readonly description: string;
  }
> = {
  fireball: {
    name: 'Ember Fireball',
    evolvedName: 'Inferno Nova',
    baseDamage: 16,
    baseCooldown: 0.75,
    baseRange: 210,
    color: '#f97316',
    description: 'Homing fireballs (Lv.4 Evolves into 3-way Inferno Nova).',
  },
  volt_aura: {
    name: 'Volt Shockwave',
    evolvedName: 'Thunder Sanctuary',
    baseDamage: 12,
    baseCooldown: 1.15,
    baseRange: 74,
    color: '#facc15',
    description: 'Electric aura ring (Lv.4 Evolves into Thunder Sanctuary).',
  },
  aqua_blades: {
    name: 'Aqua Orbiters',
    evolvedName: 'Maelstrom Vortex',
    baseDamage: 10,
    baseCooldown: 0.24,
    baseRange: 54,
    color: '#38bdf8',
    description: 'Orbiting water blades (Lv.4 Evolves into 6-blade Maelstrom).',
  },
  vine_whip: {
    name: 'Razor Vine Whip',
    evolvedName: 'Solar Beam Lash',
    baseDamage: 22,
    baseCooldown: 1.05,
    baseRange: 150,
    color: '#4ade80',
    description: 'Piercing leaf lash (Lv.4 Evolves into dual-direction Solar Lash).',
  },
};

const BASE_SPEED = 115;

const ALL_UPGRADES: readonly UpgradeOption[] = [
  {
    id: 'fireball',
    title: '🔥 Ember Fireball',
    description: '+Damage & faster fireballs (Lv.4: Inferno Nova)',
    category: 'weapon',
    color: '#f97316',
  },
  {
    id: 'volt_aura',
    title: '⚡ Volt Shockwave',
    description: '+Radius & zap damage (Lv.4: Thunder Sanctuary)',
    category: 'weapon',
    color: '#facc15',
  },
  {
    id: 'aqua_blades',
    title: '💧 Aqua Orbiters',
    description: '+Spinning water blades (Lv.4: Maelstrom Vortex)',
    category: 'weapon',
    color: '#38bdf8',
  },
  {
    id: 'vine_whip',
    title: '🌿 Razor Vine Whip',
    description: '+Piercing leaf damage (Lv.4: Solar Beam Lash)',
    category: 'weapon',
    color: '#4ade80',
  },
  {
    id: 'max_hp',
    title: '❤️ Vitality Heart',
    description: '+25 Max HP and heal 30 HP immediately',
    category: 'passive',
    color: '#ef4444',
  },
  {
    id: 'move_speed',
    title: '👟 Swift Boots',
    description: '+18% Movement Speed & faster Dash recovery',
    category: 'passive',
    color: '#a855f7',
  },
  {
    id: 'magnet',
    title: '🧲 XP Magnet',
    description: '+45% XP Gem pickup attraction radius',
    category: 'passive',
    color: '#06b6d4',
  },
];

export function createDefaultMeta(): MetaProgression {
  return {
    bankedGold: 0,
    damageRank: 0,
    healthRank: 0,
    speedRank: 0,
    greedRank: 0,
  };
}

export function getMetaUpgradeCost(key: MetaUpgradeKey, currentRank: number): number {
  const baseCosts: Record<MetaUpgradeKey, number> = {
    damageRank: 30,
    healthRank: 25,
    speedRank: 25,
    greedRank: 20,
  };
  return Math.round(baseCosts[key] * Math.pow(1.5, currentRank));
}

export function buyMetaUpgrade(
  meta: MetaProgression,
  key: MetaUpgradeKey
): MetaProgression {
  const currentRank = meta[key];
  const cost = getMetaUpgradeCost(key, currentRank);
  if (meta.bankedGold < cost) return meta;

  return {
    ...meta,
    bankedGold: meta.bankedGold - cost,
    [key]: currentRank + 1,
  };
}

export function createWeaponInstance(
  id: WeaponId,
  level = 1,
  damageMultiplier = 1.0
): WeaponInstance {
  const spec = WEAPON_CATALOG[id];
  const evolved = level >= 4;
  const evoBoost = evolved ? 1.35 : 1.0;

  return {
    id,
    name: evolved ? spec.evolvedName : spec.name,
    level,
    evolved,
    damage: Math.round(
      spec.baseDamage * (1 + (level - 1) * 0.35) * evoBoost * damageMultiplier
    ),
    cooldown: Math.max(0.16, spec.baseCooldown * Math.pow(0.89, level - 1)),
    timer: 0.1,
    range: Math.round(spec.baseRange * (1 + (level - 1) * 0.14) * (evolved ? 1.25 : 1.0)),
  };
}

export function createInitialSurvivalState(
  meta: MetaProgression = createDefaultMeta()
): SurvivalState {
  const arenaWidth = 640;
  const arenaHeight = 480;
  const maxHp = 100 + meta.healthRank * 25;
  const speed = Math.round(BASE_SPEED * (1 + meta.speedRank * 0.12));
  const magnetRadius = Math.round(68 * (1 + meta.greedRank * 0.25));
  const dmgMult = 1 + meta.damageRank * 0.15;

  return {
    mode: 'playing',
    arenaWidth,
    arenaHeight,
    elapsedTime: 0,
    wave: 1,
    kills: 0,
    gold: 0,
    spawnTimer: 0.5,
    bladeAngle: 0,
    meta,
    player: {
      x: arenaWidth / 2,
      y: arenaHeight / 2,
      facingX: 1,
      facingY: 0,
      radius: 12,
      hp: maxHp,
      maxHp,
      speed,
      magnetRadius,
      level: 1,
      xp: 0,
      xpToNext: 25,
      dashCooldown: 0,
      dashActiveTimer: 0,
      invulnTimer: 0,
      weapons: [createWeaponInstance('fireball', 1, dmgMult)],
    },
    enemies: [],
    projectiles: [],
    enemyProjectiles: [],
    gems: [],
    upgradeChoices: [],
  };
}

export function triggerDash(state: SurvivalState): SurvivalState {
  if (state.mode !== 'playing' || state.player.dashCooldown > 0) {
    return state;
  }

  return {
    ...state,
    player: {
      ...state.player,
      dashActiveTimer: 0.22,
      dashCooldown: (2.2 * BASE_SPEED) / state.player.speed, // faster boots, faster dash
      invulnTimer: 0.3,
    },
  };
}

export function spawnEnemy(
  state: SurvivalState,
  kind: EnemyKind,
  indexSeed: number,
  rng: () => number = Math.random
): EnemyInstance {
  const angle = rng() * Math.PI * 2;
  const dist = 210 + rng() * 60;
  const x = Math.max(
    16,
    Math.min(state.arenaWidth - 16, state.player.x + Math.cos(angle) * dist)
  );
  const y = Math.max(
    16,
    Math.min(state.arenaHeight - 16, state.player.y + Math.sin(angle) * dist)
  );

  const scale = 1 + (state.wave - 1) * 0.22;

  switch (kind) {
    case 'bat':
      return {
        id: `enemy-bat-${Date.now()}-${indexSeed}`,
        kind: 'bat',
        x,
        y,
        radius: 9,
        hp: Math.round(14 * scale),
        maxHp: Math.round(14 * scale),
        speed: 74,
        damage: 8,
        xpValue: 8,
        color: '#a855f7',
      };
    case 'golem':
      return {
        id: `enemy-golem-${Date.now()}-${indexSeed}`,
        kind: 'golem',
        x,
        y,
        radius: 15,
        hp: Math.round(48 * scale),
        maxHp: Math.round(48 * scale),
        speed: 38,
        damage: 16,
        xpValue: 18,
        color: '#94a3b8',
      };
    case 'boss':
      return {
        id: `enemy-boss-${Date.now()}-${indexSeed}`,
        kind: 'boss',
        x,
        y,
        radius: 22,
        hp: Math.round(160 * scale),
        maxHp: Math.round(160 * scale),
        speed: 48,
        damage: 24,
        xpValue: 65,
        color: '#dc2626',
        shootTimer: 2.0,
      };
    case 'slime':
    default:
      return {
        id: `enemy-slime-${Date.now()}-${indexSeed}`,
        kind: 'slime',
        x,
        y,
        radius: 11,
        hp: Math.round(22 * scale),
        maxHp: Math.round(22 * scale),
        speed: 52,
        damage: 10,
        xpValue: 10,
        color: '#22c55e',
      };
  }
}

function pickUpgradeChoices(rng: () => number): readonly UpgradeOption[] {
  const pool = [...ALL_UPGRADES];
  const chosen: UpgradeOption[] = [];

  while (chosen.length < 3 && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length) % pool.length;
    chosen.push(pool[idx]!);
    pool.splice(idx, 1);
  }
  return chosen;
}

export function applyUpgradeChoice(
  state: SurvivalState,
  upgradeId: string
): SurvivalState {
  if (state.mode !== 'level_up') return state;

  const p = state.player;
  const dmgMult = 1 + state.meta.damageRank * 0.15;

  if (upgradeId === 'max_hp') {
    const nextMax = p.maxHp + 25;
    return {
      ...state,
      mode: 'playing',
      upgradeChoices: [],
      player: {
        ...p,
        maxHp: nextMax,
        hp: Math.min(nextMax, p.hp + 30),
      },
    };
  }

  if (upgradeId === 'move_speed') {
    return {
      ...state,
      mode: 'playing',
      upgradeChoices: [],
      player: {
        ...p,
        speed: Math.round(p.speed * 1.18),
      },
    };
  }

  if (upgradeId === 'magnet') {
    return {
      ...state,
      mode: 'playing',
      upgradeChoices: [],
      player: {
        ...p,
        magnetRadius: Math.round(p.magnetRadius * 1.45),
      },
    };
  }

  const weaponId = upgradeId as WeaponId;
  if (WEAPON_CATALOG[weaponId]) {
    const existing = p.weapons.find((w) => w.id === weaponId);
    const updatedWeapons = existing
      ? p.weapons.map((w) =>
          w.id === weaponId ? createWeaponInstance(weaponId, w.level + 1, dmgMult) : w
        )
      : [...p.weapons, createWeaponInstance(weaponId, 1, dmgMult)];

    return {
      ...state,
      mode: 'playing',
      upgradeChoices: [],
      player: {
        ...p,
        weapons: updatedWeapons,
      },
    };
  }

  return {
    ...state,
    mode: 'playing',
    upgradeChoices: [],
  };
}

export function stepSurvivalGame(
  state: SurvivalState,
  inputDir: Vector2,
  dt: number,
  rng: () => number = Math.random
): SurvivalState {
  if (state.mode !== 'playing') return state;

  const clampedDt = Math.min(0.1, Math.max(0.001, dt));
  const nextElapsed = state.elapsedTime + clampedDt;
  const nextWave = 1 + Math.floor(nextElapsed / 20);
  const nextBladeAngle = (state.bladeAngle + clampedDt * 4.5) % (Math.PI * 2);

  // 1. Move Player
  const inputLen = Math.hypot(inputDir.x, inputDir.y);
  const normX = inputLen > 0.01 ? inputDir.x / inputLen : 0;
  const normY = inputLen > 0.01 ? inputDir.y / inputLen : 0;

  const dashMult = state.player.dashActiveTimer > 0 ? 2.4 : 1.0;
  const nextPlayerX = Math.max(
    state.player.radius,
    Math.min(
      state.arenaWidth - state.player.radius,
      state.player.x + normX * state.player.speed * dashMult * clampedDt
    )
  );
  const nextPlayerY = Math.max(
    state.player.radius,
    Math.min(
      state.arenaHeight - state.player.radius,
      state.player.y + normY * state.player.speed * dashMult * clampedDt
    )
  );

  const facingX = inputLen > 0.01 ? normX : state.player.facingX;
  const facingY = inputLen > 0.01 ? normY : state.player.facingY;

  // 2. Spawn Enemies
  let nextSpawnTimer = state.spawnTimer - clampedDt;
  const spawnedEnemies: EnemyInstance[] = [];
  if (nextSpawnTimer <= 0 && state.enemies.length < 45) {
    const spawnInterval = Math.max(0.35, 1.4 - (nextWave - 1) * 0.12);
    nextSpawnTimer = spawnInterval;

    const r = rng();
    const kind: EnemyKind =
      nextWave >= 3 && r < 0.09
        ? 'boss'
        : nextWave >= 2 && r < 0.3
        ? 'golem'
        : r < 0.6
        ? 'bat'
        : 'slime';
    spawnedEnemies.push(spawnEnemy(state, kind, state.enemies.length, rng));
  }

  // 3. Fire Weapons (with Level 4 Evolution mechanics!)
  const newProjectiles: Projectile[] = [];
  let workingEnemies = [...state.enemies, ...spawnedEnemies];

  const updatedWeapons = state.player.weapons.map((w) => {
    const nextTimer = w.timer - clampedDt;
    if (nextTimer > 0) {
      return { ...w, timer: nextTimer };
    }

    if (w.id === 'fireball') {
      let nearest: EnemyInstance | null = null;
      let bestDist = w.range;
      for (const e of workingEnemies) {
        const d = Math.hypot(e.x - nextPlayerX, e.y - nextPlayerY);
        if (d <= bestDist) {
          bestDist = d;
          nearest = e;
        }
      }

      if (nearest) {
        const baseAngle = Math.atan2(nearest.y - nextPlayerY, nearest.x - nextPlayerX);
        const speed = 245;
        const angles = w.evolved ? [baseAngle - 0.22, baseAngle, baseAngle + 0.22] : [baseAngle];
        angles.forEach((angle, idx) => {
          newProjectiles.push({
            id: `proj-fb-${Date.now()}-${newProjectiles.length}-${idx}`,
            x: nextPlayerX,
            y: nextPlayerY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: w.evolved ? 8 : 6,
            damage: w.damage,
            ttl: 1.4,
            color: w.evolved ? '#fde047' : '#f97316',
            pierce: 1 + Math.floor(w.level / 2),
          });
        });
        return { ...w, timer: w.cooldown };
      }
      return { ...w, timer: 0.05 };
    }

    if (w.id === 'vine_whip') {
      const speed = 265;
      const dirs = w.evolved
        ? [
            { dx: facingX, dy: facingY },
            { dx: -facingX, dy: -facingY },
          ]
        : [{ dx: facingX, dy: facingY }];

      dirs.forEach((d, idx) => {
        newProjectiles.push({
          id: `proj-vw-${Date.now()}-${newProjectiles.length}-${idx}`,
          x: nextPlayerX,
          y: nextPlayerY,
          vx: d.dx * speed,
          vy: d.dy * speed,
          radius: w.evolved ? 10 : 8,
          damage: w.damage,
          ttl: 0.95,
          color: '#4ade80',
          pierce: 3 + w.level,
        });
      });
      return { ...w, timer: w.cooldown };
    }

    if (w.id === 'volt_aura') {
      workingEnemies = workingEnemies.map((e) => {
        const d = Math.hypot(e.x - nextPlayerX, e.y - nextPlayerY);
        if (d <= w.range + e.radius) {
          return { ...e, hp: e.hp - w.damage };
        }
        return e;
      });
      return { ...w, timer: w.cooldown };
    }

    if (w.id === 'aqua_blades') {
      const bladeCount = w.evolved ? 6 : 2 + Math.min(3, w.level - 1);
      workingEnemies = workingEnemies.map((e) => {
        for (let i = 0; i < bladeCount; i++) {
          const a = nextBladeAngle + (i * Math.PI * 2) / bladeCount;
          const bx = nextPlayerX + Math.cos(a) * w.range;
          const by = nextPlayerY + Math.sin(a) * w.range;
          if (Math.hypot(e.x - bx, e.y - by) <= e.radius + 10) {
            return { ...e, hp: e.hp - w.damage };
          }
        }
        return e;
      });
      return { ...w, timer: w.cooldown };
    }

    return { ...w, timer: w.cooldown };
  });

  // 4. Advance Player Projectiles
  const activeProjectiles: Projectile[] = [];
  for (const p of [...state.projectiles, ...newProjectiles]) {
    const nx = p.x + p.vx * clampedDt;
    const ny = p.y + p.vy * clampedDt;
    const nttl = p.ttl - clampedDt;
    if (nttl <= 0) continue;

    let remainingPierce = p.pierce;
    workingEnemies = workingEnemies.map((e) => {
      if (remainingPierce <= 0 || e.hp <= 0) return e;
      const dist = Math.hypot(e.x - nx, e.y - ny);
      if (dist <= e.radius + p.radius) {
        remainingPierce -= 1;
        return { ...e, hp: e.hp - p.damage };
      }
      return e;
    });

    if (remainingPierce > 0) {
      activeProjectiles.push({
        ...p,
        x: nx,
        y: ny,
        ttl: nttl,
        pierce: remainingPierce,
      });
    }
  }

  // 5. Move Surviving Enemies, Boss Radial Attacks, Collect Kills & Drop XP Gems
  let addedKills = 0;
  const goldBonusMult = 1 + state.meta.greedRank * 0.25;
  let addedGold = 0;
  const droppedGems: XpGem[] = [];
  const survivingEnemies: EnemyInstance[] = [];
  const newEnemyProjectiles: EnemyProjectile[] = [];
  let playerHp = state.player.hp;
  let nextInvuln = Math.max(0, state.player.invulnTimer - clampedDt);

  for (const e of workingEnemies) {
    if (e.hp <= 0) {
      addedKills += 1;
      addedGold += Math.round((e.kind === 'boss' ? 30 : 3) * goldBonusMult);
      droppedGems.push({
        id: `gem-${e.id}`,
        x: e.x,
        y: e.y,
        value: e.xpValue,
        color: e.xpValue >= 20 ? '#facc15' : '#38bdf8',
      });
      continue;
    }

    const angle = Math.atan2(nextPlayerY - e.y, nextPlayerX - e.x);
    const ex = e.x + Math.cos(angle) * e.speed * clampedDt;
    const ey = e.y + Math.sin(angle) * e.speed * clampedDt;

    const distToPlayer = Math.hypot(ex - nextPlayerX, ey - nextPlayerY);
    if (distToPlayer <= e.radius + state.player.radius && nextInvuln <= 0) {
      playerHp = Math.max(0, playerHp - e.damage);
      nextInvuln = 0.45;
    }

    let nextShootTimer = e.shootTimer;
    if (e.kind === 'boss') {
      const st = (e.shootTimer ?? 2.0) - clampedDt;
      if (st <= 0) {
        nextShootTimer = 2.4;
        // Fire 6 radial boss projectiles
        for (let i = 0; i < 6; i++) {
          const orbAngle = angle + (i * Math.PI * 2) / 6;
          const orbSpeed = 125;
          newEnemyProjectiles.push({
            id: `eproj-${e.id}-${Date.now()}-${i}`,
            x: ex,
            y: ey,
            vx: Math.cos(orbAngle) * orbSpeed,
            vy: Math.sin(orbAngle) * orbSpeed,
            radius: 5,
            damage: 14,
            ttl: 2.2,
          });
        }
      } else {
        nextShootTimer = st;
      }
    }

    survivingEnemies.push({
      ...e,
      x: ex,
      y: ey,
      ...(nextShootTimer !== undefined ? { shootTimer: nextShootTimer } : {}),
    });
  }

  // 5b. Advance Enemy Projectiles & Check Hit on Player
  const activeEnemyProjectiles: EnemyProjectile[] = [];
  for (const ep of [...state.enemyProjectiles, ...newEnemyProjectiles]) {
    const nx = ep.x + ep.vx * clampedDt;
    const ny = ep.y + ep.vy * clampedDt;
    const nttl = ep.ttl - clampedDt;
    if (nttl <= 0) continue;

    const distToPlayer = Math.hypot(nx - nextPlayerX, ny - nextPlayerY);
    if (distToPlayer <= ep.radius + state.player.radius) {
      if (nextInvuln <= 0) {
        playerHp = Math.max(0, playerHp - ep.damage);
        nextInvuln = 0.45;
      }
      continue;
    }

    activeEnemyProjectiles.push({
      ...ep,
      x: nx,
      y: ny,
      ttl: nttl,
    });
  }

  // 6. Attract & Collect XP Gems
  let nextXp = state.player.xp;
  const remainingGems: XpGem[] = [];

  for (const g of [...state.gems, ...droppedGems]) {
    const dist = Math.hypot(nextPlayerX - g.x, nextPlayerY - g.y);
    if (dist <= state.player.radius + 10) {
      nextXp += g.value;
      continue;
    }

    if (dist <= state.player.magnetRadius) {
      const pullAngle = Math.atan2(nextPlayerY - g.y, nextPlayerX - g.x);
      const pullSpeed = 230;
      remainingGems.push({
        ...g,
        x: g.x + Math.cos(pullAngle) * pullSpeed * clampedDt,
        y: g.y + Math.sin(pullAngle) * pullSpeed * clampedDt,
      });
    } else {
      remainingGems.push(g);
    }
  }

  const totalRunGold = state.gold + addedGold;

  // 7. Check Game Over (bank run Gold into MetaProgression!) or Level Up
  if (playerHp <= 0) {
    return {
      ...state,
      mode: 'game_over',
      elapsedTime: nextElapsed,
      wave: nextWave,
      kills: state.kills + addedKills,
      gold: totalRunGold,
      meta: {
        ...state.meta,
        bankedGold: state.meta.bankedGold + totalRunGold,
      },
      enemies: survivingEnemies,
      projectiles: activeProjectiles,
      enemyProjectiles: activeEnemyProjectiles,
      gems: remainingGems,
      player: {
        ...state.player,
        x: nextPlayerX,
        y: nextPlayerY,
        hp: 0,
      },
    };
  }

  let nextLevel = state.player.level;
  let nextXpToNext = state.player.xpToNext;
  let nextMode: SurvivalState['mode'] = 'playing';
  let upgradeChoices: readonly UpgradeOption[] = [];

  if (nextXp >= nextXpToNext) {
    nextXp -= nextXpToNext;
    nextLevel += 1;
    nextXpToNext = Math.round(nextXpToNext * 1.35 + 10);
    nextMode = 'level_up';
    upgradeChoices = pickUpgradeChoices(rng);
  }

  return {
    ...state,
    mode: nextMode,
    elapsedTime: nextElapsed,
    wave: nextWave,
    kills: state.kills + addedKills,
    gold: totalRunGold,
    spawnTimer: nextSpawnTimer,
    bladeAngle: nextBladeAngle,
    enemies: survivingEnemies,
    projectiles: activeProjectiles,
    enemyProjectiles: activeEnemyProjectiles,
    gems: remainingGems,
    upgradeChoices,
    player: {
      ...state.player,
      x: nextPlayerX,
      y: nextPlayerY,
      facingX,
      facingY,
      hp: playerHp,
      level: nextLevel,
      xp: nextXp,
      xpToNext: nextXpToNext,
      dashCooldown: Math.max(0, state.player.dashCooldown - clampedDt),
      dashActiveTimer: Math.max(0, state.player.dashActiveTimer - clampedDt),
      invulnTimer: nextInvuln,
      weapons: updatedWeapons,
    },
  };
}
