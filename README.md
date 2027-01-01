# Lozza

A Javascript UCI chess engine.

## Design

- A single `.js` file that is easily deployed in your project/product.
- A NNUE (net) evaluation and PVS search.
- Lozza is functionally identical in a Web Worker and Node (or Bun).
- The code is straight-forward and easy-to-tweak; users like to hack Lozza.
- The net is booted from a random init of the weights and trained across nine generations of self-play.
- Free from any local or third-party licencing obligations.

## Web Worker

All you need is one of the `.js` files from the [latest release](https://github.com/op12no2/lozza/releases).

```
const dump = document.getElementById('dump');
const lozza = new Worker('lozza12_1024.js');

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
node lozza12_1024.js                    # interactive
node lozza12_256.js uci "go depth 10" q # exec commands and exit
```

## Chess UIs

Use one of the binaries in the [latest release](https://github.com/op12no2/lozza/releases).

Let me know if you would like binaries for different platforms and architectures.

## Notes

- The repo copy of `lozza.js` will not work because it does not have any embedded weights; always use the latest release.
- The code is best read with a folding editor; I use foldit in a WSL terminal - link below.
- Lozza releases include binaries, but the main focus is a reasonably strong Javascript chess engine in a web/app embedded context.
- The binaries are achieved by mechanically (same `bench`) transpiling Javascript to C.
- The transpiler was written by Anthropic's Claude Fable 5.2.
- While I use SPRT, I do not SPRT-grind, but I'm sure there is a lot of Elo to be had if anybody has the inclination to do so with a Javascript engine.

## UCI protocol

Lozza implements a subset of the UCI protocol, together with some custom commands as summarised in the table below.

| Command | Alias | Type | Description |
|---|---|---|---|
| `uci` | | UCI | Show the engine id and options, then `uciok`. |
| `isready` | | UCI | Reply `readyok`. Answered during a search. |
| `ucinewgame` | `u` | UCI | Clear the transposition table. |
| `setoption name Hash value <mb>` | `o` | UCI | Transposition table size in MB (default 16, min 1, max 1024). |
| `setoption name MultiPV value <n>` | `o` | UCI | Number of principal variations to report (default 1, min 1, max 10). |
| `setoption name Threads value <n>` | `o` | UCI | Number of search threads (default 1, min 1, max 256). Binaries only, after 12.0. |
| `setoption name UCI_Chess960 value <true\|false>` | `o` | UCI | Chess960 (Fischer random) castling (default false): castling moves are sent and read as king takes rook, e.g. `e1h1`. Castling rights in a FEN can be `KQkq` or rook files (`HAha`) in either mode. After 12.0. |
| `setoption name Temperature value <n>` | `o` | UCI | Play a random move, favouring the better ones, for variety or a weaker opponent (default 0 = off, max 1000). See below. |
| `position startpos [moves <m1> <m2> ...]` | `p` | UCI | Set up the start position, then play the moves. |
| `position fen <fen> [moves <m1> <m2> ...]` | `p` | UCI | Set up a FEN position, then play the moves. The halfmove clock is used for the fifty move rule; the move number is ignored. |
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
| `perft depth <n> [to <m>] [warm <w>] [check 1]` | | Custom | Perft the current position at depth `n`, or at each depth from `n` to `m`, with `w` optional untimed warmup passes. With `check 1` the hash key and eval kept up to date move by move are tested against ones worked out from scratch at every position (slow). |
| `pt [n <n>]` | | Custom | Run the built-in perft test suite (or just the first `n` tests) and report any errors. |
| `bench [depth <n>] [warm <w>]` | `h` | Custom | Search the built-in bench positions and report nodes, time and nps (default depth 12, 1 warmup pass). |
| `qb` | | Custom | Quick bench; the same as `bench warm 0`. |
| `et` | | Custom | Evaluate each bench position and its colour-flipped mirror, as an eval symmetry check. |
| `nc [depth <n>]` | | Custom | The `check 1` test of `perft` from each bench position (default depth 2); must report errors 0. |
| `st` | | Custom | Test the static exchange evaluation against a slow reference for every move of the bench positions; must report errors 0. |
| `datagen [games <n>] [nodes <n>] [randply <n>] [dir <path>] [book <epd>]` | | Custom | Node only. Generate self-play training data as `fen \| score \| result` lines (defaults: 1000 games, 15000 nodes per move, 8 random opening plies, written to `data/`, no book). |

- Other UCI commands and `go` parameters (`ponder`, `searchmoves`, `mate` etc.) are not implemented.
- `Temperature` is in centipawns. All the root moves are searched and one is played at random, weighted by `exp((score - best) / temperature)`; at 100 a move 100 centipawns worse than the best is 37% as likely to be played. Try 5 or 10 for variety with a modest loss of strength. From 25 up it is clearly weaker, and each doubling is a big step down; 1000 is close to random moves. Forced mates are played as normal. The `info` lines still show the best moves, so `bestmove` can differ from the last `pv`.
- If `go` is sent before any `position` command the start position is used.
- Commands are queued; while a search is running only `stop`, `isready` and `quit` are acted on (slowly at present), the rest run when the search finishes.
- Any commands can be given as command line arguments, as shown in the Node section above.

## Acknowledgements

- https://chessprogramming.org - Chess programming wiki
- https://backscattering.de/chess/uci - UCI protocol
- https://talkchess.com - Talkchess forums
- https://nodejs.org/en - Node
- https://github.com/op12no2/foldit - Folding editor
- https://github.com/jw1912/bullet - bullet net trainer
- https://github.com/Disservin/fastchess/releases - fastchess - for SPRTs

