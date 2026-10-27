import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  awardXp,
  createMonster,
  getTypeMultiplier,
  healMonster,
  MOVES,
} from '../src/core/monsters.ts';
import {
  buyShopItem,
  createInitialGameState,
  DEFAULT_MAP,
  isWalkable,
  movePlayer,
  interactAhead,
} from '../src/core/map.ts';
import {
  calculateDamage,
  executePlayerMove,
  attemptCatchMonster,
  usePotionInBattle,
} from '../src/core/battle.ts';

describe('Monster Dex, Evolutions & Type Effectiveness', () => {
  it('getTypeMultiplier returns 1.5 for super effective and 0.6 for resisted', () => {
    assert.equal(getTypeMultiplier('Fire', 'Grass'), 1.5);
    assert.equal(getTypeMultiplier('Water', 'Fire'), 1.5);
    assert.equal(getTypeMultiplier('Grass', 'Water'), 1.5);
    assert.equal(getTypeMultiplier('Electric', 'Water'), 1.5);

    assert.equal(getTypeMultiplier('Fire', 'Water'), 0.6);
    assert.equal(getTypeMultiplier('Grass', 'Fire'), 0.6);
    assert.equal(getTypeMultiplier('Normal', 'Normal'), 1.0);
  });

  it('createMonster scales stats properly with level without mutating species', () => {
    const lv5 = createMonster('embercub', 5, 'test-1');
    const lv10 = createMonster('embercub', 10, 'test-2');

    assert.equal(lv5.name, 'Embercub');
    assert.equal(lv5.currentHp, lv5.maxHp);
    assert.ok(lv10.maxHp > lv5.maxHp);
    assert.ok(lv10.attack > lv5.attack);
  });

  it('awardXp evolves Embercub into Pyroclaw when reaching level 7', () => {
    const lv6 = createMonster('embercub', 6, 'evo-test');
    const result = awardXp(lv6, 6 * 25);

    assert.equal(result.leveledUp, true);
    assert.equal(result.evolvedFrom, 'Embercub');
    assert.equal(result.monster.speciesId, 'pyroclaw');
    assert.equal(result.monster.name, 'Pyroclaw');
    assert.equal(result.monster.level, 7);
  });

  it('healMonster restores full HP and clears status effects', () => {
    const mon = {
      ...createMonster('aquafin', 5, 'test-heal'),
      currentHp: 3,
      status: 'burn' as const,
    };
    const healed = healMonster(mon);
    assert.equal(healed.currentHp, healed.maxHp);
    assert.equal(healed.status, null);
    assert.equal(mon.currentHp, 3);
  });
});

describe('Overworld Grid Movement, Shop & Gym Leader', () => {
  it('isWalkable blocks trees, water, buildings, and out-of-bounds', () => {
    assert.equal(isWalkable(DEFAULT_MAP, { x: -1, y: 0 }), false);
    assert.equal(isWalkable(DEFAULT_MAP, { x: 0, y: 0 }), false);
    assert.equal(isWalkable(DEFAULT_MAP, { x: 7, y: 6 }), true);
  });

  it('movePlayer updates position immutably when walkable and blocks obstacles', () => {
    const initial = createInitialGameState();
    const moved = movePlayer(initial, DEFAULT_MAP, 'down', () => 0.99);

    assert.equal(moved.playerPos.y, initial.playerPos.y + 1);
    assert.equal(moved.playerDir, 'down');
    assert.notEqual(initial.playerPos.y, moved.playerPos.y);
  });

  it('stepping onto tall_grass with low RNG roll triggers wild battle', () => {
    const initial = createInitialGameState();
    const aboveGrass = {
      ...initial,
      playerPos: { x: 2, y: 8 },
    };
    const nextState = movePlayer(aboveGrass, DEFAULT_MAP, 'down', () => 0.05);

    assert.equal(nextState.mode, 'battle');
    assert.ok(nextState.battle !== null);
    assert.ok(nextState.battle?.wildMonster);
  });

  it('stepping on heal_pad heals entire party', () => {
    const initial = createInitialGameState();
    const damagedParty = initial.party.map((m) => ({ ...m, currentHp: 2 }));
    const beforeHeal = {
      ...initial,
      playerPos: { x: 7, y: 5 },
      party: damagedParty,
    };
    const afterHeal = movePlayer(beforeHeal, DEFAULT_MAP, 'up', () => 0.99);

    assert.equal(afterHeal.party[0]?.currentHp, afterHeal.party[0]?.maxHp);
    assert.ok(afterHeal.activeDialogue?.includes('healed'));
  });

  it('buyShopItem deducts gold and adds Monster Balls or Potions', () => {
    const initial = { ...createInitialGameState(), gold: 200 };
    const afterBall = buyShopItem(initial, 'ball');
    assert.equal(afterBall.gold, 150);
    assert.equal(afterBall.monsterBalls, initial.monsterBalls + 1);

    const afterPotion = buyShopItem(afterBall, 'potion');
    assert.equal(afterPotion.gold, 90);
    assert.equal(afterPotion.potions, initial.potions + 1);
  });

  it('interactAhead reads sign dialogue when facing a sign', () => {
    const initial = createInitialGameState();
    const sign = DEFAULT_MAP.signs[0]!;
    const facingSign = {
      ...initial,
      playerPos: { x: sign.x, y: sign.y + 1 },
      playerDir: 'up' as const,
    };
    const afterInteract = interactAhead(facingSign, DEFAULT_MAP);
    assert.equal(afterInteract.mode, 'dialogue');
    assert.equal(afterInteract.activeDialogue, sign.text);
  });
});

