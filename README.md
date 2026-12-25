# STATUS: the lit numbers of the console (M526, M524A)

<!-- made:top -->
| Module | What it does | Live module | Archive document | Core code |
|---|---|---|---|---|
| **M526 Channel Status Module** | CHANNEL STATUS | [#faders](https://xtm.wbsps.ca/#faders) | [M526](https://github.com/WardBeckSystems/MODULES.COMPUTERS.M526) | [web](https://github.com/WardBeckSystems/Status.WBSps.ca/tree/main/web) |
| **M524A Computer Status Module** | COMPUTER STATUS | [#fadersroute](https://xtm.wbsps.ca/#fadersroute) | [M524A](https://github.com/WardBeckSystems/MODULES.COMPUTERS.M524A-24V-Dual-Lamp-Relay-Power-Supply) | [web](https://github.com/WardBeckSystems/Status.WBSps.ca/tree/main/web) |
<!-- /made:top -->

Status.WBSps.ca holds the M526 of the Ward-Beck XTM: the display module of the archive (1987), a black glass with
its numbers printed on it, each lit from behind.

- **CHANNEL 48 … 1** down the left. A number lights when its channel is assigned (to MASTER 1, MASTER 2 or a SUB):
  white while the channel is on, red while it is muted. A channel that is not assigned stays dark.
- **The right column** says the same of the buses for the 48 channels on the glass: AUX 1 … 4 (a channel that is on
  sends to it), MSTR 1M / 2M (assigned to MASTER 1 / 2; 1S / 2S for a stereo channel), SUB 1 … 8 (red while the
  sub-group is muted), MIX BUS 1 … 8 (a channel is on GCA n). SPARE and AUX 5 … 8 stay dark, as on the console of the
  archive.
- The glass shows the 48 channels of the bank that its bucket shows: 1-48, 49-96 or 97-128.
- A channel number is a key. Push it to open `CH PATH`: the whole signal path of that channel, in its own bucket.
- It has no Tap code. It reads the console from the poll of the faders (`GET /api/faders`).
- The XTM shows it in each FADERS bucket, before the CHANNELS module (M470B).
- The user asked for it (user, 2026-12-19: "I would like a channel status module called an M526 it is in the archive.
  It should light up like lights when the channel in the bank is muted and assigned").

GCA means Group Control Amplifier. SDP means Session Description Protocol.

### M524A COMPUTER STATUS (FADER ROUTE)

The assignment computer: its glass, its keys and its keypad, from the user's drawing (2026-12-19).

- **The glass:** S8 … S1, then the 48 channels of the bank, each number twice, with a dash lamp each side.
  - GRP A ASSIGN / GRP B ASSIGN (the outer dashes): the channel is on GCA group A / B. "This is the group assignment
    for the GCA" (user, 2026-12-19). A and B are two of the eight GCAs, set on the keypad (number, then GRP A).
  - CH/S STATUS (the inner dashes): left white = ON, red = muted; right amber = SOLO.
- **The keys:** a number then CH (or ENTER) picks a channel, a number then GRP SUB a sub-group; its numbers blink. Then
  GRP A / GRP B put the channel on that GCA or take it off, the red CH key turns it on or off, S solos it, S/OFF turns
  every solo off. CLR clears the number, ADV steps to the next, EXIT lets go.
- **The window:** SWITCHER SOURCE (the pick's source), MODE (the GCAs of A and B), PRE-SET (the number typed), CH/GRP.
- Its keys write the console through the faders' client (POST /api/faders), as a fader's own keys do.

## How to use

<!-- made:use -->
Open the XTM at [#faders](https://xtm.wbsps.ca/#faders) and [#fadersroute](https://xtm.wbsps.ca/#fadersroute).

**M526 Channel Status Module**

1. WATCH a lit number: assigned and on.
2. WATCH a red number: assigned and muted.
3. WATCH SUB and MSTR light for the bank.

**M524A Computer Status Module**

1. TYPE a number, then push GRP A.
2. TYPE a channel number, then push CH.
3. PUSH GRP A: the channel joins it.
4. PUSH S to solo it, S/OFF for none.
5. WATCH its dashes light on the glass.
<!-- /made:use -->

## Ins and outs

<!-- made:io -->
In: nothing; out: nothing.

It runs in the page of the XTM: no engine in the Audio Tap, so no MXL flow of its own.
<!-- /made:io -->

## Hooks and handles

<!-- made:hooks -->
### Face

| Export | File | What it is |
|---|---|---|
| `m524aHtml(first)` | [web/m524a.ts](web/m524a.ts) | Gives the M524A for the bucket whose first channel is `first`. |
| `wireM524a()` | [web/m524a.ts](web/m524a.ts) | Listens once for the keys of every M524A. |
| `const GLASS` | [web/m526.ts](web/m526.ts) | The channels on the glass. |
| `const glassStart` | [web/m526.ts](web/m526.ts) | Gives the first channel on the glass for a bucket that starts at channel `first`. |
| `m526Html(first)` | [web/m526.ts](web/m526.ts) | Gives the M526 for the bucket whose first channel is `first`. |
| `channelNumberClick(clickEvent)` | [web/m526.ts](web/m526.ts) | Handles a click on a channel number of the glass: that channel's whole signal path opens in a bucket by itself (`CH PATH`, 'xtm-channel-path'). |

`data-*` handles (the code looks for them): `data-m524`, `data-m524a`, `data-m526-ch`.

`data-*` marks (the face writes them; the XTM's shell or CSS reads them): `data-m524-row`, `data-m526`.
<!-- /made:hooks -->

## Build with it

<!-- made:build -->
Build and test:

```sh
# the face, in the XTM
git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca && cd XTM.WBSps.ca
npm install && npx vite
```
<!-- /made:build -->

**Install and deploy.** This repository has faces only. The XTM builds them; there is nothing to install alone.

1. Get the XTM with its modules:
   `git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca.git`
2. In the XTM folder, run `npm install`.
3. Run `npm run dev` to work on the faces, or `npm run build` to make `dist/`.
4. To publish, the XTM maintainer runs `python3 deploy.py` in the XTM.

The Audio Tap must run for live values.

## Reuse it

<!-- made:reuse -->
- **As a face**: the XTM mounts this repo as `Status.WBSps.ca/`. The face imports the parts that it shares (the module shell, the dot screens) from the `src/` of the XTM, so it runs inside the XTM or a page with that folder.
- **Licence**: Apache 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)). Keep the notices. Ward-Beck Systems is a trademark; the licence does not cover the name.
<!-- /made:reuse -->

## Test

<!-- made:test -->
The tests and the procedure by hand: [TEST.md](TEST.md). From the XTM's folder:

```sh
node tools/module-test.mjs Status.WBSps.ca
```
<!-- /made:test -->

## API (application programming interface)

This repository has no API of its own. Its faces use the API of the faders
([Faders](https://github.com/WardBeckSystems/M470F-Faders.WBSps.ca)), on the Ward-Beck Audio Tap, port 8467.

| Method and path | Body | Sent by |
|---|---|---|
| `GET /api/faders` | none | M526 and M524A read channels and sub-groups |
| `POST /api/faders` | `{"ch": 1, "gca": 1}` (`0` takes the channel off its group) | M524A, GRP A and GRP B |
| `POST /api/faders` | `{"ch": 1, "on": false}` or `{"group": 1, "on": false}` | M524A, red CH |
| `POST /api/faders` | `{"ch": 1, "solo": true}` | M524A, S and S/OFF |

The keys SWR and CH/S of the M524A change nothing. The window shows the source and the state at all times.

## MIDI 2.0

The profile is [midi/README.md](midi/README.md) and [midi/profile.json](midi/profile.json) (draft, generated).
This module has no Tap plugin, thus it is not a MIDI (Musical Instrument Digital Interface) 2.0 device yet.

## Files

| File | Job |
|---|---|
| [web/m526.ts](web/m526.ts) | The M526 face and its channel number keys |
| [web/m526.css](web/m526.css) | The style of the M526 |
| [web/m524a.ts](web/m524a.ts) | The M524A face, its pick and its keys |
| [web/m524a.css](web/m524a.css) | The style of the M524A |
| [module.json](module.json) | The module cards: model, view, guide |
| [test/module-test.json](test/module-test.json) | What the module test checks |

## Licence

Apache 2.0: [LICENSE](LICENSE), [NOTICE](NOTICE).
