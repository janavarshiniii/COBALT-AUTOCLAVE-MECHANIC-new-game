// Immersive Web Audio API Engine for COBALT AUTOCLAVE MECHANIC
class SoundManager {
  constructor() {
    this.ctx = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.muted = false;
    this.sfxVolume = 0.8;
    this.musicVolume = 0.55;
    this.lastPlayed = {};
    this.musicTimer = null;
    this.ambienceTimer = null;
    this.trackMode = 'menu'; // menu, normal, intense, final
    this.stepIdx = 0;

    this.loadSettings();
  }

  loadSettings() {
    try {
      const s = JSON.parse(localStorage.getItem('cobalt_audio_settings') || '{}');
      if (typeof s.sfxVolume === 'number') this.sfxVolume = s.sfxVolume;
      if (typeof s.musicVolume === 'number') this.musicVolume = s.musicVolume;
      if (typeof s.muted === 'boolean') this.muted = s.muted;
    } catch (e) {}
  }

  saveSettings() {
    try {
      localStorage.setItem(
        'cobalt_audio_settings',
        JSON.stringify({ sfxVolume: this.sfxVolume, musicVolume: this.musicVolume, muted: this.muted })
      );
    } catch (e) {}
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain.connect(this.ctx.destination);
      this.musicGain.connect(this.ctx.destination);
      this.applyVolumes();
      this.startAmbience();
      this.startMusicLoop();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  applyVolumes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.sfxGain.gain.setTargetAtTime(this.muted ? 0 : this.sfxVolume, now, 0.04);
    this.musicGain.gain.setTargetAtTime(this.muted ? 0 : this.musicVolume * 0.32, now, 0.08);
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
    this.applyVolumes();
    this.saveSettings();
  }

  setMusicVolume(val) {
    this.musicVolume = Math.max(0, Math.min(1, val));
    this.applyVolumes();
    this.saveSettings();
  }

  toggleMute() {
    this.muted = !this.muted;
    this.applyVolumes();
    this.saveSettings();
    return this.muted;
  }

  setTrackMode(mode) {
    this.trackMode = mode;
  }

  canPlay(id, cooldownMs = 65) {
    const now = performance.now();
    if (this.lastPlayed[id] && now - this.lastPlayed[id] < cooldownMs) return false;
    this.lastPlayed[id] = now;
    return true;
  }

  playTone(freq, duration, type = 'sine', volume = 0.14, slideTo = null, bus = 'sfx') {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(bus === 'music' ? this.musicGain : this.sfxGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  startAmbience() {
    if (this.ambienceTimer) return;
    // Low subterranean drone
    const drone = this.ctx.createOscillator();
    const droneFilter = this.ctx.createBiquadFilter();
    const droneGain = this.ctx.createGain();
    drone.type = 'sawtooth';
    drone.frequency.value = 46;
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 110;
    droneGain.gain.value = 0.16;
    drone.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(this.musicGain);
    drone.start();

    // Occasional water drips & subtle mine rumble
    this.ambienceTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const r = Math.random();
      if (r < 0.35) {
        // Water drip
        this.playTone(950 + Math.random() * 450, 0.08, 'sine', 0.06, 420, 'music');
      } else if (r > 0.88) {
        // Distant mine rumble
        this.playTone(58, 0.9, 'triangle', 0.14, 38, 'music');
      }
    }, 2400);
  }

  startMusicLoop() {
    if (this.musicTimer) return;
    const patterns = {
      menu:    [110, 0, 130.81, 0, 146.83, 0, 130.81, 0],
      normal:  [110, 110, 146.83, 0, 130.81, 0, 164.81, 146.83],
      intense: [110, 130.81, 110, 164.81, 123.47, 146.83, 130.81, 164.81],
      final:   [146.83, 174.61, 220, 174.61, 164.81, 196, 220, 261.63]
    };

    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const notes = patterns[this.trackMode] || patterns.normal;
      const n = notes[this.stepIdx % notes.length];
      this.stepIdx++;
      if (n > 0) {
        const type = this.trackMode === 'final' ? 'triangle' : 'sine';
        const dur = this.trackMode === 'final' ? 0.24 : 0.36;
        this.playTone(n, dur, type, 0.22, null, 'music');
      }
    }, 380);
  }

  // --- PLAYER & WORLD SFX ---
  playFootstep() {
    if (!this.canPlay('step', 120)) return;
    this.playTone(85 + Math.random() * 25, 0.04, 'triangle', 0.08, 45);
  }

  playJump() {
    if (!this.canPlay('jump', 80)) return;
    this.playTone(180, 0.16, 'triangle', 0.16, 420);
  }

  playLand() {
    if (!this.canPlay('land', 80)) return;
    this.playTone(115, 0.09, 'sine', 0.14, 52);
  }

  playCollect() {
    if (!this.canPlay('collect', 50)) return;
    this.playTone(587, 0.08, 'sine', 0.15);
    setTimeout(() => this.playTone(880, 0.14, 'sine', 0.15), 55);
  }

  playInteract() {
    if (!this.canPlay('interact', 90)) return;
    this.playTone(440, 0.1, 'sine', 0.15, 660);
    setTimeout(() => this.playTone(660, 0.16, 'triangle', 0.14, 880), 70);
  }

  playDoorUnlock() {
    if (!this.canPlay('door', 120)) return;
    this.playTone(320, 0.12, 'square', 0.09, 480);
    setTimeout(() => this.playTone(520, 0.18, 'sine', 0.12, 640), 90);
  }

  playSteam() {
    if (!this.canPlay('steam', 180)) return;
    this.playTone(190, 0.22, 'sawtooth', 0.045, 95);
  }

  playAlarm() {
    if (!this.canPlay('alarm', 350)) return;
    this.playTone(620, 0.14, 'square', 0.07, 520);
  }

  playPuzzleFail() {
    if (!this.canPlay('fail', 140)) return;
    this.playTone(220, 0.18, 'sawtooth', 0.12, 130);
  }

  playHurt() {
    if (!this.canPlay('hurt', 160)) return;
    this.playTone(160, 0.22, 'sawtooth', 0.18, 65);
  }

  playGameOver() {
    [330, 261.63, 196, 146.83].forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.28, 'sawtooth', 0.12), idx * 120);
    });
  }

  playLevelComplete() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.28, 'triangle', 0.16), idx * 95);
    });
  }
}

window.soundManager = new SoundManager();
