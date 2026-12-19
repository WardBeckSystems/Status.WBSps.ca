/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M526 CHANNEL STATUS: the display module of the archive (MODULES.COMPUTERS.M526, 1987): a black glass with the numbers
 * printed on it, each lit from behind. CHANNEL 48 … 1 down the left; SPARE, AUX, MSTR, SUB and MIX BUS down the right.
 *
 * Why: the user asked for it (user, 2026-12-19: "I would like a channel status module called an M526 it is in the
 * archive. It should light up like lights when the channel in the bank is muted and assigned").
 * - A channel's number lights when the channel is assigned (to MASTER 1 or 2, or to a SUB): white while it is on, red
 *   while it is muted (CH ON off). Not assigned: dark.
 * - The right column says the same of the buses, for the 48 channels on the glass: AUX 1 … 4 lit when a channel that is
 *   on sends to it; MSTR 1M / 2M when a channel is assigned to MASTER 1 / 2 (1S / 2S: a stereo channel); SUB n when a
 *   channel is assigned to it, red while sub-group n is muted; MIX BUS n when a channel is on GCA n. SPARE and AUX 5 … 8
 *   are dark, as on the console of the archive.
 * - The glass shows the 48 channels of the bank that the bucket shows (1-48, 49-96, 97-128).
 *
 * Read only: the module has no key. Used by: Faders.WBSps.ca/web/index.ts (in the place before each CHANNELS module).
 * Style: m526.css.
 */

import { faders, CHANNELS } from '../../Faders.WBSps.ca/web/faders';

/** The channels on the glass. */
export const GLASS = 48;

/** One lit number: its text, its row from the top (0: the heading row), and its state. */
type Cell = { t: string; row: number; lit?: 'on' | 'mute'; head?: boolean; why?: string };

/** Escapes text for HTML. */
const esc = (v: unknown): string => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** The row of glass position `r` (48 at the top, 1 at the foot): the heading is row 0. */
const rowOf = (r: number): number => GLASS + 1 - r;

/** Gives the first channel on the glass for a bucket that starts at channel `first`. */
export const glassStart = (first: number): number => Math.floor((first - 1) / GLASS) * GLASS + 1;

/** Gives the M526 for the bucket whose first channel is `first`. */
export function m526Html(first: number): string {
  const from = glassStart(first), to = Math.min(from + GLASS - 1, CHANNELS);
  const on = faders.online;
  const chans = on ? Array.from({ length: to - from + 1 }, (_, i) => faders.ch(from + i)) : [];
  const assigned = (c: (typeof chans)[number]) => c.m1 || c.m2 || c.subs.some(Boolean);
  const left: Cell[] = [{ t: 'CHANNEL', row: 0, head: true }];
  for (let r = GLASS; r >= 1; r--) {
    const n = from + r - 1;
    if (n > CHANNELS) continue;
    const c = on ? faders.ch(n) : null;
    const dest = c ? [c.m1 && 'M1', c.m2 && 'M2', ...c.subs.map((s, i) => s && `SUB ${i + 1}`)].filter(Boolean).join(' ') : '';
    const lit = c && assigned(c) ? (c.on ? 'on' : 'mute') : undefined;
    const name = c?.label ? ` ${c.label}` : '';
    left.push({ t: String(n), row: rowOf(r), lit, why: c ? `CH ${n}${name}: ${dest ? `to ${dest}` : 'not assigned'}${c.on ? '' : ', MUTED'}` : `CH ${n}` });
  }
  const any = (f: (c: (typeof chans)[number]) => boolean) => chans.some(f);
  const right: Cell[] = [{ t: 'SPARE', row: 0, head: true }];
  [4, 3, 2, 1].forEach((s, i) => right.push({ t: String(s), row: rowOf(48 - i), why: `SPARE ${s}` }));
  right.push({ t: 'AUX', row: rowOf(41), head: true });
  for (let a = 8; a >= 1; a--) {
    const lit = a <= 4 && any((c) => c.on && !!c.aux[a - 1]?.on && c.aux[a - 1]!.level_db > -60) ? 'on' : undefined;
    right.push({ t: String(a), row: rowOf(32 + a), lit, why: a <= 4 ? `AUX ${a}${lit ? ': a channel sends to it' : ''}` : `AUX ${a}: none on this console` });
  }
  right.push({ t: 'MSTR', row: rowOf(29), head: true });
  ([['2S', 2, true], ['2M', 2, false], ['1S', 1, true], ['1M', 1, false]] as const).forEach(([t, m, st], i) => {
    const lit = any((c) => (m === 1 ? c.m1 : c.m2) && (!st || c.stereo)) ? 'on' : undefined;
    right.push({ t, row: rowOf(28 - i), lit, why: `MASTER ${m}${st ? ', a stereo channel' : ''}${lit ? ': assigned' : ''}` });
  });
  right.push({ t: 'SUB', row: rowOf(20), head: true });
  for (let s = 8; s >= 1; s--) {
    const used = any((c) => !!c.subs[s - 1]);
    const lit = used ? (on && !faders.group(s).on ? 'mute' : 'on') : undefined;
    right.push({ t: String(s), row: rowOf(11 + s), lit, why: `SUB ${s}${used ? ': assigned' : ''}${lit === 'mute' ? ', MUTED' : ''}` });
  }
  right.push({ t: 'MIX BUS', row: rowOf(9), head: true });
  for (let g = 8; g >= 1; g--) {
    const lit = any((c) => c.gca === g) ? 'on' : undefined;
    right.push({ t: String(g), row: rowOf(g), lit, why: `MIX BUS ${g} (GCA ${g})${lit ? ': channels on it' : ''}` });
  }
  const cell = (c: Cell, col: 1 | 2) => `<span class="m526-n${c.head ? ' m526-h' : ''}${c.lit ? ` m526-${c.lit}` : ''}" style="grid-area:${c.row + 1}/${col}"${c.why ? ` title="${esc(c.why)}"` : ''}>${esc(c.t)}</span>`;
  const title = on ? `M526 CHANNEL STATUS: channels ${from}-${to}. Lit: assigned (white on, red muted)` : 'M526 CHANNEL STATUS: needs the Ward-Beck Audio Tap';
  return `<section class="wbs-mod m526-mod" data-m526="${from}" aria-label="${esc(title)}" title="${esc(title)}">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span>M526</span></div>
    <div class="m526-glass notranslate">${left.map((c) => cell(c, 1)).join('')}${right.map((c) => cell(c, 2)).join('')}</div>
    <div class="wbs-mod-does">CHANNEL STATUS</div>
  </section>`;
}
