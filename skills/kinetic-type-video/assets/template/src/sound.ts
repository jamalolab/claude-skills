// Sound effects: [start second, file name without .wav, volume].
// Files live in public/<config.audio.sfxDir>/. Keep volumes between 0.10 and 0.34.
// Empty by default so the project renders before any sound exists.
export type SfxCue = [number, string, number];

export const SFX: SfxCue[] = [
  // [0.15, "impact", 0.25],
  // [1.38, "swish", 0.14],
];
