import { BlessingFinale } from './BlessingFinale.js';

export const DEFAULT_GREETING = 'Merry Christmas';

export const DEFAULT_BLESSING = {
  to: 'TO: 亲爱的你',
  lines: [
    '圣诞快乐！',
    '但愿这个冬天，爱与好运同在，',
    '在无法预料的未来里，',
    '我们平安就好。',
    '祝眉目舒展，顺问冬安。',
  ],
};

export class Opening {
  constructor({ experience, sound = null, onOpeningPlaybackChange }) {
    this.experience = experience;
    this.sound = sound;
    this.openingPlaying = false;
    this.onOpeningPlaybackChange = onOpeningPlaybackChange;
    this.blessing = DEFAULT_BLESSING;
    this.savedGreeting = DEFAULT_GREETING;
    this.introPoetry = document.getElementById('intro-poetry');
    this.poetryLetter = document.getElementById('poetry-letter');
    this.poetryToEl = document.getElementById('poetry-to');
    this.poetryLinesEl = document.getElementById('poetry-lines');
    this.poetryTimers = [];
    this.poetryRunId = 0;
    this.finale = new BlessingFinale(
      document.getElementById('blessing-finale'),
      () => this.experience.targetTheme,
      (type, detail) => this.sound?.playFireworkEvent(type, detail)
    );
    this.plainFireworksActive = false;
    this._fontPreloadKey = '';
    this._fontPreloadPromise = null;

  }

  _hasCustomBlessing() {
    const greeting = this.savedGreeting?.trim();
    const { to, lines, sender, fireworkText } = this.blessing;
    const recipient = to.trim();
    const message = lines.map(line => line.trim()).filter(Boolean).join('\n');
    return Boolean(
      sender?.trim() || fireworkText?.trim() ||
      (greeting && greeting !== DEFAULT_GREETING) ||
      (recipient && recipient !== DEFAULT_BLESSING.to) ||
      (message && message !== DEFAULT_BLESSING.lines.join('\n'))
    );
  }

  _getBlessingChars(blessing = this.blessing) {
    const text = [blessing?.to, ...(blessing?.lines || []), blessing?.sender, blessing?.fireworkText || '圣诞快乐']
      .join('').replace(/\s+/g, '');
    return Array.from(new Set(text));
  }

  _preloadBlessingFonts(blessing = this.blessing) {
    const chars = this._getBlessingChars(blessing);
    const key = chars.join('');
    if (!key || !document.fonts?.load) {
      return Promise.resolve(false);
    }
    if (this._fontPreloadKey === key && this._fontPreloadPromise) {
      return this._fontPreloadPromise;
    }

    const promise = Promise.all(chars.map((ch) => document.fonts.load('400 24px "Long Cang"', ch)))
      .then((results) => {
        const faces = new Set();
        for (const list of results) {
          for (const face of list || []) {
            faces.add(face);
          }
        }
        const allLoaded = faces.size > 0 && Array.from(faces).every((face) => face.status === 'loaded');
        if (!allLoaded && this._fontPreloadPromise === promise) {
          this._fontPreloadKey = '';
          this._fontPreloadPromise = null;
        }
        return allLoaded;
      })
      .catch(() => {
        if (this._fontPreloadPromise === promise) {
          this._fontPreloadKey = '';
          this._fontPreloadPromise = null;
        }
        return false;
      });

    this._fontPreloadKey = key;
    this._fontPreloadPromise = promise;
    return promise;
  }

