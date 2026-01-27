export const audioMute = { state: false };

let audioCtx = null;

document.addEventListener("visibilitychange", () => { if (document.hidden) audioCtx?.suspend(); else audioCtx?.resume(); });


export function hitSound(speed, x=0, y=0) {
  if (audioMute.state) return;

  if (audioCtx == null) audioCtx = new window.AudioContext();

  const now = audioCtx.currentTime;

  const osc = audioCtx.createOscillator();
  osc.type = "sine";

  const gainNode = audioCtx.createGain();
  gainNode.gain.setValueAtTime(0, now);

  gainNode.gain.linearRampToValueAtTime(.2 , now + 0.05);

  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  const speedFreq = speed + Math.random();
  osc.frequency.setValueAtTime(300 + speedFreq, now);

  const panner = audioCtx.createPanner();
  panner.setPosition(x, y, -1);

  osc.connect(gainNode);
  gainNode.connect(panner);
  panner.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + 0.2);

  osc.onended = () => {
    osc.disconnect();
    gainNode.disconnect();
    panner.disconnect();
  };
}


export class SynthSound {
  constructor() {
    if (audioCtx ==  null) audioCtx = new window.AudioContext();

    this.osc = audioCtx.createOscillator();
    this.osc.type = "sine";

    this.gainNode = audioCtx.createGain();
    this.gainNode.gain.value = 0;

    this.lfo = audioCtx.createOscillator();
    this.lfo.type = "sine";
    this.lfo.frequency.value = 20;

    this.lfoGain = audioCtx.createGain();
    this.lfoGain.gain.value = 100;

    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.osc.frequency);

    this.osc.connect(this.gainNode);
    this.gainNode.connect(audioCtx.destination);

    this.osc.start();
    this.lfo.start();

  }

  update(pitch, lfo, volume) {
    const now = audioCtx.currentTime;
    this.osc.frequency.exponentialRampToValueAtTime(Math.max(20, pitch), now + 0.05);
    this.lfo.frequency.exponentialRampToValueAtTime(Math.max(20, lfo), now + 0.05);
    this.gainNode.gain.linearRampToValueAtTime(audioMute.state ? 0 : Math.max(0, Math.min(1, volume)) * .5, now + 0.05);
  }

  end() {
    this.osc.disconnect();
    this.lfo.disconnect();
    this.gainNode.disconnect();
  };
}