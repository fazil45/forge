const adjectives = [
  "swift",
  "calm",
  "bright",
  "bold",
  "quiet",
  "lucky",
  "gentle",
  "brave",
];
const nouns = [
  "otter",
  "falcon",
  "maple",
  "comet",
  "harbor",
  "lantern",
  "willow",
  "ember",
];
const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];

export const randomName = () =>
  `${pick(adjectives)}-${pick(nouns)}-${Math.floor(Math.random() * 90) + 10}`;
