import type { BattleState, GameState, MonsterInstance, Move } from './types.ts';
import { awardXp, getTypeMultiplier, healMonster } from './monsters.ts';

export function calculateDamage(
  attacker: MonsterInstance,
  defender: MonsterInstance,
  move: Move
): {
  readonly damage: number;
  readonly effectiveness: 'super' | 'not_very' | 'normal';
} {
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

const STATUS_WORD = { burn: 'burned', poison: 'poisoned', paralyze: 'paralyzed' } as const;

const foeName = (battle: BattleState): string =>
  `${battle.isGymBattle ? "Blaze's" : 'Wild'} ${battle.wildMonster.name}`;

const effectText = (effectiveness: 'super' | 'not_very' | 'normal'): string =>
  effectiveness === 'super'
    ? " It's super effective!"
    : effectiveness === 'not_very'
    ? " It's not very effective..."
    : '';

// Paralysis can cost a turn, and strong moves can miss.
function whyNoHit(
  name: string,
  attacker: MonsterInstance,
  move: Move,
  rng: () => number
): string | null {
  if (attacker.status === 'paralyze' && rng() < 0.25) {
    return `${name} is paralyzed! It can't move!`;
  }
  if (move.accuracy < 100 && rng() * 100 >= move.accuracy) {
    return `${name} used ${move.name}, but it missed!`;
  }
  return null;
}

function pickEnemyMove(state: GameState, rng: () => number): Move {
  const moves = state.battle!.wildMonster.moves;
  return moves[Math.floor(rng() * moves.length) % moves.length]!;
}

function enemyAttack(
  state: GameState,
  move: Move,
  logs: string[],
  rng: () => number
): GameState {
  const battle = state.battle!;
  const target = state.party[battle.activePartyIndex]!;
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
  state: GameState,
  logs: readonly string[],
  rng: () => number
): GameState {
  const nextLogs = [...logs];
  return endTurn(enemyAttack(state, pickEnemyMove(state, rng), nextLogs, rng), nextLogs);
}

function endTurn(state: GameState, logs: string[]): GameState {
  if (!state.battle) return state;
  let wild = state.battle.wildMonster;
  const activeIndex = state.battle.activePartyIndex;
  let playerMon = state.party[activeIndex]!;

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
    idx === activeIndex ? playerMon! : m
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

    const replacement = updatedParty[nextHealthyIdx]!;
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

export function executePlayerMove(
  state: GameState,
  moveIndex: number,
  rng: () => number = Math.random
): GameState {
  if (state.mode !== 'battle' || !state.battle) return state;

  const { activePartyIndex } = state.battle;
  const starter = state.party[activePartyIndex];
  if (!starter || starter.currentHp <= 0) return state;

  const move = starter.moves[moveIndex] ?? starter.moves[0]!;
  const enemyMove = pickEnemyMove(state, rng);
  const logs: string[] = [];

  // Quick moves go first, then the faster monster; you win ties.
  const enemyFirst =
    (enemyMove.priority ?? 0) - (move.priority ?? 0) ||
    state.battle.wildMonster.speed - starter.speed;
  if (enemyFirst > 0) {
    state = enemyAttack(state, enemyMove, logs, rng);
    if (state.party[activePartyIndex]!.currentHp <= 0) return endTurn(state, logs);
  }
  const reply = (next: GameState): GameState =>
    endTurn(enemyFirst > 0 ? next : enemyAttack(next, enemyMove, logs, rng), logs);

  const battle = state.battle!;
  const { wildMonster } = battle;
  const playerMon = state.party[activePartyIndex]!;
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

  const updatedWild: MonsterInstance = {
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

  const intermediateState: GameState = {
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

export function attemptCatchMonster(
  state: GameState,
  rng: () => number = Math.random
): GameState {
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
    const caughtInstance: MonsterInstance = {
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

  const stateAfterThrow: GameState = {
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

export function usePotionInBattle(
  state: GameState,
  rng: () => number = Math.random
): GameState {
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

  const stateAfterHeal: GameState = {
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

export function switchActiveMonster(
  state: GameState,
  newPartyIndex: number,
  rng: () => number = Math.random
): GameState {
  if (state.mode !== 'battle' || !state.battle) return state;
  const targetMon = state.party[newPartyIndex];
  if (!targetMon || targetMon.currentHp <= 0 || newPartyIndex === state.battle.activePartyIndex) {
    return state;
  }

  const switchedState: GameState = {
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

export function fleeBattle(state: GameState): GameState {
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

export function finishBattle(state: GameState): GameState {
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
