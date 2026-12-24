import type { Direction, GameState } from '../core/types.ts';
import {
  buyShopItem,
  createInitialGameState,
  DEFAULT_MAP,
  interactAhead,
  migrateSave,
  movePlayer,
  takeFromBox,
} from '../core/map.ts';
import {
  attemptCatchMonster,
  executePlayerMove,
  finishBattle,
  fleeBattle,
  switchActiveMonster,
  usePotionInBattle,
} from '../core/battle.ts';
import { drawMonsterSprite, drawPlayer, drawTile } from './sprites.ts';
import { soundFX } from './audio.ts';

const STORAGE_KEY = 'pocket_monsters_save_v2';
const TILE_SIZE = 32;

function loadSavedState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as GameState;
    if (parsed && parsed.party && parsed.playerPos && typeof parsed.gold === 'number') {
      return migrateSave(parsed);
    }
  } catch {
    // Ignore storage errors
  }
  return createInitialGameState();
}

function saveState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

class PocketMonstersApp {
  private state: GameState = loadSavedState();
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  private renderX = this.state.playerPos.x;
  private renderY = this.state.playerPos.y;
  private isInterpolating = false;
  private hitFlashUntil = 0;
  private boxOpen = false;
  private boxPick: number | null = null;

  constructor() {
    const canvasEl = document.getElementById('game-canvas') as HTMLCanvasElement | null;
    if (!canvasEl) {
      throw new Error('Missing #game-canvas element');
    }
    this.canvas = canvasEl;
    const context = this.canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D context');
    }
    this.ctx = context;

