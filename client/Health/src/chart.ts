export type Point = { date: Date; value: number };

// Round numbers from at or below the lowest value to at or above the highest one.
export function chartTicks(lowest: number, highest: number) {
  const [low, high] = highest - lowest < 1 ? [lowest - 0.5, highest + 0.5] : [lowest, highest];
  const rough = (high - low) / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((factor) => factor * power).find((size) => size >= rough * 0.999)!;
  const first = Math.floor(low / step + 1e-6);
  const last = Math.ceil(high / step - 1e-6);
  return Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step);
}
