// Built by scripts/build.ts; edit src/ instead
(function () {
"use strict";

// --- src/core/types.ts ---
                          
                     
                     
 

                                                                              

                                 
                        
                        
                         
                            
                          
                                       
                                                              
                         
 

                                                           

                                
                      
                           
                     
                     
                          
                      
                         
                         
                          
                           
                         
                               
 

                             
                      
                     
                     
                      
                      
                          
                          
                                       
                         
                          
 

                                  
                      
                     
                     
                      
                      
                          
                          
                       
 

                        
                      
                     
                     
                         
                         
 

                                
                      
                         
                               
                                          
                         
 

                                                                                     

                                  
                              
                              
                              
                             
                             
 

                              
                     
                     
                           
                           
                          
                      
                         
                         
                                
                         
                      
                            
                                
                                   
                               
                                              
 

                                
                                                      
                              
                               
                               
                        
                         
                        
                              
                              
                                 
                               
                                             
                                              
                                                        
                                  
                                                    
 


// --- src/core/engine.ts ---
const WEAPON_CATALOG         
           
   
                          
                                 
                                
                                  
                               
                           
                                 
   
  = {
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

const ALL_UPGRADES                           = [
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
function createDefaultMeta()                  {
  return {
    bankedGold: 0,
    damageRank: 0,
    healthRank: 0,
    speedRank: 0,
    greedRank: 0,
  };
}
function getMetaUpgradeCost(key                , currentRank        )         {
  const baseCosts                                 = {
    damageRank: 30,
    healthRank: 25,
    speedRank: 25,
    greedRank: 20,
  };
  return Math.round(baseCosts[key] * Math.pow(1.5, currentRank));
}
function buyMetaUpgrade(
  meta                 ,
  key                
)                  {
  const currentRank = meta[key];
  const cost = getMetaUpgradeCost(key, currentRank);
  if (meta.bankedGold < cost) return meta;

  return {
    ...meta,
    bankedGold: meta.bankedGold - cost,
    [key]: currentRank + 1,
  };
}
function createWeaponInstance(
  id          ,
  level = 1,
  damageMultiplier = 1.0
)                 {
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
function createInitialSurvivalState(
  meta                  = createDefaultMeta()
)                {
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
function triggerDash(state               )                {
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
function spawnEnemy(
  state               ,
  kind           ,
  indexSeed        ,
  rng               = Math.random
)                {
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

function pickUpgradeChoices(rng              )                           {
  const pool = [...ALL_UPGRADES];
  const chosen                  = [];

  while (chosen.length < 3 && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length) % pool.length;
    chosen.push(pool[idx] );
    pool.splice(idx, 1);
  }
  return chosen;
}
function applyUpgradeChoice(
  state               ,
  upgradeId        
)                {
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

  const weaponId = upgradeId            ;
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
function stepSurvivalGame(
  state               ,
  inputDir         ,
  dt        ,
  rng               = Math.random
)                {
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
  const spawnedEnemies                  = [];
  if (nextSpawnTimer <= 0 && state.enemies.length < 45) {
    const spawnInterval = Math.max(0.35, 1.4 - (nextWave - 1) * 0.12);
    nextSpawnTimer = spawnInterval;

    const r = rng();
    const kind            =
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
  const newProjectiles               = [];
  let workingEnemies = [...state.enemies, ...spawnedEnemies];

  const updatedWeapons = state.player.weapons.map((w) => {
    const nextTimer = w.timer - clampedDt;
    if (nextTimer > 0) {
      return { ...w, timer: nextTimer };
    }

    if (w.id === 'fireball') {
      let nearest                       = null;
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
  const activeProjectiles               = [];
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
  const droppedGems          = [];
  const survivingEnemies                  = [];
  const newEnemyProjectiles                    = [];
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
  const activeEnemyProjectiles                    = [];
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
  const remainingGems          = [];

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
  let nextMode                        = 'playing';
  let upgradeChoices                           = [];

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


// --- src/client/audio.ts ---
class SurvivalAudio {
          ctx                      = null;
         muted = false;

          ensureContext()                      {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window                                                          ).webkitAudioContext;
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
    volume = 0.05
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

         playShoot()       {
    this.playTone(460, 45, 'triangle', 0, 0.035);
  }

         playGemPickup()       {
    this.playTone(784, 55, 'sine', 0, 0.045);
    this.playTone(1046.5, 65, 'sine', 45, 0.045);
  }

         playDash()       {
    this.playTone(280, 60, 'sawtooth', 0, 0.05);
    this.playTone(520, 80, 'triangle', 45, 0.05);
  }

         playLevelUp()       {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 110, 'square', idx * 85, 0.07);
    });
  }
}
const soundFX = new SurvivalAudio();


// --- src/client/main.ts ---


const META_STORAGE_KEY = 'pocket_survivors_meta_v1';

function loadMeta()                  {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return createDefaultMeta();
    const parsed = JSON.parse(raw)                   ;
    if (parsed && typeof parsed.bankedGold === 'number') {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return createDefaultMeta();
}

function saveMeta(meta                 )       {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage errors
  }
}

class PocketSurvivorsApp {
          state                = createInitialSurvivalState(loadMeta());
          canvas                   ;
          ctx                          ;

          keysDown = new Set        ();
          dpadVector = { x: 0, y: 0 };
          lastTimeMs = performance.now();
          paused = false;

  constructor() {
    const canvasEl = document.getElementById('game-canvas')                            ;
    if (!canvasEl) throw new Error('Missing #game-canvas');
    this.canvas = canvasEl;
    const context = this.canvas.getContext('2d');
    if (!context) throw new Error('Missing 2D context');
    this.ctx = context;

    this.bindInputs();
    this.renderContextPanel();
    this.updateHud();
    requestAnimationFrame((t) => this.loop(t));
  }

          getInputVector()                           {
    let kx = 0;
    let ky = 0;
    if (this.keysDown.has('arrowup') || this.keysDown.has('w')) ky -= 1;
    if (this.keysDown.has('arrowdown') || this.keysDown.has('s')) ky += 1;
    if (this.keysDown.has('arrowleft') || this.keysDown.has('a')) kx -= 1;
    if (this.keysDown.has('arrowright') || this.keysDown.has('d')) kx += 1;

    return {
      x: kx !== 0 ? kx : this.dpadVector.x,
      y: ky !== 0 ? ky : this.dpadVector.y,
    };
  }

          bindInputs()       {
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) {
        e.preventDefault();
        this.keysDown.add(key);
      } else if (key === ' ' || key === 'z' || key === 'enter') {
        e.preventDefault();
        this.handleActionA();
      } else if (key === 'p' || key === 'escape') {
        this.setPaused(!this.paused);
      } else if (/^[1-9]$/.test(key)) {
        // Number keys press the buttons shown under the screen, in order.
        document
          .querySelectorAll                   ('#context-panel .battle-grid button')
          [Number(key) - 1]?.click();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keysDown.delete(e.key.toLowerCase());
    });

    // Leaving the game pauses it, and no key stays held down.
    window.addEventListener('blur', () => this.setPaused(true));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.setPaused(true);
    });

    const bindDpad = (id        , dx        , dy        ) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const start = (ev       ) => {
        ev.preventDefault();
        this.dpadVector = { x: dx, y: dy };
      };
      const stop = () => {
        if (this.dpadVector.x === dx && this.dpadVector.y === dy) {
          this.dpadVector = { x: 0, y: 0 };
        }
      };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointerleave', stop);
      btn.addEventListener('pointercancel', stop);
    };

    bindDpad('btn-up', 0, -1);
    bindDpad('btn-down', 0, 1);
    bindDpad('btn-left', -1, 0);
    bindDpad('btn-right', 1, 0);

    document.getElementById('btn-a')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.handleActionA();
    });

    document.getElementById('btn-b')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this.state.mode === 'game_over') {
        this.restartGame();
      } else {
        this.setPaused(!this.paused);
      }
    });

    document.getElementById('btn-mute')?.addEventListener('click', (e) => {
      soundFX.muted = !soundFX.muted;
      (e.currentTarget               ).textContent = soundFX.muted ? '🔇 Muted' : '🔊 SFX On';
    });

    document.getElementById('btn-reset')?.addEventListener('click', () => {
      // The gold from a finished run is already banked
      if (this.state.mode === 'game_over') {
        this.restartGame();
        return;
      }
      this.paused = false;
      // Bank current run gold when manually restarting
      const banked = {
        ...this.state.meta,
        bankedGold: this.state.meta.bankedGold + this.state.gold,
      };
      saveMeta(banked);
      this.state = {
        ...this.state,
        mode: 'game_over',
        meta: banked,
      };
      this.renderContextPanel();
      this.updateHud();
    });
  }

          setPaused(paused         )       {
    this.keysDown.clear();
    this.dpadVector = { x: 0, y: 0 };
    if (this.state.mode === 'playing') this.paused = paused;
  }

          handleActionA()       {
    if (this.paused) {
      this.setPaused(false);
      return;
    }
    if (this.state.mode === 'playing') {
      if (this.state.player.dashCooldown <= 0) {
        soundFX.playDash();
        this.state = triggerDash(this.state);
      }
    } else if (this.state.mode === 'level_up' && this.state.upgradeChoices[0]) {
      this.selectUpgrade(this.state.upgradeChoices[0].id);
    } else if (this.state.mode === 'game_over') {
      this.restartGame();
    }
  }

          selectUpgrade(id        )       {
    this.state = applyUpgradeChoice(this.state, id);
    this.renderContextPanel();
    this.updateHud();
  }

          handleMetaPurchase(key                )       {
    const updatedMeta = buyMetaUpgrade(this.state.meta, key);
    if (updatedMeta.bankedGold !== this.state.meta.bankedGold) {
      soundFX.playLevelUp();
      saveMeta(updatedMeta);
      this.state = {
        ...this.state,
        meta: updatedMeta,
      };
      this.renderContextPanel();
      this.updateHud();
    }
  }

          restartGame()       {
    saveMeta(this.state.meta);
    this.state = createInitialSurvivalState(this.state.meta);
    this.renderContextPanel();
    this.updateHud();
  }

          updateHud()       {
    const p = this.state.player;
    const hudLeft = document.getElementById('hud-party');
    const hudRight = document.getElementById('hud-items');
    if (hudLeft) {
      hudLeft.textContent = `Wave ${this.state.wave} | Lv.${p.level} (${p.xp}/${p.xpToNext} XP)`;
    }
    if (hudRight) {
      hudRight.textContent = `HP ${p.hp}/${p.maxHp} | Kills:${this.state.kills} | Bank:$${
        this.state.meta.bankedGold + (this.state.mode === 'game_over' ? 0 : this.state.gold)
      }`;
    }
  }

          renderContextPanel()       {
    const panel = document.getElementById('context-panel');
    if (!panel) return;
    panel.innerHTML = '';

    if (this.state.mode === 'level_up') {
      const wrap = document.createElement('div');
      wrap.className = 'battle-controls';
      wrap.innerHTML = `
        <div style="font-size:12px;font-weight:800;color:#fde047;margin-bottom:6px;text-align:center;">
          ✨ LEVEL UP! Choose 1 Upgrade (Lv.4 Evolves Weapons!):
        </div>
        <div class="battle-grid">
          ${this.state.upgradeChoices
            .map(
              (u) => `
            <button class="action-btn move-btn" data-upg="${u.id}" style="border-color:${u.color}">
              <strong>${u.title}</strong>
              <small>${u.description}</small>
            </button>
          `
            )
            .join('')}
        </div>
      `;
      panel.appendChild(wrap);
      wrap.querySelectorAll('button[data-upg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn               ).dataset.upg;
          if (id) this.selectUpgrade(id);
        });
      });
      return;
    }

    if (this.state.mode === 'game_over') {
      const m = this.state.meta;
      const dmgCost = getMetaUpgradeCost('damageRank', m.damageRank);
      const hpCost = getMetaUpgradeCost('healthRank', m.healthRank);
      const spdCost = getMetaUpgradeCost('speedRank', m.speedRank);
      const grdCost = getMetaUpgradeCost('greedRank', m.greedRank);

      const box = document.createElement('div');
      box.className = 'battle-controls';
      box.innerHTML = `
        <div style="font-size:11px;font-weight:800;color:#fde047;margin-bottom:6px;text-align:center;">
          💀 Run Ended (Wave ${this.state.wave} • Kills: ${this.state.kills}) • 💰 Banked Gold: $${m.bankedGold}
        </div>
        <div class="battle-grid">
          <button class="action-btn move-btn" data-meta="damageRank" ${
            m.bankedGold < dmgCost ? 'disabled' : ''
          }>
            <strong>⚔️ Might Lv.${m.damageRank} ($${dmgCost})</strong>
            <small>+15% All Weapon Damage</small>
          </button>
          <button class="action-btn move-btn" data-meta="healthRank" ${
            m.bankedGold < hpCost ? 'disabled' : ''
          }>
            <strong>❤️ Armor Lv.${m.healthRank} ($${hpCost})</strong>
            <small>+25 Starting Max HP</small>
          </button>
          <button class="action-btn move-btn" data-meta="speedRank" ${
            m.bankedGold < spdCost ? 'disabled' : ''
          }>
            <strong>👟 Haste Lv.${m.speedRank} ($${spdCost})</strong>
            <small>+12% Move Speed</small>
          </button>
          <button class="action-btn move-btn" data-meta="greedRank" ${
            m.bankedGold < grdCost ? 'disabled' : ''
          }>
            <strong>🧲 Greed Lv.${m.greedRank} ($${grdCost})</strong>
            <small>+25% Gold & Magnet</small>
          </button>
          <button class="action-btn fight" style="grid-column:span 2;" id="retry-btn">
            ▶ Start Next Run (A)
          </button>
        </div>
      `;
      panel.appendChild(box);
      box.querySelectorAll('button[data-meta]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = (btn               ).dataset.meta                              ;
          if (key) this.handleMetaPurchase(key);
        });
      });
      document.getElementById('retry-btn')?.addEventListener('click', () => {
        this.restartGame();
      });
      return;
    }

    const bar = document.createElement('div');
    bar.className = 'overworld-bar';
    bar.innerHTML = `
      <div class="party-strip">
        ${this.state.player.weapons
          .map(
            (w) => `
          <div class="mini-card">
            <div>
              <strong>${w.evolved ? '★ ' : ''}${w.name}</strong> <small>Lv.${w.level}</small>
              <div class="mini-hp">DMG ${w.damage} • CD ${w.cooldown.toFixed(2)}s</div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
    panel.appendChild(bar);
  }

          loop(timeMs        )       {
    const dt = (timeMs - this.lastTimeMs) / 1000;
    this.lastTimeMs = timeMs;

    if (this.state.mode === 'playing' && !this.paused) {
      const prevMode = this.state.mode;
      const prevProjCount = this.state.projectiles.length;
      const prevXp = this.state.player.xp;

      this.state = stepSurvivalGame(this.state, this.getInputVector(), dt);

      if (this.state.projectiles.length > prevProjCount) {
        soundFX.playShoot();
      }
      if (this.state.player.xp > prevXp) {
        soundFX.playGemPickup();
      }
      if (this.state.mode === 'level_up' && prevMode === 'playing') {
        soundFX.playLevelUp();
        this.renderContextPanel();
      } else if (this.state.mode === 'game_over' && prevMode === 'playing') {
        saveMeta(this.state.meta);
        this.renderContextPanel();
      }

      this.updateHud();
    }

    this.drawArena(timeMs);
    requestAnimationFrame((t) => this.loop(t));
  }

          drawArena(timeMs        )       {
    const { width, height } = this.canvas;
    const p = this.state.player;
    this.ctx.clearRect(0, 0, width, height);

    const camX = Math.max(0, Math.min(this.state.arenaWidth - width, p.x - width / 2));
    const camY = Math.max(0, Math.min(this.state.arenaHeight - height, p.y - height / 2));

    this.ctx.save();
    this.ctx.translate(-Math.round(camX), -Math.round(camY));

    this.ctx.fillStyle = '#14261c';
    this.ctx.fillRect(0, 0, this.state.arenaWidth, this.state.arenaHeight);
    this.ctx.strokeStyle = '#1f3a2c';
    this.ctx.lineWidth = 1;
    for (let x = 0; x <= this.state.arenaWidth; x += 32) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.state.arenaHeight);
      this.ctx.stroke();
    }
    for (let y = 0; y <= this.state.arenaHeight; y += 32) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.state.arenaWidth, y);
      this.ctx.stroke();
    }

    this.ctx.strokeStyle = '#ef4444';
    this.ctx.lineWidth = 3;
    this.ctx.strokeRect(2, 2, this.state.arenaWidth - 4, this.state.arenaHeight - 4);

    // Draw Volt Aura / Thunder Sanctuary
    const voltAura = p.weapons.find((w) => w.id === 'volt_aura');
    if (voltAura) {
      const pulse = 0.2 + 0.15 * Math.sin(timeMs / 120);
      this.ctx.strokeStyle = voltAura.evolved
        ? `rgba(56, 189, 248, ${pulse + 0.5})`
        : `rgba(250, 204, 21, ${pulse + 0.35})`;
      this.ctx.fillStyle = voltAura.evolved
        ? `rgba(56, 189, 248, ${pulse * 0.45})`
        : `rgba(250, 204, 21, ${pulse * 0.35})`;
      this.ctx.lineWidth = voltAura.evolved ? 3 : 2;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, voltAura.range, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.stroke();
    }

    // Draw Aqua Orbiters / Maelstrom Vortex
    const aquaBlades = p.weapons.find((w) => w.id === 'aqua_blades');
    if (aquaBlades) {
      const bladeCount = aquaBlades.evolved ? 6 : 2 + Math.min(3, aquaBlades.level - 1);
      for (let i = 0; i < bladeCount; i++) {
        const a = this.state.bladeAngle + (i * Math.PI * 2) / bladeCount;
        const bx = p.x + Math.cos(a) * aquaBlades.range;
        const by = p.y + Math.sin(a) * aquaBlades.range;
        this.ctx.fillStyle = aquaBlades.evolved ? '#7dd3fc' : '#38bdf8';
        this.ctx.beginPath();
        this.ctx.arc(bx, by, aquaBlades.evolved ? 9 : 7, 0, Math.PI * 2);
        this.ctx.fill();
      }
    }

    // Draw XP Gems
    for (const g of this.state.gems) {
      this.ctx.fillStyle = g.color;
      this.ctx.beginPath();
      this.ctx.arc(g.x, g.y, 4, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Draw Player Projectiles
    for (const proj of this.state.projectiles) {
      this.ctx.fillStyle = proj.color;
      this.ctx.beginPath();
      this.ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Draw Boss Enemy Projectiles
    for (const ep of this.state.enemyProjectiles) {
      this.ctx.fillStyle = '#f43f5e';
      this.ctx.beginPath();
      this.ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.strokeStyle = '#fecdd3';
      this.ctx.lineWidth = 1.5;
      this.ctx.stroke();
    }

    // Draw Enemies
    for (const e of this.state.enemies) {
      this.ctx.fillStyle = e.color;
      this.ctx.beginPath();
      this.ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.strokeStyle = e.kind === 'boss' ? '#fde047' : '#0f172a';
      this.ctx.lineWidth = e.kind === 'boss' ? 3 : 2;
      this.ctx.stroke();

      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(e.x - 4, e.y - 3, 2, 3);
      this.ctx.fillRect(e.x + 2, e.y - 3, 2, 3);

      // Boss HP Bar
      if (e.kind === 'boss') {
        const bRatio = Math.max(0, e.hp / e.maxHp);
        this.ctx.fillStyle = '#0f172a';
        this.ctx.fillRect(e.x - 20, e.y - e.radius - 9, 40, 5);
        this.ctx.fillStyle = '#ef4444';
        this.ctx.fillRect(e.x - 19, e.y - e.radius - 8, Math.round(38 * bRatio), 3);
      }
    }

    // Draw Player Hero
    this.ctx.fillStyle = p.dashActiveTimer > 0 ? '#fde047' : '#3b82f6';
    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    const hpRatio = Math.max(0, p.hp / p.maxHp);
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(p.x - 16, p.y - p.radius - 10, 32, 5);
    this.ctx.fillStyle = hpRatio > 0.4 ? '#22c55e' : '#ef4444';
    this.ctx.fillRect(p.x - 15, p.y - p.radius - 9, Math.round(30 * hpRatio), 3);

    this.ctx.restore();

    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    this.ctx.fillRect(6, 6, 136, 22);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 11px monospace';
    const dashText =
      p.dashCooldown <= 0 ? 'DASH: READY (A)' : `DASH: ${p.dashCooldown.toFixed(1)}s`;
    this.ctx.fillText(dashText, 12, 21);

    if (this.paused) {
      this.ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      this.ctx.fillRect(0, 0, width, height);
      this.ctx.fillStyle = '#fde047';
      this.ctx.textAlign = 'center';
      this.ctx.font = 'bold 20px monospace';
      this.ctx.fillText('PAUSED', width / 2, height / 2);
      this.ctx.font = '11px monospace';
      this.ctx.fillText('Press A to carry on', width / 2, height / 2 + 20);
      this.ctx.textAlign = 'left';
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new PocketSurvivorsApp();
});

})();
