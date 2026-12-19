# STATUS: the lit numbers of the console (M526, M524A)

| Module | What it does | Live module | Archive document | Core code |
|---|---|---|---|---|
| **M526 Channel Status Module** | CHANNEL STATUS | [#faders](https://xtm.wbsps.ca/#faders) | [M526](https://github.com/WardBeckSystems/MODULES.COMPUTERS.M526) (1987) | [web](web/m526.ts) |
| **M524A Computer Status Module** | COMPUTER STATUS | [#fadersroute](https://xtm.wbsps.ca/#fadersroute) | [M524A](https://github.com/WardBeckSystems/MODULES.COMPUTERS.M524A-24V-Dual-Lamp-Relay-Power-Supply) | [web](web/m524a.ts) |

Status.WBSps.ca holds the M526 of the Ward-Beck XTM: the display module of the archive, a black glass with
its numbers printed on it, each lit from behind.

- **CHANNEL 48 … 1** down the left. A number lights when its channel is assigned (to MASTER 1, MASTER 2 or a SUB):
  white while the channel is on, red while it is muted. A channel that is not assigned stays dark.
- **The right column** says the same of the buses for the 48 channels on the glass: AUX 1 … 4 (a channel that is on
  sends to it), MSTR 1M / 2M (assigned to MASTER 1 / 2; 1S / 2S for a stereo channel), SUB 1 … 8 (red while the
  sub-group is muted), MIX BUS 1 … 8 (a channel is on GCA n). SPARE and AUX 5 … 8 stay dark, as on the console of the
  archive.
- The glass shows the 48 channels of the bank that its bucket shows: 1-48, 49-96 or 97-128.
- It has no key and no Tap code: it reads the console from the faders' poll (GET /api/faders).
- The XTM shows it in each FADERS bucket, before the CHANNELS module (M470B).
- The user asked for it (user, 2026-12-19: "I would like a channel status module called an M526 it is in the archive.
  It should light up like lights when the channel in the bank is muted and assigned").

## M524A COMPUTER STATUS (FADER ROUTE)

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

## Test

See [TEST.md](TEST.md).

## Licence

Apache 2.0: [LICENSE](LICENSE), [NOTICE](NOTICE).
