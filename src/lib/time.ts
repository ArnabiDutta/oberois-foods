// All ordering time logic runs in India time (Asia/Kolkata, UTC+5:30, no DST),
// whatever timezone the customer's phone is in.
import business from "@data/business.json";
import config from "@data/pricing.config.json";

const IST_OFFSET_MIN = 330;
export const LEAD_HOURS = 24; // owner decision: no same-day / within-24-hour orders
const CLOSED_WEEKDAY = business.hours.closed_weekday; // 2 = Tuesday
const [OPEN_H, OPEN_M] = business.hours.open.split(":").map(Number);
const [CLOSE_H, CLOSE_M] = business.hours.close.split(":").map(Number);
const LAST_SLOT_BEFORE_CLOSE_MIN = 30; // ASSUMPTION A-R5: last delivery slot starts 30 min before closing
const FIRST_SLOT_AFTER_OPEN_MIN = 30; // ASSUMPTION A-R5: first slot 30 min after opening
const PEAK = new Set<string>(config.peak_dates.dates);

/** Wall-clock parts of an instant in IST. */
export function istParts(ms: number) {
  const d = new Date(ms + IST_OFFSET_MIN * 60_000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), day: d.getUTCDate(), wd: d.getUTCDay(), h: d.getUTCHours(), min: d.getUTCMinutes() };
}
/** Instant for an IST wall-clock time. */
export const istToMs = (y: number, m: number, day: number, h: number, min: number) =>
  Date.UTC(y, m, day, h, min) - IST_OFFSET_MIN * 60_000;

export const dateKey = (y: number, m: number, day: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

export type Slot = { ms: number; label: string; ok: boolean };
export type Day = { key: string; y: number; m: number; day: number; wd: number; closed: boolean; peak: boolean; slots: Slot[]; available: boolean; reason?: string };

const fmt = (h: number, m: number) => {
  const ap = h >= 12 ? "PM" : "AM";
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2, "0")} ${ap}`;
};

export function buildDays(nowMs: number, count = 21): Day[] {
  const earliest = nowMs + LEAD_HOURS * 3600_000;
  const t = istParts(nowMs);
  const days: Day[] = [];
  for (let i = 0; i < count; i++) {
    const p = istParts(istToMs(t.y, t.m, t.day + i, 12, 0));
    const closed = p.wd === CLOSED_WEEKDAY;
    const slots: Slot[] = [];
    const start = OPEN_H * 60 + OPEN_M + FIRST_SLOT_AFTER_OPEN_MIN;
    const end = CLOSE_H * 60 + CLOSE_M - LAST_SLOT_BEFORE_CLOSE_MIN;
    for (let mins = start; mins <= end; mins += 30) {
      const ms = istToMs(p.y, p.m, p.day, Math.floor(mins / 60), mins % 60);
      slots.push({ ms, label: fmt(Math.floor(mins / 60), mins % 60), ok: !closed && ms >= earliest });
    }
    const available = slots.some((s) => s.ok);
    const key = dateKey(p.y, p.m, p.day);
    days.push({
      key, y: p.y, m: p.m, day: p.day, wd: p.wd, closed, peak: PEAK.has(key), slots, available,
      reason: closed ? "Closed on Tuesdays" : !available ? (i === 0 ? "Needs 24 h notice" : "Needs 24 h notice") : undefined,
    });
  }
  return days;
}

export const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function slotLabel(ms: number) {
  const p = istParts(ms);
  return `${WD[p.wd]} ${p.day} ${MONTHS[p.m]}, ${fmt(p.h, p.min)}`;
}

export const isSlotValid = (ms: number | null, nowMs = Date.now()) => {
  if (!ms) return false;
  const p = istParts(ms);
  return ms >= nowMs + LEAD_HOURS * 3600_000 && p.wd !== CLOSED_WEEKDAY;
};

/** Live open/closed status for the header pill. */
export function storeStatus(nowMs: number) {
  const p = istParts(nowMs);
  const mins = p.h * 60 + p.min;
  const open = OPEN_H * 60 + OPEN_M, close = CLOSE_H * 60 + CLOSE_M;
  if (p.wd === CLOSED_WEEKDAY) return { open: false, text: "Closed today · back Wed 12 PM" };
  if (mins < open) return { open: false, text: "Opens 12 PM today" };
  if (mins >= close) return { open: false, text: p.wd + 1 === CLOSED_WEEKDAY ? "Closed · Tue off" : "Opens 12 PM tomorrow" };
  if (close - mins <= 30) return { open: true, text: "Closing soon · 11:30 PM" };
  return { open: true, text: "Open now · till 11:30 PM" };
}
