import type { GameState, MonsterInstance, Move } from './types.ts';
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

function processEnemyCounterAttack(
  state: GameState,
  logsSoFar: readonly string[],
  rng: () => number
): GameState {
  if (!state.battle) return state;

  let wild = state.battle.wildMonster;
  const activeIndex = state.battle.activePartyIndex;
  let playerMon = state.party[activeIndex];
  if (!playerMon || wild.currentHp <= 0) return state;

  const logs = [...logsSoFar];

  // Check if wild monster is paralyzed and skips turn (25% chance)
  if (wild.status === 'paralyze' && rng() < 0.25) {
    logs.push(`Wild ${wild.name} is paralyzed! It can't move!`);
  } else {
    const enemyMoves = wild.moves;
    const chosenMove =
      enemyMoves[Math.floor(rng() * enemyMoves.length) % enemyMoves.length] ?? enemyMoves[0]!;
    const { damage, effectiveness } = calculateDamage(wild, playerMon, chosenMove);
    const nextPlayerHp = Math.max(0, playerMon.currentHp - damage);

    const effText =
      effectiveness === 'super'
        ? " It's super effective!"
        : effectiveness === 'not_very'
        ? " It's not very effective..."
        : '';

    logs.push(`Wild ${wild.name} used ${chosenMove.name}! (-${damage} HP)${effText}`);

    let nextPlayerStatus = playerMon.status ?? null;
    if (
      !nextPlayerStatus &&
      chosenMove.statusEffect &&
      nextPlayerHp > 0 &&
      rng() < chosenMove.statusEffect.chance
    ) {
      nextPlayerStatus = chosenMove.statusEffect.type;
      logs.push(`${playerMon.name} was afflicted with ${nextPlayerStatus.toUpperCase()}!`);
    }

    playerMon = {
      ...playerMon,
      currentHp: nextPlayerHp,
      status: nextPlayerStatus,
    };
  }

  // End-of-turn Burn / Poison tick on wild monster
  if (wild.currentHp > 0 && (wild.status === 'burn' || wild.status === 'poison')) {
    const dot = Math.max(1, Math.floor(wild.maxHp / 8));
    wild = {
      ...wild,
      currentHp: Math.max(1, wild.currentHp - dot),
    };
    logs.push(`Wild ${wild.name} took ${dot} ${wild.status} damage!`);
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

  const { wildMonster, activePartyIndex } = state.battle;
  const playerMon = state.party[activePartyIndex];
  if (!playerMon || playerMon.currentHp <= 0) return state;

  const move = playerMon.moves[moveIndex] ?? playerMon.moves[0]!;
  const { damage, effectiveness } = calculateDamage(playerMon, wildMonster, move);
  const nextWildHp = Math.max(0, wildMonster.currentHp - damage);

  const effText =
    effectiveness === 'super'
      ? " It's super effective!"
      : effectiveness === 'not_very'
      ? " It's not very effective..."
      : '';

  const logs: string[] = [
    `${playerMon.name} used ${move.name}! (-${damage} HP)${effText}`,
  ];

  // Drain healing
  let nextPlayerMon = playerMon;
  if (move.drainRatio && damage > 0) {
    const healed = Math.max(1, Math.round(damage * move.drainRatio));
    const newHp = Math.min(playerMon.maxHp, playerMon.currentHp + healed);
    nextPlayerMon = { ...playerMon, currentHp: newHp };
    logs.push(`${playerMon.name} drained ${healed} HP!`);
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
    logs.push(`Wild ${wildMonster.name} was ${nextWildStatus.toUpperCase()}ED!`);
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
    const goldGain = state.battle.isGymBattle ? 200 : wildMonster.level * 12;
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
      ...(state.battle.isGymBattle
        ? [`🏆 Defeated ${state.battle.trainerName}! Earned the Flame Badge!`]
        : []),
    ];

    return {
      ...state,
      gold: state.gold + goldGain,
      badges: state.battle.isGymBattle ? state.badges + 1 : state.badges,
      party: updatedParty,
      battle: {
        ...state.battle,
        wildMonster: updatedWild,
        phase: 'victory',
        lastEffectiveness: effectiveness,
        log: victoryLogs,
        turnCount: state.battle.turnCount + 1,
      },
    };
  }

  const intermediateState: GameState = {
    ...state,
    party: partyWithPlayerUpdate,
    battle: {
      ...state.battle,
      wildMonster: updatedWild,
      lastEffectiveness: effectiveness,
    },
  };

  return processEnemyCounterAttack(intermediateState, logs, rng);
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
    const nextParty =
      state.party.length < 6 ? [...state.party, caughtInstance] : state.party;
    const storageMsg =
      state.party.length < 6
        ? `${wildMonster.name} joined your party!`
        : `${wildMonster.name} was sent to your storage box!`;

    return {
      ...state,
      monsterBalls: remainingBalls,
      caughtCount: state.caughtCount + 1,
      gold: state.gold + 25,
      party: nextParty,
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
        log: ["You can't run from a Gym Leader battle!"],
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
