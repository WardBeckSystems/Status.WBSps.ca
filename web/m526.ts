/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M526 CHANNEL STATUS: the display module of the archive (MODULES.COMPUTERS.M526, 1987): a black glass with the numbers
 * printed on it, each lit from behind. `CHANNEL` 48 … 1 down the left; `SPARE`, `AUX`, `MSTR`, `SUB` and `MIX BUS` down the
 * right.
 *
 * Why: the user asked for it (user, 2026-12-19: "I would like a channel status module called an M526 it is in the
 * archive. It should light up like lights when the channel in the bank is muted and assigned").
 * - A channel's number lights when the channel is assigned (to MASTER 1 or 2, or to a SUB): white while it is on, red
 *   while it is muted (`CH ON` off). Not assigned: dark.
 * - The right column says the same of the buses, for the 48 channels on the glass: `AUX 1` … `4` lit when a channel
 *   that is on sends to it; `MSTR 1M` / `2M` when a channel is assigned to MASTER 1 / 2 (`1S` / `2S`: a stereo channel);
 *   `SUB` number when a channel is assigned to it, red while that sub-group is muted; `MIX BUS` number when a channel is
 *   on GCA (Group Control Amplifier) of that number. `SPARE` and `AUX 5` … `8` are dark, as on the console of the archive.
 * - The glass shows the 48 channels of the bank that the bucket shows (1-48, 49-96, 97-128).
 *
 * - A channel number is a key to its path read from the SDP (Session Description Protocol) texts (user, 2026-12-20: "clicking a single digit should bring up that channel in a bucket by
 *   itself", "so selecting 1. open up the WHOLE signal path based on the SDP"): it opens `CH PATH`, that channel's whole
 *   signal path (src/views/channel-path-view.ts), through the event 'xtm-channel-path' (src/app/lower-unit-switcher.ts).
 *
 * The module has no other key. Used by: Faders.WBSps.ca/web/index.ts (in the place before each CHANNELS module).
 * Style: m526.css.
 */

import { faders, CHANNELS } from '../../Faders.WBSps.ca/web/faders';

/** The channels on the glass. */
export const GLASS = 48;

/** One lit number: its text `t` (kept short, held: launch size), its row from the top (0: the heading row), and its state. */
type Cell = { t: string; row: number; lit?: 'on' | 'mute'; head?: boolean; why?: string; channel?: number };

/** Escapes text for HTML (HyperText Markup Language). */
const escapeHtml = (text: unknown): string => String(text ?? '').replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[character]!));

/** The row of glass position `position` (48 at the top, 1 at the foot): the heading is row 0. */
const rowOf = (position: number): number => GLASS + 1 - position;

/** Gives the first channel on the glass for a bucket that starts at channel `first`. */
export const glassStart = (first: number): number => Math.floor((first - 1) / GLASS) * GLASS + 1;

