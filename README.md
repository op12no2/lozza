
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

## UCI protocol

Lozza implements a subset of the UCI protocol, together with some custom commands as summarised in the table below.

| Command | Alias | Type | Description |
|---|---|---|---|
| `uci` | | UCI | Show the engine id and options, then `uciok`. |
| `isready` | | UCI | Reply `readyok`. Answered during a search. |
| `ucinewgame` | `u` | UCI | Clear the transposition table. |
| `setoption name Hash value <mb>` | `o` | UCI | Transposition table size in MB (default 16, min 1, max 1024). |
| `setoption name MultiPV value <n>` | `o` | UCI | Number of principal variations to report (default 1, min 1, max 500). |
| `position startpos [moves <m1> <m2> ...]` | `p` | UCI | Set up the start position, then play the moves. |
| `position fen <fen> [moves <m1> <m2> ...]` | `p` | UCI | Set up a FEN position, then play the moves. The FEN move counters are ignored. |
| `go depth <n>` | `g` | UCI | Search to a fixed depth. `d` can be used in place of `depth`. |
| `go movetime <ms>` | `g` | UCI | Search for a fixed time. |
| `go nodes <n>` | `g` | UCI | Search to a node budget; soft limit `n` between iterations, hard limit `20n` mid-search. |
| `go wtime <ms> btime <ms> [winc <ms>] [binc <ms>] [movestogo <n>]` | `g` | UCI | Search using the game clock. |
| `go` | `g` | UCI | With no limits (or `infinite`) search until `stop` or the maximum depth. The limits above can be combined. |
| `stop` | | UCI | Stop the current search and send `bestmove`. |
| `quit` | `q` | UCI | Exit. Acted on during a search. |
| `board` | `b` | Custom | Show the current position as a FEN. |
| `moves` | `m` | Custom | List the legal moves in the current position. |
| `eval` | `e` | Custom | Show the static (net) evaluation of the current position. |
| `net` | `n` | Custom | Show the net dimensions and quantisation, then the evaluation of the start position. Resets the position to the start position. |
| `perft depth <n> [to <m>] [warm <w>]` | | Custom | Perft the current position at depth `n`, or at each depth from `n` to `m`, with `w` optional untimed warmup passes. |
| `pt [n <n>]` | | Custom | Run the built-in perft test suite (or just the first `n` tests) and report any errors. |
| `bench [depth <n>] [warm <w>]` | `h` | Custom | Search the built-in bench positions and report nodes, time and nps (default depth 12, 1 warmup pass). |
| `qb` | | Custom | Quick bench; the same as `bench warm 0`. |
| `et` | | Custom | Evaluate each bench position and its colour-flipped mirror, as an eval symmetry check. |
| `datagen [games <n>] [nodes <n>] [randply <n>] [dir <path>] [book <epd>]` | | Custom | Node only. Generate self-play training data as `fen \| score \| result` lines (defaults: 1000 games, 5000 nodes per move, 8 random opening plies, written to `data/`, no book). |

- Other UCI commands and `go` parameters (`ponder`, `searchmoves`, `mate` etc.) are not implemented.
- If `go` is sent before any `position` command the start position is used.
- Commands are queued; while a search is running only `stop`, `isready` and `quit` are acted on, the rest run when the search finishes.
- Any commands can be given as command line arguments, as shown in the Node section above.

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

