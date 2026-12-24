import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyUpgradeChoice,
  buyMetaUpgrade,
  createDefaultMeta,
  createInitialSurvivalState,
  createWeaponInstance,
  getMetaUpgradeCost,
  spawnEnemy,
  stepSurvivalGame,
  triggerDash,
} from '../src/core/engine.ts';

describe('Pocket Survivors Core Engine & Meta-Progression (TDD)', () => {
  it('createInitialSurvivalState sets up player in center of arena with starter Fireball weapon', () => {
    const state = createInitialSurvivalState();
    assert.equal(state.mode, 'playing');
    assert.equal(state.player.x, state.arenaWidth / 2);
    assert.equal(state.player.y, state.arenaHeight / 2);
    assert.equal(state.player.weapons.length, 1);
    assert.equal(state.player.weapons[0]?.id, 'fireball');
  });

  it('stepSurvivalGame moves player continuously and clamps to arena bounds without mutation', () => {
    const initial = createInitialSurvivalState();
    const next = stepSurvivalGame(initial, { x: 1, y: 0 }, 0.5, () => 0.5);

    assert.ok(next.player.x > initial.player.x);
    assert.equal(initial.player.x, initial.arenaWidth / 2);
  });

  it('triggerDash activates burst speed and sets dash cooldown', () => {
    const initial = createInitialSurvivalState();
    const dashed = triggerDash(initial);

    assert.ok(dashed.player.dashActiveTimer > 0);
    assert.ok(dashed.player.dashCooldown > 0);
    assert.ok(dashed.player.invulnTimer > 0);
  });

  it('auto-fires projectile toward nearest enemy when weapon timer reaches zero', () => {
    const base = createInitialSurvivalState();
    const enemy = spawnEnemy(base, 'slime', 0, () => 0.2);
    const nearEnemy = {
      ...enemy,
      x: base.player.x + 80,
      y: base.player.y,
    };
    const readyWeapon = {
      ...base.player.weapons[0]!,
      timer: 0,
    };

    const stateWithEnemy = {
      ...base,
      enemies: [nearEnemy],
      player: {
        ...base.player,
        weapons: [readyWeapon],
      },
    };

    const afterStep = stepSurvivalGame(stateWithEnemy, { x: 0, y: 0 }, 0.05, () => 0.99);
    assert.ok(afterStep.projectiles.length >= 1);
  });

  it('evolves weapon at level 4 into Ultimate form and fires multi-shot spread', () => {
    const lv4Fireball = createWeaponInstance('fireball', 4);
    assert.equal(lv4Fireball.evolved, true);
    assert.equal(lv4Fireball.name, 'Inferno Nova');

    const base = createInitialSurvivalState();
    const nearEnemy = {
      ...spawnEnemy(base, 'slime', 0, () => 0.2),
      x: base.player.x + 80,
      y: base.player.y,
    };

    const stateWithEvolved = {
      ...base,
      enemies: [nearEnemy],
      player: {
        ...base.player,
        weapons: [{ ...lv4Fireball, timer: 0 }],
      },
    };

    const afterStep = stepSurvivalGame(stateWithEvolved, { x: 0, y: 0 }, 0.05, () => 0.99);
    assert.equal(afterStep.projectiles.length, 3); // 3-way Inferno Nova spread!
  });

  it('boss enemies fire radial enemyProjectiles when their shootTimer reaches zero', () => {
    const base = createInitialSurvivalState();
    const boss = {
      ...spawnEnemy(base, 'boss', 0, () => 0.2),
      x: base.player.x + 120,
      y: base.player.y,
      shootTimer: 0,
    };

    const withBoss = {
      ...base,
      enemies: [boss],
    };

    const afterStep = stepSurvivalGame(withBoss, { x: 0, y: 0 }, 0.05, () => 0.99);
    assert.ok(afterStep.enemyProjectiles.length >= 4);
  });

  it('killing an enemy with a projectile increments kills and drops an XP gem', () => {
    const base = createInitialSurvivalState();
    const weakEnemy = {
      ...spawnEnemy(base, 'slime', 0, () => 0.1),
      x: base.player.x + 90,
      y: base.player.y,
      hp: 5,
    };
    const proj = {
      id: 'proj-1',
      x: weakEnemy.x,
      y: weakEnemy.y,
      vx: 100,
      vy: 0,
      radius: 6,
      damage: 20,
      ttl: 1.5,
      color: '#f97316',
      pierce: 1,
    };

    const stateBeforeHit = {
      ...base,
      enemies: [weakEnemy],
      projectiles: [proj],
    };

    const afterHit = stepSurvivalGame(stateBeforeHit, { x: 0, y: 0 }, 0.016, () => 0.99);
    assert.equal(afterHit.enemies.length, 0);
    assert.equal(afterHit.kills, 1);
    assert.equal(afterHit.gems.length, 1);
  });

  it('collecting enough XP gems triggers level_up mode and generates 3 upgrade choices', () => {
    const base = createInitialSurvivalState();
    const bigGem = {
      id: 'gem-1',
      x: base.player.x,
      y: base.player.y,
      value: base.player.xpToNext + 5,
      color: '#38bdf8',
    };

    const withGem = {
      ...base,
      gems: [bigGem],
    };

    const afterCollect = stepSurvivalGame(withGem, { x: 0, y: 0 }, 0.016, () => 0.99);
    assert.equal(afterCollect.mode, 'level_up');
    assert.equal(afterCollect.player.level, 2);
    assert.equal(afterCollect.upgradeChoices.length, 3);
  });

  it('applyUpgradeChoice upgrades weapon or passive and resumes playing mode', () => {
    const base = createInitialSurvivalState();
    const levelUpState = {
      ...base,
      mode: 'level_up' as const,
      upgradeChoices: [
        {
          id: 'volt_aura',
          title: 'Volt Aura',
          description: 'Electric shockwave ring around you',
          category: 'weapon' as const,
          color: '#facc15',
        },
      ],
    };

    const resumed = applyUpgradeChoice(levelUpState, 'volt_aura');
    assert.equal(resumed.mode, 'playing');
    assert.ok(resumed.player.weapons.some((w) => w.id === 'volt_aura'));
  });

  it('buyMetaUpgrade purchases permanent upgrades and createInitialSurvivalState applies them', () => {
    const richMeta = {
      ...createDefaultMeta(),
      bankedGold: 200,
    };
    const cost = getMetaUpgradeCost('healthRank', 0);
    const afterBuy = buyMetaUpgrade(richMeta, 'healthRank');

    assert.equal(afterBuy.healthRank, 1);
    assert.equal(afterBuy.bankedGold, 200 - cost);

    const boostedRun = createInitialSurvivalState(afterBuy);
    const defaultRun = createInitialSurvivalState();
    assert.ok(boostedRun.player.maxHp > defaultRun.player.maxHp);
  });

  it('faster boots recharge the dash sooner', () => {
    const run = createInitialSurvivalState();
    const quick = triggerDash({ ...run, player: { ...run.player, speed: run.player.speed * 2 } });
    assert.equal(triggerDash(run).player.dashCooldown, 2.2);
    assert.equal(quick.player.dashCooldown, 1.1);
  });
});
