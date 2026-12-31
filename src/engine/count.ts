/** Counts full stands from a stream of hip heights. No pictures come in here, only numbers. */
export type Levels = { seat: number; top: number };
export type Told = { kind: "stand"; n: number; at: number } | { kind: "half"; at: number } | { kind: "lost"; at: number };

/** What most people measure. The seat level is then learned from how this person sits before the first stand: a high seat or a low camera changes it. */
export const USUAL: Levels = { seat: 0.2, top: 1.06 };
/** Shares of the way from seat to full height. */
export const FULL = 0.8, DOWN = 0.38, HALFWAY = 0.5, TRIED = 0.42;
/** A change of side must last this long, so one bad picture can't make a stand. */
const HOLD = 90, GAP = 1200, FIRST = 300, SEAT_HIGHEST = 0.6;

export class Counter {
  n = 0;
  halves = 0;
  /** Where the hips are now: 0 on the seat, 1 at full height. */
  way = 0;
  private up: boolean | null = null;
  private since = 0;
  private peak = 0;
  private last = -1;
  private recent: number[] = [];
  private began = -1;
  private lowest = 0;
  readonly levels: Levels = { ...USUAL };

  /** Someone who is seen on the chair before the clock starts may get up at once. This tells the counter how they sat. `at` must be over 500. */
  seated(at: number, rise: number): this { for (let i = 5; i > 0; i--) this.see(at - i * 90, rise); this.n = 0; return this; }

  /** `at` in milliseconds. `rise` is null when the person can't be seen. */
  see(at: number, rise: number | null): Told | null {
    if (rise === null) {
      if (this.last >= 0 && at - this.last > GAP) { this.last = -1; this.recent = []; this.up = null; this.peak = 0; return { kind: "lost", at }; }
      return null;
    }
    this.last = at;
    this.recent.push(rise); if (this.recent.length > 3) this.recent.shift();
    const mid = [...this.recent].sort((a, b) => a - b)[this.recent.length >> 1];
    if (this.began < 0) { this.began = at; this.lowest = mid; }
    if (this.n === 0 && !this.up) {
      this.lowest = Math.min(this.lowest, mid);
      if (this.lowest < SEAT_HIGHEST + 0.05) this.levels.seat = Math.max(0.05, Math.min(SEAT_HIGHEST, this.lowest));
    }
    const { seat, top } = this.levels;
    this.way = (mid - seat) / (top - seat);
    if (this.up === null) { // The first looks only tell us where they start.
      if (at - this.began < FIRST) return null;
      if (this.way <= DOWN) this.up = false; else if (this.way >= FULL) this.up = true;
      this.since = 0; return null;
    }
    if (!this.up) {
      this.peak = Math.max(this.peak, this.way);
      if (this.way >= FULL) {
        this.since ||= at;
        if (at - this.since >= HOLD) { this.up = true; this.since = 0; this.peak = 0; return { kind: "stand", n: ++this.n, at }; }
      } else {
        this.since = 0;
        if (this.way <= DOWN * 0.7 && this.peak > TRIED) { const tried = this.peak; this.peak = 0; if (tried > HALFWAY) { this.halves++; return { kind: "half", at }; } }
      }
    } else if (this.way <= DOWN) {
      this.since ||= at;
      if (at - this.since >= HOLD) { this.up = false; this.since = 0; this.peak = 0; }
    } else this.since = 0;
    return null;
  }

  /** When time ends, a person who is more than halfway up gets that stand. */
  end(at: number): Told | null {
    if (this.up === false && this.way > HALFWAY) { this.up = true; return { kind: "stand", n: ++this.n, at }; }
    return null;
  }
}

export const SECONDS = 30;
/** The recorded result. Pushing up with the arms makes it 0, as the test's rules say. */
export const result = (count: number, arms: boolean) => (arms ? 0 : count);