    this.bindInputs();
    this.renderActionPanel();
    this.updateHud();
    requestAnimationFrame((t) => this.loop(t));
  }

  private setState(next: GameState): void {
    const prevMode = this.state.mode;
    this.state = next;
    if (next.mode !== 'overworld') this.boxOpen = false;
    saveState(this.state);
    this.updateHud();

    if (
      prevMode !== next.mode ||
      next.mode === 'battle' ||
      next.mode === 'dialogue' ||
      next.mode === 'shop'
    ) {
      this.renderActionPanel();
    }
  }

  public handleMoveInput(dir: Direction): void {
    if (this.state.mode !== 'overworld' || this.isInterpolating) return;

    const prevPos = this.state.playerPos;
    const next = movePlayer(this.state, DEFAULT_MAP, dir);

    if (next.playerPos.x !== prevPos.x || next.playerPos.y !== prevPos.y) {
      this.isInterpolating = true;
      soundFX.playStep();
      if (next.mode === 'battle') {
        soundFX.playEncounter();
      } else if (next.activeDialogue?.includes('healed')) {
        soundFX.playHeal();
      }
    } else {
      soundFX.playBump();
    }

    this.setState(next);
  }

  public handleActionA(): void {
    if (
      this.state.mode === 'overworld' ||
      this.state.mode === 'dialogue' ||
      this.state.mode === 'shop'
    ) {
      const next = interactAhead(this.state, DEFAULT_MAP);
      if (next.mode === 'battle') {
        soundFX.playEncounter();
      } else if (next.activeDialogue?.includes('restored')) {
        soundFX.playHeal();
      }
      this.setState(next);
      return;
    }

    if (this.state.mode === 'battle' && this.state.battle) {
      const phase = this.state.battle.phase;
      if (phase === 'victory' || phase === 'caught' || phase === 'defeat') {
        this.setState(finishBattle(this.state));
      } else if (phase === 'menu') {
        this.setBattlePhase('move_select');
      }
    }
  }

  public handleActionB(): void {
    if (this.boxOpen) {
      this.toggleBox(false);
      return;
    }
    if (this.state.mode === 'dialogue' || this.state.mode === 'shop') {
      this.setState({
        ...this.state,
        mode: 'overworld',
        activeDialogue: null,
      });
      return;
    }

    if (this.state.mode === 'battle' && this.state.battle) {
      const phase = this.state.battle.phase;
      if (phase === 'move_select' || phase === 'party_select') {
        this.setBattlePhase('menu');
      } else if (phase === 'victory' || phase === 'caught' || phase === 'defeat') {
        this.setState(finishBattle(this.state));
      }
    }
  }

  private toggleBox(open: boolean): void {
    this.boxOpen = open;
    this.boxPick = null;
    this.renderActionPanel();
  }

  private renderBox(panel: HTMLElement): void {
    const choosing = this.boxPick === null ? this.state.box : this.state.party;
    const wrap = document.createElement('div');
    wrap.className = 'battle-controls';
    wrap.innerHTML = `
      <div style="font-size:12px;margin-bottom:6px;color:#fde047;">${
        this.boxPick === null
          ? 'Your Box: pick a monster to take'
          : `Swap ${this.state.box[this.boxPick]!.name} with who?`
      }</div>
      <div class="battle-grid" style="max-height:190px;overflow-y:auto;">
        ${choosing
          .map(
            (m, idx) => `
          <button class="action-btn move-btn" data-pick="${idx}">
            <strong>${m.name} (Lv.${m.level})</strong>
            <small>${m.type} • HP ${m.currentHp}/${m.maxHp}</small>
          </button>
        `
          )
          .join('')}
        <button class="action-btn back-btn" id="close-box">← Close (B)</button>
      </div>
    `;
    panel.appendChild(wrap);
    wrap.querySelectorAll('button[data-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number((btn as HTMLElement).dataset.pick);
        if (this.boxPick === null && this.state.party.length >= 6) {
          this.boxPick = idx;
        } else {
          soundFX.playHeal();
          this.setState(takeFromBox(this.state, this.boxPick ?? idx, idx));
          this.boxPick = null;
          this.boxOpen = this.state.box.length > 0;
        }
        this.renderActionPanel();
      });
    });
    wrap.querySelector('#close-box')?.addEventListener('click', () => this.toggleBox(false));
  }

  private setBattlePhase(phase: NonNullable<GameState['battle']>['phase']): void {
    if (!this.state.battle) return;
    this.setState({
      ...this.state,
      battle: {
        ...this.state.battle,
        phase,
      },
    });
  }

  private buy(item: 'ball' | 'potion'): void {
    const next = buyShopItem(this.state, item);
    if (next.gold < this.state.gold) soundFX.playHeal();
    else soundFX.playBump();
    this.setState(next);
  }

  private updateHud(): void {
    const hudParty = document.getElementById('hud-party');
    const hudItems = document.getElementById('hud-items');
    if (hudParty) {
      const healthyCount = this.state.party.filter((m) => m.currentHp > 0).length;
      hudParty.textContent = `Party:${healthyCount}/${this.state.party.length} | Caught:${this.state.caughtCount} | 🏆:${this.state.badges}`;
    }
    if (hudItems) {
      hudItems.textContent = `$${this.state.gold} | Balls:${this.state.monsterBalls} | Potions:${this.state.potions}`;
    }
  }

  private renderActionPanel(): void {
    const panel = document.getElementById('context-panel');
    if (!panel) return;
    panel.innerHTML = '';

    if (this.state.mode === 'shop') {
      const shopBox = document.createElement('div');
      shopBox.className = 'battle-controls';
      shopBox.innerHTML = `
        <div style="font-size:12px;margin-bottom:6px;color:#fde047;">
          ${this.state.activeDialogue ?? 'Monster Mart'} (Gold: $${this.state.gold})
        </div>
        <div class="battle-grid">
          <button class="action-btn ball" id="buy-ball-btn">Buy Ball ($50)</button>
          <button class="action-btn potion" id="buy-potion-btn">Buy Potion ($60)</button>
          <button class="action-btn back-btn" id="close-shop-btn">Leave Mart (B)</button>
        </div>
      `;
      panel.appendChild(shopBox);
      document.getElementById('buy-ball-btn')?.addEventListener('click', () => {
        this.buy('ball');
      });
      document.getElementById('buy-potion-btn')?.addEventListener('click', () => {
        this.buy('potion');
      });
      document.getElementById('close-shop-btn')?.addEventListener('click', () => {
        this.handleActionB();
      });
      return;
    }

    if (this.state.mode === 'dialogue' && this.state.activeDialogue) {
      const box = document.createElement('div');
      box.className = 'dialogue-box';
      box.innerHTML = `
        <p>${this.state.activeDialogue}</p>
        <button class="action-btn primary" id="dialogue-ok-btn">Continue (A)</button>
      `;
      panel.appendChild(box);
      document.getElementById('dialogue-ok-btn')?.addEventListener('click', () => {
        this.handleActionA();
      });
      return;
    }

    if (this.state.mode === 'overworld' && this.boxOpen) {
      this.renderBox(panel);
      return;
    }

    if (this.state.mode === 'overworld') {
      const info = document.createElement('div');
      info.className = 'overworld-bar';
      info.innerHTML = `
        <div class="party-strip">
          ${this.state.party
            .map(
              (m) => `
            <div class="mini-card">
              <span class="dot" style="background:${m.color}"></span>
              <div>
                <strong>${m.name}</strong> <small>Lv.${m.level}${
                  m.status ? ` [${m.status.toUpperCase()}]` : ''
                }</small>
                <div class="mini-hp">HP ${m.currentHp}/${m.maxHp}</div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        ${
          this.state.box.length > 0
            ? `<button class="action-btn back-btn full-width" style="margin-top:6px" id="open-box">📦 Box (${this.state.box.length})</button>`
            : ''
        }
      `;
      panel.appendChild(info);
      info.querySelector('#open-box')?.addEventListener('click', () => this.toggleBox(true));
      return;
    }

    if (this.state.mode === 'battle' && this.state.battle) {
      const battle = this.state.battle;
      const activeMon = this.state.party[battle.activePartyIndex] ?? this.state.party[0]!;

      const container = document.createElement('div');
      container.className = 'battle-controls';

      if (battle.phase === 'menu') {
        container.innerHTML = `
          <div class="battle-grid">
            <button class="action-btn fight" data-cmd="fight">FIGHT</button>
            <button class="action-btn ball" data-cmd="ball">BALL (${this.state.monsterBalls})</button>
            <button class="action-btn potion" data-cmd="potion">POTION (${this.state.potions})</button>
            <button class="action-btn party" data-cmd="party">PARTY (${this.state.party.length})</button>
            <button class="action-btn run" data-cmd="run">RUN</button>
          </div>
        `;
        container.querySelectorAll('button[data-cmd]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const cmd = (btn as HTMLElement).dataset.cmd;
            if (cmd === 'fight') this.setBattlePhase('move_select');
            if (cmd === 'ball') {
              soundFX.playBallThrow();
              const next = attemptCatchMonster(this.state);
              if (next.battle?.phase === 'caught') {
                soundFX.playCaptureSuccess();
              }
              this.setState(next);
            }
            if (cmd === 'potion') {
              const next = usePotionInBattle(this.state);
              if (next.potions < this.state.potions) soundFX.playHeal();
              else soundFX.playBump();
              this.setState(next);
            }
            if (cmd === 'party') this.setBattlePhase('party_select');
            if (cmd === 'run') this.setState(fleeBattle(this.state));
          });
        });
      } else if (battle.phase === 'move_select') {
        container.innerHTML = `
          <div class="battle-grid">
            ${activeMon.moves
              .map(
                (mv, idx) => `
              <button class="action-btn move-btn" data-move="${idx}">
                <strong>${mv.name}</strong>
                <small>${mv.type} • PWR ${mv.power}${
                  mv.statusEffect ? ` • ${mv.statusEffect.type.toUpperCase()}` : ''
                }${mv.drainRatio ? ' • DRAIN' : ''}</small>
              </button>
            `
              )
              .join('')}
            <button class="action-btn back-btn" id="cancel-move">← Back (B)</button>
          </div>
        `;
        container.querySelectorAll('button[data-move]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number((btn as HTMLElement).dataset.move ?? 0);
            const next = executePlayerMove(this.state, idx);
            soundFX.playAttack(next.battle?.lastEffectiveness ?? 'normal');
            this.hitFlashUntil = performance.now() + 260;
            this.setState(next);
          });
        });
        container.querySelector('#cancel-move')?.addEventListener('click', () => {
          this.setBattlePhase('menu');
        });
      } else if (battle.phase === 'party_select') {
        container.innerHTML = `
          <div class="battle-grid">
            ${this.state.party
              .map(
                (m, idx) => `
              <button class="action-btn move-btn" data-switch="${idx}" ${
                  m.currentHp <= 0 || idx === battle.activePartyIndex ? 'disabled' : ''
                }>
                <strong>${m.name} (Lv.${m.level})</strong>
                <small>HP ${m.currentHp}/${m.maxHp}</small>
              </button>
            `
              )
              .join('')}
            <button class="action-btn back-btn" id="cancel-party">← Back (B)</button>
          </div>
        `;
        container.querySelectorAll('button[data-switch]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number((btn as HTMLElement).dataset.switch ?? 0);
            this.setState(switchActiveMonster(this.state, idx));
          });
        });
        container.querySelector('#cancel-party')?.addEventListener('click', () => {
          this.setBattlePhase('menu');
        });
      } else {
        container.innerHTML = `
          <button class="action-btn primary full-width" id="battle-finish-btn">
            Continue to Overworld (A)
          </button>
        `;
        container.querySelector('#battle-finish-btn')?.addEventListener('click', () => {
          this.setState(finishBattle(this.state));
        });
      }

      panel.appendChild(container);
    }
  }

  private bindInputs(): void {
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (key === 'arrowup' || key === 'w') {
        e.preventDefault();
        this.handleMoveInput('up');
      } else if (key === 'arrowdown' || key === 's') {
        e.preventDefault();
        this.handleMoveInput('down');
      } else if (key === 'arrowleft' || key === 'a') {
        e.preventDefault();
        this.handleMoveInput('left');
      } else if (key === 'arrowright' || key === 'd') {
        e.preventDefault();
        this.handleMoveInput('right');
      } else if (key === 'enter' || key === ' ' || key === 'z') {
        e.preventDefault();
        this.handleActionA();
      } else if (key === 'escape' || key === 'x' || key === 'backspace') {
        e.preventDefault();
        this.handleActionB();
      } else if (/^[1-9]$/.test(key)) {
        // Number keys press the buttons shown under the screen, in order.
        document
          .querySelectorAll<HTMLButtonElement>('#context-panel .battle-grid button')
          [Number(key) - 1]?.click();
      }
    });

    const bindHoldButton = (id: string, dir: Direction) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      let intervalId: number | null = null;

      const start = (ev: Event) => {
        ev.preventDefault();
        this.handleMoveInput(dir);
        if (intervalId !== null) clearInterval(intervalId);
        intervalId = window.setInterval(() => this.handleMoveInput(dir), 170);
      };

      const stop = () => {
        if (intervalId !== null) {
          clearInterval(intervalId);
          intervalId = null;
        }
      };

      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointerleave', stop);
      btn.addEventListener('pointercancel', stop);
    };

    bindHoldButton('btn-up', 'up');
    bindHoldButton('btn-down', 'down');
    bindHoldButton('btn-left', 'left');
    bindHoldButton('btn-right', 'right');

    document.getElementById('btn-a')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.handleActionA();
    });

    document.getElementById('btn-b')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.handleActionB();
    });

    document.getElementById('btn-mute')?.addEventListener('click', (e) => {
      soundFX.muted = !soundFX.muted;
      (e.currentTarget as HTMLElement).textContent = soundFX.muted ? '🔇 Muted' : '🔊 SFX On';
    });

    document.getElementById('btn-reset')?.addEventListener('click', (e) => {
      // Wiping the save takes a second tap.
      const btn = e.currentTarget as HTMLElement;
      if (!btn.dataset.sure) {
        const label = btn.textContent;
        btn.dataset.sure = '1';
        btn.textContent = 'Erase save?';
        setTimeout(() => {
          delete btn.dataset.sure;
          btn.textContent = label;
        }, 3000);
        return;
      }
      delete btn.dataset.sure;
      this.boxOpen = false;
      localStorage.removeItem(STORAGE_KEY);
      const fresh = createInitialGameState();
      this.renderX = fresh.playerPos.x;
      this.renderY = fresh.playerPos.y;
      this.setState(fresh);
      this.renderActionPanel();
    });
  }

  private loop(timeMs: number): void {
    const speed = 0.22;
    const dx = this.state.playerPos.x - this.renderX;
    const dy = this.state.playerPos.y - this.renderY;

    if (Math.abs(dx) < 0.03 && Math.abs(dy) < 0.03) {
      this.renderX = this.state.playerPos.x;
      this.renderY = this.state.playerPos.y;
      this.isInterpolating = false;
    } else {
      this.renderX += dx * speed;
      this.renderY += dy * speed;
    }

    if (this.state.mode === 'battle' && this.state.battle) {
      this.drawBattleScene(timeMs);
    } else {
      this.drawOverworldScene(timeMs);
    }

    requestAnimationFrame((t) => this.loop(t));
  }

  private drawOverworldScene(timeMs: number): void {
    const { width, height } = this.canvas;
    this.ctx.clearRect(0, 0, width, height);

    const worldW = DEFAULT_MAP.width * TILE_SIZE;
    const worldH = DEFAULT_MAP.height * TILE_SIZE;
    const camX = Math.max(
      0,
      Math.min(worldW - width, this.renderX * TILE_SIZE + TILE_SIZE / 2 - width / 2)
    );
    const camY = Math.max(
      0,
      Math.min(worldH - height, this.renderY * TILE_SIZE + TILE_SIZE / 2 - height / 2)
    );

    this.ctx.save();
    this.ctx.translate(-Math.round(camX), -Math.round(camY));

    for (let y = 0; y < DEFAULT_MAP.height; y++) {
      for (let x = 0; x < DEFAULT_MAP.width; x++) {
        const tile = DEFAULT_MAP.tiles[y]?.[x] ?? 'grass';
        drawTile(this.ctx, tile, x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, timeMs);
      }
    }

    drawPlayer(
      this.ctx,
      this.renderX * TILE_SIZE,
      this.renderY * TILE_SIZE,
      TILE_SIZE,
      this.state.playerDir,
      this.isInterpolating,
      timeMs
    );

    this.ctx.restore();
  }

  private drawHpBar(
    x: number,
    y: number,
    w: number,
    h: number,
    current: number,
    max: number
  ): void {
    const ratio = Math.max(0, Math.min(1, current / max));
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(x, y, w, h);
    this.ctx.fillStyle =
      ratio > 0.5 ? '#22c55e' : ratio > 0.2 ? '#eab308' : '#ef4444';
    this.ctx.fillRect(x + 1, y + 1, Math.round((w - 2) * ratio), h - 2);
  }

  private drawBattleScene(timeMs: number): void {
    const battle = this.state.battle;
    if (!battle) return;

    const { width, height } = this.canvas;
    const wild = battle.wildMonster;
    const playerMon =
      this.state.party[battle.activePartyIndex] ?? this.state.party[0]!;

    const grad = this.ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, battle.isGymBattle ? '#fecaca' : '#bae6fd');
    grad.addColorStop(0.55, '#dcfce7');
    grad.addColorStop(1, '#86efac');
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, width, height);

    if (timeMs < this.hitFlashUntil && Math.floor(timeMs / 45) % 2 === 0) {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      this.ctx.fillRect(0, 0, width, height);
    }

    if (battle.phase !== 'caught') {
      drawMonsterSprite(this.ctx, wild, width * 0.73, height * 0.31, 32, timeMs, false);
    } else {
      this.ctx.fillStyle = '#ef4444';
      this.ctx.beginPath();
      this.ctx.arc(width * 0.73, height * 0.34, 14, Math.PI, 0);
      this.ctx.fill();
      this.ctx.fillStyle = '#ffffff';
      this.ctx.beginPath();
      this.ctx.arc(width * 0.73, height * 0.34, 14, 0, Math.PI);
      this.ctx.fill();
    }

    drawMonsterSprite(this.ctx, playerMon, width * 0.26, height * 0.62, 36, timeMs, true);

    // Wild Status Card
    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    this.ctx.fillRect(10, 10, 185, 52);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 11px monospace';
    const wildStatusTag = wild.status ? ` [${wild.status.toUpperCase()}]` : '';
    this.ctx.fillText(`${wild.name} Lv.${wild.level}${wildStatusTag}`, 16, 27);
    this.drawHpBar(16, 34, 166, 8, wild.currentHp, wild.maxHp);
    this.ctx.font = '11px monospace';
    this.ctx.fillText(`HP: ${wild.currentHp}/${wild.maxHp} (${wild.type})`, 16, 55);

    // Player Status Card
    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    this.ctx.fillRect(width - 195, height * 0.48, 185, 56);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 11px monospace';
    const playerStatusTag = playerMon.status ? ` [${playerMon.status.toUpperCase()}]` : '';
    this.ctx.fillText(
      `${playerMon.name} Lv.${playerMon.level}${playerStatusTag}`,
      width - 187,
      height * 0.48 + 17
    );
    this.drawHpBar(
      width - 187,
      height * 0.48 + 24,
      166,
      8,
      playerMon.currentHp,
      playerMon.maxHp
    );
    this.ctx.font = '11px monospace';
    this.ctx.fillText(
      `HP: ${playerMon.currentHp}/${playerMon.maxHp} XP:${playerMon.xp}`,
      width - 187,
      height * 0.48 + 46
    );

    const logY = height - 66;
    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(6, logY, width - 12, 60);
    this.ctx.strokeStyle = '#38bdf8';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(6, logY, width - 12, 60);

    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = '11px monospace';
    battle.log.slice(-4).forEach((line, idx) => {
      this.ctx.fillText(line, 14, logY + 14 + idx * 14, width - 28);
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new PocketMonstersApp();
});