/** Gives the M526 for the bucket whose first channel is `first`. */
export function m526Html(first: number): string {
  const from = glassStart(first), to = Math.min(from + GLASS - 1, CHANNELS);
  const on = faders.online;
  const channels = on ? Array.from({ length: to - from + 1 }, (_, channelIndex) => faders.ch(from + channelIndex)) : [];
  const assigned = (channel: (typeof channels)[number]) => channel.m1 || channel.m2 || channel.subs.some(Boolean);
  const left: Cell[] = [{ t: 'CHANNEL', row: 0, head: true }];
  for (let position = GLASS; position >= 1; position--) {
    const channelNumber = from + position - 1;
    if (channelNumber > CHANNELS) continue;
    const channel = on ? faders.ch(channelNumber) : null;
    const destination = channel ? [channel.m1 && 'M1', channel.m2 && 'M2', ...channel.subs.map((sub, subIndex) => sub && `SUB ${subIndex + 1}`)].filter(Boolean).join(' ') : '';
    const lit = channel && assigned(channel) ? (channel.on ? 'on' : 'mute') : undefined;
    const name = channel?.label ? ` ${channel.label}` : '';
    left.push({ t: String(channelNumber), row: rowOf(position), lit, channel: channelNumber, why: `${channel ? `CH ${channelNumber}${name}: ${destination ? `to ${destination}` : 'not assigned'}${channel.on ? '' : ', MUTED'}` : `CH ${channelNumber}`}. Click: its whole signal path (CH PATH)` });
  }
  const any = (test: (channel: (typeof channels)[number]) => boolean) => channels.some(test);
  const right: Cell[] = [{ t: 'SPARE', row: 0, head: true }];
  [4, 3, 2, 1].forEach((spare, spareIndex) => right.push({ t: String(spare), row: rowOf(48 - spareIndex), why: `SPARE ${spare}` }));
  right.push({ t: 'AUX', row: rowOf(41), head: true });
  for (let auxiliary = 8; auxiliary >= 1; auxiliary--) {
    const lit = auxiliary <= 4 && any((channel) => channel.on && !!channel.aux[auxiliary - 1]?.on && channel.aux[auxiliary - 1]!.level_db > -60) ? 'on' : undefined;
    right.push({ t: String(auxiliary), row: rowOf(32 + auxiliary), lit, why: auxiliary <= 4 ? `AUX ${auxiliary}${lit ? ': a channel sends to it' : ''}` : `AUX ${auxiliary}: none on this console` });
  }
  right.push({ t: 'MSTR', row: rowOf(29), head: true });
  ([['2S', 2, true], ['2M', 2, false], ['1S', 1, true], ['1M', 1, false]] as const).forEach(([text, master, stereo], masterIndex) => {
    const lit = any((channel) => (master === 1 ? channel.m1 : channel.m2) && (!stereo || channel.stereo)) ? 'on' : undefined;
    right.push({ t: text, row: rowOf(28 - masterIndex), lit, why: `MASTER ${master}${stereo ? ', a stereo channel' : ''}${lit ? ': assigned' : ''}` });
  });
  right.push({ t: 'SUB', row: rowOf(20), head: true });
  for (let subGroup = 8; subGroup >= 1; subGroup--) {
    const used = any((channel) => !!channel.subs[subGroup - 1]);
    const lit = used ? (on && !faders.group(subGroup).on ? 'mute' : 'on') : undefined;
    right.push({ t: String(subGroup), row: rowOf(11 + subGroup), lit, why: `SUB ${subGroup}${used ? ': assigned' : ''}${lit === 'mute' ? ', MUTED' : ''}` });
  }
  right.push({ t: 'MIX BUS', row: rowOf(9), head: true });
  for (let gcaGroup = 8; gcaGroup >= 1; gcaGroup--) {
    const lit = any((channel) => channel.gca === gcaGroup) ? 'on' : undefined;
    right.push({ t: String(gcaGroup), row: rowOf(gcaGroup), lit, why: `MIX BUS ${gcaGroup} (GCA ${gcaGroup})${lit ? ': channels on it' : ''}` });
  }
  const cellHtml = (cell: Cell, column: 1 | 2) => {
    const classes = `m526-n${cell.head ? ' m526-h' : ''}${cell.lit ? ` m526-${cell.lit}` : ''}`, place = `style="grid-area:${cell.row + 1}/${column}"`, why = cell.why ? ` title="${escapeHtml(cell.why)}"` : '';
    // a channel number: a key to its path (channelNumberClick)
    if (cell.channel) return `<button type="button" class="${classes} m526-ch" ${place} data-m526-ch="${cell.channel}"${why} aria-label="${escapeHtml(cell.why ?? `CH ${cell.channel}`)}">${escapeHtml(cell.t)}</button>`;
    return `<span class="${classes}" ${place}${why}>${escapeHtml(cell.t)}</span>`;
  };
  const title = on ? `M526 CHANNEL STATUS: channels ${from}-${to}. Lit: assigned (white on, red muted)` : 'M526 CHANNEL STATUS: needs the Ward-Beck Audio Tap';
  return `<section class="wbs-mod m526-mod" data-m526="${from}" aria-label="${escapeHtml(title)}" title="${escapeHtml(title)}">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span>M526</span></div>
    <div class="m526-glass notranslate">${left.map((cell) => cellHtml(cell, 1)).join('')}${right.map((cell) => cellHtml(cell, 2)).join('')}</div>
    <div class="wbs-mod-does">CHANNEL STATUS</div>
  </section>`;
}

/**
 * Handles a click on a channel number of the glass: that channel's whole signal path opens in a bucket by itself
 * (`CH PATH`, 'xtm-channel-path'). Returns true when the click is handled.
 * Why: user, 2026-12-20: "clicking a single digit should bring up that channel in a bucket by itself".
 */
export function channelNumberClick(clickEvent: Event): boolean {
  const key = (clickEvent.target as HTMLElement).closest<HTMLElement>('.m526-mod [data-m526-ch]');
  if (!key) return false;
  clickEvent.stopPropagation();
  window.dispatchEvent(new CustomEvent('xtm-channel-path', { detail: { channel: +key.dataset.m526Ch! } }));
  return true;
}
if (typeof document !== 'undefined') document.addEventListener('click', (clickEvent) => { channelNumberClick(clickEvent); }, true);