  _waitForBlessingFonts(blessing, timeoutMs = 2200) {
    const preload = this._preloadBlessingFonts(blessing);
    return new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(false);
        }
      }, timeoutMs);

      preload.then((ready) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(ready);
        }
      });
    });
  }

  cancelIntroPoetry() {
    if (!this.plainFireworksActive) {
      this.finale.cancel();
    }
    if (!this.experience.fireworkCountdown) this.experience.cancelCountdown();
    this._clearIntroPoetry();
    this._setOpeningPlaying(false);
  }

  _clearIntroPoetry() {
    this.poetryRunId += 1;
    for (const id of this.poetryTimers) {
      clearTimeout(id);
    }
    this.poetryTimers = [];
    if (!this.introPoetry) return;
    this.introPoetry.classList.add('hidden');
    this.introPoetry.classList.remove('is-visible', 'is-fading');
    this.poetryToEl.textContent = '';
    this.poetryLinesEl.innerHTML = '';
  }

  _setOpeningPlaying(playing) {
    if (Boolean(this.openingPlaying) === playing) return;
    this.openingPlaying = playing;
    this.onOpeningPlaybackChange?.();
  }

  async playIntroPoetry() {
    if (
      !this.introPoetry || this.experience.mode !== 'TREE' || this.experience.photoFireworks.playing ||
      (this.blessingModal && !this.blessingModal.classList.contains('hidden'))
    ) return;
    this.cancelIntroPoetry();
    this._setOpeningPlaying(true);
    const runId = this.poetryRunId;

    const preloadPromise = this._preloadBlessingFonts(this.blessing);
    const fontReady = await this._waitForBlessingFonts(this.blessing, 2200);
    if (runId !== this.poetryRunId || !this.introPoetry) return;

    this.introPoetry.classList.toggle('poetry-font-ready', fontReady);
    if (!fontReady) {
      preloadPromise.then((ready) => {
        if (
          ready &&
          runId === this.poetryRunId &&
          this.introPoetry &&
          !this.introPoetry.classList.contains('hidden') &&
          !this.introPoetry.classList.contains('is-fading')
        ) {
          this.introPoetry.classList.add('poetry-font-ready');
        }
      });
    }

    const schedule = (fn, delay) => {
      const id = setTimeout(fn, delay);
      this.poetryTimers.push(id);
      return id;
    };

    this.introPoetry.classList.remove('hidden', 'is-fading');
    requestAnimationFrame(() => {
      if (runId === this.poetryRunId) this.introPoetry.classList.add('is-visible');
    });

    // 右侧祝福语逐字打印
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';

    let t = 80;
    let lastCharacterAt = t;
    const toChars = Array.from(this.blessing.to || '');
    if (toChars.length) {
      toChars.forEach((_, i) => {
        schedule(() => {
          this.poetryToEl.textContent = toChars.slice(0, i + 1).join('');
          this.poetryToEl.appendChild(cursor);
        }, t);
        t += 36;
      });
      lastCharacterAt = t - 36;
      t += 160;
    }

    (this.blessing.lines || []).forEach((lineText) => {
      const lineDiv = document.createElement('div');
      lineDiv.className = 'poetry-line';
      this.poetryLinesEl.appendChild(lineDiv);

      const chars = Array.from(lineText);
      if (!chars.length) {
        t += 90;
        return;
      }
      chars.forEach((_, ci) => {
        schedule(() => {
          lineDiv.textContent = chars.slice(0, ci + 1).join('');
          lineDiv.appendChild(cursor);
        }, t);
        t += 38;
      });
      lastCharacterAt = t - 38;
      t += 120;
    });

    // 最后一个字出现后淡出 3 秒，再检查是否有内容可播放。
    schedule(() => {
      cursor.remove();
      this.introPoetry.classList.add('is-fading');
      this.introPoetry.classList.remove('is-visible');
      schedule(async () => {
        this._clearIntroPoetry();
        if (!this._hasCustomBlessing()) {
          const finaleRunId = this.poetryRunId;
          await this.storedPhotosReady;
          if (finaleRunId !== this.poetryRunId) return;
          if (this.experience.mode !== 'TREE' || !this.experience.photoWall.items.some(photo => photo.dataUrl)) {
            this._setOpeningPlaying(false);
            return;
          }
        }
        this.finale.play(this.blessing, () => {
          if (this.experience.mode === 'TREE') this.experience.startPhotoFireworks();
          this._setOpeningPlaying(false);
        });
      }, 3000);
    }, lastCharacterAt);
  }

  playFireworksWithoutPhotos(complete) {
    this.plainFireworksActive = true;
    this.finale.play(this.blessing, complete, { standalone: true });
  }
}
