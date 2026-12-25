// Local firework effects only. Playback is opt-in on every page load.
export class SoundEngine {
  isPlaying = false;
  active = new Set();

  setOnChange(callback) {
    this.onChange = callback;
  }

  toggle() {
    this.isPlaying = !this.isPlaying;
    if (this.isPlaying) this.playFireworkEvent('launch');
    else this.stop();
    this.onChange?.();
  }

  stop() {
    for (const audio of this.active) audio.pause();
    this.active.clear();
  }

  playFireworkEvent(type, { big = false } = {}) {
    if (!this.isPlaying || document.hidden || this.active.size >= 6) return;
    const samples = type === 'launch' ? ['lift1', 'lift2', 'lift3']
      : type === 'burst' ? (big ? ['burst1', 'burst2'] : ['burst-sm-1', 'burst-sm-2'])
      : [];
    if (!samples.length) return;
    const name = samples[Math.floor(Math.random() * samples.length)];
    const audio = new Audio('./audio/fireworks/' + name + '.mp3');
    audio.volume = type === 'launch' ? 0.13 : 0.22;
    this.active.add(audio);
    const release = () => this.active.delete(audio);
    audio.addEventListener('ended', release, { once: true });
    audio.play().catch(release);
  }
}
