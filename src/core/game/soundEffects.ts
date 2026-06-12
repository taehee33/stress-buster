import { Howl } from "howler";

type SoundName = "impact" | "slice" | "throw" | "saw" | "gnaw" | "complete";

const SAMPLE_RATE = 22050;
const sounds = new Map<SoundName, Howl>();

const clampSample = (sample: number) => Math.max(-1, Math.min(1, sample));

function wavDataUrl(samples: Float32Array) {
  const bytesPerSample = 2;
  const blockAlign = bytesPerSample;
  const byteRate = SAMPLE_RATE * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeText = (offset: number, text: string) => {
    for (let index = 0; index < text.length; index += 1) {
      view.setUint8(offset + index, text.charCodeAt(index));
    }
  };

  writeText(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeText(8, "WAVE");
  writeText(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeText(36, "data");
  view.setUint32(40, dataSize, true);

  let writeOffset = 44;
  for (const sample of samples) {
    view.setInt16(writeOffset, clampSample(sample) * 0x7fff, true);
    writeOffset += 2;
  }

  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return `data:audio/wav;base64,${btoa(binary)}`;
}

function makeSound(name: SoundName) {
  const duration =
    name === "complete"
      ? 0.68
      : name === "gnaw"
      ? 0.08
      : name === "saw"
      ? 0.24
      : name === "throw"
      ? 0.34
      : name === "slice"
      ? 0.18
      : 0.14;
  const samples = new Float32Array(Math.floor(SAMPLE_RATE * duration));

  for (let index = 0; index < samples.length; index += 1) {
    const t = index / SAMPLE_RATE;
    const progress = t / duration;
    const envelope = Math.pow(1 - progress, name === "slice" ? 1.6 : name === "gnaw" ? 3.0 : 2.4);

    if (name === "complete") {
      const chime =
        Math.sin(t * 523.25 * Math.PI * 2) * 0.34 +
        Math.sin(t * 659.25 * Math.PI * 2) * 0.26 +
        Math.sin(t * 783.99 * Math.PI * 2) * 0.22;
      const sparkle = Math.sin(t * (1160 + progress * 720) * Math.PI * 2) * 0.12;
      samples[index] = (chime + sparkle) * Math.pow(1 - progress, 1.15) * 0.55;
    } else if (name === "saw") {
      const freq = 135 + Math.sin(t * 18 * Math.PI * 2) * 15;
      const sawWave = 2 * ((t * freq) - Math.floor(t * freq + 0.5));
      const buzz = Math.sin(t * 310 * Math.PI * 2) * 0.28;
      const noise = (Math.random() * 2 - 1) * 0.26;
      samples[index] = (sawWave * 0.42 + buzz + noise * Math.pow(1 - progress, 0.8)) * envelope * 0.38;
    } else if (name === "gnaw") {
      const snap = Math.sin(t * 2200 * Math.PI * 2) * Math.pow(1 - progress, 10);
      const crackle = (Math.random() * 2 - 1) * Math.pow(1 - progress, 3) * 0.72;
      samples[index] = (snap * 0.35 + crackle * 0.65) * envelope * 0.45;
    } else if (name === "slice") {
      const sweep = 520 + progress * 920;
      samples[index] = Math.sin(t * sweep * Math.PI * 2) * envelope * 0.32;
    } else if (name === "throw") {
      const wobble = Math.sin(t * 86 * Math.PI * 2) + Math.sin(t * 132 * Math.PI * 2);
      samples[index] = wobble * envelope * 0.2;
    } else {
      const thump = Math.sin(t * 92 * Math.PI * 2);
      const click = (Math.random() * 2 - 1) * Math.pow(1 - progress, 6);
      samples[index] = (thump * 0.34 + click * 0.18) * envelope;
    }
  }

  return new Howl({
    src: [wavDataUrl(samples)],
    volume:
      name === "complete"
        ? 0.46
        : name === "slice"
        ? 0.22
        : name === "saw"
        ? 0.36
        : name === "gnaw"
        ? 0.42
        : 0.34,
  });
}


export function playSound(name: SoundName) {
  const sound = sounds.get(name) ?? makeSound(name);
  sounds.set(name, sound);
  sound.stop();
  sound.play();
}
