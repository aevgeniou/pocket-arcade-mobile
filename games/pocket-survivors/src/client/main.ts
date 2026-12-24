import type { MetaProgression, MetaUpgradeKey, SurvivalState } from '../core/types.ts';
import {
  applyUpgradeChoice,
  buyMetaUpgrade,
  createDefaultMeta,
  createInitialSurvivalState,
  getMetaUpgradeCost,
  stepSurvivalGame,
  triggerDash,
} from '../core/engine.ts';
import { soundFX } from './audio.ts';

const META_STORAGE_KEY = 'pocket_survivors_meta_v1';

function loadMeta(): MetaProgression {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return createDefaultMeta();
    const parsed = JSON.parse(raw) as MetaProgression;
    if (parsed && typeof parsed.bankedGold === 'number') {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return createDefaultMeta();
}

function saveMeta(meta: MetaProgression): void {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage errors
  }
}

class PocketSurvivorsApp {
  private state: SurvivalState = createInitialSurvivalState(loadMeta());
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  private keysDown = new Set<string>();
  private dpadVector = { x: 0, y: 0 };
  private lastTimeMs = performance.now();
  private paused = false;

  constructor() {
    const canvasEl = document.getElementById('game-canvas') as HTMLCanvasElement | null;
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

  private getInputVector(): { x: number; y: number } {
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

  private bindInputs(): void {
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
          .querySelectorAll<HTMLButtonElement>('#context-panel .battle-grid button')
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

    const bindDpad = (id: string, dx: number, dy: number) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const start = (ev: Event) => {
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
      (e.currentTarget as HTMLElement).textContent = soundFX.muted ? '🔇 Muted' : '🔊 SFX On';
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

  private setPaused(paused: boolean): void {
    this.keysDown.clear();
    this.dpadVector = { x: 0, y: 0 };
    if (this.state.mode === 'playing') this.paused = paused;
  }

  private handleActionA(): void {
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

  private selectUpgrade(id: string): void {
    this.state = applyUpgradeChoice(this.state, id);
    this.renderContextPanel();
    this.updateHud();
  }

  private handleMetaPurchase(key: MetaUpgradeKey): void {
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

  private restartGame(): void {
    saveMeta(this.state.meta);
    this.state = createInitialSurvivalState(this.state.meta);
    this.renderContextPanel();
    this.updateHud();
  }

  private updateHud(): void {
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

  private renderContextPanel(): void {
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
          const id = (btn as HTMLElement).dataset.upg;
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
          const key = (btn as HTMLElement).dataset.meta as MetaUpgradeKey | undefined;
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

  private loop(timeMs: number): void {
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

  private drawArena(timeMs: number): void {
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
