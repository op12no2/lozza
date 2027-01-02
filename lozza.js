//
// https://github.com/op12no2/lozza
//

const BUILD = "13.0";

//{{{  constants

const BENCH_DEPTH = 12;

const NET_QA      = 255;
const NET_QB      = 64;
const NET_QAB     = NET_QA * NET_QB;
const NET_SCALE   = 210;
const NET_I_SIZE  = 768;
const NET_H1_SIZE = 1024;
const NET_OB      = 8;  // output buckets by piece count: (pieces - 2) / 4

const MAX_PLY         = 128;
const MAX_MOVES       = 256;
const INF             = 32000;
const MATE            = 31000;
const MINMATE         = 30000;
const NODES_HARD_MULT = 20;     // go nodes n: soft limit n (between id iterations), hard limit n*20 (mid search)

const WHITE = 0;
const BLACK = 1;

const PAWN   = 0;
const KNIGHT = 1;
const BISHOP = 2;
const ROOK   = 3;
const QUEEN  = 4;
const KING   = 5;

const TT_EXACT = 1;
const TT_BETA  = 2;
const TT_ALPHA = 3;
const TT_PV    = 4;  // or'd into the type given to ttPut(): the position was searched as a PV node

//
// Everything about a position is POS_SIZE words of pos[], one block a ply. A
// bitboard is two words, squares a1..h4 (0..31) then a5..h8 (32..63). A move
// copies the boards to the next block and writes the rest.
//

const P_OCC    = 0;   // + 2*colour: that colour's pieces
const P_PIECE  = 4;   // + 2*type: that type's pieces, both colours
const P_TURN   = 16;
const P_RIGHTS = 17;
const P_EP     = 18;  // the square a pawn can take en passant on, 0 if none
const P_FIFTY  = 19;  // plies since a pawn move or capture
const P_KEY    = 20;  // the hash key, two words
const P_COUNT  = 22;  // how many pieces are on the board
const P_MOVE   = 23;  // the move that led here, 0 if none (the root, a null move)
const P_UE     = 24;  // how the net's accumulators differ from the ply before (UE_*), UE_NONE once they are worked out
const P_UF     = 25;  // up to four features for that, see netRefresh()
const P_EV     = 29;  // the search's static eval
const POS_SIZE = 32;
const POS_BITS = 5;   // log2(POS_SIZE): a block's ply is base >>> POS_BITS

const UE_NONE    = 0;
const UE_MOVE    = 1;  // add, remove
const UE_CAPTURE = 2;  // add, remove, remove
const UE_CASTLE  = 3;  // add, add, remove, remove
const UE_COPY    = 4;  // a null move

//
// A move: from (6 bits), to (6), type moved (3), type promoted to (3, 0 if none),
// flags (4), type taken (3, with M_CAPTURE; a pawn for en passant).
//

const M_TO      = 6;
const M_TYPE    = 12;
const M_PROMO   = 15;
const M_CAPTURE = 1 << 18;
const M_EP      = 1 << 19;
const M_CASTLE  = 1 << 20;
const M_DOUBLE  = 1 << 21;
const M_VICTIM  = 22;

const M_NOISY = M_CAPTURE | (7 << M_PROMO);  // a move with any of these bits is noisy

//
// Kinds of move. Noisy is captures and promotions, quiet is the rest.
//

const NOISY = 1;
const QUIET = 2;

//
// What genPrep() works out for a ply, G_SIZE words of ginfo[].
//

const G_DANGER = 0;  // two words: the squares they attack, with our king lifted off the board
const G_TARGET = 2;  // two words: where a piece other than the king may go (everywhere, or to take or block a checker)
const G_PINNED = 4;  // two words: our pieces that are pinned to our king
const G_KING   = 6;  // our king's square
const G_CHECKS = 7;  // how many of their pieces give check
const G_SIZE   = 8;

//
// Hash key numbers, two words each in ZOB[]: a piece on a square at
// ((colour * 6 + type) << 7) + (sq << 1), then rights, en passant square and turn.
//

const Z_RIGHTS = 12 * 64 * 2;
const Z_EP     = Z_RIGHTS + 16 * 2;
const Z_TURN   = Z_EP + 64 * 2;
const Z_SIZE   = Z_TURN + 2;

const NOT_A = ~0x01010101;  // a word without its file a squares
const NOT_H = 0x7F7F7F7F;

const SLIDE_SIZE = 2 * (5248 + 102400);  // bishop and rook attack sets, two words each

const ASP_DELTA = 10;  // the first aspiration window is the last score +/- this, see go()

const RFP_DEPTH  = 8;   // reverse futility pruning to this depth: the node fails high when the eval is
const RFP_MARGIN = 49;  // this a ply above beta
const RFP_IMP    = 39;  // (beta less this when the eval is improving)

const NMP_BASE     = 187;  // null move reduction in 1/64 plies
const NMP_IMP      = 42;   // ... more when the eval is improving
const NMP_DEPTH    = 15;   // ... more for each ply of depth
const NMP_EVAL_DIV = 160;  // and a ply more for each of these the eval is above beta, 3 at most

const FP_DEPTH  = 7;    // futility pruning to this depth: late quiet moves are left out when the eval is
const FP_MARGIN = 112;  // this a ply below alpha

const LMP_DEPTH = 2;  // late move pruning to this depth
const LMP_MUL   = 3;  // ... after depth times this ranked quiet moves

const LMR_BASE  = 94;  // late move reductions, in 1/100 plies, see initSearch()
const LMR_DEPTH = 8;   // ... more for each ply of depth
const LMR_MOVES = 6;    // ... and for each move already searched

const QS_DELTA = 184;  // quiescence leaves out a capture when the eval, what it takes and this do not reach alpha

const HISTORY_MAX       = 16384;  // history stays within +/- this, see historyStep()
const HISTORY_BONUS_MUL = 34;     // the bonus for a move that cuts is this times depth squared
const HISTORY_BONUS_MAX = 1714;   // ... up to this
const HISTORY_LMR_DIV   = 10051;  // a quiet's history changes its reduction by history / this

const HISTORY_PRUNE_DEPTH  = 5;     // to this depth, a quiet move is left out when its history is below
const HISTORY_PRUNE_MARGIN = 3035;  // minus this a ply

const CONT_SIZE = 768;        // 12 pieces x 64 squares: a piece arriving on a square
const CONT_NONE = CONT_SIZE;  // the row used when there is no previous move (root, after a null move)

const CORR_SIZE  = 16384;            // entries in each correction table, a power of 2
const CORR_MASK  = CORR_SIZE - 1;
const CORR_GRAIN = 256;              // a correction of 1 is stored as this
const CORR_MAX   = 32 * CORR_GRAIN;  // limit of a table entry
const CORR_DIV   = 211;              // the correction is the sum of the entries / this

const CORR_WEIGHT = 17;  // the most weight of one correction history update, in 1/256

const SE_DEPTH  = 5;   // singular extensions from this depth
const SE_MARGIN = 9;   // the singular window is lowered by this a ply, in 1/16
const SE_DOUBLE = 14;  // extend two plies when the other moves are this far below the lowered window

const PROBCUT_DEPTH  = 3;    // ProbCut from this depth
const PROBCUT_MARGIN = 185;  // ... for captures that beat beta by this in a search 4 plies shallower

const SEE_PRUNE_DEPTH  = 8;   // up to this depth the search leaves out moves that lose material, see search()
const SEE_QUIET_MARGIN = 59;  // a quiet move may lose this much for each ply of depth
const SEE_NOISY_MARGIN = 18;  // a capture this much times depth squared

const LMR_CUT = 121;  // late move reductions, in 1/100 plies: more at cut nodes
const LMR_PV  = 33;   // ... less at nodes that are or were on a PV
const LMR_IMP = 32;   // ... less when the eval is improving

const TM_SOFT        = 0.6;   // soft limit as a part of the move's time budget, see go()
const TM_MAX         = 2.5;   // the most a move may use, in budgets
const TM_STABLE_BASE = 1.5;   // soft limit scale when the best move has just changed
const TM_STABLE_STEP = 0.15;  // less for each iteration it has stayed the same, up to 4
const TM_SHARE_BASE  = 1.45;  // soft limit scale is also (this - the best move's share of the nodes)
const TM_SHARE_MULT  = 1.6;   // times this

const COORDS = [
  'a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1',
  'a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2',
  'a3', 'b3', 'c3', 'd3', 'e3', 'f3', 'g3', 'h3',
  'a4', 'b4', 'c4', 'd4', 'e4', 'f4', 'g4', 'h4',
  'a5', 'b5', 'c5', 'd5', 'e5', 'f5', 'g5', 'h5',
  'a6', 'b6', 'c6', 'd6', 'e6', 'f6', 'g6', 'h6',
  'a7', 'b7', 'c7', 'd7', 'e7', 'f7', 'g7', 'h7',
  'a8', 'b8', 'c8', 'd8', 'e8', 'f8', 'g8', 'h8',
];

const PROMOTES = ['', 'n', 'b', 'r', 'q', ''];  // by type promoted to

const PIECE_CHARS = ['P', 'N', 'B', 'R', 'Q', 'K', 'p', 'n', 'b', 'r', 'q', 'k'];  // by colour * 6 + type

//}}}
//{{{  utils

function now() {
  return Math.floor(performance.now());  // not | 0: that goes negative after 24.8 days
}

//}}}
//{{{  prng
//
// Random numbers for the hash keys: a counter put through a mixing function
// (the 32-bit form of splitmix). Seeded the same way every time, so the keys
// and the bench are the same from run to run.
//

let prngState = 0;

//{{{  prngRand

function prngRand () {

  prngState = (prngState + 0x9E3779B9) | 0;

  let z = prngState;

  z = Math.imul(z ^ (z >>> 16), 0x21F0AAAD);
  z = Math.imul(z ^ (z >>> 15), 0x735A2D97);

  return z ^ (z >>> 15);

}

//}}}
//{{{  initPrng

function initPrng () {

  prngState = 0;

}

//}}}

//}}}
//{{{  net

//{{{  constants

const NET_WEIGHTS_FILE = '/home/xyzzy/lozza/nets/ob8_w1024/lozza-80/quantised.bin';

// The accumulator updates and the output layer run in WebAssembly SIMD (net.c).
// The weights and accumulators live in the wasm memory; the arrays below are i16 views
// of it.

const netWasm = (function () {
  const b64   = getNetWasm();  // at the end of the file, beside getWeights()
  const bytes = (typeof Buffer !== 'undefined') ? Buffer.from(b64, 'base64') : Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  return new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
})();

const NET_ACC_SIZE  = 2 * NET_H1_SIZE;  // a ply's accumulators: white's view then black's
const NET_W_BYTES   = NET_I_SIZE * NET_H1_SIZE * 2;
const NET_ACC_BYTES = MAX_PLY * 2 * NET_H1_SIZE * 2;
const NET_O_BYTES   = NET_H1_SIZE * 2 * NET_OB * 2;
const NET_HEAP      = netWasm.memory.grow(Math.ceil((2 * NET_W_BYTES + NET_ACC_BYTES + NET_O_BYTES) / 65536)) * 65536;

const net_h1_w_flat = new Int16Array(netWasm.memory.buffer, NET_HEAP,               NET_I_SIZE * NET_H1_SIZE);  // white's view
const net_h2_w_flat = new Int16Array(netWasm.memory.buffer, NET_HEAP + NET_W_BYTES, NET_I_SIZE * NET_H1_SIZE);  // black's view
const net_h1_b      = new Int32Array(NET_H1_SIZE);
const net_o_w       = new Int16Array(netWasm.memory.buffer, NET_HEAP + 2 * NET_W_BYTES + NET_ACC_BYTES, NET_H1_SIZE * 2 * NET_OB);  // bucket b at b*2*H1
const net_o_b       = new Int32Array(NET_OB);

// Each ply owns the accumulators for its position, NET_ACC_SIZE words of net_acc at
// ply * NET_ACC_SIZE. makeMove() records in the new block what changed (P_UE, P_UF).
// Nothing is computed until netEval() needs it; netRefresh() then walks up to the
// nearest ply that is up to date and applies the recorded changes downwards.
//
// A feature is a piece on a square, ((colour * 6 + type) << 6) + sq, and is kept
// multiplied by NET_H1_SIZE: where its weights start.

const net_acc = new Int16Array(netWasm.memory.buffer, NET_HEAP + 2 * NET_W_BYTES, MAX_PLY * 2 * NET_H1_SIZE);

netWasm.init(net_h1_w_flat.byteOffset, net_h2_w_flat.byteOffset, net_acc.byteOffset, net_o_w.byteOffset, NET_H1_SIZE);

//}}}

//{{{  getWeightsBuffer()

function getWeightsBuffer() {

  const weightsB64 = getWeights();  // '' in the dev version, embedded at release time

  if (weightsB64 === '')
    return fs.readFileSync(NET_WEIGHTS_FILE);

  const b64 = weightsB64.replace(/\s+/g, "");

  if (typeof Buffer !== 'undefined' && Buffer.from) {
    // node
    return Buffer.from(b64, 'base64');
  }

  if (typeof atob !== 'undefined') {
    // browser
    const binStr = atob(b64);
    const n = binStr.length;
    const bytes = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    return bytes;
  }

  // bare v8 (the standalone binary): decode by hand

  const T = new Uint8Array(128);
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  for (let i=0; i < 64; i++)
    T[A.charCodeAt(i)] = i;

  let len = b64.length;

  while (len > 0 && b64[len-1] === '=')
    len--;

  const bytes = new Uint8Array((len * 3) >>> 2);

  let o    = 0;
  let acc  = 0;
  let bits = 0;

  for (let i=0; i < len; i++) {
    acc  = ((acc << 6) | T[b64.charCodeAt(i)]) & 0xFFFF;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes[o++] = (acc >>> bits) & 0xFF;
    }
  }

  return bytes;

}

//}}}
//{{{  netLoad

function netLoad () {

  let offset = 0;

  const buffer = getWeightsBuffer();

  const dataView = new Int16Array(
    buffer.buffer,
    buffer.byteOffset,
    buffer.byteLength >> 1
  );

  for (let i = 0; i < NET_I_SIZE; i++) {
    const lozIndex = bullet2lozza(i);
    const h = i * NET_H1_SIZE;
    for (let j = 0; j < NET_H1_SIZE; j++) {
      net_h1_w_flat[lozIndex            * NET_H1_SIZE + j] = dataView[h + j];  // us
      net_h2_w_flat[flipIndex(lozIndex) * NET_H1_SIZE + j] = dataView[h + j];  // them
    }
  }

  offset += NET_I_SIZE * NET_H1_SIZE;
  for (let i = 0; i < NET_H1_SIZE; i++) {
    net_h1_b[i] = dataView[offset + i];
  }

  offset += NET_H1_SIZE;
  for (let i = 0; i < NET_H1_SIZE * 2 * NET_OB; i++) {
    net_o_w[i] = dataView[offset + i];
  }

  offset += NET_H1_SIZE * 2 * NET_OB;
  for (let i = 0; i < NET_OB; i++) {
    net_o_b[i] = dataView[offset + i];
  }

}

//}}}
//{{{  flipIndex
//
// flipIndex
//
// Slow. Only use during init.
//

function flipIndex (index) {

  const piece         = (index / 64) | 0;
  const square        = index % 64;
  const flippedSquare = square ^ 56;
  const flippedPiece  = (piece + 6) % 12;
  const flippedIndex  = flippedPiece * 64 + flippedSquare;

  return flippedIndex;

}

//}}}
//{{{  bullet2lozza
//
// The features are in bullet's order already (a1 is square 0, white's pieces
// first), so there is nothing to do. Kept because netLoad() here and in the C
// host call it.
//

function bullet2lozza (index) {

  return index;

}

//}}}

//{{{  netEval
//
// The net's eval of the position at base, for the side to move.
//

function netEval (base) {

  if (pos[base + P_UE] !== UE_NONE)
    netRefresh(base);

  const a = (base >>> POS_BITS) * NET_ACC_SIZE;
  const b = (NET_OB === 1) ? 0 : ((pos[base + P_COUNT] - 2) >> 2);

  let e = 0;

  if (pos[base + P_TURN] === WHITE)
    e = netWasm.eval(a, a + NET_H1_SIZE, Math.imul(b, NET_H1_SIZE << 1)) | 0;
  else
    e = netWasm.eval(a + NET_H1_SIZE, a, Math.imul(b, NET_H1_SIZE << 1)) | 0;

  e = (e / NET_QA) | 0;
  e = (e + (net_o_b[b] | 0)) | 0;
  e = Math.imul(e, NET_SCALE | 0) | 0;
  e = (e / NET_QAB) | 0;

  return e | 0;

}

//}}}
//{{{  netRefresh
//
// Bring the accumulators of the position at base up to date. The ply before
// must be up to date first; the root always is after position(), so the walk
// up always ends.
//

function netRefresh (base) {

  if (pos[base - POS_SIZE + P_UE] !== UE_NONE)
    netRefresh(base - POS_SIZE);

  const a = (base >>> POS_BITS) * NET_ACC_SIZE;
  const p = a - NET_ACC_SIZE;
  const f = base + P_UF;

  switch (pos[base + P_UE]) {

    case UE_MOVE: {
      netWasm.addsub(a, p, pos[f], pos[f+1]);
      break;
    }

    case UE_CAPTURE: {
      netWasm.addsubsub(a, p, pos[f], pos[f+1], pos[f+2]);
      break;
    }

    case UE_CASTLE: {
      netWasm.addaddsubsub(a, p, pos[f], pos[f+1], pos[f+2], pos[f+3]);
      break;
    }

    case UE_COPY: {
      net_acc.set(net_acc.subarray(p, p + NET_ACC_SIZE), a);
      break;
    }

  }

  pos[base + P_UE] = UE_NONE;

}

//}}}
//{{{  netFresh
//
// Work out the accumulators of the position at base from nothing.
//

function netFresh (base) {

  const a  = net_acc;
  const o1 = (base >>> POS_BITS) * NET_ACC_SIZE;
  const o2 = o1 + NET_H1_SIZE;

  a.set(net_h1_b, o1);
  a.set(net_h1_b, o2);

  for (let sq = 0; sq < 64; sq++) {

    const w = sq >>> 5;
    const b = 1 << (sq & 31);

    if (((pos[base + P_OCC + w] | pos[base + P_OCC + 2 + w]) & b) === 0)
      continue;

    const colour = ((pos[base + P_OCC + w] & b) !== 0) ? WHITE : BLACK;
    const off    = (((colour * 6 + pieceType(base, sq)) << 6) + sq) * NET_H1_SIZE;

    for (let h = 0; h < NET_H1_SIZE; h++) {
      a[o1 + h] += net_h1_w_flat[off + h];
      a[o2 + h] += net_h2_w_flat[off + h];
    }

  }

  pos[base + P_UE] = UE_NONE;

}

//}}}

//{{{  initNet

function initNet () {

  netLoad();

}

//}}}

//}}}
//{{{  board

const pos   = new Int32Array(MAX_PLY * POS_SIZE);
const moves = new Int32Array(MAX_PLY * MAX_MOVES);
const ginfo = new Int32Array(MAX_PLY * G_SIZE);
const ZOB   = new Int32Array(Z_SIZE);

const KNIGHT_ATT  = new Int32Array(64 * 2);
const KING_ATT    = new Int32Array(64 * 2);
const PAWN_ATT    = new Int32Array(2 * 64 * 2);   // [colour][sq]: what a pawn of that colour on sq attacks
const BISHOP_RAYS = new Int32Array(64 * 2);       // bishop attacks on an empty board
const ROOK_RAYS   = new Int32Array(64 * 2);
const BETWEEN     = new Int32Array(64 * 64 * 2);  // [a][b]: the squares between a and b, none if they are not in line
const LINE        = new Int32Array(64 * 64 * 2);  // [a][b]: the whole line through a and b, none if they are not in line
const RIGHTS_MASK = new Int32Array(64);           // the rights that survive a move from or to the square

//
// Castling (Chess960). Rights are numbered 0 to 3: white king side, white queen
// side, black king side, black queen side. setFen() records where each right's
// king and rook start. The three masks are bits of the back rank's word (the
// low one for white, the high one for black).
//

const CASTLE_KING_TO = new Int32Array([6, 2, 62, 58]);
const CASTLE_ROOK_TO = new Int32Array([5, 3, 61, 59]);

const castleKingFrom = new Int32Array(4);
const castleRookFrom = new Int32Array(4);
const castleEmpty    = new Int32Array(4);  // must be empty: all that the king and rook cross or land on, but for the two of them
const castleSafe     = new Int32Array(4);  // must not be attacked: the king's square, the squares it crosses and the one it lands on
const castleShield   = new Int32Array(4);  // the corner next to a queen side rook on the b file: one of their rooks or queens there is only held off by the rook

//
// Sliders. A square's record is 8 words: mask lo, mask hi, magic lo, magic hi,
// shift, and where its attack sets start in SLIDE_ATT. See bishopIdx().
//

const BISHOP_REC = new Int32Array(64 * 8);
const ROOK_REC   = new Int32Array(64 * 8);
const SLIDE_ATT  = new Int32Array(SLIDE_SIZE);

//{{{  bishopIdx, rookIdx
//
// The index in SLIDE_ATT of the attack set (two words) of a slider on sq with
// the given occupancy.
//

function bishopIdx (sq, occLo, occHi) {

  const r = sq << 3;

  return BISHOP_REC[r+5] + (((Math.imul(occLo & BISHOP_REC[r], BISHOP_REC[r+2]) ^ Math.imul(occHi & BISHOP_REC[r+1], BISHOP_REC[r+3])) >>> BISHOP_REC[r+4]) << 1);

}

function rookIdx (sq, occLo, occHi) {

  const r = sq << 3;

  return ROOK_REC[r+5] + (((Math.imul(occLo & ROOK_REC[r], ROOK_REC[r+2]) ^ Math.imul(occHi & ROOK_REC[r+1], ROOK_REC[r+3])) >>> ROOK_REC[r+4]) << 1);

}

//}}}
//{{{  initBoard

const DIR_DF = new Int32Array([1, 1, -1, -1, 1, -1, 0, 0]);  // four bishop directions then four rook ones
const DIR_DR = new Int32Array([1, -1, 1, -1, 0, 0, 1, -1]);

const KNIGHT_DF = new Int32Array([1, 2, 2, 1, -1, -2, -2, -1]);
const KNIGHT_DR = new Int32Array([2, 1, -1, -2, -2, -1, 1, 2]);

const KING_DF = new Int32Array([1, 1, 1, 0, -1, -1, -1, 0]);
const KING_DR = new Int32Array([1, 0, -1, -1, -1, 0, 1, 1]);

let rayLo = 0;
let rayHi = 0;

function setBit (a, i, sq) {
  a[i + (sq >>> 5)] |= 1 << (sq & 31);
}

//{{{  slideRays
//
// The attacks of a slider on sq in directions d0 to d0+3 with the given
// occupancy, into rayLo and rayHi. With edges = 0 the last square of each ray
// is left out (the occupancy mask of a magic).
//

function slideRays (sq, d0, occLo, occHi, edges) {

  rayLo = 0;
  rayHi = 0;

  for (let d = d0; d < d0 + 4; d++) {

    let f = (sq & 7) + DIR_DF[d];
    let r = (sq >>> 3) + DIR_DR[d];

    while (f >= 0 && f < 8 && r >= 0 && r < 8) {

      const nf = f + DIR_DF[d];
      const nr = r + DIR_DR[d];

      if (edges === 0 && (nf < 0 || nf > 7 || nr < 0 || nr > 7))
        break;

      const s = (r << 3) + f;

      if (s < 32)
        rayLo |= 1 << s;
      else
        rayHi |= 1 << (s - 32);

      if (s < 32 && (occLo & (1 << s)) !== 0)
        break;

      if (s >= 32 && (occHi & (1 << (s - 32))) !== 0)
        break;

      f = nf;
      r = nr;

    }
  }

}

//}}}
//{{{  initMagics
//
// Fills the record and attack sets of each square of a bishop (d0 = 0) or rook
// (d0 = 4) from its magic. The index is the top bits of
// (occupancy lo * magic lo) ^ (occupancy hi * magic hi), one bit for each square
// of the mask. Returns where the next attack set would go. The magics (lo and
// hi for each square) were found by trial: tools/spike/perft.js as it was in
// commit d3c53b5 does it in half a second.
//

const BISHOP_MAGICS = new Int32Array([
  570614312, 33824836, 290489377, 83959809, 201867396, 42205888, 1184960707, 856064,
  1107427857, 8192, -2105474808, 1078035014, 67655218, 136841728, -2147213180, -2029953023,
  35143844, 69375507, 8200, 1124647298, 537006340, 1140868352, -2147482620, 41953292,
  58720770, 805703680, 537003560, 624951812, 61997329, 136381478, 4194374, 71565912,
  604241960, 813973888, 17457220, 807437824, 541147344, 603988202, 50462852, -2112749487,
  557899778, 101712897, -2147434366, 553689088, 41476, 1148258560, 1073775937, 6816272,
  1064961, -1878776576, 1476526592, 537398144, 277350404, 272924832, 273810432, 134481928,
  65552, 17088512, 67392080, -2130640640, -1870591232, 67405856, 302252064, 574686208,
  269485062, -2111764476, 622989716, 2099200, 42207778, 1573002, 75761732, 29376768,
  16908692, 131104, 1107427673, 268567682, 554696961, 268566656, 16811009, 84706944,
  8654856, 75503776, 27001347, 1141379088, 134431240, 441189378, 8210, 8391680,
  541074577, 311448576, 2098452, 2100292, 134352906, -997719552, 268697732, 554828096,
  136449, 537919488, 67829890, 1167130688, -1879046075, 71585792, 37750931, 138936320,
  4194824, 302065729, 100665376, 135304195, 138413580, 17893376, 34375048, -1577025516,
  3178536, 570826816, 16908676, 1493240128, 1074003970, 9176064, -939458560, 8651780,
  1024, 1076166928, 83959818, 269492353, 4150, 268468384, 164354, -2076900814,
]);

