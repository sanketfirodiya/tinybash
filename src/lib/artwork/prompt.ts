/** Max poster regenerations per event in MVP. */
export const MAX_ARTWORK_GENERATIONS = 5;

/**
 * Build a policy-safe image prompt from a party description.
 * Named franchises become high-level visual traits — never literal characters.
 */
export function buildArtworkPrompt(description: string, childName: string): string {
  const theme = description.trim() || "a joyful kids birthday party";
  const abstracted = abstractCopyrightedThemes(theme);

  return [
    "Create an original children's birthday party invitation illustration.",
    "Soft whimsical storybook style with hand-drawn shapes, gentle watercolor textures, and warm pastel colors.",
    `Celebrating a birthday for a child named ${childName} (do not render any text or letters).`,
    `Visual mood and motifs inspired by: ${abstracted}.`,
    "Use only original characters, animals, toys, and decorative elements.",
    "Do NOT depict any copyrighted characters, logos, brand marks, trademarked mascots, or recognizable franchise designs.",
    "No text, letters, numbers, watermarks, or signatures anywhere in the image.",
    "Square composition, full-bleed festive scene suitable as an invite poster background.",
  ].join(" ");
}

const FRANCHISE_TRAITS: Array<{ pattern: RegExp; replacement: string }> = [
  {
    pattern: /thomas\s*(the)?\s*(tank)?\s*(engine|train)?|thomas\s*&?\s*friends/gi,
    replacement: "friendly blue steam trains, railways, and countryside tracks",
  },
  {
    pattern: /mickey\s*mouse|disney\s*mouse|minnie\s*mouse/gi,
    replacement: "cheerful cartoon mice with round ears, red and yellow balloons, and classic carnival fun",
  },
  {
    pattern: /k-?pop\s*demon\s*hunters?|demon\s*hunters?/gi,
    replacement: "bold colorful stage lights, energetic dance poses, sparkly stars, and neon concert vibes",
  },
  {
    pattern: /paw\s*patrol/gi,
    replacement: "heroic puppies in adventure gear, rescue vehicles, and playful city parks",
  },
  {
    pattern: /bluey/gi,
    replacement: "playful blue and orange puppies, backyard games, and sunny Australian vibes",
  },
  {
    pattern: /frozen|elsa|anna\s*(and|&)\s*elsa/gi,
    replacement: "sparkly ice crystals, winter castles, soft blues and silvers, and snowy magic",
  },
  {
    pattern: /spider-?man|spiderman/gi,
    replacement: "web patterns, city skylines, red and blue accents, and playful superhero energy",
  },
  {
    pattern: /princess(es)?/gi,
    replacement: "fairy-tale castles, tiaras, soft pinks and golds, and enchanted gardens",
  },
  {
    pattern: /dinosaur|dino/gi,
    replacement: "friendly cartoon dinosaurs, prehistoric plants, and adventurous jungle colors",
  },
  {
    pattern: /unicorn/gi,
    replacement: "magical unicorns, rainbows, glittery clouds, and pastel skies",
  },
];

export function abstractCopyrightedThemes(input: string): string {
  let result = input;
  for (const { pattern, replacement } of FRANCHISE_TRAITS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}
