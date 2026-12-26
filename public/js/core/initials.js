const characters = new Intl.Segmenter();

/** First characters of the first and last word: "Dr. Ben Salah" is "DS". */
export function initials(name) {
  const words = name.split(" ").filter(Boolean);
  const chosen = words.length > 1 ? [words[0], words.at(-1)] : words;
  return chosen.map((word) => [...characters.segment(word)][0].segment.toUpperCase()).join("");
}
