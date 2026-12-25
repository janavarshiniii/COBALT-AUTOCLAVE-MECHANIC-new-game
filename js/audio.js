// Web Audio API procedural sound effects for COBALT AUTOCLAVE MECHANIC
class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration, type = 'sine', volume = 0.12, slideTo = null) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playJump() {
    this.playTone(180, 0.16, 'triangle', 0.12, 420);
  }

  playLand() {
    this.playTone(110, 0.08, 'sine', 0.1, 55);
  }

  playFootstep() {
    this.playTone(85 + Math.random() * 25, 0.035, 'triangle', 0.04, 45);
  }

  playDoorUnlock() {
    this.playTone(320, 0.12, 'square', 0.06, 480);
    setTimeout(() => this.playTone(520, 0.18, 'sine', 0.09, 640), 90);
  }

  playSteam() {
    this.playTone(180, 0.22, 'sawtooth', 0.025, 90);
  }

  playAlarm() {
    this.playTone(620, 0.14, 'square', 0.05, 520);
  }

  playFlashlight() {
    this.playTone(900, 0.04, 'square', 0.05, 600);
  }

  playInteract() {
    this.playTone(440, 0.1, 'sine', 0.12, 660);
    setTimeout(() => this.playTone(660, 0.16, 'triangle', 0.1, 880), 70);
  }

  playPuzzleFail() {
    this.playTone(220, 0.18, 'sawtooth', 0.1, 130);
  }

  playCollect() {
    this.playTone(587, 0.08, 'sine', 0.12);
    setTimeout(() => this.playTone(880, 0.15, 'sine', 0.12), 60);
  }

  playHurt() {
    this.playTone(160, 0.22, 'sawtooth', 0.14, 65);
  }

  playLevelComplete() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.28, 'triangle', 0.13), idx * 95);
    });
  }
}

window.soundManager = new SoundManager();