const ROOK_MAGICS = new Int32Array([
  33587584, 41967616, 268697858, 201855237, 134742025, 272777250, 1077938192, 3014848,
  8421444, -1811406846, 541071490, 4194592, 75497730, 295168, 276824097, -2143174528,
  72353796, 270532640, 2101260, 68198472, 1073774640, 10490881, -2143125496, 8982528,
  16810116, 1074010240, 1075871748, 545260032, 343998466, 50595329, 269549697, 1082265984,
  16960, -2147475438, 18890816, 2101256, 296230944, 1092372992, 538984964, 9437728,
  9441537, 1077938176, 201343041, 75760256, 83886337, 10846792, 1073744129, 4203136,
  75514690, 34111520, 1229602, 34611592, 8195, 52576785, -2130702326, 143213600,
  67585, 1343227136, 16843777, -2128541694, 536871169, 671812, 1069634, -1610348847,
  14745810, -2130673664, 4489251, 1082163266, 524353, 406867969, -2080342008, 8392704,
  33620776, 16797700, 536875010, 1107558404, 55838122, 302022914, 1107824771, -1962930110,
  532608, -2143272960, 671164418, 1074004993, 270536736, 16842816, 34078864, 302547072,
  -2071984122, 33687552, 168035634, 655362, 17318401, 65548, 1050793, 1076560000,
  4213889, 2097216, 655432, 2099232, 132168, 9766914, 83890316, 100671520,
  8978500, 33570880, 1537, -2071969728, 268438530, 16777474, -2146172351, -2105540480,
  24704, 4390963, 538977344, 8855569, 1614811169, -1610577727, 536873026, -2111306734,
  67130630, 608706562, 403374148, 134177, 33687573, 1073873025, 50397345, 9052243,
]);

const magicBits = new Int32Array(12);

function initMagics (rec, magics, d0, next) {

  for (let sq = 0; sq < 64; sq++) {

    slideRays(sq, d0, 0, 0, 0);

    const maskLo = rayLo;
    const maskHi = rayHi;

    let n = 0;

    for (let s = 0; s < 64; s++) {
      if (s < 32 && (maskLo & (1 << s)) !== 0 || s >= 32 && (maskHi & (1 << (s - 32))) !== 0)
        magicBits[n++] = s;
    }

    const size  = 1 << n;
    const shift = 32 - n;
    const mLo   = magics[sq << 1];
    const mHi   = magics[(sq << 1) + 1];

    for (let i = 0; i < size; i++) {

      let lo = 0;
      let hi = 0;

      for (let b = 0; b < n; b++) {
        if ((i & (1 << b)) !== 0) {
          const s = magicBits[b];
          if (s < 32)
            lo |= 1 << s;
          else
            hi |= 1 << (s - 32);
        }
      }

      slideRays(sq, d0, lo, hi, 1);

      const a = next + (((Math.imul(lo, mLo) ^ Math.imul(hi, mHi)) >>> shift) << 1);

      SLIDE_ATT[a]   = rayLo;
      SLIDE_ATT[a+1] = rayHi;

    }

    const r = sq << 3;

    rec[r]   = maskLo;
    rec[r+1] = maskHi;
    rec[r+2] = mLo;
    rec[r+3] = mHi;
    rec[r+4] = shift;
    rec[r+5] = next;

    next += size << 1;

  }

  return next;

}

//}}}

function initBoard () {

  for (let sq = 0; sq < 64; sq++) {

    const f = sq & 7;
    const r = sq >>> 3;

    //{{{  knight, king, pawn

    for (let i = 0; i < 8; i++) {

      const nf = f + KNIGHT_DF[i];
      const nr = r + KNIGHT_DR[i];

      if (nf >= 0 && nf < 8 && nr >= 0 && nr < 8)
        setBit(KNIGHT_ATT, sq << 1, (nr << 3) + nf);

      const kf = f + KING_DF[i];
      const kr = r + KING_DR[i];

      if (kf >= 0 && kf < 8 && kr >= 0 && kr < 8)
        setBit(KING_ATT, sq << 1, (kr << 3) + kf);

    }

    if (r < 7) {
      if (f > 0)
        setBit(PAWN_ATT, ((WHITE << 6) | sq) << 1, sq + 7);
      if (f < 7)
        setBit(PAWN_ATT, ((WHITE << 6) | sq) << 1, sq + 9);
    }

    if (r > 0) {
      if (f < 7)
        setBit(PAWN_ATT, ((BLACK << 6) | sq) << 1, sq - 7);
      if (f > 0)
        setBit(PAWN_ATT, ((BLACK << 6) | sq) << 1, sq - 9);
    }

    //}}}
    //{{{  rays, between, line

    slideRays(sq, 0, 0, 0, 1);

    BISHOP_RAYS[sq << 1]       = rayLo;
    BISHOP_RAYS[(sq << 1) + 1] = rayHi;

    slideRays(sq, 4, 0, 0, 1);

    ROOK_RAYS[sq << 1]       = rayLo;
    ROOK_RAYS[(sq << 1) + 1] = rayHi;

    for (let d = 0; d < 8; d++) {

      // the whole line through sq in this direction and the one opposite

      let lineLo = 0;
      let lineHi = 0;

      for (let sign = -1; sign <= 1; sign += 2) {

        let lf = f;
        let lr = r;

        while (lf >= 0 && lf < 8 && lr >= 0 && lr < 8) {

          const s = (lr << 3) + lf;

          if (s < 32)
            lineLo |= 1 << s;
          else
            lineHi |= 1 << (s - 32);

          lf += sign * DIR_DF[d];
          lr += sign * DIR_DR[d];

        }
      }

      let btwLo = 0;
      let btwHi = 0;

      let bf = f + DIR_DF[d];
      let br = r + DIR_DR[d];

      while (bf >= 0 && bf < 8 && br >= 0 && br < 8) {

        const s = (br << 3) + bf;
        const i = ((sq << 6) | s) << 1;

        BETWEEN[i]   = btwLo;
        BETWEEN[i+1] = btwHi;

        LINE[i]   = lineLo;
        LINE[i+1] = lineHi;

        if (s < 32)
          btwLo |= 1 << s;
        else
          btwHi |= 1 << (s - 32);

        bf += DIR_DF[d];
        br += DIR_DR[d];

      }
    }

    //}}}

  }

  let next = 0;

  next = initMagics(BISHOP_REC, BISHOP_MAGICS, 0, next);
  next = initMagics(ROOK_REC,   ROOK_MAGICS,   4, next);

  for (let i = 0; i < Z_SIZE; i++)
    ZOB[i] = prngRand();

  ZOB[Z_EP]   = 0;  // no en passant square
  ZOB[Z_EP+1] = 0;

}

//}}}
//{{{  setCastle
//
// Gives the side to move in pos[0] the right numbered r, with the rook on rookSq.
// Nothing happens unless the king and that rook are on the back rank with the
// rook on the right side of the king.
//

function setCastle (r, rookSq) {

  const colour = r >>> 1;
  const w      = colour;  // the back rank's word
  const rank   = colour * 56;

  const kings = pos[P_PIECE + (KING << 1) + w] & pos[P_OCC + (colour << 1) + w] & (0xFF << (rank & 31));
  const rooks = pos[P_PIECE + (ROOK << 1) + w] & pos[P_OCC + (colour << 1) + w];

  if (kings === 0 || (rooks & (1 << (rookSq & 31))) === 0)
    return;

  const kingSq = (w << 5) + 31 - Math.clz32(kings);

  if ((r & 1) === 0 && rookSq < kingSq || (r & 1) !== 0 && rookSq > kingSq)
    return;

  const kingTo = CASTLE_KING_TO[r];
  const rookTo = CASTLE_ROOK_TO[r];

  const lo = Math.min(Math.min(kingSq, kingTo), Math.min(rookSq, rookTo));
  const hi = Math.max(Math.max(kingSq, kingTo), Math.max(rookSq, rookTo));

  let empty = 0;
  let safe  = 0;

  for (let sq = lo; sq <= hi; sq++) {

    if (sq !== kingSq && sq !== rookSq)
      empty |= 1 << (sq & 31);

    if (sq >= Math.min(kingSq, kingTo) && sq <= Math.max(kingSq, kingTo))
      safe |= 1 << (sq & 31);

  }

  castleKingFrom[r] = kingSq;
  castleRookFrom[r] = rookSq;
  castleEmpty[r]    = empty;
  castleSafe[r]     = safe;
  castleShield[r]   = ((r & 1) !== 0 && (rookSq & 7) === 1) ? 1 << (rank & 31) : 0;

  RIGHTS_MASK[kingSq] &= ~(3 << (colour << 1));
  RIGHTS_MASK[rookSq] &= ~(1 << r);

  pos[P_RIGHTS] |= 1 << r;

}

//}}}
//{{{  calcKey
//
// The hash key of the position at base, worked out from nothing, into keyLo and keyHi.
//

let keyLo = 0;
let keyHi = 0;

function calcKey (base) {

  keyLo = ZOB[Z_RIGHTS + (pos[base + P_RIGHTS] << 1)]     ^ ZOB[Z_EP + (pos[base + P_EP] << 1)];
  keyHi = ZOB[Z_RIGHTS + (pos[base + P_RIGHTS] << 1) + 1] ^ ZOB[Z_EP + (pos[base + P_EP] << 1) + 1];

  if (pos[base + P_TURN] === BLACK) {
    keyLo ^= ZOB[Z_TURN];
    keyHi ^= ZOB[Z_TURN+1];
  }

  for (let sq = 0; sq < 64; sq++) {

    const w = sq >>> 5;
    const b = 1 << (sq & 31);

    if (((pos[base + P_OCC + w] | pos[base + P_OCC + 2 + w]) & b) === 0)
      continue;

    const colour = ((pos[base + P_OCC + w] & b) !== 0) ? WHITE : BLACK;
    const z      = ((colour * 6 + pieceType(base, sq)) << 7) + (sq << 1);

    keyLo ^= ZOB[z];
    keyHi ^= ZOB[z+1];

  }

}

//}}}
//{{{  setFen
//
// Sets the position at ply 0 from the first five fields of a FEN. Castling
// rights are KQkq (the outermost rook on that side of the king) or the rook's
// file letter.
//

function setFen (fen) {  // @types fen:str

  const parts = fen.split(' ');
  const board = parts[0];

  for (let i = 0; i < POS_SIZE; i++)
    pos[i] = 0;

  let sq = 56;

  for (let i = 0; i < board.length; i++) {

    const c = board.charCodeAt(i);

    if (c === 47)                  // '/'
      sq -= 16;

    else if (c >= 48 && c <= 57)   // a digit
      sq += c - 48;

    else {

      const colour = (c >= 97) ? BLACK : WHITE;
      const l      = c | 32;  // lower case

      let type = PAWN;

      if (l === 110)
        type = KNIGHT;
      else if (l === 98)
        type = BISHOP;
      else if (l === 114)
        type = ROOK;
      else if (l === 113)
        type = QUEEN;
      else if (l === 107)
        type = KING;

      pos[P_COUNT]++;

      setBit(pos, P_OCC + (colour << 1), sq);
      setBit(pos, P_PIECE + (type << 1), sq);

      sq++;

    }
  }

  if (parts.length > 1)
    pos[P_TURN] = (parts[1].charCodeAt(0) === 119) ? WHITE : BLACK;

  for (let i = 0; i < 64; i++)
    RIGHTS_MASK[i] = 15;

  const rights = (parts.length > 2) ? parts[2] : '-';

  for (let i = 0; i < rights.length; i++) {

    const c      = rights.charCodeAt(i);
    const colour = (c >= 97) ? BLACK : WHITE;
    const l      = c | 32;  // lower case
    const rank   = colour * 56;
    const rooks  = pos[P_PIECE + (ROOK << 1) + colour] & pos[P_OCC + (colour << 1) + colour];
    const kings  = pos[P_PIECE + (KING << 1) + colour] & pos[P_OCC + (colour << 1) + colour] & (0xFF << (rank & 31));

    if (kings === 0)
      continue;

    const kingFile = (31 - Math.clz32(kings)) & 7;

    if (l === 107) {  // k: the rook nearest the h file

      for (let f = 7; f > kingFile; f--) {
        if ((rooks & (1 << ((rank + f) & 31))) !== 0) {
          setCastle(colour << 1, rank + f);
          break;
        }
      }

    }

    else if (l === 113) {  // q: the rook nearest the a file

      for (let f = 0; f < kingFile; f++) {
        if ((rooks & (1 << ((rank + f) & 31))) !== 0) {
          setCastle((colour << 1) + 1, rank + f);
          break;
        }
      }

    }

    else if (l >= 97 && l <= 104) {  // a to h: the rook on that file

      const f = l - 97;

      setCastle((colour << 1) + ((f > kingFile) ? 0 : 1), rank + f);

    }

  }

  const ep = (parts.length > 3) ? parts[3] : '-';

  // the en passant square is only kept when one of the side to move's pawns attacks it

  if (ep.charCodeAt(0) !== 45) {

    const sq = ((ep.charCodeAt(1) - 49) << 3) + ep.charCodeAt(0) - 97;
    const us = pos[P_TURN];
    const e  = (((us ^ 1) << 6) | sq) << 1;

    if (((PAWN_ATT[e] & pos[P_PIECE] & pos[P_OCC + (us << 1)]) | (PAWN_ATT[e+1] & pos[P_PIECE + 1] & pos[P_OCC + (us << 1) + 1])) !== 0)
      pos[P_EP] = sq;

  }

  if (parts.length > 4)
    pos[P_FIFTY] = parseInt(parts[4]);

  calcKey(0);

  pos[P_KEY]   = keyLo;
  pos[P_KEY+1] = keyHi;

}

//}}}

//{{{  position
//
// Sets the root (ply 0) from a FEN and the moves played from it.
//

const repLo = new Int32Array(1024 + MAX_PLY);  // the keys of the game's positions since the last pawn move or capture, then the search's
const repHi = new Int32Array(1024 + MAX_PLY);

let repBase = 0;  // where the root's key is

let uciChess960 = 0;  // the UCI_Chess960 option: castling is sent and read as king takes rook

function position (fen, moveStrs) {  // @types fen:str moveStrs:strarr

  setFen(fen);

  repBase  = 0;
  repLo[0] = pos[P_KEY];
  repHi[0] = pos[P_KEY + 1];

  for (let i = 0; i < moveStrs.length; i++) {

    genPrep(0, 0);

    const n = genMoves(0, 0, 0, NOISY | QUIET);

    for (let j = 0; j < n; j++) {

      if (formatMove(moves[j]) == moveStrs[i]) {
        playMove(moves[j]);
        break;
      }

    }

  }

  netFresh(0);

}

//}}}
//{{{  playMove
//
// Makes a move at the root: the root becomes the position after it. The net's
// accumulators are not kept up (see netFresh()).
//

function playMove (move) {

  makeMove(0, move);

  for (let i = 0; i < POS_SIZE; i++)
    pos[i] = pos[POS_SIZE + i];

  pos[P_MOVE] = 0;

  // nothing from before a pawn move or capture can be repeated

  if (pos[P_FIFTY] === 0 || repBase >= 1023)
    repBase = 0;
  else
    repBase++;

  repLo[repBase] = pos[P_KEY];
  repHi[repBase] = pos[P_KEY + 1];

}

//}}}
//{{{  isDraw
//
// Is the position at base drawn by the fifty move rule, by repeating an earlier
// position (once is enough) or because neither side can mate?
//

function isDraw (base) {

  const fifty = pos[base + P_FIFTY];

  if (fifty >= 100)
    return 1;

  const kLo = pos[base + P_KEY];
  const kHi = pos[base + P_KEY + 1];
  const i0  = repBase + (base >>> POS_BITS);

  for (let i = i0 - 4; i >= 0 && i >= i0 - fifty; i -= 2) {
    if (repLo[i] === kLo && repHi[i] === kHi)
      return 1;
  }

  // bare kings, or a lone knight or bishop

  const count = pos[base + P_COUNT];

  if (count === 2)
    return 1;

  if (count === 3 && (pos[base + P_PIECE + 2] | pos[base + P_PIECE + 3] | pos[base + P_PIECE + 4] | pos[base + P_PIECE + 5]) !== 0)
    return 1;

  return 0;

}

//}}}
//{{{  formatFen
//
// The FEN of the position at base. The move number is always 1.
//

function formatFen (base) {

  let fen = '';
  let n   = 0;

  //{{{  board

  for (let rank = 7; rank >= 0; rank--) {

    for (let file = 0; file < 8; file++) {

      const sq = (rank << 3) + file;
      const w  = sq >>> 5;
      const b  = 1 << (sq & 31);

      if (((pos[base + P_OCC + w] | pos[base + P_OCC + 2 + w]) & b) === 0)
        n++;

      else {

        if (n) {
          fen += '' + n;
          n = 0;
        }

        fen += PIECE_CHARS[(((pos[base + P_OCC + w] & b) !== 0) ? 0 : 6) + pieceType(base, sq)];

      }
    }

    if (n) {
      fen += '' + n;
      n = 0;
    }

    if (rank > 0)
      fen += '/';

  }

  //}}}
  //{{{  stm

  if (pos[base + P_TURN] === WHITE)
    fen += ' w';
  else
    fen += ' b';

  //}}}
  //{{{  rights

  // K and Q mean the outermost rook on that side of the king, as setFen() reads them. A right
  // that belongs to another rook (Chess960) is written as that rook's file letter.

  const rights = pos[base + P_RIGHTS];

  if (rights) {

    fen += ' ';

    for (let r = 0; r < 4; r++) {

      if ((rights & (1 << r)) === 0)
        continue;

      const colour = r >>> 1;
      const a      = colour * 56;  // the a file square of the back rank
      const rooks  = pos[base + P_PIECE + (ROOK << 1) + colour] & pos[base + P_OCC + (colour << 1) + colour];
      const kingSq = castleKingFrom[r];
      const rookSq = castleRookFrom[r];

      let outer = -1;

      if ((r & 1) === 0) {
        for (let sq = a + 7; sq > kingSq && outer < 0; sq--)
          if ((rooks & (1 << (sq & 31))) !== 0)
            outer = sq;
      }

      else {
        for (let sq = a; sq < kingSq && outer < 0; sq++)
          if ((rooks & (1 << (sq & 31))) !== 0)
            outer = sq;
      }

      const code = rookSq === outer ? ((r & 1) === 0 ? 107 : 113) : 97 + rookSq - a;  // k, q or the file letter

      fen += String.fromCharCode(colour === WHITE ? code - 32 : code);  // upper case for white

    }
  }

  else
    fen += ' -';

  //}}}
  //{{{  ep

  if (pos[base + P_EP])
    fen += ' ' + COORDS[pos[base + P_EP]];

  else
    fen += ' -';

  //}}}

  fen += ' ' + pos[base + P_FIFTY] + ' 1';

  return fen;

}

//}}}
//{{{  flipFen
//
// flipFen is slow. Only use for init/test.
//

function flipFen (fen) {  // @types fen:str

  const parts = fen.split(' ');

  //{{{  board

  const rows = parts[0].split('/');

  let board = '';

  for (let i=rows.length-1; i >= 0; i--) {

    const row = rows[i];

    for (let j=0; j < row.length; j++) {
      const c = row.charCodeAt(j);
      if (c >= 65 && c <= 90)
        board += String.fromCharCode(c + 32);
      else if (c >= 97 && c <= 122)
        board += String.fromCharCode(c - 32);
      else
        board += row.charAt(j);
    }

    if (i > 0)
      board += '/';
  }

  //}}}
  //{{{  stm

  const colour = parts[1] == 'w' ? 'b' : 'w';

  //}}}
  //{{{  rights

  let castling = '';

  for (let i=0; i < parts[2].length; i++) {
    const c = parts[2].charCodeAt(i);  // K, Q or a file letter in either case, or -
    if (c >= 65 && c <= 90)
      castling += String.fromCharCode(c + 32);
    else if (c >= 97 && c <= 122)
      castling += String.fromCharCode(c - 32);
    else
      castling += parts[2].charAt(i);
  }

  //}}}
  //{{{  ep

  let ep = '-';

  if (parts[3] != '-')
    ep = parts[3].charAt(0) + (9 - parseInt(parts[3].charAt(1)));

  //}}}

  return board + ' ' + colour + ' ' + castling + ' ' + ep + ' ' + parts[4] + ' ' + parts[5];

}

//}}}

//}}}
//{{{  tt
//
// The hash table is a flat Int32Array of buckets. A bucket is TT_SLOTS entries and an
// entry is TT_WIDTH words (16 bytes), so a bucket is the size of a cache line.
//
//   word 0  the high word of the hash key (the low word picks the bucket)
//   word 1  move
//   word 2  score << 16 | eval, both int16
//   word 3  age << 16 | type << 8 | depth, 0 when the entry is empty
//
// Age is the number of the search that last used the entry, see ttNewSearch().
// ttGet() only finds the entry: the search reads the words it wants.
//

const TT_WIDTH  = 4;                    // words in an entry
const TT_SLOTS  = 4;                    // entries in a bucket
const TT_BUCKET = TT_SLOTS * TT_WIDTH;  // words in a bucket
const TT_SHIFT  = 4;                    // log2(TT_BUCKET)

let ttDefault = 16;  // mb
let ttSize    = 1;   // entries
let ttMask    = 0;   // buckets - 1
let ttAge     = 0;   // 0..255

let tt = new Int32Array(ttSize * TT_BUCKET);  // one bucket until ttResize()

const ttWidth = 16;  // bytes in an entry

//{{{  ttResize

function ttResize(N_MB) {

  const bytesPerEntry  = ttWidth;
  const requestedBytes = N_MB * 1024 * 1024;
  const entriesNeeded  = requestedBytes / bytesPerEntry;
  const pow2           = Math.ceil(Math.log2(entriesNeeded));

  ttSize = 1 << pow2;
  ttMask = ((ttSize / TT_SLOTS) | 0) - 1;
  ttAge  = 0;

  tt = new Int32Array(ttSize * TT_WIDTH);

  const sm   = silentMode;
  silentMode = 0;

  uciSend('info string tt bits', pow2, 'entries', ttSize, 'bytes', ttWidth * ttSize);

  silentMode = sm;

}

//}}}
//{{{  ttNewSearch

function ttNewSearch () {

  ttAge = (ttAge + 1) & 0xFF;

}

//}}}
//{{{  ttGet
//
// Where the entry for the position at base is in tt[], -1 if there is none.
// An entry that is found becomes this search's.
//

function ttGet (base) {

  const hi = pos[base + P_KEY + 1];
  const b  = (pos[base + P_KEY] & ttMask) << TT_SHIFT;

  for (let i=b; i < b + TT_BUCKET; i += TT_WIDTH) {

    const info = tt[i+3];

    if (tt[i] === hi && info !== 0) {

      if ((info >>> 16) !== ttAge)
        tt[i+3] = (ttAge << 16) | (info & 0xFFFF);

      return i;

    }

  }

  return -1;

}

//}}}
//{{{  ttScore
//
// The score of the entry at slot, as seen from a node at ply: a mate score is
// kept as the distance from the node that stored it.
//

function ttScore (slot, ply) {

  const score = tt[slot+2] >> 16;

  if (score <= -MINMATE && score >= -MATE)
    return score + ply;

  if (score >= MINMATE && score <= MATE)
    return score - ply;

  return score;

}

//}}}
//{{{  ttPut

function ttPut (base, type, depth, score, move, ply, ev) {

  const hi = pos[base + P_KEY + 1];
  const b  = (pos[base + P_KEY] & ttMask) << TT_SHIFT;

  //
  // Use the entry for this position if there is one. If not, replace the entry
  // that is worth least: an empty one, else the shallowest, where each search
  // since an entry was last used counts as 8 plies.
  //

  let slot  = b;
  let same  = 0;
  let worst = INF;

  for (let i=b; i < b + TT_BUCKET; i += TT_WIDTH) {

    const info = tt[i+3];

    if (info !== 0 && tt[i] === hi) {
      slot = i;
      same = 1;
      break;
    }

    const worth = info === 0 ? -INF : (info & 0xFF) - 8 * ((ttAge - (info >>> 16)) & 0xFF);

    if (worth < worst) {
      slot  = i;
      worst = worth;
    }

  }

  // qsearch does not replace a deeper entry that this search has used

  const old = tt[slot+3];

  if (depth === 0 && (old & 0xFF) > 0 && (old >>> 16) === ttAge)
    return;

  if (score <= -MINMATE && score >= -MATE)
    score -= ply;

  else if (score >= MINMATE && score <= MATE)
    score += ply;

  // keep the move of the same position if there is no new one

  if (same === 0 || move !== 0)
    tt[slot+1] = move;

  tt[slot]   = hi;
  tt[slot+2] = (score << 16) | (ev & 0xFFFF);
  tt[slot+3] = (ttAge << 16) | (type << 8) | depth;

}

