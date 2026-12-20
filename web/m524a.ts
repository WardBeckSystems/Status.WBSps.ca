/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M524A COMPUTER STATUS: the assignment computer's status and keypad (the archive's M524A; the user's drawing and photo,
 * 2026-12-19). "For anything needing a status this is it" (user, 2026-12-19).
 *
 * The glass: `S8` … `S1` (the sub-groups), then 48 … 1 (the channels of the bank on the glass), each number twice, with a
 * lamp (a dash) each side:
 *   `GRP A ASSIGN`  the outer left dash: the channel is on GCA (Group Control Amplifier) group A;
 *   `CH/S STATUS`   the inner dashes: left = ON (red when muted), right = SOLO;
 *   `GRP B ASSIGN`  the outer right dash: the channel is on GCA group B.
 * `GRP A` and `GRP B` are two of the eight GCA groups (M470G), picked on the keypad: "this is the group assignment for the
 * GCA" (user, 2026-12-19). The original lit a dash for each pair of rows; here each row has its own, so every channel
 * says its own state.
 * The keys: a number then `GRP A` (or `GRP B`) makes GCA number group A (B). A number then `CH` (or `ENTER`) picks that
 * channel, a number then `GRP SUB` that sub-group: its numbers blink. With a channel picked and nothing typed, `GRP A` /
 * `GRP B` put it on that group, or take it off; the red `CH` key turns its ON, `S` its SOLO; `S/OFF` turns every SOLO off.
 * `CLR` clears the number, `ADV` (`GRP SUB`, nothing typed) steps to the next one; the keypad's `GRP B` with nothing
 * typed is `EXIT`: it lets go of the pick. The lower window: `SWITCHER SOURCE` (the pick's source), `MODE` (A number ·
 * B number), `PRE-SET` (the number typed), `CH/GRP` (the pick).
 *
 * Used by: Faders.WBSps.ca/web/index.ts (in the place before each CHANNELS module of FADER ROUTE). Style: m524a.css.
 */

import { faders, CHANNELS } from '../../Faders.WBSps.ca/web/faders';
import { GLASS, glassStart } from './m526';

/** The pick: a channel or a sub-group, and the number typed so far. Kept for the page: every M524A shows the same. */
const pick: { kind: 'ch' | 'sg'; number: number; typed: string; firstGroup: number; secondGroup: number } = { kind: 'ch', number: 0, typed: '', firstGroup: 1, secondGroup: 2 };
const SUB_GROUPS = 8;

const escapeHtml = (text: unknown): string => String(text ?? '').replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[character]!));

/** One row of the glass: the number twice and its four dashes. */
function row(label: string, kind: 'ch' | 'sg', number: number): string {
  const fader = !faders.online ? null : kind === 'ch' ? faders.ch(number) : faders.group(number);
  const gca = kind === 'ch' ? (fader as { gca?: number } | null)?.gca ?? 0 : 0;
  const onFirstGroup = !!gca && gca === pick.firstGroup, onSecondGroup = !!gca && gca === pick.secondGroup, on = fader?.on, solo = kind === 'ch' && !!(fader as { solo?: boolean } | null)?.solo;
  const picked = pick.number === number && pick.kind === kind ? ' m524-pick' : '';
  const dash = (className: string, lit: string | false | undefined, why: string) => `<i class="m524-d ${className}${lit ? ` m524-${lit}` : ''}" title="${escapeHtml(why)}"></i>`;
  const who = kind === 'ch' ? `CH ${number}` : `SUB ${number}`;
  return `<div class="m524-row${picked}" data-m524-row="${kind}:${number}">
    ${dash('m524-a', onFirstGroup && 'on', `${who}: GRP A (GCA ${pick.firstGroup}) ${onFirstGroup ? 'on it' : 'not on it'}`)}<b>${label}</b>${dash('m524-s', fader ? (on ? 'on' : 'mute') : false, `${who}: ${on ? 'ON' : 'MUTED'}`)}
    ${dash('m524-s2', solo && 'solo', `${who}: SOLO ${solo ? 'on' : 'off'}`)}<b>${label}</b>${dash('m524-b', onSecondGroup && 'on', `${who}: GRP B (GCA ${pick.secondGroup}) ${onSecondGroup ? 'on it' : 'not on it'}`)}
  </div>`;
}

