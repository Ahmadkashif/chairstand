export type Sound = "voice" | "beep" | "off";
let ears: AudioContext | null = null;

/** A voice that lives on this device. Voices from the network send the words to another company, so they are never used. */
export function voice(): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === "undefined") return null;
  const own = speechSynthesis.getVoices().filter((v) => v.localService && v.lang.toLowerCase().startsWith("en"));
  return own.find((v) => v.lang === "en-US") ?? own[0] ?? null;
}
/** Call from a click, or the browser keeps the sound off. */
export function wake() { try { ears ??= new AudioContext(); void ears.resume(); } catch { /* no sound on this device */ } if (typeof speechSynthesis !== "undefined") speechSynthesis.getVoices(); }
function beep(hz: number, ms: number) {
  if (!ears) return;
  const o = ears.createOscillator(), g = ears.createGain(), t = ears.currentTime;
  o.frequency.value = hz; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.01); g.gain.setValueAtTime(0.5, t + ms / 1000 - 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  o.connect(g).connect(ears.destination); o.start(t); o.stop(t + ms / 1000);
}
export function tell(sound: Sound, words: string, kind: "count" | "go" | "stop" = "count") {
  if (sound === "off") return;
  const v = sound === "voice" ? voice() : null;
  if (!v) return beep(kind === "count" ? 880 : 520, kind === "count" ? 90 : 500);
  // A late number is worse than none, so the newest word wins.
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(words); u.voice = v; u.lang = v.lang; u.rate = 1.15; speechSynthesis.speak(u);
}