//}}}
//{{{  ttPrefetch
//
// Does nothing here. In the C build (tools/lozza2c) a call asks the CPU to start loading
// tt[i], so that the bucket of the position just made is in the cache by the time the
// child node looks at it.
//

function ttPrefetch (i) {
}

//}}}
//{{{  ttInit

function ttInit () {

  tt.fill(0);

  ttAge = 0;

}

//}}}
//{{{  ttHashFull
//
// How many of the first 1000 entries this search has used.
//

function ttHashFull () {

  const n = Math.min(1000, ttSize);

  let used = 0;

  for (let i=0; i < n; i++) {
    const info = tt[i * TT_WIDTH + 3];
    if (info !== 0 && (info >>> 16) === ttAge)
      used++;
  }

  return used;

}

//}}}
//{{{  newGame

function newGame() {

  if (ttSize == 1)
    ttResize(ttDefault);

  ttInit();
  quietHist.fill(0);
  captHist.fill(0);
  contHist.fill(0);
  corrHist.fill(0);
  contCorr.fill(0);
  killers.fill(0);

}

//}}}

//}}}
//{{{  moves

//{{{  pieceType
//
// The type of the piece on sq. An empty square gives PAWN, so test the
// occupancy first where that matters.
//

function pieceType (base, sq) {

  const i = base + P_PIECE + (sq >>> 5);
  const s = sq & 31;

  return ((pos[i+2] >>> s) & 1) + (((pos[i+4] >>> s) & 1) << 1) + ((pos[i+6] >>> s) & 1) * 3 + (((pos[i+8] >>> s) & 1) << 2) + ((pos[i+10] >>> s) & 1) * 5;

}

//}}}
//{{{  addCaptures
//
// Adds the captures by the piece of the given type on from of what is on each
// square of the target set. Returns the next free slot. Squares are taken
// lowest first, here and everywhere else, so that a C build with 64-bit boards
// makes the same list.
//

function addCaptures (base, m, from, type, tLo, tHi) {

  const mv = from | (type << M_TYPE) | M_CAPTURE;

  while ((tLo | tHi) !== 0) {

    let to = 0;

    if (tLo !== 0) {
      to   = 31 - Math.clz32(tLo & -tLo);
      tLo &= tLo - 1;
    }

    else {
      to   = 63 - Math.clz32(tHi & -tHi);
      tHi &= tHi - 1;
    }

    moves[m++] = mv | (to << M_TO) | (pieceType(base, to) << M_VICTIM);

  }

  return m;

}

//}}}
//{{{  addQuiets
//
// Adds the moves of the piece of the given type on from to each (empty) square
// of the target set.
//

function addQuiets (m, from, type, tLo, tHi) {

  const mv = from | (type << M_TYPE);

  while ((tLo | tHi) !== 0) {

    let to = 0;

    if (tLo !== 0) {
      to   = 31 - Math.clz32(tLo & -tLo);
      tLo &= tLo - 1;
    }

    else {
      to   = 63 - Math.clz32(tHi & -tHi);
      tHi &= tHi - 1;
    }

    moves[m++] = mv | (to << M_TO);

  }

  return m;

}

//}}}
//{{{  addPawnMoves
//
// Adds the pawn moves that arrive on each square of the target set, each from
// the square delta below it. A move to the first or last rank is four promotions.
//

function addPawnMoves (base, m, tLo, tHi, delta, flags) {

  while ((tLo | tHi) !== 0) {

    let to = 0;

    if (tLo !== 0) {
      to   = 31 - Math.clz32(tLo & -tLo);
      tLo &= tLo - 1;
    }

    else {
      to   = 63 - Math.clz32(tHi & -tHi);
      tHi &= tHi - 1;
    }

    let mv = (to - delta) | (to << M_TO) | flags;

    if ((flags & M_CAPTURE) !== 0)
      mv |= pieceType(base, to) << M_VICTIM;

    if (((to + 8) & 63) < 16) {
      moves[m++] = mv | (QUEEN  << M_PROMO);
      moves[m++] = mv | (ROOK   << M_PROMO);
      moves[m++] = mv | (BISHOP << M_PROMO);
      moves[m++] = mv | (KNIGHT << M_PROMO);
    }

    else
      moves[m++] = mv;

  }

  return m;

}

//}}}
//{{{  genPawns
//
// Pushes and captures (not en passant) of the given pawns of colour us that
// land on the squares of the mask. A push to the last rank is a promotion, so
// it is noisy.
//

const RANK_1 = 0x000000FF;   // in the low word
const RANK_8 = ~0x00FFFFFF;  // in the high word

function genPawns (base, m, us, pLo, pHi, maskLo, maskHi, kind) {

  const them    = us ^ 1;
  const emptyLo = ~(pos[base + P_OCC]     | pos[base + P_OCC + 2]);
  const emptyHi = ~(pos[base + P_OCC + 1] | pos[base + P_OCC + 3]);

  const nm = ((kind & NOISY) !== 0) ? -1 : 0;
  const qm = ((kind & QUIET) !== 0) ? -1 : 0;

  const capLo = pos[base + P_OCC + (them << 1)]     & maskLo & nm;
  const capHi = pos[base + P_OCC + (them << 1) + 1] & maskHi & nm;

  const aLo = pLo & NOT_A;
  const aHi = pHi & NOT_A;
  const hLo = pLo & NOT_H;
  const hHi = pHi & NOT_H;

  if (us === WHITE) {

    const s1Lo = (pLo << 8) & emptyLo;
    const s1Hi = ((pHi << 8) | (pLo >>> 24)) & emptyHi;
    const s2Lo = ((s1Lo & 0x00FF0000) << 8) & emptyLo;

    m = addPawnMoves(base, m, s1Lo & maskLo & qm, s1Hi & maskHi & ((qm & ~RANK_8) | (nm & RANK_8)), 8, 0);
    m = addPawnMoves(base, m, s2Lo & maskLo & qm, 0, 16, M_DOUBLE);
    m = addPawnMoves(base, m, (aLo << 7) & capLo, ((aHi << 7) | (aLo >>> 25)) & capHi, 7, M_CAPTURE);
    m = addPawnMoves(base, m, (hLo << 9) & capLo, ((hHi << 9) | (hLo >>> 23)) & capHi, 9, M_CAPTURE);

  }

  else {

    const s1Lo = ((pLo >>> 8) | (pHi << 24)) & emptyLo;
    const s1Hi = (pHi >>> 8) & emptyHi;
    const s2Hi = ((s1Hi & 0x0000FF00) >>> 8) & emptyHi;

    m = addPawnMoves(base, m, s1Lo & maskLo & ((qm & ~RANK_1) | (nm & RANK_1)), s1Hi & maskHi & qm, -8, 0);
    m = addPawnMoves(base, m, 0, s2Hi & maskHi & qm, -16, M_DOUBLE);
    m = addPawnMoves(base, m, ((hLo >>> 7) | (hHi << 25)) & capLo, (hHi >>> 7) & capHi, -7, M_CAPTURE);
    m = addPawnMoves(base, m, ((aLo >>> 9) | (aHi << 23)) & capLo, (aHi >>> 9) & capHi, -9, M_CAPTURE);

  }

  return m;

}

//}}}
//{{{  isAttacked
//
// Is sq attacked by a piece of colour by?
//

function isAttacked (base, sq, by) {

  const byLo = pos[base + P_OCC + (by << 1)];
  const byHi = pos[base + P_OCC + (by << 1) + 1];

  const s = sq << 1;
  const p = (((by ^ 1) << 6) | sq) << 1;

  if (((PAWN_ATT[p] & pos[base + P_PIECE] & byLo) | (PAWN_ATT[p+1] & pos[base + P_PIECE + 1] & byHi)) !== 0)
    return 1;

  if (((KNIGHT_ATT[s] & pos[base + P_PIECE + 2] & byLo) | (KNIGHT_ATT[s+1] & pos[base + P_PIECE + 3] & byHi)) !== 0)
    return 1;

  if (((KING_ATT[s] & pos[base + P_PIECE + 10] & byLo) | (KING_ATT[s+1] & pos[base + P_PIECE + 11] & byHi)) !== 0)
    return 1;

  const occLo = pos[base + P_OCC]     | pos[base + P_OCC + 2];
  const occHi = pos[base + P_OCC + 1] | pos[base + P_OCC + 3];

  const qLo = pos[base + P_PIECE + 8] & byLo;
  const qHi = pos[base + P_PIECE + 9] & byHi;

  const bi = bishopIdx(sq, occLo, occHi);

  if (((SLIDE_ATT[bi] & ((pos[base + P_PIECE + 4] & byLo) | qLo)) | (SLIDE_ATT[bi+1] & ((pos[base + P_PIECE + 5] & byHi) | qHi))) !== 0)
    return 1;

  const ri = rookIdx(sq, occLo, occHi);

  if (((SLIDE_ATT[ri] & ((pos[base + P_PIECE + 6] & byLo) | qLo)) | (SLIDE_ATT[ri+1] & ((pos[base + P_PIECE + 7] & byHi) | qHi))) !== 0)
    return 1;

  return 0;

}

//}}}
//{{{  genPrep
//
// Works out what the generator needs to make only legal moves from the position
// at base, into the G_SIZE words of ginfo[] at g. Call it once for a position,
// before genMoves(). It also says whether the side to move is in check.
//

function genPrep (base, g) {

  const us   = pos[base + P_TURN];
  const them = us ^ 1;

  const usLo   = pos[base + P_OCC + (us << 1)];
  const usHi   = pos[base + P_OCC + (us << 1) + 1];
  const themLo = pos[base + P_OCC + (them << 1)];
  const themHi = pos[base + P_OCC + (them << 1) + 1];
  const occLo  = usLo | themLo;
  const occHi  = usHi | themHi;

  const pLo = pos[base + P_PIECE]     & themLo;  // their pieces by type
  const pHi = pos[base + P_PIECE + 1] & themHi;
  const nLo = pos[base + P_PIECE + 2] & themLo;
  const nHi = pos[base + P_PIECE + 3] & themHi;
  const qLo = pos[base + P_PIECE + 8] & themLo;
  const qHi = pos[base + P_PIECE + 9] & themHi;

  const diagLo = (pos[base + P_PIECE + 4] & themLo) | qLo;  // their bishops and queens
  const diagHi = (pos[base + P_PIECE + 5] & themHi) | qHi;
  const orthLo = (pos[base + P_PIECE + 6] & themLo) | qLo;  // their rooks and queens
  const orthHi = (pos[base + P_PIECE + 7] & themHi) | qHi;

  const ukLo = pos[base + P_PIECE + 10] & usLo;
  const ukHi = pos[base + P_PIECE + 11] & usHi;
  const ksq  = (ukLo !== 0) ? 31 - Math.clz32(ukLo & -ukLo) : 63 - Math.clz32(ukHi & -ukHi);
  const ks   = ksq << 1;

  let xLo = 0;
  let xHi = 0;
  let sq  = 0;

  //{{{  danger: the squares they attack, with our king lifted off the board

  const oLo = occLo ^ ukLo;
  const oHi = occHi ^ ukHi;

  let dLo = 0;
  let dHi = 0;

  if (them === WHITE) {
    dLo = ((pLo & NOT_A) << 7) | ((pLo & NOT_H) << 9);
    dHi = (((pHi & NOT_A) << 7) | ((pLo & NOT_A) >>> 25)) | (((pHi & NOT_H) << 9) | ((pLo & NOT_H) >>> 23));
  }

  else {
    dLo = (((pLo & NOT_H) >>> 7) | ((pHi & NOT_H) << 25)) | (((pLo & NOT_A) >>> 9) | ((pHi & NOT_A) << 23));
    dHi = ((pHi & NOT_H) >>> 7) | ((pHi & NOT_A) >>> 9);
  }

  xLo = nLo;
  xHi = nHi;

  while ((xLo | xHi) !== 0) {

    if (xLo !== 0) {
      sq   = 31 - Math.clz32(xLo & -xLo);
      xLo &= xLo - 1;
    }
    else {
      sq   = 63 - Math.clz32(xHi & -xHi);
      xHi &= xHi - 1;
    }

    dLo |= KNIGHT_ATT[sq << 1];
    dHi |= KNIGHT_ATT[(sq << 1) + 1];

  }

  xLo = pos[base + P_PIECE + 10] & themLo;
  xHi = pos[base + P_PIECE + 11] & themHi;
  sq  = (xLo !== 0) ? 31 - Math.clz32(xLo & -xLo) : 63 - Math.clz32(xHi & -xHi);

  dLo |= KING_ATT[sq << 1];
  dHi |= KING_ATT[(sq << 1) + 1];

  xLo = diagLo;
  xHi = diagHi;

  while ((xLo | xHi) !== 0) {

    if (xLo !== 0) {
      sq   = 31 - Math.clz32(xLo & -xLo);
      xLo &= xLo - 1;
    }
    else {
      sq   = 63 - Math.clz32(xHi & -xHi);
      xHi &= xHi - 1;
    }

    const i = bishopIdx(sq, oLo, oHi);

    dLo |= SLIDE_ATT[i];
    dHi |= SLIDE_ATT[i+1];

  }

  xLo = orthLo;
  xHi = orthHi;

  while ((xLo | xHi) !== 0) {

    if (xLo !== 0) {
      sq   = 31 - Math.clz32(xLo & -xLo);
      xLo &= xLo - 1;
    }
    else {
      sq   = 63 - Math.clz32(xHi & -xHi);
      xHi &= xHi - 1;
    }

    const i = rookIdx(sq, oLo, oHi);

    dLo |= SLIDE_ATT[i];
    dHi |= SLIDE_ATT[i+1];

  }

  //}}}
  //{{{  check: the squares a move must go to (take the checker or block it)

  let tgtLo  = -1;
  let tgtHi  = -1;
  let checks = 0;

  if (((dLo & ukLo) | (dHi & ukHi)) !== 0) {

    const bi = bishopIdx(ksq, occLo, occHi);
    const ri = rookIdx(ksq, occLo, occHi);
    const pi = ((us << 6) | ksq) << 1;

    const cLo = (PAWN_ATT[pi]   & pLo) | (KNIGHT_ATT[ks]   & nLo) | (SLIDE_ATT[bi]   & diagLo) | (SLIDE_ATT[ri]   & orthLo);
    const cHi = (PAWN_ATT[pi+1] & pHi) | (KNIGHT_ATT[ks+1] & nHi) | (SLIDE_ATT[bi+1] & diagHi) | (SLIDE_ATT[ri+1] & orthHi);

    // two checkers: only the king can move

    if ((cLo !== 0 && cHi !== 0) || (cLo & (cLo - 1)) !== 0 || (cHi & (cHi - 1)) !== 0) {
      tgtLo  = 0;
      tgtHi  = 0;
      checks = 2;
    }

    else {

      const csq = (cLo !== 0) ? 31 - Math.clz32(cLo & -cLo) : 63 - Math.clz32(cHi & -cHi);
      const i   = ((ksq << 6) | csq) << 1;

      tgtLo  = BETWEEN[i]   | cLo;
      tgtHi  = BETWEEN[i+1] | cHi;
      checks = 1;

    }

  }

  //}}}
  //{{{  pins: our pieces that stand alone between our king and one of their sliders

  let pinLo = 0;
  let pinHi = 0;

  xLo = (BISHOP_RAYS[ks]   & diagLo) | (ROOK_RAYS[ks]   & orthLo);
  xHi = (BISHOP_RAYS[ks+1] & diagHi) | (ROOK_RAYS[ks+1] & orthHi);

  while ((xLo | xHi) !== 0) {

    if (xLo !== 0) {
      sq   = 31 - Math.clz32(xLo & -xLo);
      xLo &= xLo - 1;
    }
    else {
      sq   = 63 - Math.clz32(xHi & -xHi);
      xHi &= xHi - 1;
    }

    const i   = ((ksq << 6) | sq) << 1;
    const wLo = BETWEEN[i]   & occLo;
    const wHi = BETWEEN[i+1] & occHi;

    // exactly one piece between (one of theirs does no harm: only our pieces are looked up)

    if ((wLo | wHi) !== 0 && (wLo === 0 || wHi === 0) && (wLo & (wLo - 1)) === 0 && (wHi & (wHi - 1)) === 0) {
      pinLo |= wLo;
      pinHi |= wHi;
    }

  }

  //}}}

  ginfo[g + G_DANGER]     = dLo;
  ginfo[g + G_DANGER + 1] = dHi;
  ginfo[g + G_TARGET]     = tgtLo;
  ginfo[g + G_TARGET + 1] = tgtHi;
  ginfo[g + G_PINNED]     = pinLo;
  ginfo[g + G_PINNED + 1] = pinHi;
  ginfo[g + G_KING]       = ksq;
  ginfo[g + G_CHECKS]     = checks;

}

//}}}
//{{{  genMoves
//
// Writes the legal moves of the given kind (NOISY, QUIET or both) of the
// position at base to moves[] from slot m and returns the slot after the last.
// g is where genPrep() put its results for the position.
//

function genMoves (base, g, m, kind) {

  const us   = pos[base + P_TURN];
  const them = us ^ 1;

  const usLo   = pos[base + P_OCC + (us << 1)];
  const usHi   = pos[base + P_OCC + (us << 1) + 1];
  const themLo = pos[base + P_OCC + (them << 1)];
  const themHi = pos[base + P_OCC + (them << 1) + 1];
  const occLo  = usLo | themLo;
  const occHi  = usHi | themHi;

  const dLo   = ginfo[g + G_DANGER];
  const dHi   = ginfo[g + G_DANGER + 1];
  const tgtLo = ginfo[g + G_TARGET];
  const tgtHi = ginfo[g + G_TARGET + 1];
  const pinLo = ginfo[g + G_PINNED];
  const pinHi = ginfo[g + G_PINNED + 1];
  const ksq   = ginfo[g + G_KING];
  const ks    = ksq << 1;

  const nm = ((kind & NOISY) !== 0) ? -1 : 0;
  const qm = ((kind & QUIET) !== 0) ? -1 : 0;

  let xLo = 0;
  let xHi = 0;
  let sq  = 0;

  //{{{  king

  xLo = KING_ATT[ks]   & ~dLo;
  xHi = KING_ATT[ks+1] & ~dHi;

  m = addCaptures(base, m, ksq, KING, xLo & themLo & nm, xHi & themHi & nm);
  m = addQuiets(m, ksq, KING, xLo & ~occLo & qm, xHi & ~occHi & qm);

  if (ginfo[g + G_CHECKS] > 1)
    return m;

  //}}}

  const capLo = themLo & tgtLo & nm;  // where a piece other than the king may capture
  const capHi = themHi & tgtHi & nm;
  const quiLo = ~occLo & tgtLo & qm;  // and where it may go without capturing
  const quiHi = ~occHi & tgtHi & qm;

  //{{{  knights (a pinned knight cannot move)

  xLo = pos[base + P_PIECE + 2] & usLo & ~pinLo;
  xHi = pos[base + P_PIECE + 3] & usHi & ~pinHi;

  while ((xLo | xHi) !== 0) {

    if (xLo !== 0) {
      sq   = 31 - Math.clz32(xLo & -xLo);
      xLo &= xLo - 1;
    }
    else {
      sq   = 63 - Math.clz32(xHi & -xHi);
      xHi &= xHi - 1;
    }

    const aLo = KNIGHT_ATT[sq << 1];
    const aHi = KNIGHT_ATT[(sq << 1) + 1];

    m = addCaptures(base, m, sq, KNIGHT, aLo & capLo, aHi & capHi);
    m = addQuiets(m, sq, KNIGHT, aLo & quiLo, aHi & quiHi);

  }

  //}}}
  //{{{  bishops

  xLo = pos[base + P_PIECE + 4] & usLo;
  xHi = pos[base + P_PIECE + 5] & usHi;

  while ((xLo | xHi) !== 0) {

    let pinned = 0;

    if (xLo !== 0) {
      const b = xLo & -xLo;
      sq      = 31 - Math.clz32(b);
      xLo    ^= b;
      pinned  = pinLo & b;
    }
    else {
      const b = xHi & -xHi;
      sq      = 63 - Math.clz32(b);
      xHi    ^= b;
      pinned  = pinHi & b;
    }

    const i = bishopIdx(sq, occLo, occHi);

    let aLo = SLIDE_ATT[i];
    let aHi = SLIDE_ATT[i+1];

    if (pinned !== 0) {
      const l = ((ksq << 6) | sq) << 1;
      aLo &= LINE[l];
      aHi &= LINE[l+1];
    }

    m = addCaptures(base, m, sq, BISHOP, aLo & capLo, aHi & capHi);
    m = addQuiets(m, sq, BISHOP, aLo & quiLo, aHi & quiHi);

  }

  //}}}
  //{{{  rooks

  xLo = pos[base + P_PIECE + 6] & usLo;
  xHi = pos[base + P_PIECE + 7] & usHi;

  while ((xLo | xHi) !== 0) {

    let pinned = 0;

    if (xLo !== 0) {
      const b = xLo & -xLo;
      sq      = 31 - Math.clz32(b);
      xLo    ^= b;
      pinned  = pinLo & b;
    }
    else {
      const b = xHi & -xHi;
      sq      = 63 - Math.clz32(b);
      xHi    ^= b;
      pinned  = pinHi & b;
    }

    const i = rookIdx(sq, occLo, occHi);

    let aLo = SLIDE_ATT[i];
    let aHi = SLIDE_ATT[i+1];

    if (pinned !== 0) {
      const l = ((ksq << 6) | sq) << 1;
      aLo &= LINE[l];
      aHi &= LINE[l+1];
    }

    m = addCaptures(base, m, sq, ROOK, aLo & capLo, aHi & capHi);
    m = addQuiets(m, sq, ROOK, aLo & quiLo, aHi & quiHi);

  }

  //}}}
  //{{{  queens

  xLo = pos[base + P_PIECE + 8] & usLo;
  xHi = pos[base + P_PIECE + 9] & usHi;

  while ((xLo | xHi) !== 0) {

    let pinned = 0;

    if (xLo !== 0) {
      const b = xLo & -xLo;
      sq      = 31 - Math.clz32(b);
      xLo    ^= b;
      pinned  = pinLo & b;
    }
    else {
      const b = xHi & -xHi;
      sq      = 63 - Math.clz32(b);
      xHi    ^= b;
      pinned  = pinHi & b;
    }

    const i = bishopIdx(sq, occLo, occHi);
    const j = rookIdx(sq, occLo, occHi);

    let aLo = SLIDE_ATT[i]   | SLIDE_ATT[j];
    let aHi = SLIDE_ATT[i+1] | SLIDE_ATT[j+1];

    if (pinned !== 0) {
      const l = ((ksq << 6) | sq) << 1;
      aLo &= LINE[l];
      aHi &= LINE[l+1];
    }

    m = addCaptures(base, m, sq, QUEEN, aLo & capLo, aHi & capHi);
    m = addQuiets(m, sq, QUEEN, aLo & quiLo, aHi & quiHi);

  }

  //}}}
  //{{{  pawns

  const pLo = pos[base + P_PIECE]     & usLo;
  const pHi = pos[base + P_PIECE + 1] & usHi;

  m = genPawns(base, m, us, pLo & ~pinLo, pHi & ~pinHi, tgtLo, tgtHi, kind);

  // a pinned pawn, one at a time, kept to the line of its pin

  xLo = pLo & pinLo;
  xHi = pHi & pinHi;

  while ((xLo | xHi) !== 0) {

    let bitLo = 0;
    let bitHi = 0;

    if (xLo !== 0) {
      bitLo = xLo & -xLo;
      sq    = 31 - Math.clz32(bitLo);
      xLo  ^= bitLo;
    }
    else {
      bitHi = xHi & -xHi;
      sq    = 63 - Math.clz32(bitHi);
      xHi  ^= bitHi;
    }

    const l = ((ksq << 6) | sq) << 1;

    m = genPawns(base, m, us, bitLo, bitHi, tgtLo & LINE[l], tgtHi & LINE[l+1], kind);

  }

  //}}}
  //{{{  en passant

  const ep = pos[base + P_EP];

  if (ep !== 0 && nm !== 0) {

    const capSq = (us === WHITE) ? ep - 8 : ep + 8;
    const e     = ((them << 6) | ep) << 1;

    // in check it must take the checker (the target set then holds the checker and the squares between)

    if ((((capSq < 32) ? tgtLo : tgtHi) & (1 << (capSq & 31))) !== 0) {

      const diagLo = (pos[base + P_PIECE + 4] | pos[base + P_PIECE + 8]) & themLo;
      const diagHi = (pos[base + P_PIECE + 5] | pos[base + P_PIECE + 9]) & themHi;
      const orthLo = (pos[base + P_PIECE + 6] | pos[base + P_PIECE + 8]) & themLo;
      const orthHi = (pos[base + P_PIECE + 7] | pos[base + P_PIECE + 9]) & themHi;

      xLo = PAWN_ATT[e]   & pLo;
      xHi = PAWN_ATT[e+1] & pHi;

      while ((xLo | xHi) !== 0) {

        if (xLo !== 0) {
          sq   = 31 - Math.clz32(xLo & -xLo);
          xLo &= xLo - 1;
        }
        else {
          sq   = 63 - Math.clz32(xHi & -xHi);
          xHi &= xHi - 1;
        }

        // the board after the capture: two pawns gone from a rank, one on the ep square. no slider may see the king

        let aLo = occLo;
        let aHi = occHi;

        if (us === WHITE)
          aHi = (aHi ^ (1 << (sq & 31)) ^ (1 << (capSq & 31))) | (1 << (ep & 31));
        else
          aLo = (aLo ^ (1 << sq) ^ (1 << capSq)) | (1 << ep);

        const i = bishopIdx(ksq, aLo, aHi);
        const j = rookIdx(ksq, aLo, aHi);

        if (((SLIDE_ATT[i] & diagLo) | (SLIDE_ATT[i+1] & diagHi) | (SLIDE_ATT[j] & orthLo) | (SLIDE_ATT[j+1] & orthHi)) === 0)
          moves[m++] = sq | (ep << M_TO) | M_CAPTURE | M_EP;

      }
    }
  }

  //}}}
  //{{{  castling

  const rights = pos[base + P_RIGHTS] & (3 << (us << 1));

  if (rights !== 0 && qm !== 0 && ginfo[g + G_CHECKS] === 0) {

    const occW  = (us === WHITE) ? occLo : occHi;   // the back rank's word
    const dW    = (us === WHITE) ? dLo   : dHi;
    const orthW = (pos[base + P_PIECE + 6 + us] | pos[base + P_PIECE + 8 + us]) & ((us === WHITE) ? themLo : themHi);

    for (let r = us << 1; r < (us << 1) + 2; r++) {
      if ((rights & (1 << r)) !== 0 && (occW & castleEmpty[r]) === 0 && (dW & castleSafe[r]) === 0 && (orthW & castleShield[r]) === 0)
        moves[m++] = castleKingFrom[r] | (CASTLE_KING_TO[r] << M_TO) | (KING << M_TYPE) | M_CASTLE;
    }

  }

  //}}}

  return m;

}