/** Gives the M524A for the bucket whose first channel is `first`. */
export function m524aHtml(first: number): string {
  const from = glassStart(first);
  const blocks: string[] = [`<div class="m524-blk">${Array.from({ length: SUB_GROUPS }, (_, subGroupIndex) => row(`S${SUB_GROUPS - subGroupIndex}`, 'sg', SUB_GROUPS - subGroupIndex)).join('')}</div>`];
  for (let blockIndex = GLASS / 12 - 1; blockIndex >= 0; blockIndex--) {
    const rows: string[] = [];
    for (let rowInBlock = 12; rowInBlock >= 1; rowInBlock--) {
      const channel = from + blockIndex * 12 + rowInBlock - 1;
      rows.push(channel <= CHANNELS ? row(String(channel), 'ch', channel) : '<div class="m524-row m524-none"></div>');
    }
    blocks.push(`<div class="m524-blk">${rows.join('')}</div>`);
  }
  const keyButton = (key: string, label: string, className = '', subLabel = '') => `<button type="button" class="m524-k ${className}" data-m524="${key}"${faders.online ? '' : ' disabled'}>${label}${subLabel ? `<small>${subLabel}</small>` : ''}</button>`;
  const pickText = pick.number ? `${pick.kind === 'ch' ? 'CH' : 'SUB'} ${pick.number}` : '—';
  const source = pick.number && faders.online ? (pick.kind === 'ch' ? faders.ch(pick.number).label || faders.ch(pick.number).flow : faders.group(pick.number).label || faders.group(pick.number).flow) || 'NONE' : '—';
  return `<section class="wbs-mod m524a-mod" data-m524a="${from}" aria-label="M524A COMPUTER STATUS">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span>M524A</span></div>
    <div class="m524-glass notranslate">
      <div class="m524-heads"><span>GRP A<br>ASSIGN</span><span>CH/S<br>STATUS</span><span>GRP B<br>ASSIGN</span></div>
      ${blocks.join('')}
    </div>
    <div class="m524-keys">
      ${keyButton('soloff', 'S/OFF', 'm524-amber')}${keyButton('status', 'CH/S', 'm524-white')}${keyButton('solo', 'S', 'm524-amber')}${keyButton('soloff', 'S/OFF', 'm524-amber')}
      <i class="m524-lamp${pick.number ? ' lit' : ''}" title="${pick.number ? `picked: ${pickText}` : 'nothing picked'}"></i>${keyButton('enter', 'ENTER', 'm524-white')}${keyButton('on', 'CH', 'm524-red')}${keyButton('b', 'GRP B', 'm524-red')}
    </div>
    <div class="m524-win notranslate">
      <span>SWITCHER SOURCE<b>${escapeHtml(String(source).toUpperCase().slice(0, 14))}</b></span><span>MODE<b>A${pick.firstGroup} B${pick.secondGroup}</b></span>
      <span>PRE-SET<b>${escapeHtml(pick.typed || '—')}</b></span><span>CH/GRP<b>${escapeHtml(pickText)}</b></span>
    </div>
    <div class="m524-pad">
      ${['1', '2', '3'].map((digit) => keyButton(digit, digit, 'm524-cap')).join('')}${keyButton('ch', 'CH', 'm524-cap')}
      ${['4', '5', '6'].map((digit) => keyButton(digit, digit, 'm524-cap')).join('')}${keyButton('swr', 'SWR', 'm524-cap')}
      ${['7', '8', '9'].map((digit) => keyButton(digit, digit, 'm524-cap')).join('')}${keyButton('a', 'GRP<br>A', 'm524-cap')}
      ${keyButton('clr', 'CLR', 'm524-cap')}${keyButton('0', '0', 'm524-cap')}${keyButton('sub', 'GRP<br>SUB', 'm524-cap', 'ADV')}${keyButton('exit', 'GRP<br>B', 'm524-cap', 'EXIT')}
    </div>
    <div class="wbs-mod-does">COMPUTER STATUS</div>
  </section>`;
}

/** Draws every M524A on the page again (a key changed the pick or the number typed). */
function redraw(): void {
  document.querySelectorAll<HTMLElement>('.m524a-mod[data-m524a]').forEach((module) => { module.outerHTML = m524aHtml(+module.dataset.m524a!); });
}

/** Does what key `key` says. Why: the keys of every M524A go through here (one listener for the page). */
function press(key: string): void {
  const typed = +pick.typed;
  const take = (kind: 'ch' | 'sg') => { const highest = kind === 'ch' ? CHANNELS : SUB_GROUPS; if (typed >= 1 && typed <= highest) { pick.kind = kind; pick.number = typed; } pick.typed = ''; };
  const channel = pick.kind === 'ch' && pick.number ? faders.ch(pick.number) : null, group = pick.kind === 'sg' && pick.number ? faders.group(pick.number) : null;
  const flip = (field: 'on') => { if (channel) faders.set({ ch: pick.number, [field]: !channel[field] }); else if (group) faders.set({ group: pick.number, [field]: !group[field] }); };
  /** `GRP A` / `GRP B`: a number typed picks GCA number as the group; else the picked channel goes on it, or off it. */
  const assignGroup = (which: 'firstGroup' | 'secondGroup') => {
    if (pick.typed) { if (typed >= 1 && typed <= 8) pick[which] = typed; pick.typed = ''; return; }
    if (channel) faders.set({ ch: pick.number, gca: channel.gca === pick[which] ? 0 : pick[which] });
  };
  if (/^\d$/.test(key)) pick.typed = (pick.typed + key).replace(/^0+/, '').slice(0, 3);
  else if (key === 'clr') pick.typed = '';
  else if (key === 'ch' || key === 'enter') take('ch');
  else if (key === 'sub') { if (pick.typed) take('sg'); else if (pick.number) pick.number = pick.number % (pick.kind === 'ch' ? CHANNELS : SUB_GROUPS) + 1; }
  else if (key === 'a') assignGroup('firstGroup');
  else if (key === 'b') assignGroup('secondGroup');
  else if (key === 'exit') { if (pick.typed) assignGroup('secondGroup'); else pick.number = 0; }
  else if (key === 'on') flip('on');
  else if (key === 'solo') { if (channel) faders.set({ ch: pick.number, solo: !channel.solo }); }
  else if (key === 'soloff') { for (let channelNumber = 1; channelNumber <= CHANNELS; channelNumber++) if (faders.ch(channelNumber).solo) faders.set({ ch: channelNumber, solo: false }); }
  else if (key === 'swr' || key === 'status') { /* `SWR` and `CH/S` show the pick's source and status: drawn below */ }
  redraw();
}

let wired = false;
/** Listens once for the keys of every M524A. */
export function wireM524a(): void {
  if (wired) return;
  wired = true;
  document.addEventListener('click', (clickEvent) => {
    const button = (clickEvent.target as Element | null)?.closest?.<HTMLElement>('.m524a-mod [data-m524]');
    if (!button || (button as HTMLButtonElement).disabled) return;
    clickEvent.stopPropagation();
    press(button.dataset.m524!);
  }, true);
}