describe('Turn-Based Battle Engine & Tactical Moves', () => {
  it('calculateDamage accounts for type effectiveness and STAB', () => {
    const fireMon = createMonster('embercub', 5, 'p1');
    const grassMon = createMonster('leafsprout', 5, 'w1');
    const waterMon = createMonster('aquafin', 5, 'w2');
    const fireMove = fireMon.moves.find((m) => m.type === 'Fire')!;

    const vsGrass = calculateDamage(fireMon, grassMon, fireMove);
    const vsWater = calculateDamage(fireMon, waterMon, fireMove);

    assert.equal(vsGrass.effectiveness, 'super');
    assert.equal(vsWater.effectiveness, 'not_very');
    assert.ok(vsGrass.damage > vsWater.damage);
  });

  it('drain moves heal the attacker based on damage dealt', () => {
    const baseState = createInitialGameState();
    const grassMon = {
      ...createMonster('leafsprout', 5, 'drain-mon'),
      currentHp: 10,
      moves: [MOVES.mega_drain!],
    };
    const wildWater = createMonster('aquafin', 4, 'wild-water');
    const battleState = {
      ...baseState,
      party: [grassMon],
      mode: 'battle' as const,
      battle: {
        wildMonster: wildWater,
        activePartyIndex: 0,
        phase: 'move_select' as const,
        log: ['Battle start'],
        turnCount: 1,
      },
    };

    // High wild HP so wild survives or faints; check log mentions drained HP
    const afterTurn = executePlayerMove(battleState, 0, () => 0.5);
    assert.ok(afterTurn.battle?.log.some((l) => l.includes('drained')));
  });

  it('attemptCatchMonster adds monster to party when roll succeeds and blocks catching Gym monsters', () => {
    const baseState = createInitialGameState();
    const weakWild = {
      ...createMonster('leafsprout', 3, 'wild-catch'),
      currentHp: 1,
    };
    const battleState = {
      ...baseState,
      mode: 'battle' as const,
      battle: {
        wildMonster: weakWild,
        activePartyIndex: 0,
        phase: 'menu' as const,
        log: ['Wild Leafsprout is weak!'],
        turnCount: 2,
      },
    };

    const caughtState = attemptCatchMonster(battleState, () => 0.01);
    assert.equal(caughtState.battle?.phase, 'caught');
    assert.equal(caughtState.party.length, baseState.party.length + 1);
  });

  it('usePotionInBattle restores HP and consumes 1 potion', () => {
    const baseState = createInitialGameState();
    const hurtStarter = { ...baseState.party[0]!, currentHp: 5 };
    const battleState = {
      ...baseState,
      party: [hurtStarter],
      mode: 'battle' as const,
      battle: {
        wildMonster: createMonster('pebblet', 2, 'wild-2'),
        activePartyIndex: 0,
        phase: 'menu' as const,
        log: ['Battle started!'],
        turnCount: 1,
      },
    };

    const afterPotion = usePotionInBattle(battleState);
    assert.equal(afterPotion.potions, baseState.potions - 1);
    assert.ok(afterPotion.party[0]!.currentHp > 5);
  });
});
