/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M524A COMPUTER STATUS: the assignment computer's status and keypad (the archive's M524A; the user's drawing and photo,
 * 2026-12-19). "For anything needing a status this is it" (user, 2026-12-19).
 *
 * The glass: S8 … S1 (the sub-groups), then 48 … 1 (the channels of the bank on the glass), each number twice, with a
 * lamp (a dash) each side:
 *   GRP A ASSIGN  the outer left dash: the channel is on GCA group A;
 *   CH/S STATUS   the inner dashes: left = ON (red when muted), right = SOLO;
 *   GRP B ASSIGN  the outer right dash: the channel is on GCA group B.
 * GRP A and GRP B are two of the eight GCA groups (M470G), picked on the keypad: "this is the group assignment for the
 * GCA" (user, 2026-12-19). The original lit a dash for each pair of rows; here each row has its own, so every channel
 * says its own state.
 * The keys: a number then GRP A (or GRP B) makes GCA n group A (B). A number then CH (or ENTER) picks that channel, a
 * number then GRP SUB that sub-group: its numbers blink. With a channel picked and nothing typed, GRP A / GRP B put it
 * on that group, or take it off; the red CH key turns its ON, S its SOLO; S/OFF turns every SOLO off. CLR clears the
 * number, ADV (GRP SUB, nothing typed) steps to the next one; the keypad's GRP B with nothing typed is EXIT: it lets go of the pick. The
 * lower window: SWITCHER SOURCE (the pick's source), MODE (A n · B n), PRE-SET (the number typed), CH/GRP (the pick).
 *
 * Used by: Faders.WBSps.ca/web/index.ts (in the place before each CHANNELS module of FADER ROUTE). Style: m524a.css.
 */

import { faders, CHANNELS } from '../../Faders.WBSps.ca/web/faders';
import { GLASS, glassStart } from './m526';

/** The pick: a channel or a sub-group, and the number typed so far. Kept for the page: every M524A shows the same. */
const st: { kind: 'ch' | 'sg'; n: number; typed: string; A: number; B: number } = { kind: 'ch', n: 0, typed: '', A: 1, B: 2 };
const SUBS = 8;

const esc = (v: unknown): string => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** One row of the glass: the number twice and its four dashes. */
function row(label: string, kind: 'ch' | 'sg', n: number): string {
  const c = !faders.online ? null : kind === 'ch' ? faders.ch(n) : faders.group(n);
  const gca = kind === 'ch' ? (c as { gca?: number } | null)?.gca ?? 0 : 0;
  const a = !!gca && gca === st.A, b = !!gca && gca === st.B, on = c?.on, solo = kind === 'ch' && !!(c as { solo?: boolean } | null)?.solo;
  const pick = st.n === n && st.kind === kind ? ' m524-pick' : '';
  const d = (cls: string, lit: string | false | undefined, why: string) => `<i class="m524-d ${cls}${lit ? ` m524-${lit}` : ''}" title="${esc(why)}"></i>`;
  const who = kind === 'ch' ? `CH ${n}` : `SUB ${n}`;
  return `<div class="m524-row${pick}" data-m524-row="${kind}:${n}">
    ${d('m524-a', a && 'on', `${who}: GRP A (GCA ${st.A}) ${a ? 'on it' : 'not on it'}`)}<b>${label}</b>${d('m524-s', c ? (on ? 'on' : 'mute') : false, `${who}: ${on ? 'ON' : 'MUTED'}`)}
    ${d('m524-s2', solo && 'solo', `${who}: SOLO ${solo ? 'on' : 'off'}`)}<b>${label}</b>${d('m524-b', b && 'on', `${who}: GRP B (GCA ${st.B}) ${b ? 'on it' : 'not on it'}`)}
  </div>`;
}

/** Gives the M524A for the bucket whose first channel is `first`. */
export function m524aHtml(first: number): string {
  const from = glassStart(first);
  const blocks: string[] = [`<div class="m524-blk">${Array.from({ length: SUBS }, (_, i) => row(`S${SUBS - i}`, 'sg', SUBS - i)).join('')}</div>`];
  for (let b = GLASS / 12 - 1; b >= 0; b--) {
    const rows: string[] = [];
    for (let r = 12; r >= 1; r--) {
      const n = from + b * 12 + r - 1;
      rows.push(n <= CHANNELS ? row(String(n), 'ch', n) : '<div class="m524-row m524-none"></div>');
    }
    blocks.push(`<div class="m524-blk">${rows.join('')}</div>`);
  }
  const k = (key: string, txt: string, cls = '', sub = '') => `<button type="button" class="m524-k ${cls}" data-m524="${key}"${faders.online ? '' : ' disabled'}>${txt}${sub ? `<small>${sub}</small>` : ''}</button>`;
  const pickTxt = st.n ? `${st.kind === 'ch' ? 'CH' : 'SUB'} ${st.n}` : '—';
  const src = st.n && faders.online ? (st.kind === 'ch' ? faders.ch(st.n).label || faders.ch(st.n).flow : faders.group(st.n).label || faders.group(st.n).flow) || 'NONE' : '—';
  return `<section class="wbs-mod m524a-mod" data-m524a="${from}" aria-label="M524A COMPUTER STATUS">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span>M524A</span></div>
    <div class="m524-glass notranslate">
      <div class="m524-heads"><span>GRP A<br>ASSIGN</span><span>CH/S<br>STATUS</span><span>GRP B<br>ASSIGN</span></div>
      ${blocks.join('')}
    </div>
    <div class="m524-keys">
      ${k('soloff', 'S/OFF', 'm524-amber')}${k('status', 'CH/S', 'm524-white')}${k('solo', 'S', 'm524-amber')}${k('soloff', 'S/OFF', 'm524-amber')}
      <i class="m524-lamp${st.n ? ' lit' : ''}" title="${st.n ? `picked: ${pickTxt}` : 'nothing picked'}"></i>${k('enter', 'ENTER', 'm524-white')}${k('on', 'CH', 'm524-red')}${k('b', 'GRP B', 'm524-red')}
    </div>
    <div class="m524-win notranslate">
      <span>SWITCHER SOURCE<b>${esc(String(src).toUpperCase().slice(0, 14))}</b></span><span>MODE<b>A${st.A} B${st.B}</b></span>
      <span>PRE-SET<b>${esc(st.typed || '—')}</b></span><span>CH/GRP<b>${esc(pickTxt)}</b></span>
    </div>
    <div class="m524-pad">
      ${['1', '2', '3'].map((d) => k(d, d, 'm524-cap')).join('')}${k('ch', 'CH', 'm524-cap')}
      ${['4', '5', '6'].map((d) => k(d, d, 'm524-cap')).join('')}${k('swr', 'SWR', 'm524-cap')}
      ${['7', '8', '9'].map((d) => k(d, d, 'm524-cap')).join('')}${k('a', 'GRP<br>A', 'm524-cap')}
      ${k('clr', 'CLR', 'm524-cap')}${k('0', '0', 'm524-cap')}${k('sub', 'GRP<br>SUB', 'm524-cap', 'ADV')}${k('exit', 'GRP<br>B', 'm524-cap', 'EXIT')}
    </div>
    <div class="wbs-mod-does">COMPUTER STATUS</div>
  </section>`;
}

/** Draws every M524A on the page again (a key changed the pick or the number typed). */
function redraw(): void {
  document.querySelectorAll<HTMLElement>('.m524a-mod[data-m524a]').forEach((m) => { m.outerHTML = m524aHtml(+m.dataset.m524a!); });
}

/** Does what key `key` says. Why: the keys of every M524A go through here (one listener for the page). */
function press(key: string): void {
  const typed = +st.typed;
  const take = (kind: 'ch' | 'sg') => { const max = kind === 'ch' ? CHANNELS : SUBS; if (typed >= 1 && typed <= max) { st.kind = kind; st.n = typed; } st.typed = ''; };
  const ch = st.kind === 'ch' && st.n ? faders.ch(st.n) : null, g = st.kind === 'sg' && st.n ? faders.group(st.n) : null;
  const flip = (k: 'on') => { if (ch) faders.set({ ch: st.n, [k]: !ch[k] }); else if (g) faders.set({ group: st.n, [k]: !g[k] }); };
  /** GRP A / GRP B: a number typed picks GCA n as the group; else the picked channel goes on it, or off it. */
  const grp = (which: 'A' | 'B') => {
    if (st.typed) { if (typed >= 1 && typed <= 8) st[which] = typed; st.typed = ''; return; }
    if (ch) faders.set({ ch: st.n, gca: ch.gca === st[which] ? 0 : st[which] });
  };
  if (/^\d$/.test(key)) st.typed = (st.typed + key).replace(/^0+/, '').slice(0, 3);
  else if (key === 'clr') st.typed = '';
  else if (key === 'ch' || key === 'enter') take('ch');
  else if (key === 'sub') { if (st.typed) take('sg'); else if (st.n) st.n = st.n % (st.kind === 'ch' ? CHANNELS : SUBS) + 1; }
  else if (key === 'a') grp('A');
  else if (key === 'b') grp('B');
  else if (key === 'exit') { if (st.typed) grp('B'); else st.n = 0; }
  else if (key === 'on') flip('on');
  else if (key === 'solo') { if (ch) faders.set({ ch: st.n, solo: !ch.solo }); }
  else if (key === 'soloff') { for (let n = 1; n <= CHANNELS; n++) if (faders.ch(n).solo) faders.set({ ch: n, solo: false }); }
  else if (key === 'swr' || key === 'status') { /* SWR and CH/S show the pick's source and status: drawn below */ }
  redraw();
}

let wired = false;
/** Listens once for the keys of every M524A. */
export function wireM524a(): void {
  if (wired) return;
  wired = true;
  document.addEventListener('click', (e) => {
    const b = (e.target as Element | null)?.closest?.<HTMLElement>('.m524a-mod [data-m524]');
    if (!b || (b as HTMLButtonElement).disabled) return;
    e.stopPropagation();
    press(b.dataset.m524!);
  }, true);
}