//}}}
//{{{  formatMove

function formatMove (move) {

  let moveStr = '0000';  // the UCI null move, sent as bestmove when there is no legal move

  if (move !== 0) {

    const from = move & 63;
    const to   = (move >>> M_TO) & 63;

    moveStr = COORDS[from] + COORDS[to];

    if (uciChess960 !== 0 && (move & M_CASTLE) !== 0)
      moveStr = COORDS[from] + COORDS[castleRookFrom[((to >>> 5) << 1) | (((to & 7) === 2) ? 1 : 0)]];  // king takes rook

    moveStr = moveStr + PROMOTES[(move >>> M_PROMO) & 7];

  }

  return moveStr;

}

//}}}
//{{{  makeMove
//
// Writes the position after the move to the next ply's block. Nothing is
// undone afterwards: the block at base is untouched. A piece on a square is a
// feature of the net, and its hash key number is at twice that.
//

function makeMove (base, move) {

  const c = base + POS_SIZE;

  for (let i = 0; i < P_TURN; i++)  // the boards; the rest is written below
    pos[c + i] = pos[base + i];

  const from = move & 63;
  const to   = (move >>> M_TO) & 63;
  const type = (move >>> M_TYPE) & 7;
  const us   = pos[base + P_TURN];
  const them = us ^ 1;

  const fw = from >>> 5;
  const fb = 1 << (from & 31);
  const tw = to >>> 5;
  const tb = 1 << (to & 31);

  const uo = c + P_OCC + (us << 1);    // our pieces
  const vo = c + P_OCC + (them << 1);  // theirs

  const fu = (us * 6) << 6;            // the features of our pieces
  const fv = (them * 6) << 6;          // and theirs

  const rights0 = pos[base + P_RIGHTS];
  const rights  = rights0 & RIGHTS_MASK[from] & RIGHTS_MASK[to];
  const ep0     = pos[base + P_EP] << 1;

  let kLo   = pos[base + P_KEY]     ^ ZOB[Z_TURN]     ^ ZOB[Z_EP + ep0];
  let kHi   = pos[base + P_KEY + 1] ^ ZOB[Z_TURN + 1] ^ ZOB[Z_EP + ep0 + 1];
  let ep    = 0;
  let fifty = pos[base + P_FIFTY] + 1;
  let count = pos[base + P_COUNT];

  if ((move & M_CASTLE) !== 0) {

    // king and rook are lifted and then put down, as either may land where the other was (or stay put)

    const r   = (tw << 1) | (((to & 7) === 2) ? 1 : 0);
    const rfr = castleRookFrom[r];
    const rto = CASTLE_ROOK_TO[r];
    const rf  = 1 << (rfr & 31);
    const rt  = 1 << (rto & 31);

    pos[uo + tw]                        = (pos[uo + tw] & ~(fb | rf)) | tb | rt;
    pos[c + P_PIECE + (KING << 1) + tw] = (pos[c + P_PIECE + (KING << 1) + tw] & ~fb) | tb;
    pos[c + P_PIECE + (ROOK << 1) + tw] = (pos[c + P_PIECE + (ROOK << 1) + tw] & ~rf) | rt;

    const f0 = fu + (KING << 6) + to;
    const f1 = fu + (ROOK << 6) + rto;
    const f2 = fu + (KING << 6) + from;
    const f3 = fu + (ROOK << 6) + rfr;

    kLo ^= ZOB[f0 << 1]       ^ ZOB[f1 << 1]       ^ ZOB[f2 << 1]       ^ ZOB[f3 << 1];
    kHi ^= ZOB[(f0 << 1) + 1] ^ ZOB[(f1 << 1) + 1] ^ ZOB[(f2 << 1) + 1] ^ ZOB[(f3 << 1) + 1];

    pos[c + P_UE]     = UE_CASTLE;
    pos[c + P_UF]     = f0 * NET_H1_SIZE;
    pos[c + P_UF + 1] = f1 * NET_H1_SIZE;
    pos[c + P_UF + 2] = f2 * NET_H1_SIZE;
    pos[c + P_UF + 3] = f3 * NET_H1_SIZE;

  }

  else {

    const promo  = (move >>> M_PROMO) & 7;
    const placed = (promo !== 0) ? promo : type;

    const f0 = fu + (placed << 6) + to;
    const f1 = fu + (type << 6) + from;

    pos[c + P_UE] = UE_MOVE;

    if ((move & M_CAPTURE) !== 0) {

      let f2 = 0;

      if ((move & M_EP) !== 0) {

        // their pawn is on the same word as the ep square

        const cb = (us === WHITE) ? tb >>> 8 : tb << 8;

        pos[c + P_PIECE + tw] ^= cb;
        pos[vo + tw]          ^= cb;

        f2 = fv + ((us === WHITE) ? to - 8 : to + 8);

      }

      else {

        const victim = (move >>> M_VICTIM) & 7;

        pos[c + P_PIECE + (victim << 1) + tw] ^= tb;
        pos[vo + tw]                          ^= tb;

        f2 = fv + (victim << 6) + to;

      }

      kLo ^= ZOB[f2 << 1];
      kHi ^= ZOB[(f2 << 1) + 1];

      fifty = 0;
      count--;

      pos[c + P_UE]     = UE_CAPTURE;
      pos[c + P_UF + 2] = f2 * NET_H1_SIZE;

    }

    pos[uo + fw] ^= fb;
    pos[uo + tw] ^= tb;

    pos[c + P_PIECE + (type << 1) + fw]   ^= fb;
    pos[c + P_PIECE + (placed << 1) + tw] ^= tb;

    kLo ^= ZOB[f0 << 1]       ^ ZOB[f1 << 1];
    kHi ^= ZOB[(f0 << 1) + 1] ^ ZOB[(f1 << 1) + 1];

    pos[c + P_UF]     = f0 * NET_H1_SIZE;
    pos[c + P_UF + 1] = f1 * NET_H1_SIZE;

    if (type === PAWN) {

      fifty = 0;

      // the en passant square is only kept when one of their pawns attacks it (it is on the word of the to square)

      if ((move & M_DOUBLE) !== 0) {

        const sq = (from + to) >>> 1;

        if ((PAWN_ATT[(((us << 6) | sq) << 1) + tw] & pos[c + P_PIECE + tw] & pos[vo + tw]) !== 0)
          ep = sq;

      }

    }

  }

  if (rights !== rights0) {
    kLo ^= ZOB[Z_RIGHTS + (rights0 << 1)]     ^ ZOB[Z_RIGHTS + (rights << 1)];
    kHi ^= ZOB[Z_RIGHTS + (rights0 << 1) + 1] ^ ZOB[Z_RIGHTS + (rights << 1) + 1];
  }

  pos[c + P_TURN]    = them;
  pos[c + P_RIGHTS]  = rights;
  pos[c + P_EP]      = ep;
  pos[c + P_FIFTY]   = fifty;
  pos[c + P_KEY]     = kLo ^ ZOB[Z_EP + (ep << 1)];
  pos[c + P_KEY + 1] = kHi ^ ZOB[Z_EP + (ep << 1) + 1];
  pos[c + P_COUNT]   = count;
  pos[c + P_MOVE]    = move;

}

//}}}
//{{{  makeNull
//
// Writes the position with the other side to move to the next ply's block.
//

function makeNull (base) {

  const c = base + POS_SIZE;

  for (let i = 0; i < P_TURN; i++)
    pos[c + i] = pos[base + i];

  const ep0 = pos[base + P_EP] << 1;

  pos[c + P_TURN]    = pos[base + P_TURN] ^ 1;
  pos[c + P_RIGHTS]  = pos[base + P_RIGHTS];
  pos[c + P_EP]      = 0;
  pos[c + P_FIFTY]   = 0;  // so that nothing counts as a repetition across it
  pos[c + P_KEY]     = pos[base + P_KEY]     ^ ZOB[Z_TURN]     ^ ZOB[Z_EP + ep0];
  pos[c + P_KEY + 1] = pos[base + P_KEY + 1] ^ ZOB[Z_TURN + 1] ^ ZOB[Z_EP + ep0 + 1];
  pos[c + P_COUNT]   = pos[base + P_COUNT];
  pos[c + P_MOVE]    = 0;
  pos[c + P_UE]      = UE_COPY;

}

//}}}

//{{{  see
//
// Does the move come out of the exchanges on its to square at least threshold
// ahead (in SEE_VALUE units)? Each side takes back with its least valuable
// piece while that pays. Pins are not looked at. Castling, promotions and en
// passant are taken to be worth nothing either way.
//

const SEE_VALUE = new Int32Array([100, 300, 300, 500, 900, 10000]);  // by type

function see (base, move, threshold) {

  if ((move & (M_CASTLE | M_EP | (7 << M_PROMO))) !== 0)
    return (threshold <= 0) | 0;

  const from = move & 63;
  const to   = (move >>> M_TO) & 63;
  const type = (move >>> M_TYPE) & 7;

  // swap is what the side about to take would be down if it stopped now

  let swap = -threshold;

  if ((move & M_CAPTURE) !== 0)
    swap += SEE_VALUE[(move >>> M_VICTIM) & 7];

  if (swap < 0)
    return 0;  // not enough even if the piece is not taken back

  swap = SEE_VALUE[type] - swap;

  if (swap <= 0)
    return 1;  // enough even if the piece is taken back for nothing

  //{{{  play it out

  let occLo = pos[base + P_OCC]     | pos[base + P_OCC + 2];
  let occHi = pos[base + P_OCC + 1] | pos[base + P_OCC + 3];

  if (from < 32)
    occLo ^= 1 << from;
  else
    occHi ^= 1 << (from & 31);

  const diagLo = pos[base + P_PIECE + 4] | pos[base + P_PIECE + 8];  // bishops and queens of both colours
  const diagHi = pos[base + P_PIECE + 5] | pos[base + P_PIECE + 9];
  const orthLo = pos[base + P_PIECE + 6] | pos[base + P_PIECE + 8];  // rooks and queens
  const orthHi = pos[base + P_PIECE + 7] | pos[base + P_PIECE + 9];

  const t2 = to << 1;
  const bi = bishopIdx(to, occLo, occHi);
  const ri = rookIdx(to, occLo, occHi);

  // everything of either colour that attacks the to square, less whatever has been lifted off

  let aLo = (PAWN_ATT[t2]       & pos[base + P_PIECE]     & pos[base + P_OCC + 2])
          | (PAWN_ATT[128 + t2] & pos[base + P_PIECE]     & pos[base + P_OCC])
          | (KNIGHT_ATT[t2]     & pos[base + P_PIECE + 2])
          | (KING_ATT[t2]       & pos[base + P_PIECE + 10])
          | (SLIDE_ATT[bi]      & diagLo)
          | (SLIDE_ATT[ri]      & orthLo);

  let aHi = (PAWN_ATT[t2 + 1]   & pos[base + P_PIECE + 1] & pos[base + P_OCC + 3])
          | (PAWN_ATT[129 + t2] & pos[base + P_PIECE + 1] & pos[base + P_OCC + 1])
          | (KNIGHT_ATT[t2 + 1] & pos[base + P_PIECE + 3])
          | (KING_ATT[t2 + 1]   & pos[base + P_PIECE + 11])
          | (SLIDE_ATT[bi + 1]  & diagHi)
          | (SLIDE_ATT[ri + 1]  & orthHi);

  aLo &= occLo;
  aHi &= occHi;

  let col = pos[base + P_TURN];
  let res = 1;

  while (1) {

    col ^= 1;

    const myLo = aLo & pos[base + P_OCC + (col << 1)];
    const myHi = aHi & pos[base + P_OCC + (col << 1) + 1];

    if ((myLo | myHi) === 0)
      break;

    // its least valuable attacker

    let t   = PAWN;
    let xLo = myLo & pos[base + P_PIECE];
    let xHi = myHi & pos[base + P_PIECE + 1];

    while ((xLo | xHi) === 0) {
      t++;
      xLo = myLo & pos[base + P_PIECE + (t << 1)];
      xHi = myHi & pos[base + P_PIECE + (t << 1) + 1];
    }

    res ^= 1;

    if (t !== KING) {

      swap = SEE_VALUE[t] - swap;

      if (swap < res)
        break;

    }

    // lift it off, and see what was behind it

    if (xLo !== 0)
      occLo ^= xLo & -xLo;
    else
      occHi ^= xHi & -xHi;

    if (t !== KNIGHT && t !== ROOK) {
      const i = bishopIdx(to, occLo, occHi);
      aLo |= SLIDE_ATT[i]   & diagLo;
      aHi |= SLIDE_ATT[i+1] & diagHi;
    }

    if (t !== KNIGHT && t !== BISHOP && t !== PAWN) {
      const i = rookIdx(to, occLo, occHi);
      aLo |= SLIDE_ATT[i]   & orthLo;
      aHi |= SLIDE_ATT[i+1] & orthHi;
    }

    aLo &= occLo;
    aHi &= occHi;

    if (t === KING) {

      // the king cannot take a defended piece

      if (((aLo & pos[base + P_OCC + ((col ^ 1) << 1)]) | (aHi & pos[base + P_OCC + ((col ^ 1) << 1) + 1])) !== 0)
        res ^= 1;

      break;

    }

  }

  //}}}

  return res;

}

//}}}
//{{{  seeRef
//
// The slow way, for the st command: what the move wins or loses when each side
// takes back on the to square with its least valuable piece while that pays.
// occ is the board with the pieces already used lifted off.
//

function seeRefAttacker (base, to, col, occLo, occHi) {

  // the square of col's least valuable piece that attacks to, -1 if none

  let best     = -1;
  let bestType = 99;

  for (let sq = 0; sq < 64; sq++) {

    const w = sq >>> 5;
    const b = 1 << (sq & 31);

    if ((((w === 0) ? occLo : occHi) & b) === 0 || (pos[base + P_OCC + (col << 1) + w] & b) === 0)
      continue;

    const type = pieceType(base, sq);

    let hits = 0;

    if (type === PAWN)
      hits = PAWN_ATT[(((col << 6) | sq) << 1) + (to >>> 5)] & (1 << (to & 31));

    else if (type === KNIGHT)
      hits = KNIGHT_ATT[(sq << 1) + (to >>> 5)] & (1 << (to & 31));

    else if (type === KING)
      hits = KING_ATT[(sq << 1) + (to >>> 5)] & (1 << (to & 31));

    else {

      if (type !== ROOK) {
        slideRays(sq, 0, occLo, occHi, 1);
        hits |= ((to < 32) ? rayLo : rayHi) & (1 << (to & 31));
      }

      if (type !== BISHOP) {
        slideRays(sq, 4, occLo, occHi, 1);
        hits |= ((to < 32) ? rayLo : rayHi) & (1 << (to & 31));
      }

    }

    if (hits !== 0 && type < bestType) {
      best     = sq;
      bestType = type;
    }

  }

  return best;

}

function seeRefGain (base, to, col, onTo, occLo, occHi) {

  // the most col can win by taking what is on the to square (worth onTo), or not

  const sq = seeRefAttacker(base, to, col, occLo, occHi);

  if (sq < 0)
    return 0;

  if (sq < 32)
    occLo ^= 1 << sq;
  else
    occHi ^= 1 << (sq & 31);

  const type = pieceType(base, sq);

  if (type === KING && seeRefAttacker(base, to, col ^ 1, occLo, occHi) >= 0)
    return 0;

  return Math.max(0, onTo - seeRefGain(base, to, col ^ 1, SEE_VALUE[type], occLo, occHi));

}

function seeRef (base, move) {

  const from = move & 63;
  const to   = (move >>> M_TO) & 63;

  let occLo = pos[base + P_OCC]     | pos[base + P_OCC + 2];
  let occHi = pos[base + P_OCC + 1] | pos[base + P_OCC + 3];

  if (from < 32)
    occLo ^= 1 << from;
  else
    occHi ^= 1 << (from & 31);

  let won = 0;

  if ((move & M_CAPTURE) !== 0)
    won = SEE_VALUE[(move >>> M_VICTIM) & 7];

  return won - seeRefGain(base, to, pos[base + P_TURN] ^ 1, SEE_VALUE[(move >>> M_TYPE) & 7], occLo, occHi);

}

//}}}
//{{{  isLegal
//
// Is the move (from the hash table or a killer, so perhaps from another
// position) one that genMoves() would make for the position at base? g is
// where genPrep() put its results.
//

function isLegal (base, g, move) {

  const us   = pos[base + P_TURN];
  const them = us ^ 1;
  const from = move & 63;
  const to   = (move >>> M_TO) & 63;
  const type = (move >>> M_TYPE) & 7;

  if (type > KING)
    return 0;

  // en passant and castling are rare: look for the move among the generated ones

  if ((move & (M_EP | M_CASTLE)) !== 0) {

    const m0 = ((base >>> POS_BITS) + 1) * MAX_MOVES;  // the next ply's list, which is not in use
    const m1 = genMoves(base, g, m0, ((move & M_EP) !== 0) ? NOISY : QUIET);

    for (let i = m0; i < m1; i++) {
      if (moves[i] === move)
        return 1;
    }

    return 0;

  }

  const fw = from >>> 5;
  const fb = 1 << (from & 31);
  const tw = to >>> 5;
  const tb = 1 << (to & 31);

  // our piece of that type on from, and none of ours on to

  if ((pos[base + P_OCC + (us << 1) + fw] & pos[base + P_PIECE + (type << 1) + fw] & fb) === 0)
    return 0;

  if ((pos[base + P_OCC + (us << 1) + tw] & tb) !== 0)
    return 0;

  const occLo   = pos[base + P_OCC]     | pos[base + P_OCC + 2];
  const occHi   = pos[base + P_OCC + 1] | pos[base + P_OCC + 3];
  const capture = pos[base + P_OCC + (them << 1) + tw] & tb;

  // want is the move the generator would make from here to there; aLo and aHi are where the piece may go

  let want = from | (to << M_TO) | (type << M_TYPE);

  if (capture !== 0)
    want |= M_CAPTURE | (pieceType(base, to) << M_VICTIM);

  let aLo = 0;
  let aHi = 0;

  if (type === KING) {
    aLo = KING_ATT[from << 1]       & ~ginfo[g + G_DANGER];
    aHi = KING_ATT[(from << 1) + 1] & ~ginfo[g + G_DANGER + 1];
  }

  else {

    if (type === PAWN) {

      const promo = (move >>> M_PROMO) & 7;

      if (((to + 8) & 63) < 16) {
        if (promo < KNIGHT || promo > QUEEN)
          return 0;
        want |= promo << M_PROMO;
      }

      if (capture !== 0) {
        aLo = PAWN_ATT[((us << 6) | from) << 1];
        aHi = PAWN_ATT[(((us << 6) | from) << 1) + 1];
      }

      else {

        const s1 = (us === WHITE) ? from + 8 : from - 8;

        if ((((s1 < 32) ? occLo : occHi) & (1 << (s1 & 31))) === 0) {

          if (s1 < 32)
            aLo = 1 << s1;
          else
            aHi = 1 << (s1 & 31);

          if ((from >>> 3) === ((us === WHITE) ? 1 : 6)) {

            const s2 = (us === WHITE) ? from + 16 : from - 16;

            if ((((s2 < 32) ? occLo : occHi) & (1 << (s2 & 31))) === 0) {

              if (s2 < 32)
                aLo |= 1 << s2;
              else
                aHi |= 1 << (s2 & 31);

              if (to === s2)
                want |= M_DOUBLE;

            }
          }
        }
      }
    }

    else if (type === KNIGHT) {
      aLo = KNIGHT_ATT[from << 1];
      aHi = KNIGHT_ATT[(from << 1) + 1];
    }

    else {

      if (type !== ROOK) {
        const i = bishopIdx(from, occLo, occHi);
        aLo = SLIDE_ATT[i];
        aHi = SLIDE_ATT[i+1];
      }

      if (type !== BISHOP) {
        const i = rookIdx(from, occLo, occHi);
        aLo |= SLIDE_ATT[i];
        aHi |= SLIDE_ATT[i+1];
      }

    }

    // in check it must take or block the checker, and a pinned piece stays on the line of its pin

    aLo &= ginfo[g + G_TARGET];
    aHi &= ginfo[g + G_TARGET + 1];

    if ((ginfo[g + G_PINNED + fw] & fb) !== 0) {
      const l = ((ginfo[g + G_KING] << 6) | from) << 1;
      aLo &= LINE[l];
      aHi &= LINE[l+1];
    }

  }

  if ((((tw === 0) ? aLo : aHi) & tb) === 0)
    return 0;

  return (want === move) ? 1 : 0;

}

//}}}
//{{{  history
//
// Three tables, all cleared in newGame(). quietHist[] is indexed by the moving
// piece and its to square. contHist[] is the same thing again, but one table
// for each earlier move: the row is the piece and to square of an earlier move
// (r1 for the move that led to the node, r2 for the move before that, see
// contRow()) and the column is the piece and to square of this move. A quiet
// move that causes a cutoff is rewarded and the quiet moves tried before it are
// penalised. killers[] holds two quiet moves a ply that caused cutoffs there.
//

const quietHist = new Int32Array(12 * 64);
const contHist  = new Int16Array((CONT_SIZE + 1) * CONT_SIZE);
const killers = new Int32Array(MAX_PLY * 2);
const tried   = new Int32Array(MAX_PLY * MAX_MOVES);  // the quiet moves a node has searched

//
// captHist[] is the same idea for captures: indexed by the moving piece, its to
// square and the type taken. It only orders captures within their kind, see
// pickNext(). triedNoisy[] is the noisy moves a node has searched.
//

const captHist   = new Int16Array(12 * 64 * 8);
const triedNoisy = new Int32Array(MAX_PLY * MAX_MOVES);

//{{{  historyStep
//
// The second term pulls the score back towards 0 in proportion to its size, which keeps it
// within +/- HISTORY_MAX and lets old results fade.
//

function historyStep (his, bonus) {

  return his + bonus - ((Math.imul(his, Math.abs(bonus)) / HISTORY_MAX) | 0);

}

//}}}
//{{{  contRow
//
// The row of contHist for the move that led to the position at base:
// CONT_NONE if there was none.
//

function contRow (base) {

  const move = pos[base + P_MOVE];

  if (move === 0)
    return CONT_NONE;

  return (((pos[base + P_TURN] ^ 1) * 6 + ((move >>> M_TYPE) & 7)) << 6) + ((move >>> M_TO) & 63);

}

//}}}
//{{{  getHistory

function getHistory (us, move, r1, r2) {

  const i = ((us * 6 + ((move >>> M_TYPE) & 7)) << 6) + ((move >>> M_TO) & 63);

  return quietHist[i] + contHist[r1 * CONT_SIZE + i] + contHist[r2 * CONT_SIZE + i];

}

//}}}
//{{{  addHistory

function addHistory (us, move, bonus, r1, r2) {

  const i  = ((us * 6 + ((move >>> M_TYPE) & 7)) << 6) + ((move >>> M_TO) & 63);
  const i1 = r1 * CONT_SIZE + i;
  const i2 = r2 * CONT_SIZE + i;

  quietHist[i] = historyStep(quietHist[i], bonus);
  contHist[i1] = historyStep(contHist[i1], bonus);
  contHist[i2] = historyStep(contHist[i2], bonus);

}

//}}}
//{{{  updateHistory
//
// A quiet move caused a cutoff at ply: it becomes a killer, it is rewarded and
// the numTried quiets searched before it are penalised.
//

