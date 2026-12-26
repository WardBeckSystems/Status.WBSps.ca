# Test: STATUS (M526, M524A)

## Automated test

From a clone of this repository alone: `node test/run.mjs` (it fetches the shell that
[module-interface.json](module-interface.json) names and writes `test/results/`; the guide is "Test a module" in the XTM's
[docs/SDK.md](https://github.com/WardBeckSystems/XTM.WBSps.ca/blob/main/docs/SDK.md#test-a-module)).

Run this command in the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca), where this repo is a
submodule):

```sh
node tools/module-test.mjs Status.WBSps.ca
```

The command uses [test/module-test.json](test/module-test.json). It checks these items:

- CONSOLE → FADERS shows the M526, with its numbers.
- CONSOLE → FADER ROUTE shows the M524A, with its rows and keys.
- No part goes out of its module.
- There is no script error.

Add `--golden` to compare each view with the files in `test/golden/`.

## Test by hand

1. Open CONSOLE → FADERS with the Ward-Beck Audio Tap running.
2. Assign channel 1 to M1 and push its CH ON on. Make sure that 1 on the M526 lights white, and that 1M lights.
3. Push CH ON off. Make sure that 1 turns red.
4. Take channel 1 off M1, M2 and every SUB. Make sure that 1 goes dark.
5. Bank to 49-56. Make sure that the glass shows 49 … 96.
6. Push a number on the M526. Make sure that CH PATH opens for that channel.

### M524A

1. Open CONSOLE → FADER ROUTE.
2. Type 1, push CH. Make sure that 1 blinks and CH/GRP says CH 1.
3. Push GRP A. Make sure that the GRP A dash of 1 lights (channel 1 on GCA 1), and the GCA key of its fader shows 1.
4. Push GRP A again. Make sure that the dash goes dark.
5. Push the red CH. Make sure that the left CH/S dash turns red, and CH ON of the fader goes off. Push it again.

## Last test by hand

Not recorded.
