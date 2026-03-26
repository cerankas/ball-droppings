export class Audio {
  static ctx:AudioContext|null = null;

  static enabled = false;

  static voices: {[id:symbol]:SynthSound} = {};

  static updateTime = 0;
  
  static setEnabled(state:boolean) {
    this.enabled = state;
    
    if (!this.enabled)
      this.terminateAllVoices();
  }

  static *voiceIDs() {
    for (const id of Reflect.ownKeys(this.voices)) {
      if (typeof(id) != 'symbol') throw Error;
      yield id;
    }
  }

  static canPlay() {
    if (!this.enabled) return false;
    
    if (!this.ctx) this.ctx = new window.AudioContext();
    
    if (!this.ctx) return false;

    return true;
  }
  
  static playHit(speed:number, x=0, y=0) {
    if (!this.canPlay()) return;
    
    playHit(speed, x, y);
  }  
  
  static playSynth(id:symbol, pitch:number, lfo:number, volume:number) {
    if (!this.canPlay()) return;

    if (!this.ctx) return;
    
    if (!(id in this.voices))
      this.voices[id] = new SynthSound();
    
    if (!this.updateTime)
      this.updateTime = this.ctx.currentTime;
    
    this.voices[id].updateTime = this.ctx.currentTime;
    this.voices[id].update(pitch, lfo, volume);
  }

  static terminateUnusedVoices() {
    if (!this.updateTime)
      this.terminateAllVoices();

    for (const id of this.voiceIDs())
      if (this.voices[id].updateTime < this.updateTime)
        this.terminateVoice(id);
    
    this.updateTime = 0;
  }

  static terminateAllVoices() {
    for (const id of this.voiceIDs())
      this.terminateVoice(id);
  }

  static terminateVoice(id:symbol) {
    this.voices[id].terminate();
    delete this.voices[id];
  }
}


function playHit(speed:number, x:number, y:number) {
  if (!Audio.ctx) return;

  const now = Audio.ctx.currentTime;

  const osc = Audio.ctx.createOscillator();
  osc.type = "sine";
  
  const gainNode = Audio.ctx.createGain();
  gainNode.gain.setValueAtTime(0, now);
  
  gainNode.gain.linearRampToValueAtTime(.2 , now + 0.05);
  
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  
  const speedFreq = speed + Math.random();
  osc.frequency.setValueAtTime(300 + speedFreq, now);
  
  const panner = Audio.ctx.createPanner();
  panner.setPosition(x, y, -1);
  
  osc.connect(gainNode);
  gainNode.connect(panner);
  panner.connect(Audio.ctx.destination);
  
  osc.start(now);
  osc.stop(now + 0.2);
  
  osc.onended = () => {
    osc.disconnect();
    gainNode.disconnect();
    panner.disconnect();
  };
}


class SynthSound {
  osc:OscillatorNode;
  gainNode:GainNode;
  lfo:OscillatorNode;
  lfoGain:GainNode;
  updateTime = 0;

  constructor() {
    if (!Audio.ctx) throw Error;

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
  
  update(pitch:number, lfo:number, volume:number) {
    if (!Audio.ctx) throw Error;
    const now = Audio.ctx.currentTime;
    this.osc.frequency.exponentialRampToValueAtTime(Math.max(20, pitch), now + 0.05);
    this.lfo.frequency.exponentialRampToValueAtTime(Math.max(20, lfo), now + 0.05);
    this.gainNode.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, volume)) * .5, now + 0.05);
  }
  
  terminate() {
    this.osc.disconnect();
    this.lfo.disconnect();
    this.gainNode.disconnect();
  }
}