function updateHistory (us, ply, depth, bestMove, numTried, r1, r2) {

  const k = ply << 1;

  if (killers[k] !== bestMove) {
    killers[k+1] = killers[k];
    killers[k]   = bestMove;
  }

  const bonus = Math.min(Math.imul(HISTORY_BONUS_MUL, Math.imul(depth, depth)), HISTORY_BONUS_MAX);
  const t     = ply * MAX_MOVES;

  addHistory(us, bestMove, bonus, r1, r2);

  for (let i = 0; i < numTried; i++)
    addHistory(us, tried[t + i], -bonus, r1, r2);

}

//}}}
//{{{  captIndex

function captIndex (us, move) {

  return ((((us * 6 + ((move >>> M_TYPE) & 7)) << 6) + ((move >>> M_TO) & 63)) << 3) + ((move >>> M_VICTIM) & 7);

}

//}}}
//{{{  updateCaptHistory
//
// A move caused a cutoff: reward it if it is a capture and penalise the
// numTried noisy moves searched before it.
//

function updateCaptHistory (us, ply, depth, bestMove, numTried) {

  const bonus = Math.min(Math.imul(HISTORY_BONUS_MUL, Math.imul(depth, depth)), HISTORY_BONUS_MAX);
  const t     = ply * MAX_MOVES;

  if ((bestMove & M_CAPTURE) !== 0) {
    const i = captIndex(us, bestMove);
    captHist[i] = historyStep(captHist[i], bonus);
  }

  for (let i = 0; i < numTried; i++) {
    if ((triedNoisy[t + i] & M_CAPTURE) !== 0) {
      const j = captIndex(us, triedNoisy[t + i]);
      captHist[j] = historyStep(captHist[j], -bonus);
    }
  }

}

//}}}

//}}}
//{{{  corrhist
//
// The static eval tends to be wrong in the same direction for positions that share a
// pawn structure, or that share the pieces of one side. For each side to move there is
// a table for each of three keys (the pawns, white's other pieces, black's other pieces),
// holding a running average of how far the search score was from the static eval (in
// units of 1/CORR_GRAIN). The sum of the entries for a position, over CORR_DIV, is
// added to its static eval. The keys are worked out from the boards when wanted, by
// corrKeys(), not kept up to date move by move.
//
// contCorr is a fourth table of the same kind, keyed by the last two moves (the piece and
// to square of each, as in contHist), which also say whose turn it is.
//

const corrHist = new Int16Array(2 * 3 * CORR_SIZE);
const contCorr = new Int16Array((CONT_SIZE + 1) * (CONT_SIZE + 1));

let corrK0 = 0;  // set by corrKeys(): where the position's entries are in corrHist
let corrK1 = 0;
let corrK2 = 0;

//{{{  corrMix

function corrMix (h, w) {

  h = Math.imul(h ^ w, -1640531535);

  return h ^ (h >>> 15);

}

//}}}
//{{{  corrEnd

function corrEnd (h) {

  h ^= h >>> 16;
  h  = Math.imul(h, -2048144789);
  h ^= h >>> 13;
  h  = Math.imul(h, -1028477387);
  h ^= h >>> 16;

  return h & CORR_MASK;

}

//}}}
//{{{  corrKeys

function corrKeys (base) {

  const t   = pos[base + P_TURN] * 3 * CORR_SIZE;
  const wLo = pos[base + P_OCC];
  const wHi = pos[base + P_OCC + 1];
  const bLo = pos[base + P_OCC + 2];
  const bHi = pos[base + P_OCC + 3];

  let h0 = 0;
  let h1 = 0;
  let h2 = 0;

  h0 = corrMix(h0, pos[base + P_PIECE]     & wLo);
  h0 = corrMix(h0, pos[base + P_PIECE + 1] & wHi);
  h0 = corrMix(h0, pos[base + P_PIECE]     & bLo);
  h0 = corrMix(h0, pos[base + P_PIECE + 1] & bHi);

  for (let i = base + P_PIECE + 2; i < base + P_PIECE + 12; i += 2) {
    h1 = corrMix(h1, pos[i]   & wLo);
    h1 = corrMix(h1, pos[i+1] & wHi);
    h2 = corrMix(h2, pos[i]   & bLo);
    h2 = corrMix(h2, pos[i+1] & bHi);
  }

  corrK0 = t                 + corrEnd(h0);
  corrK1 = t + CORR_SIZE     + corrEnd(h1);
  corrK2 = t + 2 * CORR_SIZE + corrEnd(h2);

}

//}}}
//{{{  corrGet
//
// Call corrKeys() first. r1 and r2 are the rows of the last two moves.
//

function corrGet (r1, r2) {

  const sum = corrHist[corrK0] + corrHist[corrK1] + corrHist[corrK2] + contCorr[r1 * (CONT_SIZE + 1) + r2];

  return (sum / CORR_DIV) | 0;

}

//}}}
//{{{  corrUpdate
//
// diff is the search score minus the (corrected) static eval. Deeper searches count for more.
//

function corrUpdate (k0, k1, k2, r1, r2, depth, diff) {

  const weight = Math.min(depth + 1, CORR_WEIGHT);
  const target = Math.imul(Math.imul(diff, CORR_GRAIN), weight);

  const v0 = ((Math.imul(corrHist[k0], 256 - weight) + target) / 256) | 0;
  corrHist[k0] = Math.max(Math.min(v0, CORR_MAX), -CORR_MAX);

  const v1 = ((Math.imul(corrHist[k1], 256 - weight) + target) / 256) | 0;
  corrHist[k1] = Math.max(Math.min(v1, CORR_MAX), -CORR_MAX);

  const v2 = ((Math.imul(corrHist[k2], 256 - weight) + target) / 256) | 0;
  corrHist[k2] = Math.max(Math.min(v2, CORR_MAX), -CORR_MAX);

  const i = r1 * (CONT_SIZE + 1) + r2;
  const v = ((Math.imul(contCorr[i], 256 - weight) + target) / 256) | 0;
  contCorr[i] = Math.max(Math.min(v, CORR_MAX), -CORR_MAX);

}

//}}}

//}}}
//{{{  picker
//
// Hands a node its moves one at a time, best guess first: the hash move (before
// anything is generated), the noisy moves that do not lose material, two
// killers, the noisy moves that do (and the under-promotions), the quiet moves.
// Its state for a ply is PK_SIZE words of pk[]. ranks[] is beside moves[].
//
// A noisy move that loses material is found out when it is picked and is put
// back at the front of the ply's list, where the moves already picked were;
// the quiet moves are then generated after them. Quiescence drops them.
//

const PK_STAGE = 0;
const PK_NEXT  = 1;  // the next move of the list to look at
const PK_END   = 2;  // where the list ends
const PK_TT    = 3;  // the hash move, 0 if none
const PK_K1    = 4;  // the killers, 0 if not tried
const PK_K2    = 5;
const PK_QS    = 6;  // 1 in quiescence: noisy moves only
const PK_BAD   = 7;  // how many noisy moves have been put back
const PK_R1    = 8;  // the contHist rows of the last two moves
const PK_R2    = 9;
const PK_SIZE  = 16;

const ST_TT        = 0;
const ST_GEN_NOISY = 1;
const ST_NOISY     = 2;
const ST_KILLER1   = 3;
const ST_KILLER2   = 4;
const ST_BAD       = 5;
const ST_GEN_QUIET = 6;
const ST_QUIET     = 7;
const ST_DONE      = 8;

const PIECE_RANK = new Int32Array([1, 2, 2, 4, 5, 6]);  // by type, for ordering captures

const pk    = new Int32Array(MAX_PLY * PK_SIZE);
const ranks = new Int32Array(MAX_PLY * MAX_MOVES);

//{{{  pickInit
//
// ttMove must be legal (or 0). genPrep() must have been called for the ply.
//

function pickInit (ply, ttMove, qs, r1, r2) {

  const p = ply * PK_SIZE;

  pk[p + PK_STAGE] = ST_TT;
  pk[p + PK_TT]    = ttMove;
  pk[p + PK_K1]    = 0;
  pk[p + PK_K2]    = 0;
  pk[p + PK_QS]    = qs;
  pk[p + PK_BAD]   = 0;
  pk[p + PK_R1]    = r1;
  pk[p + PK_R2]    = r2;

}

//}}}
//{{{  pickBest
//
// The highest ranked move left in the list, 0 if there is none.
//

function pickBest (p) {

  const next = pk[p + PK_NEXT];
  const end  = pk[p + PK_END];

  if (next >= end)
    return 0;

  let best = next;

  for (let i = next + 1; i < end; i++) {
    if (ranks[i] > ranks[best])
      best = i;
  }

  const move = moves[best];

  moves[best] = moves[next];
  ranks[best] = ranks[next];

  pk[p + PK_NEXT] = next + 1;

  return move;

}

//}}}
//{{{  pickNext
//
// The next move of the position at base, 0 when there are no more.
//

function pickNext (base, ply) {

  const p  = ply * PK_SIZE;
  const g  = ply * G_SIZE;
  const m0 = ply * MAX_MOVES;

  while (1) {

    const stage = pk[p + PK_STAGE];

    if (stage === ST_TT) {

      pk[p + PK_STAGE] = ST_GEN_NOISY;

      if (pk[p + PK_TT] !== 0)
        return pk[p + PK_TT];

    }

    else if (stage === ST_GEN_NOISY) {

      const m1 = genMoves(base, g, m0, NOISY);

      // queening first, then captures of a bigger piece, then the other captures, then
      // under-promotions. within those, the biggest piece taken by the smallest, and the capture history

      const us = pos[base + P_TURN];

      for (let i = m0; i < m1; i++) {

        const move  = moves[i];
        const promo = (move >>> M_PROMO) & 7;

        let rank = 300;

        if ((move & M_CAPTURE) !== 0) {

          const victim = PIECE_RANK[(move >>> M_VICTIM) & 7];
          const attack = PIECE_RANK[(move >>> M_TYPE) & 7];

          rank += (victim << 6) - attack + (captHist[captIndex(us, move)] >> 6);

          if (victim > attack)
            rank += 4096;

        }

        if (promo === QUEEN)
          rank += 8192;
        else if (promo !== 0)
          rank -= 100000;

        ranks[i] = rank;

      }

      pk[p + PK_NEXT]  = m0;
      pk[p + PK_END]   = m1;
      pk[p + PK_STAGE] = ST_NOISY;

    }

    else if (stage === ST_NOISY) {

      const move = pickBest(p);

      if (move === 0)
        pk[p + PK_STAGE] = (pk[p + PK_QS] !== 0) ? ST_DONE : ST_KILLER1;

      else if (move !== pk[p + PK_TT]) {

        const promo = (move >>> M_PROMO) & 7;

        let bad = 0;

        if (promo !== 0)
          bad = (promo !== QUEEN) | 0;

        else if ((move & M_EP) === 0 && PIECE_RANK[(move >>> M_VICTIM) & 7] < PIECE_RANK[(move >>> M_TYPE) & 7])
          bad = (see(base, move, 0) === 0) | 0;

        if (bad === 0)
          return move;

        if (pk[p + PK_QS] === 0) {
          moves[m0 + pk[p + PK_BAD]] = move;
          pk[p + PK_BAD]++;
        }

      }

    }

    else if (stage === ST_KILLER1) {

      const k = killers[ply << 1];

      pk[p + PK_STAGE] = ST_KILLER2;

      if (k !== 0 && k !== pk[p + PK_TT] && isLegal(base, g, k) !== 0) {
        pk[p + PK_K1] = k;
        return k;
      }

    }

    else if (stage === ST_KILLER2) {

      const k = killers[(ply << 1) + 1];

      pk[p + PK_STAGE] = ST_BAD;
      pk[p + PK_NEXT]  = m0;

      if (k !== 0 && k !== pk[p + PK_TT] && isLegal(base, g, k) !== 0) {
        pk[p + PK_K2] = k;
        return k;
      }

    }

    else if (stage === ST_BAD) {

      const i = pk[p + PK_NEXT];

      if (i < m0 + pk[p + PK_BAD]) {
        pk[p + PK_NEXT] = i + 1;
        return moves[i];
      }

      pk[p + PK_STAGE] = ST_GEN_QUIET;

    }

    else if (stage === ST_GEN_QUIET) {

      const mq = m0 + pk[p + PK_BAD];
      const m1 = genMoves(base, g, mq, QUIET);
      const us = pos[base + P_TURN];

      // rank them and sort them, best first (most of them get searched when it comes to this)

      for (let i = mq; i < m1; i++) {

        const move = moves[i];
        const rank = getHistory(us, move, pk[p + PK_R1], pk[p + PK_R2]);

        let j = i - 1;

        while (j >= mq && ranks[j] < rank) {
          ranks[j+1] = ranks[j];
          moves[j+1] = moves[j];
          j--;
        }

        ranks[j+1] = rank;
        moves[j+1] = move;

      }

      pk[p + PK_NEXT]  = mq;
      pk[p + PK_END]   = m1;
      pk[p + PK_STAGE] = ST_QUIET;

    }

    else if (stage === ST_QUIET) {

      const i = pk[p + PK_NEXT];

      if (i >= pk[p + PK_END])
        pk[p + PK_STAGE] = ST_DONE;

      else {

        const move = moves[i];

        pk[p + PK_NEXT] = i + 1;

        if (move !== pk[p + PK_TT] && move !== pk[p + PK_K1] && move !== pk[p + PK_K2])
          return move;

      }

    }

    else
      return 0;

  }

}

//}}}

//}}}

//}}}
//{{{  evaluate
//
// The net's eval of the position at base for the side to move. isDraw() deals
// with the positions nobody can win (bare kings, a lone knight or bishop).
//

function evaluate (base) {

  return netEval(base);

}

//}}}
//{{{  search

const LMR_LOOKUP = new Uint16Array(MAX_PLY * MAX_MOVES);  // in 1/100 plies, see initSearch()
const MATERIAL   = new Int32Array([100, 394, 388, 588, 1207, 10000]);  // by type

const pv       = new Int32Array(MAX_PLY * MAX_PLY);  // a ply's best line, first move first
const pvLen    = new Int32Array(MAX_PLY);
const excluded = new Int32Array(MAX_PLY);            // the move a singular search leaves out at a ply, 0 if none

//{{{  stats

let statsStartTime = 0;
let statsNodes     = 0;  // @i64
let statsSoftTime  = 0;  // stop between id iterations when this has gone (scaled, see go()); 0 when not playing to a clock
let statsMoveTime  = 0;  // stop mid search when this has gone
let statsRootMoves = 0;  // how many legal moves the root had to look at (with more than one line, less those of the lines found)
let statsRootNodes = 0;  // @i64 nodes in the last complete search of the root
let statsBestNodes = 0;  // @i64 those of them below its best move
let statsSoftNodes = 0;  // stop between id iterations when reached
let statsHardNodes = 0;  // stop mid search when reached
let statsTimeOut   = 0;
let statsSelDepth  = 0;
let statsRootDepth = 0;  // depth of the current search of the root
let statsBestMove  = 0;
let statsBestScore = 0;

//{{{  initStats

function initStats () {

  statsStartTime = now();
  statsNodes     = 0;
  statsSoftTime  = 0;
  statsMoveTime  = 0;
  statsRootNodes = 0;
  statsBestNodes = 0;
  statsSoftNodes = 0;
  statsHardNodes = 0;
  statsTimeOut   = 0;
  statsSelDepth  = 0;
  statsBestMove  = 0;
  statsBestScore = 0;

}

//}}}
//{{{  checkTime

function checkTime () {

  if (statsMoveTime > 0) {

    const elapsed = now() - statsStartTime;

    // after a fail low there is no best move, but go() can fall back to the last exact result

    if ((statsBestMove !== 0 || multiPVNum > 0) && elapsed >= statsMoveTime)
      statsTimeOut = 1;

  }

  if (statsBestMove && statsHardNodes > 0 && statsNodes >= statsHardNodes)

    statsTimeOut = 1;

}

//}}}

//}}}
//{{{  reporting
//
// multipv lines, best first. fixed arrays rather than objects so the search stays easy to transpile.
// there is a slot for every root move because temperature needs them all, plus slot MAX_LINES
// which is scratch for the sort.
//
// In an iteration go() searches the lines in turn. At the root search() skips the moves of the
// lines already found in this iteration, multiPVMove[0..rootNumExcluded-1], so each line is the
// best of the remaining moves. With one line (the usual case) slot 0 is just the last result.
//

let multiPV = 1;

const MAX_MULTIPV = 10;         // most lines the MultiPV option can ask for
const MAX_LINES   = MAX_MOVES;  // most lines go() can search

const multiPVMove  = new Int32Array(MAX_LINES + 1);
const multiPVScore = new Int32Array(MAX_LINES + 1);
const multiPVPvLen = new Int32Array(MAX_LINES + 1);
const multiPVPv    = new Int32Array((MAX_LINES + 1) * MAX_PLY);  // first move first, like pv[]

let multiPVNum = 0;

//{{{  multiPVCopy

function multiPVCopy (to, fr) {

  multiPVMove[to]  = multiPVMove[fr];
  multiPVScore[to] = multiPVScore[fr];
  multiPVPvLen[to] = multiPVPvLen[fr];

  for (let i = 0; i < multiPVPvLen[fr]; i++)
    multiPVPv[to * MAX_PLY + i] = multiPVPv[fr * MAX_PLY + i];

}

//}}}
//{{{  multiPVSet
//
// Store the root PV as line slot.
//

function multiPVSet (slot, move, score) {

  multiPVMove[slot]  = move;
  multiPVScore[slot] = score;
  multiPVPvLen[slot] = pvLen[0];

  for (let i = 0; i < pvLen[0]; i++)
    multiPVPv[slot * MAX_PLY + i] = pv[i];

  if (slot >= multiPVNum)
    multiPVNum = slot + 1;

}

//}}}
//{{{  multiPVSort
//
// Slots 0..n-2 are sorted best first; move slot n-1 into place.
//

function multiPVSort (n) {

  const scratch = MAX_LINES;

  let i = n - 1;

  if (i <= 0 || multiPVScore[i] <= multiPVScore[i-1])
    return;

  multiPVCopy(scratch, i);

  while (i > 0 && multiPVScore[i-1] < multiPVScore[scratch]) {
    multiPVCopy(i, i-1);
    i--;
  }

  multiPVCopy(i, scratch);

}

//}}}

let rootNumExcluded = 0;  // see search()

//{{{  rootIsExcluded

function rootIsExcluded (move) {

  for (let i=0; i < rootNumExcluded; i++) {
    if (multiPVMove[i] === move)
      return 1;
  }

  return 0;

}

//}}}

let reportedMove = 0;  // the first move of the last pv sent

//{{{  temperature
//
// With a temperature go() searches every root move as a multipv line and plays one of them at
// random, weighted by how close its score is to the best: exp((score - best) / temperature).
// 0 is off, higher is weaker.
//

const MAX_TEMPERATURE = 1000;

let temperature = 0;  // centipawns

// the lines of the last iteration to finish, so every move was searched to the same depth

const temperatureMove  = new Int32Array(MAX_LINES);
const temperatureScore = new Int32Array(MAX_LINES);

let temperatureNum = 0;

//{{{  temperatureSave

function temperatureSave () {

  for (let i=0; i < multiPVNum; i++) {
    temperatureMove[i]  = multiPVMove[i];
    temperatureScore[i] = multiPVScore[i];
  }

  temperatureNum = multiPVNum;

}

//}}}
//{{{  temperaturePick

function temperaturePick () {

  const best = temperatureScore[0];

  if (Math.abs(best) > MINMATE)
    return temperatureMove[0];  // mates are played out properly

  let total = 0.0;

  for (let i=0; i < temperatureNum; i++)
    total += Math.exp((temperatureScore[i] - best) / temperature);

  let r = Math.random() * total;

  for (let i=0; i < temperatureNum; i++) {
    r -= Math.exp((temperatureScore[i] - best) / temperature);
    if (r < 0)
      return temperatureMove[i];
  }

  return temperatureMove[0];

}

//}}}
//}}}

//{{{  report

function report (units, value, depth) {

  reportedMove = pvLen[0] > 0 ? pv[0] : 0;

  let pvStr = 'pv';
  for (let i=0; i < pvLen[0]; i++)
    pvStr += ' ' + formatMove(pv[i]);

  const tim     = now() - statsStartTime;
  const nps     = (statsNodes * 1000) / tim | 0;
  const nodeStr = 'nodes ' + statsNodes + ' time ' + tim + ' nps ' + nps;

  const depthStr = 'depth ' + depth + ' seldepth ' + statsSelDepth;
  const scoreStr = 'score ' + units + ' ' + value;
  const hashStr  = 'hashfull ' + ttHashFull();

  uciSend('info', depthStr, scoreStr, nodeStr, hashStr, pvStr);

}

//}}}
//{{{  reportMultiPV

function reportMultiPV (depth) {

  const tim     = now() - statsStartTime;
  const nps     = (statsNodes * 1000) / tim | 0;
  const nodeStr = 'nodes ' + statsNodes + ' time ' + tim + ' nps ' + nps;

  const depthStr = 'depth ' + depth + ' seldepth ' + statsSelDepth;
  const hashStr  = 'hashfull ' + ttHashFull();

  const n = Math.min(multiPV, multiPVNum);

  for (let i = 0; i < n; i++) {

    const s = multiPVScore[i];

    let pvStr = 'pv';
    for (let j = 0; j < multiPVPvLen[i]; j++)
      pvStr += ' ' + formatMove(multiPVPv[i * MAX_PLY + j]);

    let scoreStr = '';
    if (Math.abs(s) > MINMATE) {
      let mateScore = (MATE - Math.abs(s) + 1) / 2 | 0;
      if (s < 0)
        mateScore = -mateScore;
      scoreStr = 'score mate ' + mateScore;
    }
    else {
      scoreStr = 'score cp ' + s;
    }

    uciSend('info', depthStr, 'multipv', (i + 1), scoreStr, nodeStr, hashStr, pvStr);
  }
}

//}}}
//{{{  reportScore

function reportScore (score, depth) {

  if (Math.abs(score) > MINMATE) {

    let mateScore = (MATE - Math.abs(score) + 1) / 2 | 0;
    if (score < 0)
      mateScore = -mateScore;

    report('mate', mateScore, depth);

  }

  else {

    report('cp', score, depth);

  }

}

//}}}

//}}}
//{{{  go
//
// When canYield is set (commands from stdin/onmessage), go() yields to the
// host after each search of the root so stop/isready/quit can be picked up from
// the command queue. When not set (bench etc.) there are no awaits so go()
// runs synchronously.
//

async function go (maxPly, canYield) {

  let bestMoveStr = '';
  let alpha       = 0;
  let beta        = 0;
  let score       = 0;
  let delta       = 0;
  let depth       = 0;
  let onlyMove    = 0;  // the root has at most one legal move
  let tmMove      = 0;  // the best move of the last iteration
  let tmStable    = 0;  // and how many iterations it has been best for

  const numLines = temperature > 0 ? MAX_LINES : multiPV;

  reportedMove    = 0;
  multiPVNum      = 0;
  temperatureNum  = 0;
  rootNumExcluded = 0;

  for (let ply=1; ply <= maxPly; ply++) {
    //{{{  id

    for (let pvIdx=0; pvIdx < numLines; pvIdx++) {

      // one line. slots 0..pvIdx-1 hold the lines found so far in this iteration and are
      // left out by search(); slots pvIdx.. still hold the previous iteration's lines.

      rootNumExcluded = pvIdx;

      alpha = -INF;
      beta  = INF;
      delta = ASP_DELTA;
      depth = ply;

      if (ply >= 4 && pvIdx < multiPVNum) {
        alpha = Math.max(-INF, multiPVScore[pvIdx] - delta);
        beta  = Math.min(INF,  multiPVScore[pvIdx] + delta);
      }

      while (1) {
        //{{{  asp

        statsRootDepth = depth;

        score = search(0, depth, alpha, beta, 0);

        if (statsTimeOut || statsRootMoves === 0)
          break;

        delta += delta/2 | 0;

        if (score <= alpha) {
          //{{{  upper

          beta  = Math.min(INF, ((alpha + beta) / 2) | 0);
          alpha = Math.max(-INF, alpha - delta);

          if (numLines === 1)
            report('upperbound', score, depth);

          if (pvIdx === 0 && !statsSoftNodes)
            statsBestMove = 0;

          //}}}
        }

        else if (score >= beta) {
          //{{{  lower

          beta = Math.min(INF, beta + delta);

          if (numLines === 1)
            report('lowerbound', score, depth);

          depth = Math.max(1, depth-1);

          //}}}
        }

        else {
          //{{{  exact

          multiPVSet(pvIdx, statsBestMove, score);

          if (numLines === 1) {

            reportScore(score, depth);

          }

          else {

            multiPVSort(pvIdx + 1);

            statsBestMove  = multiPVMove[0];
            statsBestScore = multiPVScore[0];

            if (pvIdx < multiPV)
              reportMultiPV(depth);

          }

          break;

          //}}}
        }

        if (canYield && await checkStop())
          break;

        //}}}
      }

      if (pvIdx === 0 && statsRootMoves <= 1)
        onlyMove = 1;  // nothing to choose between, so don't waste any more time

      if (statsTimeOut || statsRootMoves <= 1)
        break;  // out of time, or this line used the last legal move so there are no more lines

    }

    rootNumExcluded = 0;

    if (statsTimeOut || onlyMove !== 0)
      break;

    if (temperature > 0)
      temperatureSave();

    //{{{  soft time limit
    //
    // Playing to a clock, stop here rather than start an iteration that is unlikely to finish.
    // The limit is stretched when the best move has just changed or had a small share of the
    // nodes (it is not settled) and shrunk when it has been best for a while with most of them.
    //

    if (statsSoftTime > 0 && numLines === 1 && statsBestMove !== 0) {

      if (statsBestMove === tmMove)
        tmStable++;
      else {
        tmStable = 0;
        tmMove   = statsBestMove;
      }

      const share = statsRootNodes > 0 ? statsBestNodes / statsRootNodes : 1;
      const scale = (TM_STABLE_BASE - TM_STABLE_STEP * Math.min(tmStable, 4)) * (TM_SHARE_BASE - share) * TM_SHARE_MULT;

      if (now() - statsStartTime >= statsSoftTime * scale)
        break;

    }

    //}}}

    // soft node limit: stop between iterations once the node count is reached

    if (statsBestMove && statsSoftNodes > 0 && statsNodes >= statsSoftNodes)
      break;

    if (canYield && await checkStop())
      break;

    //}}}
  }

  rootNumExcluded = 0;

  //{{{  bm
  //
  // A move that became best in an iteration that then ran out of time has not
  // been reported yet. Report it so that the last PV starts with the bestmove.
  //

  const pvMove = pvLen[0] > 0 ? pv[0] : 0;

  if (numLines === 1 && statsBestMove !== 0 && statsBestMove !== reportedMove && pvMove === statsBestMove)
    reportScore(statsBestScore, depth);

  // multipv with nothing reported yet (the search was stopped in the first iteration)

  if (numLines > 1 && multiPVNum === 0 && statsBestMove !== 0) {
    multiPVSet(0, statsBestMove, statsBestScore);
    reportMultiPV(depth);
  }

  // after a fail low statsBestMove is 0, so fall back to the last exact result.
  // with more than one line statsBestMove may be a lower line's move if the search
  // was stopped part way through an iteration, so use the best complete line

  let bestMove = statsBestMove || (multiPVNum ? multiPVMove[0] : 0);

  if (numLines > 1 && multiPVNum > 0)
    bestMove = multiPVMove[0];

  if (temperatureNum > 0)
    bestMove = temperaturePick();

  bestMoveStr = formatMove(bestMove);

  uciSend('bestmove', bestMoveStr);

  //}}}
}

