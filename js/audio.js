class GameAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }

  tone(frequency, duration = 0.08, volume = 0.025, type = "sine") {
    if (this.muted) return;
    this.ensure();
    if (!this.ctx) return;
    const oscillator = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(this.ctx.destination);
    oscillator.start();
    oscillator.stop(this.ctx.currentTime + duration);
  }

  interact() {
    this.tone(520, 0.08, 0.035, "triangle");
  }

  success() {
    this.tone(660, 0.12, 0.035, "sine");
    setTimeout(() => this.tone(880, 0.16, 0.035, "sine"), 100);
  }

  damage() {
    this.tone(95, 0.18, 0.05, "sawtooth");
  }

  machine() {
    this.tone(180, 0.22, 0.035, "square");
    setTimeout(() => this.tone(240, 0.18, 0.025, "triangle"), 120);
  }

  warning() {
    this.tone(280, 0.12, 0.04, "square");
  }

  footstep() {
    this.tone(70, 0.035, 0.012, "triangle");
  }

  complete() {
    [520, 660, 880].forEach((frequency, index) =>
      setTimeout(() => this.tone(frequency, 0.18, 0.04, "sine"), index * 130));
  }

  toggle() {
    this.muted = !this.muted;
    return this.muted;
  }
}

