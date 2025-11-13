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