//}}}
//{{{  search
//
// cutNode is 1 when the node is expected to fail high: it is searched with a null window and its
// parent is not (so the first move of a cut node leads to a node where all moves should fail, and
// so on down), or it is being searched to a reduced depth to see if it is worth a proper look.
// The root is the node at base 0.
//

function search (base, depth, alpha, beta, cutNode) {

  const ply = base >>> POS_BITS;

  //{{{  housekeeping

  pvLen[ply] = 0;

  if (statsTimeOut !== 0)
    return 0;

  if (ply > statsSelDepth)
    statsSelDepth = ply;

  if (ply >= MAX_PLY - 2)
    return evaluate(base);

  //}}}

  const pvNode = (beta !== (alpha + 1)) | 0;
  const c      = base + POS_SIZE;
  const g      = ply * G_SIZE;
  const us     = pos[base + P_TURN];

  if (ply > 0) {

    //{{{  mate distance pruning

    const matingValue1 = MATE - ply;

    if (matingValue1 < beta) {
       beta = matingValue1;
       if (alpha >= matingValue1)
         return matingValue1;
    }

    const matingValue2 = -MATE + ply;

    if (matingValue2 > alpha) {
       alpha = matingValue2;
       if (beta <= matingValue2)
         return matingValue2;
    }

    //}}}
    //{{{  draw

    if (isDraw(base) !== 0)
      return 0;

    //}}}

  }

  genPrep(base, g);

  const inCheck = (ginfo[g + G_CHECKS] !== 0) | 0;

  //{{{  horizon

  if (inCheck === 0 && depth <= 0)
    return qSearch(base, alpha, beta, 1);

  depth = Math.max(depth, 0);

  //}}}
  //{{{  count the node, look at the clock

  statsNodes++;

  if ((statsNodes & 1023) === 0) {
    checkTime();
    if (statsTimeOut !== 0)
      return 0;
  }

  //}}}

  let score = 0;

  //{{{  check tt
  //
  // A singular search (see below) leaves out one move, so it cannot use or store the hash score.
  //

  const slot = ttGet(base);
  const excl = excluded[ply];

  let ttMove  = 0;
  let ttValue = 0;
  let ttDepth = -1;
  let ttType  = 0;
  let ttPv    = pvNode;  // on a PV now or in an earlier search
  let rawEv   = 0;

  if (slot >= 0) {

    const info = tt[slot+3];

    ttMove  = tt[slot+1];
    ttValue = ttScore(slot, ply);
    ttDepth = info & 0xFF;
    ttType  = (info >>> 8) & 3;
    ttPv   |= (info >>> 10) & 1;
    rawEv   = (tt[slot+2] << 16) >> 16;

    if (pvNode === 0 && excl === 0 && ttDepth >= depth && (ttType === TT_EXACT || (ttType === TT_ALPHA && ttValue <= alpha) || (ttType === TT_BETA && ttValue >= beta)))
      return ttValue;

    if (ttMove !== 0 && isLegal(base, g, ttMove) === 0)
      ttMove = 0;

  }

  else
    rawEv = evaluate(base);

  //}}}

  const r1 = contRow(base);
  const r2 = (ply > 0) ? contRow(base - POS_SIZE) : CONT_NONE;

  corrKeys(base);

  const k0 = corrK0;
  const k1 = corrK1;
  const k2 = corrK2;

  const pvFlag = Math.imul(ttPv, TT_PV);  // for ttPut(): keep it in the hash table
  const doBeta = ((pvNode === 0 && inCheck === 0 && beta < MINMATE && excl === 0)) | 0;
  const ev     = rawEv + corrGet(r1, r2);  // see corrhist; the hash table keeps rawEv

  pos[base + P_EV] = ev;

  //{{{  ttEv
  //
  // A hash score from a search is a better guess than the eval when its bound is on the right
  // side of it. ttEv is used in the pruning tests; ev stays the eval for improving and corrhist.
  //

  let ttEv = ev;

  if (slot >= 0 && excl === 0 && Math.abs(ttValue) < MINMATE) {
    if (ttType === TT_EXACT || (ttType === TT_BETA && ttValue > ev) || (ttType === TT_ALPHA && ttValue < ev))
      ttEv = ttValue;
  }

  //}}}

  //{{{  improving

  let improving = 0;

  if (inCheck === 0 && ply >= 2) {
    if (ginfo[g - 2 * G_SIZE + G_CHECKS] === 0) {
      if (ev > pos[base - 2 * POS_SIZE + P_EV])
        improving = 1;
    }
    else if (ply >= 4 && ginfo[g - 4 * G_SIZE + G_CHECKS] === 0 && ev > pos[base - 4 * POS_SIZE + P_EV])
      improving = 1;
  }

  //}}}
  //{{{  beta prune

  if (doBeta !== 0 && depth <= RFP_DEPTH && (ttEv - Math.imul(depth, RFP_MARGIN)) >= (beta - Math.imul(improving, RFP_IMP)))
    return ttEv;

  //}}}
  //{{{  NMP

  // not with only king and pawns: passing is then often the best move there is (zugzwang)

  const pieces = (pos[base + P_OCC + (us << 1)]     & ~(pos[base + P_PIECE]     | pos[base + P_PIECE + 10]))
               | (pos[base + P_OCC + (us << 1) + 1] & ~(pos[base + P_PIECE + 1] | pos[base + P_PIECE + 11]));

  if (doBeta !== 0 && depth > 2 && ttEv > beta && pieces !== 0) {

    // the first part is in 1/64 plies: more when improving and at depth. then more when well above beta

    const R = ((NMP_BASE + Math.imul(improving, NMP_IMP) + Math.imul(depth, NMP_DEPTH)) >> 6) + Math.min(((ttEv - beta) / NMP_EVAL_DIV) | 0, 3);

    makeNull(base);

    repLo[repBase + ply + 1] = pos[c + P_KEY];
    repHi[repBase + ply + 1] = pos[c + P_KEY + 1];

    score = -search(c, depth-R-1, -beta, -beta+1, 0);

    if (statsTimeOut !== 0)
      return 0;

    if (score >= beta) {
      if (score > MINMATE)
        score = beta;
      return score;
    }

  }

  //}}}
  const oAlpha = alpha;

  let move = 0;

  //{{{  ProbCut
  //
  // If a capture that does not lose material beats beta by a margin in a search 4 plies
  // shallower (after quiescence says the same) it will very likely beat beta at full depth,
  // so cut. Not when the hash table already says the position is below that.
  //

  const pcBeta = beta + PROBCUT_MARGIN;

  if (doBeta !== 0 && depth >= PROBCUT_DEPTH && beta > -MINMATE && (ttMove === 0 || ttDepth < depth - 3 || ttValue >= pcBeta)) {

    pickInit(ply, ((ttMove & M_NOISY) !== 0) ? ttMove : 0, 1, r1, r2);

    while ((move = pickNext(base, ply)) !== 0) {

      if (see(base, move, pcBeta - ev) === 0)
        continue;

      makeMove(base, move);
      ttPrefetch((pos[c + P_KEY] & ttMask) << TT_SHIFT);

      repLo[repBase + ply + 1] = pos[c + P_KEY];
      repHi[repBase + ply + 1] = pos[c + P_KEY + 1];

      score = -qSearch(c, -pcBeta, -pcBeta+1, 0);

      if (score >= pcBeta)
        score = -search(c, depth-4, -pcBeta, -pcBeta+1, (cutNode === 0) | 0);

      if (statsTimeOut !== 0)
        return 0;

      if (score >= pcBeta) {
        ttPut(base, TT_BETA | pvFlag, depth-3, score, move, ply, rawEv);
        return score;
      }

    }

  }

  //}}}
  //{{{  IIR
  //
  // https://www.talkchess.com/forum3/viewtopic.php?f=7&t=74769
  //

  if (ply > 0 && ttMove === 0 && depth > 3 && (pvNode !== 0 || cutNode !== 0))
    depth -= 1;

  //}}}
  //{{{  SE
  //
  // When the hash move has a lower bound from a deep enough search, search the other
  // moves to a reduced depth against a window a little below that score. If none of
  // them gets there the hash move is singular and is extended by a ply, or by two when
  // they all fall short by SE_DOUBLE as well (not at PV nodes). If one does
  // and even the lowered window is not below beta, two moves beat beta, so cut.
  //

  let singular  = 0;
  let singularE = 1;

  if (ply > 0 && depth >= SE_DEPTH && excl === 0 && ttMove !== 0 && ttDepth >= depth - 3 && ttType !== TT_ALPHA && Math.abs(ttValue) < MINMATE && ply < Math.imul(statsRootDepth, 2)) {

    const sBeta = ttValue - (Math.imul(depth, SE_MARGIN) >> 4);

    excluded[ply] = ttMove;
    score = search(base, (depth - 1) >> 1, sBeta - 1, sBeta, cutNode);
    excluded[ply] = 0;

    if (statsTimeOut !== 0)
      return 0;

    if (score < sBeta) {
      singular = ttMove;
      if (pvNode === 0 && score < sBeta - SE_DOUBLE)
        singularE = 2;
    }

    else if (sBeta >= beta)
      return sBeta;

    pos[base + P_EV] = ev;  // the singular search wrote the same value, but be sure

  }

  //}}}

  const nodes0 = statsNodes;  // @i64
  const doFP   = (ply > 0 && inCheck === 0 && depth <= FP_DEPTH) | 0;
  const doLMR  = (inCheck === 0 && depth >= 3) | 0;
  const doLMP  = (pvNode === 0 && inCheck === 0 && depth <= LMP_DEPTH) | 0;
  const doSEE  = (ply > 0 && inCheck === 0 && depth <= SEE_PRUNE_DEPTH) | 0;
  const doHP   = (ply > 0 && inCheck === 0 && depth <= HISTORY_PRUNE_DEPTH) | 0;
  const p      = ply * PK_SIZE;
  const t      = ply * MAX_MOVES;

  let bestScore = -INF;
  let bestMove  = 0;
  let bestNodes = 0;  // @i64
  let numMoves  = 0;  // moves searched
  let numLate   = 0;  // those of them that came from the ranked quiet moves
  let numTried  = 0;  // quiet moves searched
  let numNoisy  = 0;  // noisy moves searched
  let E         = 0;
  let R         = 0;

  const partial = (ply === 0 && rootNumExcluded !== 0) | 0;  // multipv: the root less the lines found, so keep the result out of the hash table

  pickInit(ply, ttMove, 0, r1, r2);

  while ((move = pickNext(base, ply)) !== 0) {
    //{{{  handle move

    if (move === excl)
      continue;

    if (partial !== 0 && rootIsExcluded(move) !== 0)
      continue;  // multipv: already a line in this iteration

    const quiet = ((move & M_NOISY) === 0) | 0;
    const late  = (pk[p + PK_STAGE] === ST_QUIET) | 0;  // a ranked quiet move, not the hash move or a killer

    //{{{  prune

    const prune = (numMoves > 0 && late !== 0 && alpha > -MINMATE) | 0;

    if (doLMP !== 0 && prune !== 0 && numLate > Math.imul(depth, LMP_MUL))
      continue;

    if (doFP !== 0 && prune !== 0 && (ttEv + Math.imul(depth, FP_MARGIN)) < alpha) {
      bestScore = Math.max(bestScore, ttEv + Math.imul(depth, FP_MARGIN));  // fail soft: the most the move is taken to be worth
      continue;
    }

    if (doHP !== 0 && prune !== 0 && getHistory(us, move, r1, r2) < -Math.imul(depth, HISTORY_PRUNE_MARGIN))
      continue;

    // moves that lose material: quiet moves to squares where the piece can be won, and the bad captures

    if (doSEE !== 0 && numMoves > 0 && alpha > -MINMATE) {

      if (late !== 0) {
        if (see(base, move, -Math.imul(depth, SEE_QUIET_MARGIN)) === 0)
          continue;
      }

      else if (pk[p + PK_STAGE] === ST_BAD) {
        if (see(base, move, -Math.imul(Math.imul(depth, depth), SEE_NOISY_MARGIN)) === 0)
          continue;
      }

    }

    //}}}

    const moveNodes0 = statsNodes;  // @i64

    makeMove(base, move);
    ttPrefetch((pos[c + P_KEY] & ttMask) << TT_SHIFT);

    repLo[repBase + ply + 1] = pos[c + P_KEY];
    repHi[repBase + ply + 1] = pos[c + P_KEY + 1];

    numMoves++;
    numLate += late;

    //{{{  extend/reduce

    E = 0;
    R = 0;

    if (inCheck !== 0 && (ply === 0 || pvNode !== 0 || depth < 5)) {
      E = 1;
    }

    else if (doLMR !== 0 && numMoves > 4) {
      R = LMR_LOOKUP[(depth << 8) + numLate];  // in 1/100 plies
      if (quiet !== 0)
        R -= (Math.imul(getHistory(us, move, r1, r2), 100) / HISTORY_LMR_DIV) | 0;  // good history reduces less, bad more
      if (ply > 0) {
        R += Math.imul(cutNode, LMR_CUT);  // the move is not expected to matter
        R -= Math.imul(ttPv, LMR_PV);
        R -= Math.imul(improving, LMR_IMP);
      }
      R = Math.max((R / 100) | 0, 0);
    }

    if (singular !== 0 && move === singular)
      E = singularE;

    //}}}

    const nullWindow = ((pvNode !== 0 && numMoves > 1) || R) | 0;

    score = alpha;

    if (nullWindow !== 0)
      score = -search(c, depth+E-R-1, -alpha-1, -alpha, (R !== 0 || cutNode === 0) | 0);

    if (statsTimeOut === 0 && (nullWindow === 0 || score > alpha))
      score = -search(c, depth+E-1, -beta, -alpha, (pvNode === 0 && cutNode === 0) | 0);

    if (statsTimeOut !== 0)
      return 0;

    if (score > bestScore) {

      bestScore = score;
      bestMove  = move;

      if (bestScore > alpha) {

        //{{{  alpha raise

        if (pvNode !== 0) {

          const n = pvLen[ply + 1];
          const a = ply * MAX_PLY;

          pv[a] = move;

          for (let i = 0; i < n; i++)
            pv[a + 1 + i] = pv[a + MAX_PLY + i];

          pvLen[ply] = n + 1;

        }

        if (ply === 0) {
          statsBestMove  = move;
          statsBestScore = score;
          bestNodes      = statsNodes - moveNodes0;
        }

        alpha = bestScore;

        //}}}

        if (bestScore >= beta) {
          //{{{  beta cutoff

          if (quiet !== 0)
            updateHistory(us, ply, depth, bestMove, numTried, r1, r2);

          updateCaptHistory(us, ply, depth, bestMove, numNoisy);

          if (excl === 0 && partial === 0) {
            ttPut(base, TT_BETA | pvFlag, depth, bestScore, bestMove, ply, rawEv);
            if (inCheck === 0 && quiet !== 0 && bestScore > ev && bestScore < MINMATE)
              corrUpdate(k0, k1, k2, r1, r2, depth, bestScore - ev);
          }

          return bestScore;

          //}}}
        }
      }
    }

    if (quiet !== 0)
      tried[t + numTried++] = move;
    else
      triedNoisy[t + numNoisy++] = move;

    //}}}
  }

  if (ply === 0) {
    statsRootMoves = numMoves;
    statsRootNodes = statsNodes - nodes0;
    statsBestNodes = bestNodes;
  }

  //{{{  mate/stalemate

  if (numMoves === 0) {

    if (excl !== 0)
      return alpha;  // the left out move is the only legal one

    if (inCheck !== 0)
      return -MATE + ply;

    return 0;

  }

  //}}}

  if (excl !== 0 || partial !== 0)
    return bestScore;

  // The search score says how wrong the static eval was, unless the best move wins
  // material or the score is only a bound on the wrong side of the eval.

  if (bestScore > oAlpha) {
    ttPut(base, TT_EXACT | pvFlag, depth, bestScore, bestMove, ply, rawEv);
    if (inCheck === 0 && (bestMove & M_NOISY) === 0 && Math.abs(bestScore) < MINMATE)
      corrUpdate(k0, k1, k2, r1, r2, depth, bestScore - ev);
  }
  else {
    ttPut(base, TT_ALPHA | pvFlag, depth, bestScore, 0, ply, rawEv);  // no move beat alpha, so there is none worth trying first
    if (inCheck === 0 && bestScore < ev && bestScore > -MINMATE)
      corrUpdate(k0, k1, k2, r1, r2, depth, bestScore - ev);
  }

  return bestScore;

}

//}}}
//{{{  qSearch
//
// Noisy moves only. prepped is 1 when genPrep() has been called for the ply.
//

function qSearch (base, alpha, beta, prepped) {

  const ply = base >>> POS_BITS;

  //{{{  housekeeping

  pvLen[ply] = 0;

  if (ply > statsSelDepth)
    statsSelDepth = ply;

  if (ply >= MAX_PLY - 2)
    return evaluate(base);

  statsNodes++;

  if ((statsNodes & 1023) === 0)
    checkTime();

  if (statsTimeOut !== 0)
    return 0;

  //}}}
  //{{{  draw

  if (isDraw(base) !== 0)
    return 0;

  //}}}
  //{{{  check tt

  const slot = ttGet(base);

  let ttMove = 0;
  let pvFlag = 0;
  let rawEv  = 0;

  if (slot >= 0) {

    const info    = tt[slot+3];
    const ttValue = ttScore(slot, ply);
    const ttType  = (info >>> 8) & 3;

    if (ttType === TT_EXACT || (ttType === TT_ALPHA && ttValue <= alpha) || (ttType === TT_BETA && ttValue >= beta))
      return ttValue;

    ttMove = tt[slot+1];
    pvFlag = (info >>> 8) & TT_PV;
    rawEv  = (tt[slot+2] << 16) >> 16;

  }

  else
    rawEv = evaluate(base);

  //}}}

  const r1 = contRow(base);
  const r2 = (ply > 0) ? contRow(base - POS_SIZE) : CONT_NONE;

  corrKeys(base);

  const ev = rawEv + corrGet(r1, r2);  // see corrhist; the hash table keeps rawEv

  if (ev >= beta)
    return ev;
  if (ev >= alpha)
    alpha = ev;

  const c = base + POS_SIZE;
  const g = ply * G_SIZE;

  if (prepped === 0)
    genPrep(base, g);

  if ((ttMove & M_NOISY) === 0 || isLegal(base, g, ttMove) === 0)
    ttMove = 0;

  let bestScore = ev;  // fail soft: the best of standing pat and the captures, which may be below alpha
  let score     = 0;
  let move      = 0;

  pickInit(ply, ttMove, 1, r1, r2);

  while ((move = pickNext(base, ply)) !== 0) {
    //{{{  handle move

    //{{{  prune

    if (pos[base + P_COUNT] > 6 && (move & (M_EP | (7 << M_PROMO))) === 0) {
      const most = ev + QS_DELTA + MATERIAL[(move >>> M_VICTIM) & 7];  // the most the capture is taken to be worth
      if (most < alpha) {
        bestScore = Math.max(bestScore, most);
        continue;
      }
    }

    //}}}

    makeMove(base, move);
    ttPrefetch((pos[c + P_KEY] & ttMask) << TT_SHIFT);

    repLo[repBase + ply + 1] = pos[c + P_KEY];
    repHi[repBase + ply + 1] = pos[c + P_KEY + 1];

    score = -qSearch(c, -beta, -alpha, 0);

    if (statsTimeOut !== 0)
      return 0;

    if (score > bestScore) {

      bestScore = score;

      if (score > alpha) {

        if (score >= beta) {
          ttPut(base, TT_BETA | pvFlag, 0, score, 0, ply, rawEv);
          return score;
        }

        alpha = score;

      }
    }

    //}}}
  }

  ttPut(base, TT_ALPHA | pvFlag, 0, bestScore, 0, ply, rawEv);

  return bestScore;

}

//}}}
//{{{  perft
//
// Counts the positions depth plies from the one at base: the noisy moves
// generated and made, then the quiet ones, as the search does. With check each
// position's hash key and eval are also worked out from nothing and compared
// with what makeMove() kept up to date.
//

let perftErrors = 0;

function perft (base, depth, check) {

  if (check !== 0) {

    calcKey(base);

    if (keyLo !== pos[base + P_KEY] || keyHi !== pos[base + P_KEY + 1])
      perftErrors++;

    const e = netEval(base);

    netFresh(base);

    if (netEval(base) !== e)
      perftErrors++;

  }

  if (depth === 0)
    return 1;

  const ply = base >>> POS_BITS;
  const m0  = ply * MAX_MOVES;
  const g   = ply * G_SIZE;

  genPrep(base, g);

  let n = 0;

  for (let kind = NOISY; kind <= QUIET; kind++) {

    const m1 = genMoves(base, g, m0, kind);

    for (let i = m0; i < m1; i++) {

      makeMove(base, moves[i]);

      if (depth > 1 || check !== 0)
        n += perft(base + POS_SIZE, depth - 1, check);
      else
        n++;

    }
  }

  return n;

}

