
# Lozza

A popular Javascript UCI chess engine.

## Project constraints

- A single file that is easily deployed.
- Be functionally identical in a Web Worker and Node (or Bun).
- Must not include any WASM. 
- Have a straight-forward easy-to-tweak coding style (users like to hack Lozza).
- Use self-play for the network training data.

## Web Worker

All you need is `lozza11.0.js` from the [latest release](https://github.com/op12no2/lozza/releases).

```
const dump = document.getElementById('dump');
const lozza = new Worker('lozza11.0.js');

lozza.onmessage = function (e) {
  dump.textContent += e.data + '\n';
};

lozza.postMessage('uci');
lozza.postMessage('ucinewgame');
lozza.postMessage('position startpos');
lozza.postMessage('go depth 10');
```

## Node

```
node lozza11.0.js                     # interactive
node lozza11.0.js uci "go depth 10" q # exec commands and exit
```

## Notes

- The repo copy of `lozza.js` will not work because it does not have any embedded weights; always use the latest release.
- The code is best read with a folding editor; I use foldit in a WSL terminal - link below.
- Lozza needs a rewrite/tidy. It's a little ugly with a 12x12 board inherited from my 1980 engine and search is way behind the hobby coalface.
- While Lozza releases include binaries, the main focus of the project is a reasonably strong chess engine in a web/app embedded context; i.e. I do not SPRT-grind, but I'm sure there is a lot of Elo to be had if anybody has the inclination to do so.
- Lozza's rating is around 3250 Elo at long time controls. My inclination is that a pure Javascript engine (sans WASM) could reach 3500 with some love and attention.
- If you need Lozza to be stronger and don't mind using WASM, Claude et al can replace the net accumulator loops in a few minutes, gaining at least 60 Elo.

## Todo

- Use a more standard quiet history mechanism.
- Modern (to Lozza!) search techniques like corrhists and conthists etc.
- Temperature option.
- Simplify to a 8x8 board.
- SEE.

## Acknowledgements

- https://chessprogramming.org - Chess programming wiki
- https://backscattering.de/chess/uci - UCI protocol
- https://talkchess.com - Talkchess forums
- https://chessprogramming.org/Fruit - Fruit 2.1
- https://nodejs.org/en - Node
- https://github.com/op12no2/foldit - Folding editor
- https://github.com/jw1912/bullet - bullet trainer
- https://github.com/Disservin/fastchess/releases - fastchess - for SPRTs

