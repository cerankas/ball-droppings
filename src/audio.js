export class Audio {
  static ctx = null;

  static muted = false;
  static paused = true;
  
  static setMuted(state) {
    this.muted = state;
    this.updateState();
  }
    
  static setPaused(state) {
    this.paused = state;
    this.updateState();
  }

  static updateState() {
    if (document.hidden || this.muted || this.paused)
      this.ctx?.suspend();
    else
      this.ctx?.resume();
  }

  static ensureInitialized() {
    if (this.ctx) return;
    this.ctx = new window.AudioContext();
    document.addEventListener("visibilitychange", this.updateState.bind(this));
  }
  
  static hitSound(speed, x=0, y=0) {
    if (this.muted || this.paused) return;

    this.ensureInitialized();
    
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    
    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0, now);
    
    gainNode.gain.linearRampToValueAtTime(.2 , now + 0.05);
    
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    
    const speedFreq = speed + Math.random();
    osc.frequency.setValueAtTime(300 + speedFreq, now);
    
    const panner = this.ctx.createPanner();
    panner.setPosition(x, y, -1);
    
    osc.connect(gainNode);
    gainNode.connect(panner);
    panner.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.2);
    
    osc.onended = () => {
      osc.disconnect();
      gainNode.disconnect();
      panner.disconnect();
    };
  }  

  static makeSynth() {
    return new SynthSound();
  }
}


class SynthSound {
  constructor() {
    Audio.ensureInitialized();
    
    this.osc = Audio.ctx.createOscillator();
    this.osc.type = "sine";
    
    this.gainNode = Audio.ctx.createGain();
    this.gainNode.gain.value = 0;
    
    this.lfo = Audio.ctx.createOscillator();
    this.lfo.type = "sine";
    this.lfo.frequency.value = 20;
    
    this.lfoGain = Audio.ctx.createGain();
    this.lfoGain.gain.value = 100;
    
    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.osc.frequency);
    
    this.osc.connect(this.gainNode);
    this.gainNode.connect(Audio.ctx.destination);
    
    this.osc.start();
    this.lfo.start();
    
  }
  
  update(pitch, lfo, volume) {
    const now = Audio.ctx.currentTime;
    this.osc.frequency.exponentialRampToValueAtTime(Math.max(20, pitch), now + 0.05);
    this.lfo.frequency.exponentialRampToValueAtTime(Math.max(20, lfo), now + 0.05);
    this.gainNode.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, volume)) * .5, now + 0.05);
  }
  
  end() {
    this.osc.disconnect();
    this.lfo.disconnect();
    this.gainNode.disconnect();
  }
}