const PERFTFENS = [
  ['fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR             w KQkq -  0 1', 2, 400,       'cpw-pos1-2'],
  ['fen 4k3/8/8/8/8/8/R7/R3K2R                                  w Q    -  0 1', 3, 4729,      'castling-2'],
  ['fen 4k3/8/8/8/8/8/R7/R3K2R                                  w K    -  0 1', 3, 4686,      'castling-3'],
  ['fen 4k3/8/8/8/8/8/R7/R3K2R                                  w -    -  0 1', 3, 4522,      'castling-4'],
  ['fen r3k2r/r7/8/8/8/8/8/4K3                                  b kq   -  0 1', 3, 4893,      'castling-5'],
  ['fen r3k2r/r7/8/8/8/8/8/4K3                                  b q    -  0 1', 3, 4729,      'castling-6'],
  ['fen r3k2r/r7/8/8/8/8/8/4K3                                  b k    -  0 1', 3, 4686,      'castling-7'],
  ['fen r3k2r/r7/8/8/8/8/8/4K3                                  b -    -  0 1', 3, 4522,      'castling-8'],
  ['fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR             w KQkq -  0 1', 0, 1,         'cpw-pos1-0'],
  ['fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR             w KQkq -  0 1', 1, 20,        'cpw-pos1-1'],
  ['fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR             w KQkq -  0 1', 3, 8902,      'cpw-pos1-3'],
  ['fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR             w KQkq -  0 1', 4, 197281,    'cpw-pos1-4'],
  ['fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR             w KQkq -  0 1', 5, 4865609,   'cpw-pos1-5'],
  ['fen rnbqkb1r/pp1p1ppp/2p5/4P3/2B5/8/PPP1NnPP/RNBQK2R        w KQkq -  0 1', 1, 42,        'cpw-pos5-1'],
  ['fen rnbqkb1r/pp1p1ppp/2p5/4P3/2B5/8/PPP1NnPP/RNBQK2R        w KQkq -  0 1', 2, 1352,      'cpw-pos5-2'],
  ['fen rnbqkb1r/pp1p1ppp/2p5/4P3/2B5/8/PPP1NnPP/RNBQK2R        w KQkq -  0 1', 3, 53392,     'cpw-pos5-3'],
  ['fen r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -  0 1', 1, 48,        'cpw-pos2-1'],
  ['fen r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -  0 1', 2, 2039,      'cpw-pos2-2'],
  ['fen r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -  0 1', 3, 97862,     'cpw-pos2-3'],
  ['fen 8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8                         w -    -  0 1', 5, 674624,    'cpw-pos3-5'],
  ['fen n1n5/PPPk4/8/8/8/8/4Kppp/5N1N                           b -    -  0 1', 1, 24,        'prom-1    '],
  ['fen 8/5bk1/8/2Pp4/8/1K6/8/8                                 w -    d6 0 1', 6, 824064,    'ccc-1     '],
  ['fen 8/8/1k6/8/2pP4/8/5BK1/8                                 b -    d3 0 1', 6, 824064,    'ccc-2     '],
  ['fen 8/8/1k6/2b5/2pP4/8/5K2/8                                b -    d3 0 1', 6, 1440467,   'ccc-3     '],
  ['fen 8/5k2/8/2Pp4/2B5/1K6/8/8                                w -    d6 0 1', 6, 1440467,   'ccc-4     '],
  ['fen 5k2/8/8/8/8/8/8/4K2R                                    w K    -  0 1', 6, 661072,    'ccc-5     '],
  ['fen 4k2r/8/8/8/8/8/8/5K2                                    b k    -  0 1', 6, 661072,    'ccc-6     '],
  ['fen 3k4/8/8/8/8/8/8/R3K3                                    w Q    -  0 1', 6, 803711,    'ccc-7     '],
  ['fen r3k3/8/8/8/8/8/8/3K4                                    b q    -  0 1', 6, 803711,    'ccc-8     '],
  ['fen r3k2r/1b4bq/8/8/8/8/7B/R3K2R                            w KQkq -  0 1', 4, 1274206,   'ccc-9     '],
  ['fen r3k2r/7b/8/8/8/8/1B4BQ/R3K2R                            b KQkq -  0 1', 4, 1274206,   'ccc-10    '],
  ['fen r3k2r/8/3Q4/8/8/5q2/8/R3K2R                             b KQkq -  0 1', 4, 1720476,   'ccc-11    '],
  ['fen r3k2r/8/5Q2/8/8/3q4/8/R3K2R                             w KQkq -  0 1', 4, 1720476,   'ccc-12    '],
  ['fen 2K2r2/4P3/8/8/8/8/8/3k4                                 w -    -  0 1', 6, 3821001,   'ccc-13    '],
  ['fen 3K4/8/8/8/8/8/4p3/2k2R2                                 b -    -  0 1', 6, 3821001,   'ccc-14    '],
  ['fen 8/8/1P2K3/8/2n5/1q6/8/5k2                               b -    -  0 1', 5, 1004658,   'ccc-15    '],
  ['fen 5K2/8/1Q6/2N5/8/1p2k3/8/8                               w -    -  0 1', 5, 1004658,   'ccc-16    '],
  ['fen 4k3/1P6/8/8/8/8/K7/8                                    w -    -  0 1', 6, 217342,    'ccc-17    '],
  ['fen 8/k7/8/8/8/8/1p6/4K3                                    b -    -  0 1', 6, 217342,    'ccc-18    '],
  ['fen 8/P1k5/K7/8/8/8/8/8                                     w -    -  0 1', 6, 92683,     'ccc-19    '],
  ['fen 8/8/8/8/8/k7/p1K5/8                                     b -    -  0 1', 6, 92683,     'ccc-20    '],
  ['fen K1k5/8/P7/8/8/8/8/8                                     w -    -  0 1', 6, 2217,      'ccc-21    '],
  ['fen 8/8/8/8/8/p7/8/k1K5                                     b -    -  0 1', 6, 2217,      'ccc-22    '],
  ['fen 8/k1P5/8/1K6/8/8/8/8                                    w -    -  0 1', 7, 567584,    'ccc-23    '],
  ['fen 8/8/8/8/1k6/8/K1p5/8                                    b -    -  0 1', 7, 567584,    'ccc-24    '],
  ['fen 8/8/2k5/5q2/5n2/8/5K2/8                                 b -    -  0 1', 4, 23527,     'ccc-25    '],
  ['fen 8/5k2/8/5N2/5Q2/2K5/8/8                                 w -    -  0 1', 4, 23527,     'ccc-26    '],
  ['fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR             w KQkq -  0 1', 6, 119060324, 'cpw-pos1-6'],
  ['fen 8/p7/8/1P6/K1k3p1/6P1/7P/8                              w -    -  0 1', 8, 8103790,   'jvm-7     '],
  ['fen n1n5/PPPk4/8/8/8/8/4Kppp/5N1N                           b -    -  0 1', 6, 71179139,  'jvm-8     '],
  ['fen r3k2r/p6p/8/B7/1pp1p3/3b4/P6P/R3K2R                     w KQkq -  0 1', 6, 77054993,  'jvm-9     '],
  ['fen 8/5p2/8/2k3P1/p3K3/8/1P6/8                              b -    -  0 1', 8, 64451405,  'jvm-11    '],
  ['fen r3k2r/pb3p2/5npp/n2p4/1p1PPB2/6P1/P2N1PBP/R3K2R         w KQkq -  0 1', 5, 29179893,  'jvm-12    '],
  ['fen 8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8                         w -    -  0 1', 7, 178633661, 'jvm-10    '],
  ['fen r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -  0 1', 5, 193690690, 'jvm-6     '],
  ['fen 8/2pkp3/8/RP3P1Q/6B1/8/2PPP3/rb1K1n1r                   w -    -  0 1', 6, 181153194, 'ob1       '],
  ['fen rnbqkb1r/ppppp1pp/7n/4Pp2/8/8/PPPP1PPP/RNBQKBNR         w KQkq f6 0 1', 6, 244063299, 'jvm-5     '],
  ['fen 8/2ppp3/8/RP1k1P1Q/8/8/2PPP3/rb1K1n1r                   w -    -  0 1', 6, 205552081, 'ob2       '],
  ['fen 8/8/3q4/4r3/1b3n2/8/3PPP2/2k1K2R                        w K    -  0 1', 6, 207139531, 'ob3       '],
  ['fen 4r2r/RP1kP1P1/3P1P2/8/8/3ppp2/1p4p1/4K2R                b K    -  0 1', 6, 314516438, 'ob4       '],
  ['fen r3k2r/8/8/8/3pPp2/8/8/R3K1RR                            b KQkq e3 0 1', 6, 485647607, 'jvm-1     '],
  ['fen 8/3K4/2p5/p2b2r1/5k2/8/8/1q6                            b -    -  0 1', 7, 493407574, 'jvm-4     '],
  ['fen r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1   w kq   -  0 1', 6, 706045033, 'jvm-2     '],
  ['fen r6r/1P4P1/2kPPP2/8/8/3ppp2/1p4p1/R3K2R                  w KQ   -  0 1', 6, 975944981, 'ob5       '],
  ['fen 4k2r/6K1/8/8/8/8/8/8                                    b k    -  0 1', 4, 2219,      'castling-9'],
  ['fen r3k3/2K5/8/8/8/8/8/8                                    b q    -  0 1', 4, 4999,      'castling-10'],
  ['fen bqnb1rkr/pp3ppp/3ppn2/2p5/5P2/P2P4/NPP1P1PP/BQ1BNRKR    w HFhf -  2 9', 5, 8146062,   'frc-1     '],
  ['fen 2nnrbkr/p1qppppp/8/1ppb4/6PP/3PP3/PPP2P2/BQNNRBKR       w HEhe -  1 9', 5, 16253601,  'frc-2     '],
  ['fen b1q1rrkb/pppppppp/3nn3/8/P7/1PPP4/4PPPP/BQNNRKRB        w GE   -  1 9', 5, 6417013,   'frc-3     '],
  ['fen qbbnnrkr/2pp2pp/p7/1p2pp2/8/P3PP2/1PPP1KPP/QBBNNR1R     w hf   -  0 9', 5, 9183776,   'frc-4     '],
  ['fen 1nbbnrkr/p1p1ppp1/3p4/1p3P1p/3Pq2P/8/PPP1P1P1/QNBBNRKR  w HFhf -  0 9', 5, 34030312,  'frc-5     '],
  ['fen qnbnr1kr/ppp1b1pp/4p3/3p1p2/8/2NPP3/PPP1BPPP/QNB1R1KR   w HEhe -  1 9', 5, 24851983,  'frc-6     '],
  ['fen q1bnrkr1/ppppp2p/2n2p2/4b1p1/2NP4/8/PPP1PPPP/QNB1RRKB   w ge   -  1 9', 5, 21093346,  'frc-7     '],
  ['fen qbn1brkr/ppp1p1p1/2n4p/3p1p2/P7/6PP/QPPPPP2/1BNNBRKR    w HFhf -  0 9', 5, 13203304,  'frc-8     '],
  ['fen 4k3/8/8/8/8/8/8/5KR1                                    w G    -  0 1', 4, 5689,      'frc-9     '],
  ['fen 4k3/8/8/8/8/8/8/6KR                                     w H    -  0 1', 4, 5571,      'frc-10    '],
  ['fen 4k3/8/8/8/8/8/8/RK6                                     w A    -  0 1', 4, 5549,      'frc-11    '],
  ['fen 4k3/8/8/8/8/8/8/rR1K4                                   w B    -  0 1', 4, 18483,     'frc-12    '],
  ['fen 4k3/8/8/8/8/8/8/1R1K2Rr                                 w BG   -  0 1', 4, 65933,     'frc-13    '],
  ['fen 1rk2r2/8/8/8/8/8/8/1RK2R2                               w BFbf -  0 1', 4, 210648,    'frc-14    '],
  ['fen rk5r/8/8/8/8/8/8/RK5R                                   w KQkq -  0 1', 4, 242723,    'frc-15    '],
  ['fen r1k1r2q/p1ppp1pp/8/8/8/8/P1PPP1PP/R1K1R2Q               w KQkq -  0 1', 4, 285754,    'frc-16    '],
  ['fen r1k2r1q/p1ppp1pp/8/8/8/8/P1PPP1PP/R1K2R1Q               w KQkq -  0 1', 4, 541480,    'frc-17    '],
  ['fen 4r3/3k4/8/8/8/8/6PP/qR1K1R2                             w BF   -  0 1', 4, 405636,    'frc-18    '],
  ['fen rkr5/8/8/8/8/8/8/RKR5                                   b KQkq -  0 1', 4, 138584,    'frc-19    '],
  ['fen 4k3/8/8/8/8/8/8/1R1K2R1                                 w KQ   -  0 1', 4, 15869,     'frc-20    ']
];

//}}}
//{{{  initNodes, initSearch

function initNodes () {

  perftErrors = 0;

}

function initSearch () {

  for (let d=0; d < MAX_PLY; d++) {
    for (let m=0; m < MAX_MOVES; m++) {
      LMR_LOOKUP[(d << 8) + m] = LMR_BASE + Math.imul(d, LMR_DEPTH) + Math.imul(m, LMR_MOVES);  // in 1/100 plies. stride MAX_MOVES
    }
  }

}

//}}}

//}}}
//{{{  uci

const nodeHost  = (typeof process)    != 'undefined';  // node
const shellHost = (typeof lozzaShell) != 'undefined';  // standalone binary, see tools/shell/src/main.rs
                                                       // otherwise a web worker
const fs = (nodeHost) ? require('fs') : 0;

let silentMode = 0;
//{{{  hostExit

function hostExit () {

  if (nodeHost)
    process.exit();

  else if (shellHost)
    lozzaShell.exit(0);

  else if (typeof importScripts === 'function')  // a Web Worker ends itself
    close();

}

//}}}

//{{{  bench fens
//
// bench fens from https://github.com/AndyGrant/Ethereal - which were in turn from X... - no licence issues.
//

const BENCHFENS = [

"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1",
"r3k2r/2pb1ppp/2pp1q2/p7/1nP1B3/1P2P3/P2N1PPP/R2QK2R w KQkq a6 0 14",
"4rrk1/2p1b1p1/p1p3q1/4p3/2P2n1p/1P1NR2P/PB3PP1/3R1QK1 b - - 2 24",
"r3qbrk/6p1/2b2pPp/p3pP1Q/PpPpP2P/3P1B2/2PB3K/R5R1 w - - 16 42",
"6k1/1R3p2/6p1/2Bp3p/3P2q1/P7/1P2rQ1K/5R2 b - - 4 44",
"8/8/1p2k1p1/3p3p/1p1P1P1P/1P2PK2/8/8 w - - 3 54",
"7r/2p3k1/1p1p1qp1/1P1Bp3/p1P2r1P/P7/4R3/Q4RK1 w - - 0 36",
"r1bq1rk1/pp2b1pp/n1pp1n2/3P1p2/2P1p3/2N1P2N/PP2BPPP/R1BQ1RK1 b - - 2 10",
"3r3k/2r4p/1p1b3q/p4P2/P2Pp3/1B2P3/3BQ1RP/6K1 w - - 3 87",
"2r4r/1p4k1/1Pnp4/3Qb1pq/8/4BpPp/5P2/2RR1BK1 w - - 0 42",
"4q1bk/6b1/7p/p1p4p/PNPpP2P/KN4P1/3Q4/4R3 b - - 0 37",
"2q3r1/1r2pk2/pp3pp1/2pP3p/P1Pb1BbP/1P4Q1/R3NPP1/4R1K1 w - - 2 34",
"1r2r2k/1b4q1/pp5p/2pPp1p1/P3Pn2/1P1B1Q1P/2R3P1/4BR1K b - - 1 37",
"r3kbbr/pp1n1p1P/3ppnp1/q5N1/1P1pP3/P1N1B3/2P1QP2/R3KB1R b KQkq b3 0 17",
"8/6pk/2b1Rp2/3r4/1R1B2PP/P5K1/8/2r5 b - - 16 42",
"1r4k1/4ppb1/2n1b1qp/pB4p1/1n1BP1P1/7P/2PNQPK1/3RN3 w - - 8 29",
"8/p2B4/PkP5/4p1pK/4Pb1p/5P2/8/8 w - - 29 68",
"3r4/ppq1ppkp/4bnp1/2pN4/2P1P3/1P4P1/PQ3PBP/R4K2 b - - 2 20",
"5rr1/4n2k/4q2P/P1P2n2/3B1p2/4pP2/2N1P3/1RR1K2Q w - - 1 49",
"1r5k/2pq2p1/3p3p/p1pP4/4QP2/PP1R3P/6PK/8 w - - 1 51",
"q5k1/5ppp/1r3bn1/1B6/P1N2P2/BQ2P1P1/5K1P/8 b - - 2 34",
"r1b2k1r/5n2/p4q2/1ppn1Pp1/3pp1p1/NP2P3/P1PPBK2/1RQN2R1 w - - 0 22",
"r1bqk2r/pppp1ppp/5n2/4b3/4P3/P1N5/1PP2PPP/R1BQKB1R w KQkq - 0 5",
"r1bqr1k1/pp1p1ppp/2p5/8/3N1Q2/P2BB3/1PP2PPP/R3K2n b Q - 1 12",
"r1bq2k1/p4r1p/1pp2pp1/3p4/1P1B3Q/P2B1N2/2P3PP/4R1K1 b - - 2 19",
"r4qk1/6r1/1p4p1/2ppBbN1/1p5Q/P7/2P3PP/5RK1 w - - 2 25",
"r7/6k1/1p6/2pp1p2/7Q/8/p1P2K1P/8 w - - 0 32",
"r3k2r/ppp1pp1p/2nqb1pn/3p4/4P3/2PP4/PP1NBPPP/R2QK1NR w KQkq - 1 5",
"3r1rk1/1pp1pn1p/p1n1q1p1/3p4/Q3P3/2P5/PP1NBPPP/4RRK1 w - - 0 12",
"5rk1/1pp1pn1p/p3Brp1/8/1n6/5N2/PP3PPP/2R2RK1 w - - 2 20",
"8/1p2pk1p/p1p1r1p1/3n4/8/5R2/PP3PPP/4R1K1 b - - 3 27",
"8/4pk2/1p1r2p1/p1p4p/Pn5P/3R4/1P3PP1/4RK2 w - - 1 33",
"8/5k2/1pnrp1p1/p1p4p/P6P/4R1PK/1P3P2/4R3 b - - 1 38",
"8/8/1p1kp1p1/p1pr1n1p/P6P/1R4P1/1P3PK1/1R6 b - - 15 45",
"8/8/1p1k2p1/p1prp2p/P2n3P/6P1/1P1R1PK1/4R3 b - - 5 49",
"8/8/1p4p1/p1p2k1p/P2npP1P/4K1P1/1P6/3R4 w - - 6 54",
"8/8/1p4p1/p1p2k1p/P2n1P1P/4K1P1/1P6/6R1 b - - 6 59",
"8/5k2/1p4p1/p1pK3p/P2n1P1P/6P1/1P6/4R3 b - - 14 63",
"8/1R6/1p1K1kp1/p6p/P1p2P1P/6P1/1Pn5/8 w - - 0 67",
"1rb1rn1k/p3q1bp/2p3p1/2p1p3/2P1P2N/PP1RQNP1/1B3P2/4R1K1 b - - 4 23",
"4rrk1/pp1n1pp1/q5p1/P1pP4/2n3P1/7P/1P3PB1/R1BQ1RK1 w - - 3 22",
"r2qr1k1/pb1nbppp/1pn1p3/2ppP3/3P4/2PB1NN1/PP3PPP/R1BQR1K1 w - - 4 12",
"2r2k2/8/4P1R1/1p6/8/P4K1N/7b/2B5 b - - 0 55",
"6k1/5pp1/8/2bKP2P/2P5/p4PNb/B7/8 b - - 1 44",
"2rqr1k1/1p3p1p/p2p2p1/P1nPb3/2B1P3/5P2/1PQ2NPP/R1R4K w - - 3 25",
"r1b2rk1/p1q1ppbp/6p1/2Q5/8/4BP2/PPP3PP/2KR1B1R b - - 2 14",
"6r1/5k2/p1b1r2p/1pB1p1p1/1Pp3PP/2P1R1K1/2P2P2/3R4 w - - 1 36",
"rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2",
"2rr2k1/1p4bp/p1q1p1p1/4Pp1n/2PB4/1PN3P1/P3Q2P/2RR2K1 w - f6 0 20",
"3br1k1/p1pn3p/1p3n2/5pNq/2P1p3/1PN3PP/P2Q1PB1/4R1K1 w - - 0 23",
"2r2b2/5p2/5k2/p1r1pP2/P2pB3/1P3P2/K1P3R1/7R w - - 23 93"
];

//}}}

//{{{  uciSend

function uciSend () {

  if (silentMode)
    return;

  var s = '';

  for (var i = 0; i < arguments.length; i++)
    s += arguments[i] + ' ';

  //fs.writeSync(1, s + '\n');

  if (nodeHost || shellHost)
    console.log(s);
  else
    postMessage(s);

}

//}}}
//{{{  uciGetInt

function uciGetInt (tokens, key, def) {

  for (let i=0; i < tokens.length; i++)
    if (tokens[i] == key)
      if (i < tokens.length - 1)
        return parseInt(tokens[i+1]);

  return def;

}

//}}}
//{{{  uciGetStr

function uciGetStr (tokens, key, def) {

  const lkey = key.toLowerCase();

  for (let i=0; i < tokens.length; i++)
    if (tokens[i].toLowerCase() == lkey)
      if (i < tokens.length - 1)
        return tokens[i+1];

  return def;

}

//}}}
//{{{  uciGetArr

let uciArrLo = 0;  // set by uciGetArr
let uciArrHi = 0;

function uciGetArr (tokens, key, to) {

  var lo = 0;
  var hi = 0;

  for (let i=0; i < tokens.length; i++) {
    if (tokens[i] == key) {
      lo = i + 1;  //assumes at least one item
      hi = lo;
      for (let j=lo; j < tokens.length; j++) {
        if (tokens[j] == to)
          break;
        hi = j;
      }
    }
  }

  uciArrLo = lo;
  uciArrHi = hi;

}

//}}}
//{{{  uciExec
//
// canYield is only set by uciDrain. A go then returns its promise so the
// drain waits for the search to finish before running the next command.
//

function uciExec (commands, canYield) {

  const cmdList = commands.split('\n');

  for (let c=0; c < cmdList.length; c++ ) {

    let cmdStr = cmdList[c].replace(/(\r\n|\n|\r)/gm,"");

    cmdStr = cmdStr.trim();
    cmdStr = cmdStr.replace(/\s+/g,' ');

    const tokens = cmdStr.split(' ');

    let cmd = tokens[0];

    if (!cmd)
      continue;

    switch (cmd) {

      //{{{  isready

      case 'isready': {

        uciSend('readyok');

        break;

      }

      //}}}
      //{{{  position

      case 'position':
      case 'p': {

        if (ttSize == 1) {
          newGame();
        }

        let fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

        uciGetArr(tokens, 'fen', 'moves');

        if (uciArrLo > 0) {
          fen = tokens[uciArrLo];
          for (let i=uciArrLo+1; i <= uciArrHi; i++)
            fen = fen + ' ' + tokens[i];
        }

        const moveStrs = [];

        uciGetArr(tokens, 'moves', 'fen');

        if (uciArrLo > 0) {
          for (let i=uciArrLo; i <= uciArrHi; i++)
            moveStrs.push(tokens[i]);
        }

        position(fen, moveStrs);

        break;

      }

      //}}}
      //{{{  go

      case 'go':
      case 'g': {

        if (ttSize == 1) {
          newGame();
        }

        if (pos[P_COUNT] === 0) {
          position('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', []);
        }

        initStats();
        ttNewSearch();

        let depth     = Math.max(uciGetInt(tokens, 'depth', 0), uciGetInt(tokens, 'd', 0));
        let moveTime  = uciGetInt(tokens, 'movetime', 0);
        let maxNodes  = uciGetInt(tokens, 'nodes', 0);
        let wTime     = uciGetInt(tokens, 'wtime', 0);
        let bTime     = uciGetInt(tokens, 'btime', 0);
        let wInc      = uciGetInt(tokens, 'winc', 0);
        let bInc      = uciGetInt(tokens, 'binc', 0);
        let movesToGo = uciGetInt(tokens, 'movestogo', 0);

        let totTime = 0;
        let movTime = 0;
        let incTime = 0;

        if (depth <= 0)
          depth = MAX_PLY;

        depth = Math.min(depth, MAX_PLY - 1);  // tt depth is 8 bits and LMR_LOOKUP has MAX_PLY rows

        if (moveTime > 0)
          statsMoveTime = moveTime;

        if (maxNodes > 0) {
          statsSoftNodes = maxNodes;
          statsHardNodes = maxNodes * NODES_HARD_MULT;
        }

        if (moveTime === 0) {

          if (movesToGo > 0)
            movesToGo += 2;
          else
            movesToGo = 30;

          if (pos[P_TURN] === WHITE) {
            totTime = wTime;
            incTime = wInc;
          }
          else {
            totTime = bTime;
            incTime = bInc;
          }

          movTime = Math.round(totTime / movesToGo) + incTime;
          movTime = Math.min(movTime, totTime / 2);  // a big increment must not allot more than the clock
          movTime = movTime * 0.95;

          if (movTime > 0)
            statsMoveTime = movTime | 0;

          if (statsMoveTime < 1 && (wTime || bTime))
            statsMoveTime = 1;
        }

        // playing to a clock: statsMoveTime is the budget so far. go() stops between iterations at a part
        // of it (statsSoftTime) and the search stops at a few times it, but never more than half the clock

        if (moveTime === 0 && totTime > 0) {
          statsSoftTime = Math.max(statsMoveTime * TM_SOFT, 1) | 0;
          statsMoveTime = Math.max(statsMoveTime, Math.min(statsMoveTime * TM_MAX, totTime / 2)) | 0;
        }

        if (canYield)
          return go(depth, 1);

        go(depth, 0);

        break;

      }

      //}}}
      //{{{  ucinewgame

      case 'ucinewgame':
      case 'u': {

        newGame();

        break;

      }

      //}}}
      //{{{  setoption

      case 'setoption':
      case 'o': {

        const opt = uciGetStr(tokens, 'name', '').toLowerCase();

        if (opt == 'hash') {

          const mb = Math.min(Math.max(uciGetInt(tokens, 'value', ttDefault), 1), 1024);

          ttResize(mb);

        }

        else if (opt == 'multipv') {

          multiPV = Math.min(Math.max(uciGetInt(tokens, 'value', 1), 1), MAX_MULTIPV);

        }

        else if (opt == 'temperature') {

          temperature = Math.min(Math.max(uciGetInt(tokens, 'value', 0), 0), MAX_TEMPERATURE);

        }

        else if (opt == 'uci_chess960') {

          if (uciGetStr(tokens, 'value', 'false').toLowerCase() == 'true')
            uciChess960 = 1;
          else
            uciChess960 = 0;

        }

        break;

      }

      //}}}
      //{{{  quit

      case 'quit':
      case 'q': {

        hostExit();

        break;

      }

      //}}}
      //{{{  stop

      case 'stop': {

        break;

      }

      //}}}
      //{{{  uci

      case 'uci': {

        uciSend('id name Lozza', BUILD, '(dev)');
        uciSend('id author Colin Jenkins');
        uciSend('option name Hash type spin default', ttDefault, 'min 1 max 1024');
        uciSend('option name MultiPV type spin default 1 min 1 max', MAX_MULTIPV);
        uciSend('option name Temperature type spin default 0 min 0 max', MAX_TEMPERATURE);
        uciSend('option name UCI_Chess960 type check default false');
        uciSend('uciok');

        break;

      }

      //}}}
      //{{{  perft

      case 'perft': {

        uciExec('b');

        const depth1 = uciGetInt(tokens, 'depth', 0);
        const depth2 = uciGetInt(tokens, 'to', depth1);
        const warm   = uciGetInt(tokens, 'warm', 0);
        const check  = uciGetInt(tokens, 'check', 0);  // 1: test the key and eval kept by makeMove() at every position

        for (let w=0; w < warm; w++) {
          for (let depth=depth1; depth <= depth2; depth++)
            perft(0, depth, 0);
        }

        for (let depth=depth1; depth <= depth2; depth++) {

          perftErrors = 0;

          const start   = now();
          const nodes   = perft(0, depth, check);
          const elapsed = now() - start;
          const nps     = nodes / elapsed * 1000 | 0;

          if (check !== 0)
            uciSend('depth', depth, 'nodes', nodes, 'time', elapsed, 'nps', nps, 'errors', perftErrors);
          else
            uciSend('depth', depth, 'nodes', nodes, 'time', elapsed, 'nps', nps);

        }

        netFresh(0);

        break;

      }

      //}}}
      //{{{  eval

      case 'eval':
      case 'e': {

        const e = netEval(0);

        uciSend(e);

        break;

      }

      //}}}
      //{{{  board

      case 'board':
      case 'b': {

        uciSend(formatFen(0));

        break;

      }

      //}}}
      //{{{  bench

      case 'bench':
      case 'h': {

        silentMode = 1;

        const depth = uciGetInt(tokens, 'depth', BENCH_DEPTH);
        const warm  = uciGetInt(tokens, 'warm', 1);

        // warmup

        for (let w=0; w < warm; w++) {

          for (var i=0; i < BENCHFENS.length; i++) {

            const fen = BENCHFENS[i];

            newGame();
            uciExec('position fen ' + fen);
            uciExec('go depth ' + depth);

          }

        }

        let nodes = 0;
        let start = now();

        for (let i=0; i < BENCHFENS.length; i++) {

          const fen = BENCHFENS[i];

          if (nodeHost)
            process.stdout.write(i.toString() + '\r');

          newGame();
          uciExec('position fen ' + fen);
          uciExec('go depth ' + depth);

          nodes += statsNodes;

        }

        silentMode = 0;

        const elapsed = now() - start;
        const nps = nodes/elapsed * 1000 | 0;

        uciSend('warm', warm, 'depth', depth, 'nodes', nodes, 'time', elapsed, 'nps', nps);

        break;

      }

      //}}}
      //{{{  qb

      case 'qb': {

        uciExec('bench warm 0');

        break;

      }

      //}}}
      //{{{  pt

      case 'pt': {

        let n = uciGetInt(tokens, 'n', PERFTFENS.length);

        silentMode = 1;

        const t1 = now();

        let errors = 0;
        let tot    = 0;  // @i64

        for (let i=0; i < n; i++) {

          const p = PERFTFENS[i];

          const fen   = p[0];
          const depth = p[1];
          const moves = p[2];
          const id    = p[3];

          newGame();
          uciExec('position ' + fen);

          const nodes = perft(0, depth, 0);

          tot += nodes;

          const t2     = now();
          const sec    = Math.round((t2-t1)/100)/10;
          const secStr = sec.toString().padStart(6, ' ');

          const diff = nodes - moves;

          let diffStr = '' + diff;

          if (diff) {
            errors += Math.abs(diff);
            diffStr = '\x1b[1m' + diff + '\x1b[0m';
          }

          silentMode = 0;
          uciSend(secStr, id, fen, depth, diffStr, nodes, moves);
          silentMode = 1;
        }

        silentMode = 0;

        const elapsed = now() - t1;
        const nps = tot/elapsed * 1000 | 0;

        uciSend('errors', errors, 'nodes', tot, 'nps', nps);

        break;

      }

      //}}}
      //{{{  et

      case 'et': {

        for (let i=0; i < BENCHFENS.length; i++) {

          uciSend();

          const fen = BENCHFENS[i];

          newGame();
          uciExec('position fen ' + fen);
          uciSend(fen, 'fen')
          uciExec('e');

          const flippedFen = flipFen(fen);

          newGame();
          uciExec('position fen ' + flippedFen);
          uciSend(flippedFen, 'flipped fen')
          uciExec('e');

        }

        break;

      }

      //}}}
      //{{{  nc
      //
      // The keys and the evals kept up to date by makeMove() against ones worked
      // out from nothing, at every position to the given depth from each bench position.
      //

      case 'nc': {

        const depth = uciGetInt(tokens, 'depth', 2);

        let tot = 0;  // @i64

        perftErrors = 0;

        for (let i=0; i < BENCHFENS.length; i++) {

          uciExec('position fen ' + BENCHFENS[i]);

          tot += perft(0, depth, 1);

        }

        uciSend('positions', tot, 'errors', perftErrors);

        break;

      }

      //}}}
      //{{{  st
      //
      // see() against seeRef() for every move of every bench position and of
      // the positions one move on, at thresholds around what the move is worth.
      //

      case 'st': {

        let tot    = 0;
        let errors = 0;

        for (let i=0; i < BENCHFENS.length; i++) {

          uciExec('position fen ' + BENCHFENS[i]);

          genPrep(0, 0);

          const n0 = genMoves(0, 0, 0, NOISY | QUIET);

          for (let j=-1; j < n0; j++) {

            let base = 0;

            if (j >= 0) {
              makeMove(0, moves[j]);
              base = POS_SIZE;
              genPrep(base, G_SIZE);
            }

            const m0 = (j >= 0) ? MAX_MOVES : n0;
            const m1 = (j >= 0) ? genMoves(base, G_SIZE, m0, NOISY | QUIET) : n0;

            for (let k=(j >= 0) ? m0 : 0; k < m1; k++) {

              const move = moves[k];

              if ((move & (M_CASTLE | M_EP | (7 << M_PROMO))) !== 0)
                continue;

              const ref = seeRef(base, move);

              for (let d=-2; d <= 2; d++) {

                const threshold = ref + d * 50;

                tot++;

                if (see(base, move, threshold) !== ((ref >= threshold) ? 1 : 0)) {
                  errors++;
                  if (errors < 10)
                    uciSend('see', BENCHFENS[i], (j >= 0) ? formatMove(moves[j]) : '-', formatMove(move), 'ref', ref, 'threshold', threshold);
                }

              }

            }

          }

        }

        uciSend('tests', tot, 'errors', errors);

        break;

      }

      //}}}
      //{{{  net

      case 'net':
      case 'n': {

        if (getWeights() === '')
          uciSend('weights file', NET_WEIGHTS_FILE);

        uciSend('i_size, h1_size', NET_I_SIZE, NET_H1_SIZE);
        uciSend('qa, qb', NET_QA, NET_QB);
        uciSend('scale', NET_SCALE);

        uciExec('u');
        uciExec('p s');
        uciExec('e');

        break;

      }

      //}}}
      //{{{  moves

      case 'moves':
      case 'm': {

        genPrep(0, 0);

        const n = genMoves(0, 0, 0, NOISY | QUIET);

        for (let i=0; i < n; i++)
          uciSend(formatMove(moves[i]));

        break;

      }

      //}}}

      //{{{  datagen

      case 'datagen': {

        if (nodeHost)
          datagen(tokens);

        break;

      }

      //}}}

      default: {

        uciSend('unknown command', cmd);

        break;

      }
    }
  }
}

//}}}

//{{{  command queue
//
// All incoming commands go through cmdQueue and are run in order by uciDrain.
// While a search is in progress go yields after each rootSearch and
// pollQueue handles stop, isready and quit; everything else waits until
// the search finishes.
//

const cmdQueue = [];

let cmdBusy    = 0;
let stdinEnded = 0;

//{{{  uciQueue

function uciQueue (commands) {

  const cmdList = commands.split('\n');

  for (let c=0; c < cmdList.length; c++) {
    const cmdStr = cmdList[c].trim();
    if (cmdStr)
      cmdQueue.push(cmdStr);
  }

  if (!cmdBusy)
    uciDrain();

}

//}}}
//{{{  uciDrain

async function uciDrain () {

  cmdBusy = 1;

  while (cmdQueue.length)
    await uciExec(cmdQueue.shift(), 1);

  cmdBusy = 0;

  if (stdinEnded)
    hostExit();

}

//}}}
//{{{  pollQueue

function pollQueue () {

  for (let c=0; c < cmdQueue.length; c++) {

    const cmd = cmdQueue[c].split(' ')[0];

    if (cmd == 'stop') {  // stop based an idea by @InSys, extended with a command queue
      // anything after the stop runs after bestmove has been sent
      statsTimeOut = 1;
      cmdQueue.splice(c, 1);
      return;
    }

    if (cmd == 'isready' || cmd == 'quit' || cmd == 'q')
      uciExec(cmd);
    else
      continue;

    cmdQueue.splice(c--, 1);

  }

}

//}}}
//{{{  yieldToHost
// yieldToHost
//
// Must be a macrotask so stdin/onmessage events can run. In a web worker
// setTimeout(0) gets clamped to 4ms when nested, so use a MessageChannel.
// Node and the shell provide setImmediate.
//

const yieldChannel = (nodeHost || shellHost) ? null : new MessageChannel();

let yieldResolve = null;

function yieldToHost () {

  return new Promise(function(resolve) {
    if (nodeHost || shellHost)
      setImmediate(resolve);
    else {
      yieldResolve = resolve;
      yieldChannel.port2.postMessage(0);
    }
  });

}

//}}}
//{{{  checkStop

async function checkStop () {

  await yieldToHost();

  pollQueue();

  return statsTimeOut;

}

//}}}

//}}}

//{{{  initUci

function initUci () {

  if (nodeHost) {
    //{{{  node

    process.stdin.setEncoding('utf8');

    let stdinBuf = '';  // partial line carried over between chunks

    process.stdin.on('readable', function() {
      const chunk = process.stdin.read();
      process.stdin.resume();
      if (chunk !== null) {
        stdinBuf += chunk;
        const nl = stdinBuf.lastIndexOf('\n');
        if (nl >= 0) {
          uciQueue(stdinBuf.slice(0, nl));
          stdinBuf = stdinBuf.slice(nl + 1);
        }
      }
    });

    process.stdin.on('end', function() {
      // let any queued commands (inc. a running search) finish first
      stdinEnded = 1;
      if (stdinBuf)
        uciQueue(stdinBuf);
      if (!cmdBusy)
        hostExit();
    });

    //}}}
  }

  else if (shellHost) {
    //{{{  rust shell (not used atm)
    //
    // Standalone binary: the shell delivers stdin a line at a time.
    //

    lozzaShell.onLine = function (line) {
      uciQueue(line);
    };

    lozzaShell.onEnd = function () {
      stdinEnded = 1;
      if (!cmdBusy)
        hostExit();
    };

    //}}}
  }

  else {
    //{{{  web worker

    onmessage = function(e) {
      uciQueue(e.data);
    };

    yieldChannel.port1.onmessage = function() { yieldResolve(); };

    //}}}
  }

}

//}}}

//}}}
//{{{  datagen
//
// Generate training data in bullet text format: fen | white score | white result.
//
// datagen [games N] [nodes N] [dir D] [book F] [randply N]
//
// Each run writes a new uniquely named file in D, so any number of instances
// can run at once and be stopped and restarted at will. See bin/datagen.sh.
// Node only.
//
// Scores are always written in the same scale, DG_SCORE_SCALE, whatever NET_SCALE is,
// so that data made at different times can be mixed. NET_SCALE can be changed freely.
// DG_SCORE_SCALE must never change: it is the scale of all the data so far and has to
// equal SCALE in the trainer (bin/train.sh checks).
//

const DG_SCORE_SCALE  = 400;
const DG_RESIGN_SCORE = 600;  // in DG_SCORE_SCALE, white relative
const DG_RESIGN_PLIES = 5;    // consecutive plies at or beyond DG_RESIGN_SCORE
const DG_DRAW_SCORE   = 5;    // in DG_SCORE_SCALE, white relative
const DG_DRAW_PLIES   = 8;    // consecutive plies within DG_DRAW_SCORE
const DG_DRAW_MINPLY  = 80;   // no draw adjudication before this ply
const DG_MAX_PLIES    = 500;  // then adjudicate as a draw
const DG_FLUSH_GAMES  = 10;   // write to disk every n games
const DG_REPORT_GAMES = 100;  // log progress every n games

const DG_STARTPOS = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';

//{{{  dgBookFen
//
// Pick a random line from an EPD book by seeking to a random offset and
// taking the first complete line after it, so big books are never read
// into memory. Returns the first four fields of the FEN or ''.
//

function dgBookFen (book) {

  const buf = Buffer.alloc(4096);
  const off = Math.floor(Math.random() * Math.max(1, book.size - buf.length));
  const n   = fs.readSync(book.fd, buf, 0, buf.length, off);

  const lines = buf.toString('utf8', 0, n).split('\n');

  // the first line is partial unless we started at 0 and the last is probably partial

  for (let i = (off === 0 ? 0 : 1); i < lines.length - 1; i++) {
    const t = lines[i].trim().split(/\s+/);
    if (t.length >= 4)
      return t.slice(0, 4).join(' ');
  }

  return '';

}

//}}}
//{{{  dgPlay
//
// Play a move on the board the search starts from.
//

function dgPlay (move) {

  playMove(move);
  netFresh(0);

}

//}}}
//{{{  dgPlayGame
//
// Play one game. Returns {lines: [...], result: '1.0'|'0.5'|'0.0'} or null
// if the game was abandoned (ended during the random move phase).
//

function dgPlayGame (cfg, book) {

  let start = DG_STARTPOS;

  if (book !== null) {
    const t = dgBookFen(book);
    if (t !== '')
      start = t;
  }

  newGame();
  position(start + ' 0 1', []);

  let ply = 0;

  //{{{  random moves

  const randPlies = cfg.randply + (Math.random() < 0.5 ? 1 : 0);

  for (let i=0; i < randPlies; i++) {

    genPrep(0, 0);

    const n = genMoves(0, 0, 0, NOISY | QUIET);

    if (n === 0)
      return null;

    dgPlay(moves[Math.floor(Math.random() * n)]);
    ply++;

    if (isDraw(0))
      return null;

  }

  //}}}
  //{{{  play

  const fens   = [];
  const scores = [];

  let result      = '';
  let resignCount = 0;
  let drawCount   = 0;

  while (true) {

    const stm = pos[P_TURN];

    if (isDraw(0) || ply >= DG_MAX_PLIES) {
      result = '0.5';
      break;
    }

    uciExec('go nodes ' + cfg.nodes);

    // after a fail low statsBestMove is 0, so fall back to the last exact result (as go() does)

    const move  = statsBestMove || (multiPVNum ? multiPVMove[0]  : 0);
    const score = statsBestMove ?  statsBestScore : (multiPVNum ? multiPVScore[0] : 0);

    genPrep(0, 0);

    const inCheck = ginfo[G_CHECKS] !== 0;

    if (move === 0) {
      // no legal moves
      if (inCheck)
        result = (stm === WHITE) ? '0.0' : '1.0';
      else
        result = '0.5';
      break;
    }

    const mate   = Math.abs(score) >= MINMATE;
    const dScore = mate ? score : Math.round(score * DG_SCORE_SCALE / NET_SCALE);  // mate scores have no scale
    const wScore = (stm === WHITE) ? dScore : -dScore;
    const noisy  = (move & M_NOISY) !== 0;

    if (!inCheck && !noisy && statsRootMoves > 1 && !mate) {  // forced moves stop at depth 1 so their score is poor
      fens.push(formatFen(0).split(' ').slice(0, 4).join(' ') + ' 0 1');  // as the data always had it
      scores.push(wScore);
    }

    //{{{  adjudicate

    if (mate && wScore > 0) {
      result = '1.0';
      break;
    }

    if (mate && wScore < 0) {
      result = '0.0';
      break;
    }

    if (Math.abs(wScore) >= DG_RESIGN_SCORE)
      resignCount++;
    else
      resignCount = 0;

    if (resignCount >= DG_RESIGN_PLIES) {
      result = (wScore > 0) ? '1.0' : '0.0';
      break;
    }

    if (ply >= DG_DRAW_MINPLY && Math.abs(wScore) <= DG_DRAW_SCORE)
      drawCount++;
    else
      drawCount = 0;

    if (drawCount >= DG_DRAW_PLIES) {
      result = '0.5';
      break;
    }

    //}}}

    dgPlay(move);
    ply++;

  }

  //}}}

  const lines = [];

  for (let i=0; i < fens.length; i++)
    lines.push(fens[i] + ' | ' + scores[i] + ' | ' + result);

  return {lines: lines, result: result};

}

//}}}
//{{{  datagen

function datagen (tokens) {

  if (!nodeHost) {
    uciSend('datagen needs node');
    return;
  }

  const cfg = {
    games:   uciGetInt(tokens, 'games',   1000),
    nodes:   uciGetInt(tokens, 'nodes',   15000),
    randply: uciGetInt(tokens, 'randply', 8),
    dir:     uciGetStr(tokens, 'dir',     'data'),
    book:    uciGetStr(tokens, 'book',    ''),
  };

  let book = null;

  if (cfg.book !== '') {
    const fd = fs.openSync(cfg.book, 'r');
    book = {fd: fd, size: fs.fstatSync(fd).size};
  }

  fs.mkdirSync(cfg.dir, {recursive: true});

  const fileName = cfg.dir + '/dg_' + BUILD + '_' + cfg.nodes + 'n_' + process.pid + '_' + Math.trunc(Math.random() * 1000000000) + '.txt';

  fs.writeFileSync(fileName, '');

  console.log('datagen', fileName, JSON.stringify(cfg));

  const results = {'1.0': 0, '0.5': 0, '0.0': 0};

  let buf        = '';
  let totalFens  = 0;
  let totalGames = 0;
  let abandoned  = 0;
  let t          = now();
  let fensSince  = 0;

  silentMode = 1;

  for (let g=1; g <= cfg.games; g++) {

    const game = dgPlayGame(cfg, book);

    if (game === null) {
      abandoned++;
    }
    else {
      totalGames++;
      totalFens += game.lines.length;
      fensSince += game.lines.length;
      results[game.result]++;
      if (game.lines.length)
        buf += game.lines.join('\n') + '\n';
    }

    if ((g % DG_FLUSH_GAMES) === 0 && buf.length) {
      fs.appendFileSync(fileName, buf);
      buf = '';
    }

    if ((g % DG_REPORT_GAMES) === 0) {
      const secs = Math.max(1, now() - t) / 1000;
      console.log(fileName, 'games', totalGames, 'fens', totalFens, 'fens/sec', (fensSince / secs) | 0, 'wdl', results['1.0'], results['0.5'], results['0.0'], 'abandoned', abandoned);
      t = now();
      fensSince = 0;
    }

  }

  if (buf.length)
    fs.appendFileSync(fileName, buf);

  if (book !== null)
    fs.closeSync(book.fd);

  silentMode = 0;

  console.log('done', fileName, 'games', totalGames, 'fens', totalFens, 'wdl', results['1.0'], results['0.5'], results['0.0'], 'abandoned', abandoned);

}

//}}}

//}}}
//{{{  init

//{{{  initOnce

function initOnce () {

  initPrng();
  initNet();
  initBoard();
  initNodes();
  initSearch();
  initUci();

}

//}}}

initOnce();

const argv = nodeHost ? process.argv.slice(2) : (shellHost ? lozzaShell.argv : []);

for (let i=0; i < argv.length; i++)
  uciExec(argv[i]);

//}}}
//{{{  weights
//
// Inserted by bin/release.js. If '' they are loaded from NET_WEIGHTS_FILE.
//

function getWeights() {
  return '';
}

//}}}
//{{{  wasm
//
// The net kernels (net.c built with clang), base64.
//

function getNetWasm() {
  return 'AGFzbQEAAAABIARgBX9/f39/AGAEf39/fwBgBn9/f39/fwBgA39/fwF/AwYFAAEAAgMEBQFwAQEBBQMBAAIGCAF/AUGgiAQLBzwGBm1lbW9yeQIABGluaXQAAAZhZGRzdWIAAQlhZGRzdWJzdWIAAgxhZGRhZGRzdWJzdWIAAwRldmFsAAQKggwFOQBBACABNgKEiICAAEEAIAA2AoCIgIAAQQAgAjYCiIiAgABBACADNgKMiICAAEEAIAQ2ApCIgIAAC6UDAQt/QQAhBAJAQQAoApCIgIAAIgVBAUgNAEEAKAKAiICAACIGIANBAXRqIQcgBiACQQF0aiEIQQAoAoiIgIAAIgYgAUEBdGohCSAGIABBAXRqIQogBUF/aiELAkAgBUEJSQ0AIAtBA3ZBAWpB/v///wNxIgBBA3QhBEEAIQEDQCAKIAFqIgYgCCABaiIM/QAAACAJIAFqIg39AAAA/Y4BIAcgAWoiDv0AAAD9kQH9CwAAIAZBEGogDEEQav0AAAAgDUEQav0AAAD9jgEgDkEQav0AAAD9kQH9CwAAIAFBIGohASAAQX5qIgANAAsLAkAgC0EIcQ0AIAogBEEBdCIBaiAIIAFq/QAAACAJIAFq/QAAAP2OASAHIAFq/QAAAP2RAf0LAAALQQAhDUEAKAKEiICAACIAIANBAXRqIQEgACACQQF0aiEAIAkgBUEBdCIMaiEGIAogDGohDANAIAwgAP0AAAAgBv0AAAD9jgEgAf0AAAD9kQH9CwAAIAZBEGohBiAAQRBqIQAgAUEQaiEBIAxBEGohDCANQQhqIg0gBUgNAAsLC9MCAQd/QQAhBQJAQQAoApCIgIAAIgZBAUgNAEEAKAKAiICAACIHIARBAXRqIQggByADQQF0aiEJIAcgAkEBdGohB0EAKAKIiICAACIKIAFBAXRqIgshASAKIABBAXRqIgohAANAIAAgB/0AAAAgAf0AAAD9jgEgCf0AAAAgCP0AAAD9jgH9kQH9CwAAIAFBEGohASAHQRBqIQcgCUEQaiEJIAhBEGohCCAAQRBqIQAgBUEIaiIFIAZIDQALQQAhBUEAKAKEiICAACIHIARBAXRqIQggByADQQF0aiEJIAcgAkEBdGohByALIAZBAXQiAGohASAKIABqIQADQCAAIAf9AAAAIAH9AAAA/Y4BIAn9AAAAIAj9AAAA/Y4B/ZEB/QsAACABQRBqIQEgB0EQaiEHIAlBEGohCSAIQRBqIQggAEEQaiEAIAVBCGoiBSAGSA0ACwsLmAMBCX8gBUEBdCEGIARBAXQhByADQQF0IQggAkEBdCEJQQAoAoiIgIAAIgUgAUEBdGohCiAFIABBAXRqIQsCQEEAKAKQiICAACIMQQFIIg0NAEEAKAKAiICAACICIAZqIQUgAiAHaiEEIAIgCGohAyACIAlqIQIgCiEBIAshAEEAIQ4DQCAAIAL9AAAAIAH9AAAA/Y4BIAP9AAAA/Y4BIAT9AAAAIAX9AAAA/Y4B/ZEB/QsAACABQRBqIQEgAkEQaiECIANBEGohAyAEQRBqIQQgBUEQaiEFIABBEGohACAOQQhqIg4gDEgNAAsLAkAgDQ0AQQAoAoSIgIAAIgIgBmohBSACIAdqIQQgAiAIaiEDIAIgCWohAiAKIAxBAXQiAGohASALIABqIQBBACEOA0AgACAC/QAAACAB/QAAAP2OASAD/QAAAP2OASAE/QAAACAF/QAAAP2OAf2RAf0LAAAgAUEQaiEBIAJBEGohAiADQRBqIQMgBEEQaiEEIAVBEGohBSAAQRBqIQAgDkEIaiIOIAxIDQALCwuvAgQCfwF7AX8De0EAIQMCQAJAQQAoApCIgIAAIgRBAU4NAP0MAAAAAAAAAAAAAAAAAAAAACEFDAELQQAoAoyIgIAAIAJBAXRqIQJBACgCiIiAgAAiBiABQQF0aiEBIAYgAEEBdGohACAEQQF0IQb9DAAAAAAAAAAAAAAAAAAAAAAhBQNAIAD9AAAA/QwAAAAAAAAAAAAAAAAAAAAAIgf9mAH9DP8A/wD/AP8A/wD/AP8A/wAiCP2WASIJIAL9AAAA/ZUBIAn9ugEgBf2uASAB/QAAACAH/ZgBIAj9lgEiBSACIAZq/QAAAP2VASAF/boB/a4BIQUgAEEQaiEAIAFBEGohASACQRBqIQIgA0EIaiIDIARIDQALCyAF/RsAIAX9GwFqIAX9GwJqIAX9GwNqCw==';
}

//}}}
