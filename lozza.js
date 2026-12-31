//
// https://github.com/op12no2/lozza
//

const BUILD = "13.0";

//{{{  constants

const BENCH_DEPTH = 12;

const INT32_MAX =  2147483647;
const INT32_MIN = -2147483648;

const UINT32_MAX = 4294967295;

const NET_QA      = 255;
const NET_QB      = 64;
const NET_QAB     = NET_QA * NET_QB;
const NET_SCALE   = 210;
const NET_I_SIZE  = 768;
const NET_H1_SIZE = 1024;
const NET_OB      = 8;  // output buckets by piece count: (pieces - 2) / 4

const MATERIAL = new Int32Array([0,100,394,388,588,1207,10000]);

const MAX_PLY         = 128;
const MAX_MOVES       = 256;
const INF             = 32000;
const MATE            = 31000;
const MINMATE         = 30000;
const NODES_HARD_MULT = 20;     // go nodes n: soft limit n (between id iterations), hard limit n*20 (mid search)
const TTSCORE_UNKNOWN = INF + 1;
const EMPTY           = 0;

const WHITE = 0x0;
const BLACK = 0x8;

const PIECE_MASK  = 0x7;
const COLOR_MASK  = 0x8;
const COLOUR_MASK = 0x8;

const TT_EMPTY = 0;
const TT_EXACT = 1;
const TT_BETA  = 2;
const TT_ALPHA = 3;
const TT_PV    = 4;  // or'd into the type given to ttPut(): the position was searched as a PV node

const BASE_HASH       = UINT32_MAX;
const BASE_PROMOTES   = BASE_HASH       - 1000;
const BASE_GOODTAKES  = BASE_PROMOTES   - 1000;
const BASE_EVENTAKES  = BASE_GOODTAKES  - 1000;
const BASE_EPTAKES    = BASE_EVENTAKES  - 1000;
const BASE_MATEKILLER = BASE_EPTAKES    - 1000;
const BASE_MYKILLERS  = BASE_MATEKILLER - 1000;
const BASE_GPKILLERS  = BASE_MYKILLERS  - 1000;
const BASE_CASTLING   = BASE_GPKILLERS  - 1000;
const BASE_BADTAKES   = BASE_CASTLING   - 1000;
const BASE_HISSLIDE   = 1000000;  // added to the signed history so that slide ranks are always positive
const BASE_PRUNABLE   = BASE_BADTAKES;

const HISTORY_MAX          = 16384;  // history stays within +/- this, see historyStep()
const HISTORY_BONUS_MAX    = 1731;
const HISTORY_LMR_DIV      = 9783;   // a quiet's history changes its reduction by history / this
const HISTORY_PRUNE_DEPTH  = 5;      // to this depth, a quiet move is left out when its history is below
const HISTORY_PRUNE_MARGIN = 3036;   // minus this a ply

const LMR_CUT = 111;  // late move reductions, in 1/100 plies: more at cut nodes
const LMR_PV  = 47;   // ... less at nodes that are or were on a PV
const LMR_IMP = 34;   // ... less when the eval is improving

const SE_DEPTH  = 4;   // singular extensions from this depth
const SE_DOUBLE = 16;  // extend two plies when the other moves are this far below the lowered window

const PROBCUT_DEPTH  = 3;    // ProbCut from this depth
const PROBCUT_MARGIN = 171;  // ... for captures that beat beta by this in a search 4 plies shallower

const SEE_PRUNE_DEPTH  = 8;   // up to this depth the search leaves out moves that lose material, see search()
const SEE_QUIET_MARGIN = 64;  // a quiet move may lose this much for each ply of depth
const SEE_NOISY_MARGIN = 17;  // a capture this much times depth squared

const TM_SOFT        = 0.6;   // soft limit as a part of the move's time budget, see go()
const TM_MAX         = 2.5;   // the most a move may use, in budgets
const TM_STABLE_BASE = 1.5;   // soft limit scale when the best move has just changed
const TM_STABLE_STEP = 0.15;  // less for each iteration it has stayed the same, up to 4
const TM_SHARE_BASE  = 1.45;  // soft limit scale is also (this - the best move's share of the nodes)
const TM_SHARE_MULT  = 1.6;   // times this

const CORR_SIZE  = 16384;            // entries in each correction table, a power of 2
const CORR_MASK  = CORR_SIZE - 1;
const CORR_GRAIN = 256;              // a correction of 1 is stored as this
const CORR_MAX   = 32 * CORR_GRAIN;  // limit of a table entry
const CORR_DIV   = 241;              // the correction is the sum of the three entries / this (tuned, a little more than 1 each)

const CONT_SIZE = 768;                    // 12 pieces x 64 squares, see HMAP
const CONT_NONE = CONT_SIZE * CONT_SIZE;  // the row used when there is no previous move (root, after a null move)

const MOVE_TO_BITS     = 0;
const MOVE_FR_BITS     = 8;
const MOVE_TOOBJ_BITS  = 16;
const MOVE_FROBJ_BITS  = 20;
const MOVE_PROMAS_BITS = 29;

const MOVE_TO_MASK      = 0x000000FF;
const MOVE_FR_MASK      = 0x0000FF00;
const MOVE_TOOBJ_MASK   = 0x000F0000;
const MOVE_FROBJ_MASK   = 0x00F00000;
const MOVE_LEGAL_MASK   = 0x01000000;
const MOVE_EPTAKE_MASK  = 0x02000000;
const MOVE_EPMAKE_MASK  = 0x04000000;
const MOVE_CASTLE_MASK  = 0x08000000;
const MOVE_PROMOTE_MASK = 0x10000000;
const MOVE_PROMAS_MASK  = 0x60000000;  // NBRQ

const MOVE_CLEAN_MASK   = (~MOVE_LEGAL_MASK & 0xFFFFFFFF) | 0;
const MOVE_SPECIAL_MASK = MOVE_CASTLE_MASK | MOVE_PROMOTE_MASK | MOVE_EPTAKE_MASK | MOVE_EPMAKE_MASK; // need extra work in make move
const MOVE_NOISY_MASK   = MOVE_TOOBJ_MASK | MOVE_EPTAKE_MASK;

const PAWN   = 1;
const KNIGHT = 2;
const BISHOP = 3;
const ROOK   = 4;
const QUEEN  = 5;
const KING   = 6;
const EDGE   = 7;
const NO_Z   = 8;

const W_PAWN   = PAWN;
const W_KNIGHT = KNIGHT;
const W_BISHOP = BISHOP;
const W_ROOK   = ROOK;
const W_QUEEN  = QUEEN;
const W_KING   = KING;

const B_PAWN   = PAWN   | BLACK;
const B_KNIGHT = KNIGHT | BLACK;
const B_BISHOP = BISHOP | BLACK;
const B_ROOK   = ROOK   | BLACK;
const B_QUEEN  = QUEEN  | BLACK;
const B_KING   = KING   | BLACK;

//
//                                E === EMPTY, X = OFF BOARD, - === CANNOT HAPPEN
//
//                                0  1  2  3  4  5  6  7  8  9  10 11 12 13 14 15
//                                E  W  W  W  W  W  W  X  -  B  B  B  B  B  B  -
//                                E  P  N  B  R  Q  K  X  -  P  N  B  R  Q  K  -
//

const IS_O      = new Uint8Array([0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0]);
const IS_E      = new Uint8Array([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const IS_OE     = new Uint8Array([1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0]);

const IS_P      = new Uint8Array([0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]);
const IS_N      = new Uint8Array([0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0]);
const IS_NBRQKE = new Uint8Array([1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0]);
const IS_RQKE   = new Uint8Array([1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 0]);
const IS_QKE    = new Uint8Array([1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0]);
const IS_K      = new Uint8Array([0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0]);
const IS_KN     = new Uint8Array([0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0]);

const IS_W      = new Uint8Array([0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const IS_WNK    = new Uint8Array([0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const IS_WE     = new Uint8Array([1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const IS_WP     = new Uint8Array([0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const IS_WN     = new Uint8Array([0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const IS_WNBRQ  = new Uint8Array([0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const IS_WB     = new Uint8Array([0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const IS_WBQ    = new Uint8Array([0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const IS_WRQ    = new Uint8Array([0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const IS_WQ     = new Uint8Array([0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);

const IS_B      = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0]);
const IS_BNK    = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0]);
const IS_BE     = new Uint8Array([1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0]);
const IS_BP     = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]);
const IS_BN     = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0]);
const IS_BNBRQ  = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0]);
const IS_BB     = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0]);
const IS_BBQ    = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0]);
const IS_BRQ    = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0]);
const IS_BQ     = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0]);

const W_PROMOTE_SQ = new Uint8Array([0,26, 27, 28, 29, 30, 31, 32, 33]);
const B_PROMOTE_SQ = new Uint8Array([0,110,111,112,113,114,115,116,117]);

const A1 = 110, B1 = 111, C1 = 112, D1 = 113, E1 = 114, F1 = 115, G1 = 116, H1 = 117;
const A8 = 26,  B8 = 27,  C8 = 28,  D8 = 29,  E8 = 30,  F8 = 31,  G8 = 32,  H8 = 33;

const SQA1 = 110, SQB1 = 111, SQC1 = 112, SQD1 = 113, SQE1 = 114, SQF1 = 115, SQG1 = 116, SQH1 = 117;
const SQA2 = 98,  SQB2 = 99,  SQC2 = 100, SQD2 = 101, SQE2 = 102, SQF2 = 103, SQG2 = 104, SQH2 = 105;
const SQA3 = 86,  SQB3 = 87,  SQC3 = 88,  SQD3 = 89,  SQE3 = 90,  SQF3 = 91,  SQG3 = 92,  SQH3 = 93;
const SQA4 = 74,  SQB4 = 75,  SQC4 = 76,  SQD4 = 77,  SQE4 = 78,  SQF4 = 79,  SQG4 = 80,  SQH4 = 81;
const SQA5 = 62,  SQB5 = 63,  SQC5 = 64,  SQD5 = 65,  SQE5 = 66,  SQF5 = 67,  SQG5 = 68,  SQH5 = 69;
const SQA6 = 50,  SQB6 = 51,  SQC6 = 52,  SQD6 = 53,  SQE6 = 54,  SQF6 = 55,  SQG6 = 56,  SQH6 = 57;
const SQA7 = 38,  SQB7 = 39,  SQC7 = 40,  SQD7 = 41,  SQE7 = 42,  SQF7 = 43,  SQG7 = 44,  SQH7 = 45;
const SQA8 = 26,  SQB8 = 27,  SQC8 = 28,  SQD8 = 29,  SQE8 = 30,  SQF8 = 31,  SQG8 = 32,  SQH8 = 33;

const QPRO = (QUEEN-2)  << MOVE_PROMAS_BITS | MOVE_PROMOTE_MASK;
const RPRO = (ROOK-2)   << MOVE_PROMAS_BITS | MOVE_PROMOTE_MASK;
const BPRO = (BISHOP-2) << MOVE_PROMAS_BITS | MOVE_PROMOTE_MASK;
const NPRO = (KNIGHT-2) << MOVE_PROMAS_BITS | MOVE_PROMOTE_MASK;

const WHITE_RIGHTS_KING  = 0x00000001;
const WHITE_RIGHTS_QUEEN = 0x00000002;
const BLACK_RIGHTS_KING  = 0x00000004;
const BLACK_RIGHTS_QUEEN = 0x00000008;
const WHITE_RIGHTS       = WHITE_RIGHTS_QUEEN | WHITE_RIGHTS_KING;
const BLACK_RIGHTS       = BLACK_RIGHTS_QUEEN | BLACK_RIGHTS_KING;

// Castling. The four rights are numbered 0 to 3 in the order of the bits above: white king
// side, white queen side, black king side, black queen side. The king and rook always end
// up on the squares below, but in FRC (Chess960) they can start on other files than e, a
// and h, so position() records where they start: see castleKingFr etc. in the board fold.
// A castling move is the king's move to its final square with MOVE_CASTLE_MASK set.

const CASTLE_KING_TO = new Uint8Array([116, 112, 32, 28]);  // G1 C1 G8 C8
const CASTLE_ROOK_TO = new Uint8Array([115, 113, 31, 29]);  // F1 D1 F8 D8

const RANK_VECTOR = new Uint8Array([0,1,2,2,4,5,6]);  // for move sorting

const B88 = new Uint8Array([
  26, 27, 28, 29, 30, 31, 32, 33,
  38, 39, 40, 41, 42, 43, 44, 45,
  50, 51, 52, 53, 54, 55, 56, 57,
  62, 63, 64, 65, 66, 67, 68, 69,
  74, 75, 76, 77, 78, 79, 80, 81,
  86, 87, 88, 89, 90, 91, 92, 93,
  98, 99, 100,101,102,103,104,105,
  110,111,112,113,114,115,116,117
]);

const COORDS = [
  '??', '??', '??', '??', '??', '??', '??', '??', '??', '??', '??', '??',
  '??', '??', '??', '??', '??', '??', '??', '??', '??', '??', '??', '??',
  '??', '??', 'a8', 'b8', 'c8', 'd8', 'e8', 'f8', 'g8', 'h8', '??', '??',
  '??', '??', 'a7', 'b7', 'c7', 'd7', 'e7', 'f7', 'g7', 'h7', '??', '??',
  '??', '??', 'a6', 'b6', 'c6', 'd6', 'e6', 'f6', 'g6', 'h6', '??', '??',
  '??', '??', 'a5', 'b5', 'c5', 'd5', 'e5', 'f5', 'g5', 'h5', '??', '??',
  '??', '??', 'a4', 'b4', 'c4', 'd4', 'e4', 'f4', 'g4', 'h4', '??', '??',
  '??', '??', 'a3', 'b3', 'c3', 'd3', 'e3', 'f3', 'g3', 'h3', '??', '??',
  '??', '??', 'a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2', '??', '??',
  '??', '??', 'a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1', '??', '??',
  '??', '??', '??', '??', '??', '??', '??', '??', '??', '??', '??', '??',
  '??', '??', '??', '??', '??', '??', '??', '??', '??', '??', '??', '??'
];

const NAMES    = ['-','P','N','B','R','Q','K','-'];
const PROMOTES = ['n','b','r','q'];                  // 0-3 encoded in move

const RANK = new Uint8Array([
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 8, 8, 8, 8, 8, 8, 8, 8, 0, 0,
  0, 0, 7, 7, 7, 7, 7, 7, 7, 7, 0, 0,
  0, 0, 6, 6, 6, 6, 6, 6, 6, 6, 0, 0,
  0, 0, 5, 5, 5, 5, 5, 5, 5, 5, 0, 0,
  0, 0, 4, 4, 4, 4, 4, 4, 4, 4, 0, 0,
  0, 0, 3, 3, 3, 3, 3, 3, 3, 3, 0, 0,
  0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0,
  0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
]);

const FILE = new Uint8Array([
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 0,
  0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 0,
  0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 0,
  0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 0,
  0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 0,
  0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 0,
  0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 0,
  0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);

const NULL144 = new Uint8Array(144);

const MAP = Object.seal({
  'p': B_PAWN,
  'n': B_KNIGHT,
  'b': B_BISHOP,
  'r': B_ROOK,
  'q': B_QUEEN,
  'k': B_KING,
  'P': W_PAWN,
  'N': W_KNIGHT,
  'B': W_BISHOP,
  'R': W_ROOK,
  'Q': W_QUEEN,
  'K': W_KING
});

const UMAP = Object.seal({
  9:  'p',
  10: 'n',
  11: 'b',
  12: 'r',
  13: 'q',
  14: 'k',
  1:  'P',
  2:  'N',
  3:  'B',
  4:  'R',
  5:  'Q',
  6:  'K'
});

const RANK2W = new Uint8Array([
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0,
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0,
  0, 0, 7, 14, 21, 28, 28, 21, 14, 7, 0, 0,
  0, 0, 6, 12, 18, 24, 24, 18, 12, 6, 0, 0,
  0, 0, 5, 10, 15, 20, 20, 15, 10, 5, 0, 0,
  0, 0, 4, 8,  12, 16, 16, 12, 8,  4, 0, 0,
  0, 0, 3, 6,  9,  12, 12, 9,  6,  3, 0, 0,
  0, 0, 2, 4,  6,  8,  8,  6,  4,  2, 0, 0,
  0, 0, 1, 2,  3,  4,  4,  3,  2,  1, 0, 0,
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0,
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0,
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0
]);

const RANK2B = new Uint8Array([
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0,
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0,
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0,
  0, 0, 1, 2,  3,  4,  4,  3,  2,  1, 0, 0,
  0, 0, 2, 4,  6,  8,  8,  6,  4,  2, 0, 0,
  0, 0, 3, 6,  9,  12, 12, 9,  6,  3, 0, 0,
  0, 0, 4, 8,  12, 16, 16, 12, 8,  4, 0, 0,
  0, 0, 5, 10, 15, 20, 20, 15, 10, 5, 0, 0,
  0, 0, 6, 12, 18, 24, 24, 18, 12, 6, 0, 0,
  0, 0, 7, 14, 21, 28, 28, 21, 14, 7, 0, 0,
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0,
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0
]);

const CENTRE = new Uint8Array([
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0,
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0,
  0, 0, 1, 2,  3,  4,  4,  3,  2,  1, 0, 0,
  0, 0, 2, 4,  6,  8,  8,  6,  4,  2, 0, 0,
  0, 0, 3, 6,  9,  12, 12, 9,  6,  3, 0, 0,
  0, 0, 4, 8,  12, 16, 16, 12, 8,  4, 0, 0,
  0, 0, 4, 8,  12, 16, 16, 12, 8,  4, 0, 0,
  0, 0, 3, 6,  9,  12, 12, 9,  6,  3, 0, 0,
  0, 0, 2, 4,  6,  8,  8,  6,  4,  2, 0, 0,
  0, 0, 1, 2,  3,  4,  4,  3,  2,  1, 0, 0,
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0,
  0, 0, 0, 0,  0,  0,  0,  0,  0,  0, 0, 0
]);

const SLIDE_SCORES = [
  NULL144,
  RANK2W, CENTRE, CENTRE, CENTRE, CENTRE, CENTRE,
  NULL144,
  NULL144,
  RANK2B, CENTRE, CENTRE, CENTRE, CENTRE, CENTRE
];

//}}}
//{{{  utils

function seal (o) {
  Object.seal(o);
}

function myround(x) {
  return Math.sign(x) * Math.round(Math.abs(x));
}

function now() {
  return Math.floor(performance.now());  // not | 0: that goes negative after 24.8 days
}

//}}}
//{{{  prng
//
// https://en.wikipedia.org/wiki/Mersenne_Twister
//

let twisterList  = new Uint32Array(624);
let twisterIndex = 0;

//{{{  twisterInit

function twisterInit(seed) {

  const mt = twisterList;

  mt[0] = seed >>> 0;

  for (let i = 1; i < 624; i++) {
    mt[i] = (Math.imul(0x6C078965, mt[i - 1] ^ (mt[i - 1] >>> 30)) + i) >>> 0;
  }
}

//}}}
//{{{  twisterFill

function twisterFill() {

  const mt = twisterList;

  for (let i = 0; i < 624; i++) {
    let y = (mt[i] & 0x80000000) + (mt[(i + 1) % 624] & 0x7FFFFFFF);
    mt[i] = mt[(i + 397) % 624] ^ (y >>> 1);
    if (y % 2 !== 0) {
      mt[i] ^= 0x9908B0DF;
    }
  }
}

//}}}
//{{{  twisterRand

function twisterRand() {

  const mt = twisterList;

  if (twisterIndex === 0)
    twisterFill();

  let y = mt[twisterIndex];
  y ^= y >>> 11;
  y ^= (y << 7)  & 0x9D2C5680;
  y ^= (y << 15) & 0xEFC60000;
  y ^= y >>> 18;

  twisterIndex = (twisterIndex + 1) % 624;

  return y >>> 0;
}

//}}}

//{{{  initPrng

function initPrng () {

  twisterInit(0x9E3779B9);

}

//}}}
//}}}
//{{{  net

//{{{  constants

const NET_WEIGHTS_FILE = '/home/xyzzy/lozza/nets/ob8_w1024/lozza-80/quantised.bin';

const IMAP = new Uint32Array(15 * 256);  // piece+colour -> offset into the flat weights, see initNet()

// The accumulator updates and the output layer run in WebAssembly SIMD (net.c).
// The weights and accumulators live in the wasm memory; the arrays below are i16 views
// of it, so the rest of the JS indexes them exactly as before.

const netWasm = (function () {
  const b64   = getNetWasm();  // at the end of the file, beside getWeights()
  const bytes = (typeof Buffer !== 'undefined') ? Buffer.from(b64, 'base64') : Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  return new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
})();

const NET_W_BYTES   = NET_I_SIZE * NET_H1_SIZE * 2;
const NET_ACC_BYTES = MAX_PLY * 2 * NET_H1_SIZE * 2;
const NET_O_BYTES   = NET_H1_SIZE * 2 * NET_OB * 2;
const NET_HEAP      = netWasm.memory.grow(Math.ceil((2 * NET_W_BYTES + NET_ACC_BYTES + NET_O_BYTES) / 65536)) * 65536;

const net_h1_w_flat = new Int16Array(netWasm.memory.buffer, NET_HEAP,               NET_I_SIZE * NET_H1_SIZE);  // us
const net_h2_w_flat = new Int16Array(netWasm.memory.buffer, NET_HEAP + NET_W_BYTES, NET_I_SIZE * NET_H1_SIZE);  // them
const net_h1_b      = new Int32Array(NET_H1_SIZE);
const net_o_w       = new Int16Array(netWasm.memory.buffer, NET_HEAP + 2 * NET_W_BYTES + NET_ACC_BYTES, NET_H1_SIZE * 2 * NET_OB);  // bucket b at b*2*H1
const net_o_b       = new Int32Array(NET_OB);

// Each node owns the accumulators for its position. They all live in net_acc, one flat
// array so that v8 sees a constant base: node.acc1 is the offset of the us accumulator
// and node.acc2 the them accumulator (see initNodes()). makeMoveA() records what changed
// in the child node (ueType, ueArgs*) and marks it dirty. Nothing is computed until
// netEval() needs it; netRefresh() then walks up to the nearest clean ancestor and
// applies the recorded updates downwards, child = parent + delta.

const net_acc = new Int16Array(netWasm.memory.buffer, NET_HEAP + 2 * NET_W_BYTES, MAX_PLY * 2 * NET_H1_SIZE);

netWasm.init(net_h1_w_flat.byteOffset, net_h2_w_flat.byteOffset, net_acc.byteOffset, net_o_w.byteOffset, NET_H1_SIZE);

const UE_MOVE      = 1;
const UE_CAPTURE   = 2;
const UE_PROMOTE   = 3;
const UE_EPCAPTURE = 4;
const UE_CASTLE    = 5;
const UE_COPY      = 6;  // null move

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
// bullet index 0 is a1. Lozza index 0 is a8.
// The piece order is the same.
// Apply this when loading the weights from the bullet .bin file.
//
// Slow. Only use during init.
//

function bullet2lozza (index) {

  const piece        = (index / 64) | 0;
  const bulletSquare = index % 64;
  const lozzaSquare  = bulletSquare ^ 56;          // map a1 to a8 etc
  const lozzaIndex   = piece * 64 + lozzaSquare;

  return lozzaIndex;

}

//}}}

//{{{  netEval

function netEval(node, turn) {

  if (node.accDirty !== 0)
    netRefresh(node);

  if (turn === WHITE)
    return netEval2(node.acc1, node.acc2);
  else
    return netEval2(node.acc2, node.acc1);

}

function netEval2(o1, o2) {

  const b = (NET_OB === 1) ? 0 : ((wCount + bCount - 2) >> 2);

  let e2 = netWasm.eval(o1, o2, Math.imul(b, NET_H1_SIZE << 1)) | 0;

  e2 = (e2 / NET_QA) | 0;
  e2 = (e2 + (net_o_b[b] | 0)) | 0;
  e2 = Math.imul(e2, NET_SCALE | 0) | 0;
  e2 = (e2 / NET_QAB) | 0;

  return e2 | 0;

}

//}}}

//{{{  netRefresh
//
// Bring node's accumulators up to date. The parent must be clean first; the
// root is always clean after position(), so the walk up always terminates.
//

function netRefresh (node) {

  const parent = node.parentNode;

  if (parent.accDirty !== 0)
    netRefresh(parent);

  switch (node.ueType) {
    case UE_MOVE: {
      netMove(parent, node);
      break;
    }
    case UE_CAPTURE: {
      netCapture(parent, node);
      break;
    }
    case UE_PROMOTE: {
      netPromote(parent, node);
      break;
    }
    case UE_EPCAPTURE: {
      netEpCapture(parent, node);
      break;
    }
    case UE_CASTLE: {
      netCastle(parent, node);
      break;
    }
    case UE_COPY: {
      netCopy(parent, node);
      break;
    }
  }

  node.accDirty = 0;

}

//}}}
//{{{  netCopy

function netCopy (parent, node) {

  const N = NET_H1_SIZE | 0;

  net_acc.set(net_acc.subarray(parent.acc1, parent.acc1 + N + N), node.acc1);

}

//}}}
//{{{  netMove

function netMove (parent, node) {

  const frObj = node.ueArgs0 << 8;
  const from  = node.ueArgs1 | 0;
  const to    = node.ueArgs2 | 0;

  netWasm.addsub(node.acc1, parent.acc1, IMAP[frObj + to], IMAP[frObj + from]);

}

//}}}
//{{{  netCapture

function netCapture (parent, node) {

  const frObj = node.ueArgs0 << 8;
  const fr    = node.ueArgs1 | 0;
  const toObj = node.ueArgs2 << 8;
  const to    = node.ueArgs3 | 0;

  netWasm.addsubsub(node.acc1, parent.acc1, IMAP[frObj + to], IMAP[toObj + to], IMAP[frObj + fr]);

}

//}}}
//{{{  netPromote

function netPromote (parent, node) {

  const pawnObj    = node.ueArgs0 << 8;
  const pawnFr     = node.ueArgs1 | 0;
  const pawnTo     = node.ueArgs2 | 0;
  const captureObj = node.ueArgs3 << 8;
  const promoteObj = node.ueArgs4 << 8;

  if (captureObj !== 0)
    netWasm.addsubsub(node.acc1, parent.acc1, IMAP[promoteObj + pawnTo], IMAP[pawnObj + pawnFr], IMAP[captureObj + pawnTo]);
  else
    netWasm.addsub(node.acc1, parent.acc1, IMAP[promoteObj + pawnTo], IMAP[pawnObj + pawnFr]);

}

//}}}
//{{{  netEpCapture

function netEpCapture (parent, node) {

  const pawnObj        = node.ueArgs0 << 8;
  const pawnFr         = node.ueArgs1 | 0;
  const pawnTo         = node.ueArgs2 | 0;
  const pawnCaptureObj = node.ueArgs3 << 8;
  const ep             = node.ueArgs4 | 0;

  netWasm.addsubsub(node.acc1, parent.acc1, IMAP[pawnObj + pawnTo], IMAP[pawnObj + pawnFr], IMAP[pawnCaptureObj + ep]);

}

//}}}
//{{{  netCastle

function netCastle (parent, node) {

  const kingObj = node.ueArgs0 << 8;
  const kingFr  = node.ueArgs1 | 0;
  const kingTo  = node.ueArgs2 | 0;
  const rookObj = node.ueArgs3 << 8;
  const rookFr  = node.ueArgs4 | 0;
  const rookTo  = node.ueArgs5 | 0;

  netWasm.addaddsubsub(node.acc1, parent.acc1, IMAP[kingObj + kingTo], IMAP[rookObj + rookTo], IMAP[kingObj + kingFr], IMAP[rookObj + rookFr]);

}

//}}}

//{{{  initNet

function initNet () {

  // IMAP is used to map a piece+colour to an offset in the flat weights array.
  // Used when updating the accumulators.

  for (let i = 0; i < 64; i++) {

    const j = B88[i];

    IMAP[(W_PAWN << 8) + j]    =   (0 + (PAWN-1)   * 64 + i) * NET_H1_SIZE;
    IMAP[(W_KNIGHT << 8) + j]  =   (0 + (KNIGHT-1) * 64 + i) * NET_H1_SIZE;
    IMAP[(W_BISHOP << 8) + j]  =   (0 + (BISHOP-1) * 64 + i) * NET_H1_SIZE;
    IMAP[(W_ROOK << 8) + j]    =   (0 + (ROOK-1)   * 64 + i) * NET_H1_SIZE;
    IMAP[(W_QUEEN << 8) + j]   =   (0 + (QUEEN-1)  * 64 + i) * NET_H1_SIZE;
    IMAP[(W_KING << 8) + j]    =   (0 + (KING-1)   * 64 + i) * NET_H1_SIZE;

    IMAP[(B_PAWN << 8) + j]    = (384 + (PAWN-1)   * 64 + i) * NET_H1_SIZE;
    IMAP[(B_KNIGHT << 8) + j]  = (384 + (KNIGHT-1) * 64 + i) * NET_H1_SIZE;
    IMAP[(B_BISHOP << 8) + j]  = (384 + (BISHOP-1) * 64 + i) * NET_H1_SIZE;
    IMAP[(B_ROOK << 8) + j]    = (384 + (ROOK-1)   * 64 + i) * NET_H1_SIZE;
    IMAP[(B_QUEEN << 8) + j]   = (384 + (QUEEN-1)  * 64 + i) * NET_H1_SIZE;
    IMAP[(B_KING << 8) + j]    = (384 + (KING-1)   * 64 + i) * NET_H1_SIZE;

  }

  netLoad();

}

//}}}

//}}}
//{{{  board

//{{{  data

const bdB = new Uint8Array(144);    // pieces
const bdZ = new Uint8Array(144);    // pointers to w|bList

let bdTurn   = 0;
let bdRights = 0;
let bdEp     = 0;

// Castling, set up by position() for each right that the position has (see CASTLE_KING_TO).

const castleKingFr = new Uint8Array(4);    // where the king starts
const castleRookFr = new Uint8Array(4);    // where the rook starts
const castleLo     = new Uint8Array(4);    // the squares from Lo to Hi must be empty,
const castleHi     = new Uint8Array(4);    // apart from the king and the rook
const castleMove   = new Int32Array(4);    // the move
const MASK_RIGHTS  = new Int8Array(144);   // the rights that are left after a move from or to a square

let uciChess960 = 0;  // the UCI_Chess960 option: castling is sent and read as king takes rook

const wList = new Uint8Array(16);
const bList = new Uint8Array(16);

const wbList = [wList, bList];

const wCounts = new Uint8Array(7);
const bCounts = new Uint8Array(7);

let wCount = 0;
let bCount = 0;

let loHash = 0;
let hiHash = 0;

// Keys of parts of the position for the correction history (see corrHist), kept up to
// date in the same places as the hash: 0 the pawns of both sides, 1 the other white
// pieces, 2 the other black pieces. CORR_KEY says which one a piece belongs to.

const corrKeys = new Int32Array(3);
const CORR_KEY = new Int32Array([0, 0,1,1,1,1,1, 0,0, 0,2,2,2,2,2, 0]);

let repLo = 0;
let repHi = 0;

const repLoHash = new Int32Array(1024);
const repHiHash = new Int32Array(1024);

const ADJACENT = new Uint8Array(144);  // see initBoard()
const ALIGNED  = Array.from({length: 144}, () => new Int8Array(144));  // see initBoard()

//}}}

//{{{  zobrist
//
// Populated by initBoard().
//

let loTurn = 0;
let hiTurn = 0;

const loObjPieces = new Int32Array(15 * 256);
const hiObjPieces = new Int32Array(15 * 256);

const loRights = new Int32Array(16);
const hiRights = new Int32Array(16);

const loEP = new Int32Array(144);
const hiEP = new Int32Array(144);

//}}}

//{{{  position

function position (bd, turn, rights, ep, moves) {  // @types bd:str turn:str rights:str ep:str moves:strarr

  for (let i=0; i < nodes.length; i++)
    initNode(nodes[i]);

  loHash = 0;
  hiHash = 0;

  corrKeys[0] = 0;
  corrKeys[1] = 0;
  corrKeys[2] = 0;

  //{{{  turn

  if (turn == 'w')
    bdTurn = WHITE;

  else {
    bdTurn = BLACK;
    loHash ^= loTurn;
    hiHash ^= hiTurn;
  }
  //}}}
  //{{{  board
  bdB.fill(EDGE);

  for (var i=0; i < B88.length; i++)
    bdB[B88[i]] = 0;

  bdZ.fill(NO_Z);

  wCounts.fill(0);
  bCounts.fill(0);

  wList.fill(EMPTY);
  bList.fill(EMPTY);

  wCount = 1;
  bCount = 1;

  let sq = 0;

  for (let j=0; j < bd.length; j++) {

    const ch  = bd.charAt(j);
    const chn = bd.charCodeAt(j) - 48;  // '1'-'8' -> 1-8, anything else is out of range

    while (bdB[sq] === EDGE)
      sq++;

    if (chn < 1 || chn > 8) {

      if (ch != '/') {

        const obj   = MAP[ch];
        const piece = obj & PIECE_MASK;
        const col   = obj & COLOR_MASK;

        bdB[sq] = obj;

        if (col === WHITE) {
          if (piece === KING) {
            wList[0] = sq;
            bdZ[sq] = 0;
            wCounts[KING]++;
          }
          else {
            wList[wCount] = sq;
            bdZ[sq] = wCount;
            wCounts[piece]++;
            wCount++;
          }
        }

        else {
          if (piece === KING) {
            bList[0] = sq;
            bdZ[sq] = 0;
            bCounts[KING]++;
          }
          else {
            bList[bCount] = sq;
            bdZ[sq] = bCount;
            bCounts[piece]++;
            bCount++;
          }
        }

        loHash ^= loObjPieces[(obj << 8) + sq];
        hiHash ^= hiObjPieces[(obj << 8) + sq];
        corrKeys[CORR_KEY[obj]] ^= loObjPieces[(obj << 8) + sq];

        sq++;
      }
    }

    else {

      for (let k=0; k < chn; k++) {
        bdB[sq] = 0;
        sq++;
      }
    }

  }

  //}}}
  //{{{  rights
  //
  // K, Q, k and q are the outermost rook on that side of the king, which is the h or a
  // rook in standard chess (and X-FEN in FRC). A file letter is the rook on that file,
  // A-H for white and a-h for black (Shredder-FEN, for FRC). A right is ignored if the
  // king is not on its back rank or the rook is not there.

  bdRights = 0;

  MASK_RIGHTS.fill(15);

  for (let i=0; i < rights.length; i++) {

    const code   = rights.charCodeAt(i);
    const col    = code < 97 ? WHITE : BLACK;         // upper case is white
    const letter = code < 97 ? code + 32 : code;      // in lower case
    const kingSq = col === WHITE ? wList[0] : bList[0];
    const a      = col === WHITE ? A1 : A8;           // the a file square of the back rank
    const rook   = ROOK | col;

    if (kingSq < a || kingSq > a + 7)
      continue;

    let rookSq = 0;

    if (letter === 107) {                             // k
      for (let sq = a + 7; sq > kingSq && rookSq === 0; sq--)
        if (bdB[sq] === rook)
          rookSq = sq;
    }

    else if (letter === 113) {                        // q
      for (let sq = a; sq < kingSq && rookSq === 0; sq++)
        if (bdB[sq] === rook)
          rookSq = sq;
    }

    else if (letter >= 97 && letter <= 104) {         // a to h
      if (bdB[a + letter - 97] === rook)
        rookSq = a + letter - 97;
    }

    if (rookSq === 0)
      continue;

    const side   = (col === WHITE ? 0 : 2) + (rookSq > kingSq ? 0 : 1);
    const kingTo = CASTLE_KING_TO[side];
    const rookTo = CASTLE_ROOK_TO[side];

    bdRights |= 1 << side;

    castleKingFr[side] = kingSq;
    castleRookFr[side] = rookSq;
    castleLo[side]     = Math.min(Math.min(kingSq, rookSq), Math.min(kingTo, rookTo));
    castleHi[side]     = Math.max(Math.max(kingSq, rookSq), Math.max(kingTo, rookTo));
    castleMove[side]   = MOVE_CASTLE_MASK | ((KING | col) << MOVE_FROBJ_BITS) | (kingSq << MOVE_FR_BITS) | kingTo;

    MASK_RIGHTS[kingSq] &= col === WHITE ? ~WHITE_RIGHTS : ~BLACK_RIGHTS;  // a king move loses both
    MASK_RIGHTS[rookSq] &= ~(1 << side);
  }

  loHash ^= loRights[bdRights];
  hiHash ^= hiRights[bdRights];

  //}}}
  //{{{  ep
  if (ep.length === 2)
    bdEp = COORDS.indexOf(ep)
  else
    bdEp = 0;

  loHash ^= loEP[bdEp];
  hiHash ^= hiEP[bdEp];
  //}}}

  repLo = 0;
  repHi = 0;

  //{{{  play moves
  for (let i=0; i < moves.length; i++) {
    // play move

    const moveStr = moves[i];

    let move = 0;

    genMoves(rootNode, bdTurn);

    while ((move = getNextMove(rootNode)) !== 0) {

      const moveStr2 = formatMove(move);

      if (moveStr == moveStr2) {
        makeMoveA(rootNode, move);
        bdTurn ^= COLOR_MASK;
        break;
      }

    }

    if (repHi >= 640) {
      // long game: keep the last 128 plies so the rep stack cannot overflow. anything older
      // is either before an irreversible move or already a 50 move draw, so isDraw() is unaffected
      const keepFrom = Math.max(repLo, repHi - 128);
      for (let k=keepFrom; k < repHi; k++) {
        repLoHash[k-keepFrom] = repLoHash[k];
        repHiHash[k-keepFrom] = repHiHash[k];
      }
      repHi -= keepFrom;
      repLo  = Math.max(0, repLo - keepFrom);
    }

  }
  //}}}
  //{{{  compact lists
  const wList2 = new Uint8Array(16);
  const bList2 = new Uint8Array(16);

  let next = 0;

  for (let i=0; i < 16; i++) {
    const sq = wList[i];
    if (sq) {
      bdZ[sq] = next;
      wList2[next++] = sq;
    }
  }

  wList.set(wList2);

  next = 0;

  for (let i=0; i < 16; i++) {
    const sq = bList[i];
    if (sq) {
      bdZ[sq] = next;
      bList2[next++] = sq;
    }
  }

  bList.set(bList2);

  //}}}
  //{{{  update accumulators

  const a  = net_acc;
  const o1 = rootNode.acc1;
  const o2 = rootNode.acc2;

  a.set(net_h1_b, o1);
  a.set(net_h1_b, o2);

  for (let sq=0; sq < 64; sq++) {

    const fr    = B88[sq];
    const frObj = bdB[fr];

    if (frObj === 0)
      continue;

    const off1 = IMAP[(frObj << 8) + fr];

    for (let h=0; h < NET_H1_SIZE; h++) {
      const idx1 = off1 + h;
      a[o1 + h] += net_h1_w_flat[idx1];
      a[o2 + h] += net_h2_w_flat[idx1];
    }

  }

  rootNode.accDirty = 0;

  //}}}

  initNode(rootNode);

}

//}}}
//{{{  isAttacked

function isKingAttacked (byCol) {

  const list = wbList[(byCol ^ COLOUR_MASK) >>> 3];

  return isAttacked(list[0], byCol);

}

function isAttacked (to, byCol) {

  const b = bdB;

  let fr;

  //{{{  colour stuff

  if (byCol === WHITE) {

    if (b[to+13] === W_PAWN || b[to+11] === W_PAWN)
      return 1;

    var RQ = IS_WRQ;
    var BQ = IS_WBQ;
  }

  else {

    if (b[to-13] === B_PAWN || b[to-11] === B_PAWN)
      return 1;

    var RQ = IS_BRQ;
    var BQ = IS_BBQ;
  }

  //}}}

  const knight = KNIGHT | byCol;
  const king   = KING   | byCol;

  //{{{  jumpers

  // kings implicitly handled by movegen rules

  if (b[to + -10] === knight) return 1;
  if (b[to + -23] === knight) return 1;
  if (b[to + -14] === knight) return 1;
  if (b[to + -25] === knight) return 1;
  if (b[to +  10] === knight) return 1;
  if (b[to +  23] === knight) return 1;
  if (b[to +  14] === knight) return 1;
  if (b[to +  25] === knight) return 1;
  //}}}
  //{{{  sliders

  fr = to + 1;  while (b[fr] === 0) fr += 1;  if (RQ[b[fr]] !== 0) return 1;
  fr = to - 1;  while (b[fr] === 0) fr -= 1;  if (RQ[b[fr]] !== 0) return 1;
  fr = to + 12; while (b[fr] === 0) fr += 12; if (RQ[b[fr]] !== 0) return 1;
  fr = to - 12; while (b[fr] === 0) fr -= 12; if (RQ[b[fr]] !== 0) return 1;
  fr = to + 11; while (b[fr] === 0) fr += 11; if (BQ[b[fr]] !== 0) return 1;
  fr = to - 11; while (b[fr] === 0) fr -= 11; if (BQ[b[fr]] !== 0) return 1;
  fr = to + 13; while (b[fr] === 0) fr += 13; if (BQ[b[fr]] !== 0) return 1;
  fr = to - 13; while (b[fr] === 0) fr -= 13; if (BQ[b[fr]] !== 0) return 1;
  //}}}

  return 0;

}

//}}}
//{{{  isDraw

function isDraw () {

  //{{{  50 move rule

  if (repHi - repLo >= 100)
    return 1;

  //}}}
  //{{{  reps

  for (let i=repHi-5; i >= repLo; i -= 2) {

    if (repLoHash[i] === loHash && repHiHash[i] === hiHash)
      return 1;

  }

  //}}}
  //{{{  insufficient material

  const numPieces = wCount + bCount;

  if (numPieces === 2)
    return 1;

  const wNumBishops = wCounts[BISHOP];
  const wNumKnights = wCounts[KNIGHT];

  const bNumBishops = bCounts[BISHOP];
  const bNumKnights = bCounts[KNIGHT];

  if (numPieces === 3 && (wNumKnights !== 0 || wNumBishops !== 0 || bNumKnights !== 0 || bNumBishops !== 0))
    return 1;

  //}}}

  return 0;

}

//}}}
//{{{  formatFen

function formatFen (turn) {

  var fen = '';
  var n   = 0;

  //{{{  board

  for (var i=0; i < 8; i++) {
    for (var j=0; j < 8; j++) {
      var sq  = B88[i*8 + j]
      var obj = bdB[sq];
      if (obj === 0)
        n++;
      else {
        if (n) {
          fen += '' + n;
          n = 0;
        }
        fen += UMAP[obj];
      }
    }
    if (n) {
      fen += '' + n;
      n = 0;
    }
    if (i < 7)
      fen += '/';
  }

  //}}}
  //{{{  stm

  if (turn === WHITE)
    fen += ' w';
  else
    fen += ' b';

  //}}}
  //{{{  rights

  // K and Q mean the outermost rook on that side of the king, as position() reads them. A right
  // that belongs to another rook (Chess960) is written as that rook's file letter.

  if (bdRights) {

    fen += ' ';

    for (let side=0; side < 4; side++) {

      if ((bdRights & (1 << side)) === 0)
        continue;

      const col    = side < 2 ? WHITE : BLACK;
      const a      = col === WHITE ? A1 : A8;  // the a file square of the back rank
      const rook   = ROOK | col;
      const kingSq = castleKingFr[side];
      const rookSq = castleRookFr[side];

      let outer = 0;

      if ((side & 1) === 0) {
        for (let sq = a + 7; sq > kingSq && outer === 0; sq--)
          if (bdB[sq] === rook)
            outer = sq;
      }

      else {
        for (let sq = a; sq < kingSq && outer === 0; sq++)
          if (bdB[sq] === rook)
            outer = sq;
      }

      const code = rookSq === outer ? ((side & 1) === 0 ? 107 : 113) : 97 + rookSq - a;  // k, q or the file letter

      fen += String.fromCharCode(col === WHITE ? code - 32 : code);  // upper case for white

    }
  }

  else
    fen += ' -';

  //}}}
  //{{{  ep

  if (bdEp)
    fen += ' ' + COORDS[bdEp];

  else
    fen += ' -';

  //}}}

  fen += ' 0 1';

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
//{{{  makeMoveA and helpers

//{{{  castleSide

function castleSide (kingTo) {

  return kingTo === G1 ? 0 : kingTo === C1 ? 1 : kingTo === G8 ? 2 : 3;

}

//}}}
//{{{  makeCastle

// The rook's half of castling. makeMoveA() has already moved the king from fr to to like
// any other piece. In FRC the squares can overlap: the king may have landed on the rook
// (node.toZ is then the rook's place in the piece list) or not have moved at all, the
// rook may land where the king was, and the rook may already be where it is going.

function makeCastle (node, fr, to, col) {

  const b = bdB;
  const z = bdZ;

  const side   = castleSide(to);
  const rook   = ROOK | col;
  const rookFr = castleRookFr[side];
  const rookTo = CASTLE_ROOK_TO[side];
  const rookZ  = rookFr === to ? node.toZ : z[rookFr];
  const child  = node.childNode;

  child.ueType  = UE_CASTLE;
  child.ueArgs0 = KING | col;
  child.ueArgs1 = fr;
  child.ueArgs2 = to;
  child.ueArgs3 = rook;
  child.ueArgs4 = rookFr;
  child.ueArgs5 = rookTo;

  if (rookFr !== to) {
    b[rookFr] = 0;
    z[rookFr] = NO_Z;
  }

  b[rookTo] = rook;
  z[rookTo] = rookZ;

  wbList[col >>> 3][rookZ] = rookTo;

  loHash ^= loObjPieces[(rook << 8) + rookFr];
  hiHash ^= hiObjPieces[(rook << 8) + rookFr];
  corrKeys[CORR_KEY[rook]] ^= loObjPieces[(rook << 8) + rookFr];
  loHash ^= loObjPieces[(rook << 8) + rookTo];
  hiHash ^= hiObjPieces[(rook << 8) + rookTo];
  corrKeys[CORR_KEY[rook]] ^= loObjPieces[(rook << 8) + rookTo];

}

//}}}
//{{{  makeMoveA

function makeMoveA (node, move) {

  const b = bdB;
  const z = bdZ;

  const fr      = (move & MOVE_FR_MASK   ) >>> MOVE_FR_BITS;
  const to      = (move & MOVE_TO_MASK   ) >>> MOVE_TO_BITS;
  const toObj   = (move & MOVE_TOOBJ_MASK) >>> MOVE_TOOBJ_BITS;
  const frObj   = (move & MOVE_FROBJ_MASK) >>> MOVE_FROBJ_BITS;
  const frPiece = frObj & PIECE_MASK;
  const frCol   = frObj & COLOR_MASK;

  const child = node.childNode;  // records the accumulator update, applied lazily by netEval()

  child.accDirty = 1;

  //{{{  slide piece

  b[fr] = 0;
  b[to] = frObj;

  node.frZ = z[fr];
  node.toZ = z[to];

  z[fr] = NO_Z;
  z[to] = node.frZ;

  loHash ^= loObjPieces[(frObj << 8) + fr];
  hiHash ^= hiObjPieces[(frObj << 8) + fr];
  corrKeys[CORR_KEY[frObj]] ^= loObjPieces[(frObj << 8) + fr];

  loHash ^= loObjPieces[(frObj << 8) + to];
  hiHash ^= hiObjPieces[(frObj << 8) + to];
  corrKeys[CORR_KEY[frObj]] ^= loObjPieces[(frObj << 8) + to];

  wbList[frCol >>> 3][node.frZ] = to;

  //}}}
  //{{{  clear rights

  if (bdRights !== 0) {

    loHash ^= loRights[bdRights];
    hiHash ^= hiRights[bdRights];

    bdRights &= MASK_RIGHTS[fr] & MASK_RIGHTS[to];

    loHash ^= loRights[bdRights];
    hiHash ^= hiRights[bdRights];

  }

  //}}}

  if (toObj !== 0) {
    //{{{  capture and log it

    const toPiece = toObj & PIECE_MASK;
    const toCol   = toObj & COLOR_MASK;

    loHash ^= loObjPieces[(toObj << 8) + to];
    hiHash ^= hiObjPieces[(toObj << 8) + to];
    corrKeys[CORR_KEY[toObj]] ^= loObjPieces[(toObj << 8) + to];

    if (toCol === WHITE) {

      wList[node.toZ] = EMPTY;

      wCounts[toPiece]--;
      wCount--;
    }

    else {

      bList[node.toZ] = EMPTY;

      bCounts[toPiece]--;
      bCount--;
    }

    child.ueType = UE_CAPTURE;
    child.ueArgs0 = frObj;
    child.ueArgs1 = fr;
    child.ueArgs2 = toObj;
    child.ueArgs3 = to;

    //}}}
  }

  else {
    //{{{  log move

    child.ueType = UE_MOVE;
    child.ueArgs0 = frObj;
    child.ueArgs1 = fr;
    child.ueArgs2 = to;

    //}}}
  }

  //{{{  reset ep

  loHash ^= loEP[bdEp];
  hiHash ^= hiEP[bdEp];

  bdEp = 0;

  loHash ^= loEP[bdEp];
  hiHash ^= hiEP[bdEp];
  //}}}

  if ((move & MOVE_SPECIAL_MASK) !== 0) {
    //{{{  ikky stuff

    if (frCol === WHITE) {
      //{{{  white

      const ep = to + 12;

      if ((move & MOVE_EPMAKE_MASK) !== 0) {
        //{{{  ep push

        child.ueType = UE_MOVE;
        child.ueArgs0 = frObj;
        child.ueArgs1 = fr;
        child.ueArgs2 = to;

        loHash ^= loEP[bdEp];
        hiHash ^= hiEP[bdEp];

        bdEp = ep;

        loHash ^= loEP[bdEp];
        hiHash ^= hiEP[bdEp];

        //}}}
      }

      else if ((move & MOVE_EPTAKE_MASK) !== 0) {
        //{{{  ep

        child.ueType = UE_EPCAPTURE;
        child.ueArgs0 = frObj;
        child.ueArgs1 = fr;
        child.ueArgs2 = to;
        child.ueArgs3 = B_PAWN;
        child.ueArgs4 = ep;

        b[ep]    = 0;
        node.epZ = z[ep];
        z[ep]    = NO_Z;

        bList[node.epZ] = EMPTY;

        loHash ^= loObjPieces[(B_PAWN << 8) + ep];
        hiHash ^= hiObjPieces[(B_PAWN << 8) + ep];
        corrKeys[CORR_KEY[B_PAWN]] ^= loObjPieces[(B_PAWN << 8) + ep];

        bCounts[PAWN]--;
        bCount--;

        //}}}
      }

      else if ((move & MOVE_PROMOTE_MASK) !== 0) {
        //{{{  promote

        const pro = ((move & MOVE_PROMAS_MASK) >>> MOVE_PROMAS_BITS) + 2;  //NBRQ
        b[to]     = WHITE | pro;

        child.ueType = UE_PROMOTE;
        child.ueArgs0 = W_PAWN;
        child.ueArgs1 = fr;
        child.ueArgs2 = to;
        child.ueArgs3 = toObj;
        child.ueArgs4 = pro|WHITE;

        loHash ^= loObjPieces[(W_PAWN << 8) + to];
        hiHash ^= hiObjPieces[(W_PAWN << 8) + to];
        corrKeys[CORR_KEY[W_PAWN]] ^= loObjPieces[(W_PAWN << 8) + to];
        loHash ^= loObjPieces[((WHITE|pro) << 8) + to];
        hiHash ^= hiObjPieces[((WHITE|pro) << 8) + to];
        corrKeys[CORR_KEY[(WHITE|pro)]] ^= loObjPieces[((WHITE|pro) << 8) + to];

        wCounts[PAWN]--;
        wCounts[pro]++;

        //}}}
      }

      else if ((move & MOVE_CASTLE_MASK) !== 0)
        //{{{  castle

        makeCastle(node, fr, to, WHITE);

        //}}}

      //}}}
    }

    else {
      //{{{  black

      const ep = to - 12;

      if ((move & MOVE_EPMAKE_MASK) !== 0) {
        //{{{  ep push

        child.ueType = UE_MOVE;
        child.ueArgs0 = frObj;
        child.ueArgs1 = fr;
        child.ueArgs2 = to;

        loHash ^= loEP[bdEp];
        hiHash ^= hiEP[bdEp];

        bdEp = ep;

        loHash ^= loEP[bdEp];
        hiHash ^= hiEP[bdEp];

        //}}}
      }

      else if ((move & MOVE_EPTAKE_MASK) !== 0) {
        //{{{  ep

        child.ueType = UE_EPCAPTURE;
        child.ueArgs0 = frObj;
        child.ueArgs1 = fr;
        child.ueArgs2 = to;
        child.ueArgs3 = W_PAWN;
        child.ueArgs4 = ep;

        b[ep]    = 0;
        node.epZ = z[ep];
        z[ep]    = NO_Z;

        wList[node.epZ] = EMPTY;

        loHash ^= loObjPieces[(W_PAWN << 8) + ep];
        hiHash ^= hiObjPieces[(W_PAWN << 8) + ep];
        corrKeys[CORR_KEY[W_PAWN]] ^= loObjPieces[(W_PAWN << 8) + ep];

        wCounts[PAWN]--;
        wCount--;

        //}}}
      }

      else if ((move & MOVE_PROMOTE_MASK) !== 0) {
        //{{{  promote

        const pro = ((move & MOVE_PROMAS_MASK) >>> MOVE_PROMAS_BITS) + 2;  //NBRQ
        b[to]     = BLACK | pro;

        child.ueType = UE_PROMOTE;
        child.ueArgs0 = B_PAWN;
        child.ueArgs1 = fr;
        child.ueArgs2 = to;
        child.ueArgs3 = toObj;
        child.ueArgs4 = pro|BLACK;

        loHash ^= loObjPieces[(B_PAWN << 8) + to];
        hiHash ^= hiObjPieces[(B_PAWN << 8) + to];
        corrKeys[CORR_KEY[B_PAWN]] ^= loObjPieces[(B_PAWN << 8) + to];
        loHash ^= loObjPieces[((pro|BLACK) << 8) + to];
        hiHash ^= hiObjPieces[((pro|BLACK) << 8) + to];
        corrKeys[CORR_KEY[(pro|BLACK)]] ^= loObjPieces[((pro|BLACK) << 8) + to];

        bCounts[PAWN]--;
        bCounts[pro]++;

        //}}}
      }

      else if ((move & MOVE_CASTLE_MASK) !== 0)
        //{{{  castle

        makeCastle(node, fr, to, BLACK);

        //}}}

      //}}}
    }
    //}}}
  }

  //{{{  flip turn in hash

  loHash ^= loTurn;
  hiHash ^= hiTurn;

  //}}}
  //{{{  push rep hash
  //
  // Repetitions are cancelled by pawn moves, castling, captures, EP
  // and promotions; i.e. moves that are not reversible.  The nearest
  // repetition is 5 indexes back from the current one and then that
  // and every other one entry is a possible rep.  Can also check for
  // 50 move rule by testing hi-lo >= 100 - it's not perfect because of
  // the pawn move reset but it's a type 2 error, so safe.
  //

  repLoHash[repHi] = loHash;
  repHiHash[repHi] = hiHash;

  repHi++;

  if ((move & (MOVE_SPECIAL_MASK | MOVE_TOOBJ_MASK)) || frPiece === PAWN)
    repLo = repHi;

  //}}}

}

//}}}
//}}}
//{{{  unmakeMove

function unmakeMove (node, move) {

  const b = bdB;
  const z = bdZ;

  const fr    = (move & MOVE_FR_MASK)    >>> MOVE_FR_BITS;
  const to    = (move & MOVE_TO_MASK)    >>> MOVE_TO_BITS;
  const toObj = (move & MOVE_TOOBJ_MASK) >>> MOVE_TOOBJ_BITS;
  const frObj = (move & MOVE_FROBJ_MASK) >>> MOVE_FROBJ_BITS;
  const frCol = frObj & COLOR_MASK;

  if ((move & MOVE_CASTLE_MASK) !== 0) {
    // castling: lift the king and the rook, then put them back. done apart from the
    // other moves because in FRC the squares can overlap, see makeCastle()

    const side   = castleSide(to);
    const rookFr = castleRookFr[side];
    const rookTo = CASTLE_ROOK_TO[side];
    const rookZ  = z[rookTo];
    const list   = wbList[frCol >>> 3];

    b[to]     = 0;
    z[to]     = NO_Z;
    b[rookTo] = 0;
    z[rookTo] = NO_Z;

    b[fr]     = frObj;
    z[fr]     = node.frZ;
    b[rookFr] = ROOK | frCol;
    z[rookFr] = rookZ;

    list[node.frZ] = fr;
    list[rookZ]    = rookFr;

    return;
  }

  b[fr] = frObj;
  b[to] = toObj;

  z[fr] = node.frZ;
  z[to] = node.toZ;

  wbList[frCol >>> 3][node.frZ] = fr;

  // capture?

  if (toObj !== 0) {

    const toPiece = toObj & PIECE_MASK;
    const toCol   = toObj & COLOR_MASK;

    if (toCol === WHITE) {

      wList[node.toZ] = to;

      wCounts[toPiece]++;
      wCount++;
    }

    else {

      bList[node.toZ] = to;

      bCounts[toPiece]++;
      bCount++;
    }

  }

  if ((move & MOVE_SPECIAL_MASK) !== 0) {
    // ikky stuff

    if ((frObj & COLOR_MASK) === WHITE) {

      const ep = to + 12;

      if (move & MOVE_EPTAKE_MASK) {

        b[ep] = B_PAWN;
        z[ep] = node.epZ;

        bList[node.epZ] = ep;

        bCounts[PAWN]++;
        bCount++;

      }

      else if (move & MOVE_PROMOTE_MASK) {

        const pro = ((move & MOVE_PROMAS_MASK) >>> MOVE_PROMAS_BITS) + 2;  //NBRQ

        wCounts[PAWN]++;
        wCounts[pro]--;

      }

    }

    else {

      const ep = to - 12;

      if (move & MOVE_EPTAKE_MASK) {

        b[ep] = W_PAWN;
        z[ep] = node.epZ;

        wList[node.epZ] = ep;

        wCounts[PAWN]++;
        wCount++;
      }

      else if (move & MOVE_PROMOTE_MASK) {

        const pro = ((move & MOVE_PROMAS_MASK) >>> MOVE_PROMAS_BITS) + 2;  //NBRQ

        bCounts[PAWN]++;
        bCounts[pro]--;

      }

    }

  }

}

//}}}
//{{{  boardCheck (debug)

function boardCheck (node, turn) {

  const a1 = new Int32Array(NET_H1_SIZE);
  const a2 = new Int32Array(NET_H1_SIZE);

  if (node.accDirty !== 0)
    netRefresh(node);

  // hash

  var loH = 0;
  var hiH = 0;

  if (turn) {
    loH ^= loTurn;
    hiH ^= hiTurn;
  }

  loH ^= loRights[bdRights];
  hiH ^= hiRights[bdRights];

  loH ^= loEP[bdEp];
  hiH ^= hiEP[bdEp];

  for (var sq=0; sq<144; sq++) {

    var obj = bdB[sq];

    if (obj === 0 || obj === EDGE)
      continue;

    var piece = obj & PIECE_MASK;
    var col   = obj & COLOR_MASK;

    loH ^= loObjPieces[(obj << 8) + sq];
    hiH ^= hiObjPieces[(obj << 8) + sq];

  }

  if (loH !== loHash)
    console.log('*************** LO',loH,loHash);

  if (hiH !== hiHash)
    console.log('*************** HI',hiH,hiHash);

  // accumulators

  a1.set(net_h1_b);
  a2.set(net_h1_b);

  for (let sq=0; sq < 64; sq++) {

    const fr    = B88[sq];
    const frObj = bdB[fr];

    if (frObj === 0)
      continue;

    const off1 = IMAP[(frObj << 8) + fr];

    for (let h=0; h < NET_H1_SIZE; h++) {
      const idx1 = off1 + h;
      a1[h] += net_h1_w_flat[idx1];
      a2[h] += net_h2_w_flat[idx1];
    }

  }

  for (let i=0; i < NET_H1_SIZE; i++) {
    if (a1[i] !== net_acc[node.acc1 + i])
      console.log('****** A1', i, a1[i], net_acc[node.acc1 + i]);
    if (a2[i] !== net_acc[node.acc2 + i])
      console.log('****** A2', i, a2[i], net_acc[node.acc2 + i]);
  }

}

//}}}

//{{{  initBoard

function initBoard () {

  //{{{  zob

  loTurn = twisterRand();
  hiTurn = twisterRand();

  for (let i=0; i < 15 * 256; i++) {
    loObjPieces[i] = twisterRand();
    hiObjPieces[i] = twisterRand();
  }

  for (let i=0; i < 16; i++) {
    loRights[i] = twisterRand();
    hiRights[i] = twisterRand();
  }

  for (let i=0; i < 144; i++) {
    loEP[i] = twisterRand();
    hiEP[i] = twisterRand();
  }

  //}}}
  //{{{  ADJACENT

  ADJACENT[1]  = 1;
  ADJACENT[11] = 1;
  ADJACENT[12] = 1;
  ADJACENT[13] = 1;

  //}}}
  //{{{  ALIGNED

  for (var i=0; i < 144; i++) {
    ALIGNED[i].fill(EDGE);
    for (let j=0; j < 64; j++) {
      ALIGNED[i][B88[j]] = 0;
    }
  }

  for (let i=0; i < 64; i++) {

    const to = B88[i];
    const a  = ALIGNED[to];

    let dir = 1;
    let from = to + dir;
    while (a[from] !== EDGE) {
      a[from] = dir;
      from += dir;
    }

    dir = -1;
    from = to + dir;
    while (a[from] !== EDGE) {
      a[from] = dir;
      from += dir;
    }

    dir = 12;
    from = to + dir;
    while (a[from] !== EDGE) {
      a[from] = dir;
      from += dir;
    }

    dir = -12;
    from = to + dir;
    while (a[from] !== EDGE) {
      a[from] = dir;
      from += dir;
    }

    dir = 13;
    from = to + dir;
    while (a[from] !== EDGE) {
      a[from] = dir;
      from += dir;
    }

    dir = -13;
    from = to + dir;
    while (a[from] !== EDGE) {
      a[from] = dir;
      from += dir;
    }

    dir = 11;
    from = to + dir;
    while (a[from] !== EDGE) {
      a[from] = dir;
      from += dir;
    }

    dir = -11;
    from = to + dir;
    while (a[from] !== EDGE) {
      a[from] = dir;
      from += dir;
    }

  }

  //}}}

}

//}}}

//}}}
//{{{  nodes

const nodes = Array(MAX_PLY);

//{{{  nodeStruct

function nodeStruct () {

  this.ply             = 0;
  this.childNode       = null;
  this.parentNode      = null;
  this.grandparentNode = null;

  this.moves  = new Uint32Array(MAX_MOVES);
  this.ranks  = new Uint32Array(MAX_MOVES);
  this.moves2 = new Uint32Array(MAX_MOVES);
  this.ranks2 = new Uint32Array(MAX_MOVES);
  this.quiets = new Uint32Array(MAX_MOVES);  // quiet moves searched without a cutoff, see updateHistory()
  this.takes  = new Uint32Array(MAX_MOVES);  // captures searched without a cutoff, see updateCaptHistory()

  this.killer1     = 0;
  this.killer2     = 0;
  this.mateKiller  = 0;
  this.stage       = 0;
  this.numMoves    = 0;
  this.numMoves2   = 0;
  this.numQuiets   = 0;
  this.numTakes    = 0;
  this.prevBase    = CONT_NONE;  // row of contHistory for the move that led to this node, set by the parent
  this.next        = 0;
  this.hashMove    = 0;
  this.hashEval    = 0;
  this.hashScore   = 0;  // these three are only valid when hashMove is set
  this.hashDepth   = 0;
  this.hashType    = 0;
  this.hashPv      = 0;  // TT_PV if the hash entry was stored on a PV, else 0. always set by ttGet()
  this.excluded    = 0;  // the move a singular search leaves out, see search()
  this.base        = 0;
  this.inCheck     = 0;
  this.ev          = 0;

  this.rights = 0;
  this.ep     = 0;
  this.repLo  = 0;
  this.repHi  = 0;
  this.loHash = 0;
  this.hiHash = 0;
  this.corr0  = 0;  // corrKeys
  this.corr1  = 0;
  this.corr2  = 0;

  this.acc1     = 0;  // offsets of this node's accumulators in net_acc, see initNodes() and the net fold
  this.acc2     = 0;
  this.accDirty = 0;
  this.ueType   = 0;
  this.ueArgs0  = 0;
  this.ueArgs1  = 0;
  this.ueArgs2  = 0;
  this.ueArgs3  = 0;
  this.ueArgs4  = 0;
  this.ueArgs5  = 0;

  this.toZ = 0;
  this.frZ = 0;
  this.epZ = 0;

  this.pv    = new Uint32Array(MAX_MOVES);
  this.pvLen = 0;

}

//}}}
//{{{  initNode

function initNode (node) {

  node.killer1    = 0;
  node.killer2    = 0;
  node.mateKiller = 0;
  node.numMoves   = 0;
  node.next       = 0;
  node.hashMove   = 0;
  node.base       = 0;
  node.inCheck    = 0;

  node.toZ = 0;
  node.frZ = 0;
  node.epZ = 0;

}

//}}}
//{{{  cache

function cache (node) {

  node.rights = bdRights;
  node.ep     = bdEp;
  node.repLo  = repLo;
  node.repHi  = repHi;
  node.loHash = loHash;
  node.hiHash = hiHash;
  node.corr0  = corrKeys[0];
  node.corr1  = corrKeys[1];
  node.corr2  = corrKeys[2];

}

//}}}
//{{{  uncacheA

function uncacheA (node) {

  bdRights = node.rights;
  bdEp     = node.ep;
  repLo    = node.repLo;
  repHi    = node.repHi;
  loHash   = node.loHash;
  hiHash   = node.hiHash;

  corrKeys[0] = node.corr0;
  corrKeys[1] = node.corr1;
  corrKeys[2] = node.corr2;

}

//}}}

let rootNode = null;

//{{{  initNodes

function initNodes () {

  for (let i=0; i < nodes.length; i++) {
    nodes[i] = new nodeStruct();
    seal(nodes[i]);
    nodes[i].ply  = i;
    nodes[i].acc1 = i * 2 * NET_H1_SIZE;
    nodes[i].acc2 = i * 2 * NET_H1_SIZE + NET_H1_SIZE;
  }

  for (let i=0; i < nodes.length-1; i++)
    nodes[i].childNode = nodes[i+1];

  for (let i=1; i < nodes.length; i++)
    nodes[i].parentNode = nodes[i-1];

  for (let i=2; i < nodes.length; i++)
    nodes[i].grandparentNode = nodes[i-2];

  rootNode = nodes[0];

}

//}}}
//}}}
//{{{  tt
//
// The hash table is a flat Int32Array of buckets. A bucket is TT_SLOTS entries and an
// entry is TT_WIDTH words (16 bytes), so a bucket is the size of a cache line.
//
//   word 0  the high word of the hash (the low word picks the bucket)
//   word 1  move
//   word 2  score << 16 | eval, both int16
//   word 3  age << 16 | type << 8 | depth, 0 when the entry is empty
//
// Age is the number of the search that last used the entry, see ttNewSearch().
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
//{{{  ttSlot
//
// The entry for the current position, -1 if there is none.
//

function ttSlot () {

  const base = (loHash & ttMask) << TT_SHIFT;

  for (let i=base; i < base + TT_BUCKET; i += TT_WIDTH) {
    if (tt[i] === hiHash && tt[i+3] !== 0)
      return i;
  }

  return -1;

}

//}}}
//{{{  ttPut

function ttPut (type, depth, score, move, ply, alpha, beta, ev) {

  const base = (loHash & ttMask) << TT_SHIFT;

  //
  // Use the entry for this position if there is one. If not, replace the entry
  // that is worth least: an empty one, else the shallowest, where each search
  // since an entry was last used counts as 8 plies.
  //

  let slot  = base;
  let same  = 0;
  let worst = INF;

  for (let i=base; i < base + TT_BUCKET; i += TT_WIDTH) {

    const info = tt[i+3];

    if (info !== 0 && tt[i] === hiHash) {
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
    tt[slot+1] = move & MOVE_CLEAN_MASK;

  tt[slot]   = hiHash;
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
//{{{  ttGet

function ttGet (node, depth, alpha, beta) {

  node.hashMove = 0;
  node.hashEval = INF;
  node.hashPv   = 0;

  const slot = ttSlot();

  if (slot < 0)
    return TTSCORE_UNKNOWN;

  const move = tt[slot+1];
  const data = tt[slot+2];
  const info = tt[slot+3];

  // the entry is still useful so make it this search's

  if ((info >>> 16) !== ttAge)
    tt[slot+3] = (ttAge << 16) | (info & 0xFFFF);

  //
  // Set the hash move before the depth check
  // so that iterative deepening works.
  //

  if (ttValidate(move) !== 0)
    node.hashMove = move;

  node.hashEval = (data << 16) >> 16;

  const type = (info >>> 8) & 3;

  node.hashPv = (info >>> 8) & TT_PV;

  var score = data >> 16;

  if (score <= -MINMATE && score >= -MATE)
    score += node.ply;

  else if (score >= MINMATE && score <= MATE)
    score -= node.ply;

  node.hashScore = score;
  node.hashDepth = info & 0xFF;
  node.hashType  = type;

  if ((info & 0xFF) < depth)
    return TTSCORE_UNKNOWN;

  if (type === TT_EXACT)
    return score;

  if (type === TT_ALPHA && score <= alpha)
    return score;

  if (type === TT_BETA && score >= beta)
    return score;

  return TTSCORE_UNKNOWN;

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
//{{{  ttValidate

function ttValidate (move) {

  const b = bdB;

  const fr    = (move & MOVE_FR_MASK   ) >>> MOVE_FR_BITS;
  const frObj = (move & MOVE_FROBJ_MASK) >>> MOVE_FROBJ_BITS;

  if (b[fr] !== frObj)
    return 0;

  const to    = (move & MOVE_TO_MASK   ) >>> MOVE_TO_BITS;
  const toObj = (move & MOVE_TOOBJ_MASK) >>> MOVE_TOOBJ_BITS;

  if (b[to] !== toObj && (move & MOVE_CASTLE_MASK) === 0)  // in FRC the king can castle onto its rook, or not move
    return 0;

  return 1;

}

//}}}
//{{{  newGame

function newGame() {

  if (ttSize == 1)
    ttResize(ttDefault);

  ttInit();
  objHistory.fill(0);
  contHistory.fill(0);
  captHistory.fill(0);
  corrHist.fill(0);
  contCorr.fill(0);

}

//}}}

//}}}
//{{{  moves

//{{{  formatMove

function formatMove (move) {

  let moveStr = '0000';  // the UCI null move, sent as bestmove when there is no legal move

  if (move !== 0) {

    const fr = (move & MOVE_FR_MASK) >>> MOVE_FR_BITS;
    const to = (move & MOVE_TO_MASK) >>> MOVE_TO_BITS;

    moveStr = COORDS[fr] + COORDS[to];

    if (uciChess960 !== 0 && (move & MOVE_CASTLE_MASK) !== 0)
      moveStr = COORDS[fr] + COORDS[castleRookFr[castleSide(to)]];  // king takes rook

    if ((move & MOVE_PROMOTE_MASK) !== 0)
      moveStr = moveStr + PROMOTES[(move & MOVE_PROMAS_MASK) >>> MOVE_PROMAS_BITS];

  }

  return moveStr;

}

//}}}

//{{{  canCastle
//
// Can the side with this right (0 to 3, see CASTLE_KING_TO) castle now? It has the right
// and is not in check. byCol is the other side. Written for FRC, where the king and rook
// can start anywhere on the back rank; standard chess is the same test.
//
// - Every square the king or rook crosses or lands on must be empty, apart from the two
//   of them. Those squares are one unbroken run, castleLo to castleHi.
// - The king cannot cross an attacked square or go next to the other king. Whether the
//   square it lands on is attacked is found out after the move is made, like any other
//   move, which also covers the rook having uncovered an attack.
//

function canCastle (side, byCol) {

  const b = bdB;

  const kingSq = castleKingFr[side];
  const rookSq = castleRookFr[side];
  const kingTo = CASTLE_KING_TO[side];
  const hi     = castleHi[side];

  for (let sq = castleLo[side]; sq <= hi; sq++)
    if (b[sq] !== 0 && sq !== kingSq && sq !== rookSq)
      return 0;

  const theirKing = KING | byCol;
  const rank2     = byCol === BLACK ? -12 : 12;   // from our back rank to the one in front of it
  const step      = kingTo > kingSq ? 1 : -1;

  let sq = kingSq;

  while (sq !== kingTo) {

    sq += step;

    if (b[sq + rank2 - 1] === theirKing || b[sq + rank2] === theirKing || b[sq + rank2 + 1] === theirKing)
      return 0;

    if (sq !== kingTo && isAttacked(sq, byCol) !== 0)
      return 0;

  }

  return 1;

}

//}}}
//{{{  addSlide

function addSlide (node, move) {

  const m = move & MOVE_CLEAN_MASK;

  if (m === node.hashMove) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_HASH;
  }

  else if (m === node.mateKiller) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_MATEKILLER;
  }

  else if (m === node.killer1) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_MYKILLERS + 1;
  }

  else if (m === node.killer2) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_MYKILLERS;
  }

  else if (node.grandparentNode !== null && m === node.grandparentNode.killer1) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_GPKILLERS + 1;
  }

  else if (node.grandparentNode !== null && m === node.grandparentNode.killer2) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_GPKILLERS;
  }

  else {
    node.moves2[node.numMoves2++] = move;  // defer ranking until later
  }

}

//}}}
//{{{  addCastle

function addCastle (node, move) {

  const m = move & MOVE_CLEAN_MASK;

  if (m === node.hashMove) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_HASH;
  }

  else if (m === node.mateKiller) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_MATEKILLER;
  }

  else if (m === node.killer1) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_MYKILLERS + 1;
  }

  else if (m === node.killer2) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_MYKILLERS;
  }

  else if (node.grandparentNode !== null && m === node.grandparentNode.killer1) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_GPKILLERS + 1;
  }

  else if (node.grandparentNode !== null && m === node.grandparentNode.killer2) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_GPKILLERS;
  }

  else {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_CASTLING;
  }

}

//}}}
//{{{  addCapture

function addCapture (node, move) {

  const m = move & MOVE_CLEAN_MASK;

  if (m === node.hashMove) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_HASH;
  }

  else {

    const victim = RANK_VECTOR[((move & MOVE_TOOBJ_MASK) >>> MOVE_TOOBJ_BITS) & PIECE_MASK];
    const attack = RANK_VECTOR[((move & MOVE_FROBJ_MASK) >>> MOVE_FROBJ_BITS) & PIECE_MASK];
    const rank   = captRank(move, victim, attack);

    if (victim > attack) {
      node.moves[node.numMoves]   = move;
      node.ranks[node.numMoves++] = BASE_GOODTAKES + rank;
    }

    else if (victim === attack || see(move, 0) !== 0) {
      node.moves[node.numMoves]   = move;
      node.ranks[node.numMoves++] = BASE_EVENTAKES + rank;
    }

    else {

      if (m === node.mateKiller) {
        node.moves[node.numMoves]   = move;
        node.ranks[node.numMoves++] = BASE_MATEKILLER;
      }

      else if (m === node.killer1) {
        node.moves[node.numMoves]   = move;
        node.ranks[node.numMoves++] = BASE_MYKILLERS + 1;
      }

      else if (m === node.killer2) {
        node.moves[node.numMoves]   = move;
        node.ranks[node.numMoves++] = BASE_MYKILLERS;
      }

      else if (node.grandparentNode !== null && m === node.grandparentNode.killer1) {
        node.moves[node.numMoves]   = move;
        node.ranks[node.numMoves++] = BASE_GPKILLERS + 1;
      }

      else if (node.grandparentNode !== null && m === node.grandparentNode.killer2) {
        node.moves[node.numMoves]   = move;
        node.ranks[node.numMoves++] = BASE_GPKILLERS;
      }

      else {
        node.moves[node.numMoves]   = move;
        node.ranks[node.numMoves++] = BASE_BADTAKES + rank;
      }

    }
  }
}

//}}}
//{{{  addPromotion

function addPromotion (node, move) {

  const m = move & MOVE_CLEAN_MASK;

  if ((m | QPRO) === node.hashMove) {
    node.moves[node.numMoves]   = move | QPRO;
    node.ranks[node.numMoves++] = BASE_HASH;
  }
  else {
    node.moves[node.numMoves]   = move | QPRO;
    node.ranks[node.numMoves++] = BASE_PROMOTES + QUEEN;
  }

  if ((m | RPRO) === node.hashMove) {
    node.moves[node.numMoves]   = move | RPRO;
    node.ranks[node.numMoves++] = BASE_HASH;
  }
  else {
    node.moves[node.numMoves]   = move | RPRO;
    node.ranks[node.numMoves++] = BASE_PROMOTES + ROOK;
  }

  if ((m | BPRO) === node.hashMove) {
    node.moves[node.numMoves]   = move | BPRO;
    node.ranks[node.numMoves++] = BASE_HASH;
  }
  else {
    node.moves[node.numMoves]   = move | BPRO;
    node.ranks[node.numMoves++] = BASE_PROMOTES + BISHOP;
  }

  if ((m | NPRO) === node.hashMove) {
    node.moves[node.numMoves]   = move | NPRO;
    node.ranks[node.numMoves++] = BASE_HASH;
  }
  else {
    node.moves[node.numMoves]   = move | NPRO;
    node.ranks[node.numMoves++] = BASE_PROMOTES + KNIGHT;
  }

}

//}}}
//{{{  addEPTake

function addEPTake (node, move) {

  const m = move & MOVE_CLEAN_MASK;

  if ((m | MOVE_EPTAKE_MASK) === node.hashMove) {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_HASH;
  }

  else {
    node.moves[node.numMoves]   = move;
    node.ranks[node.numMoves++] = BASE_EPTAKES;
  }

}

//}}}
//{{{  addQMove

function addQMove (node, move) {

  const m = move & MOVE_CLEAN_MASK;
  const n = node.numMoves++;

  node.moves[n] = move;

  if (m === node.hashMove)
    node.ranks[n] = BASE_HASH;

  else if ((move & MOVE_PROMOTE_MASK) !== 0) {
    if ((move & MOVE_NOISY_MASK) !== 0)
      node.ranks[n] = BASE_PROMOTES + ((move & MOVE_PROMAS_MASK) >>> MOVE_PROMAS_BITS) + 8;  // QRBN capture
    else
      node.ranks[n] = BASE_PROMOTES + ((move & MOVE_PROMAS_MASK) >>> MOVE_PROMAS_BITS);      // QRBN slide (allowed in qs)
  }

  else if ((move & MOVE_EPTAKE_MASK) !== 0)
    node.ranks[n] = BASE_EPTAKES;

  else {
    const victim = RANK_VECTOR[((move & MOVE_TOOBJ_MASK) >>> MOVE_TOOBJ_BITS) & PIECE_MASK];
    const attack = RANK_VECTOR[((move & MOVE_FROBJ_MASK) >>> MOVE_FROBJ_BITS) & PIECE_MASK];
    const rank   = captRank(move, victim, attack);

    if (victim > attack)
      node.ranks[n] = BASE_GOODTAKES + rank;

    else if (victim === attack || see(move, 0) !== 0)
      node.ranks[n] = BASE_EVENTAKES + rank;

    else
      node.numMoves--;  // loses material, so leave it out
  }

}

//}}}
//{{{  addQPromotion

function addQPromotion (node, move) {

  addQMove (node, move | (QUEEN-2)  << MOVE_PROMAS_BITS);
  addQMove (node, move | (ROOK-2)   << MOVE_PROMAS_BITS);
  addQMove (node, move | (BISHOP-2) << MOVE_PROMAS_BITS);
  addQMove (node, move | (KNIGHT-2) << MOVE_PROMAS_BITS);

}

//}}}
//{{{  addKiller

function addKiller (node, score, move) {

  move = move & MOVE_CLEAN_MASK;

  if (move === node.hashMove)
    return;

  if ((move & (MOVE_EPTAKE_MASK | MOVE_PROMOTE_MASK)) !== 0)
    return;  // before killers in move ordering.

  if ((move & MOVE_TOOBJ_MASK) !== 0) {

    const victim = RANK_VECTOR[((move & MOVE_TOOBJ_MASK) >>> MOVE_TOOBJ_BITS) & PIECE_MASK];
    const attack = RANK_VECTOR[((move & MOVE_FROBJ_MASK) >>> MOVE_FROBJ_BITS) & PIECE_MASK];

    if (victim >= attack)
      return; // before killers in move ordering.
  }

  if (score >= MINMATE && score <= MATE) {
    node.mateKiller = move;
    if (node.killer1 === move)
      node.killer1 = 0;
    if (node.killer2 === move)
      node.killer2 = 0;
    return;
  }

  if (node.killer1 === move || node.killer2 === move) {
    return;
  }

  if (node.killer1 === 0) {
    node.killer1 = move;
    return;
  }

  if (node.killer2 === 0) {
    node.killer2 = move;
    return;
  }

  const tmp    = node.killer1;
  node.killer1 = move;
  node.killer2 = tmp;

}

//}}}
//{{{  getNextMove

function getNextMove (node) {

  switch (node.stage) {

    //{{{  node.moves

    case 0: {

      if (node.next !== node.numMoves) {

        let maxM = 0;

        const moves = node.moves;
        const ranks = node.ranks;
        const next  = node.next;
        const num   = node.numMoves;

        let maxR = ranks[next];
        let maxI = next;

        for (let i=next+1; i < num; i++) {
          if (ranks[i] > maxR) {
            maxR = ranks[i];
            maxI = i;
          }
        }

        maxM = moves[maxI]

        moves[maxI] = moves[next];
        ranks[maxI] = ranks[next];

        node.base = maxR;

        node.next++;

        return maxM;

      }

      else {

        node.stage++;
        node.next = 0;

        rankSlides(node);

      }

    }

    //}}}
    //{{{  node.moves2

    case 1: {

      if (node.next !== node.numMoves2) {

        let maxM = 0;

        const moves = node.moves2;
        const ranks = node.ranks2;
        const next  = node.next;
        const num   = node.numMoves2;

        let maxR = ranks[next];
        let maxI = next;

        for (let i=next+1; i < num; i++) {
          if (ranks[i] > maxR) {
            maxR = ranks[i];
            maxI = i;
          }
        }

        maxM = moves[maxI]

        moves[maxI] = moves[next];
        ranks[maxI] = ranks[next];

        node.base = maxR;

        node.next++;

        return maxM;

      }

      else {

        return 0;

      }

    }

    //}}}

  }
}

//}}}

//{{{  genMoves

function genMoves (node, turn) {

  node.stage     = 0;
  node.numMoves  = 0;
  node.numMoves2 = 0;
  node.numQuiets = 0;
  node.numTakes  = 0;
  node.next      = 0;

  const b = bdB;
  const inCheck = node.inCheck;

  //{{{  colour stuff

  if (turn === WHITE) {
    //{{{  white

    var offsetOrth  = -12;
    var offsetDiag1 = -13;
    var offsetDiag2 = -11;
    var homeRank    = 2;
    var promoteRank = 7;
    var rights      = bdRights & WHITE_RIGHTS;
    var pList       = wList;
    var theirKingSq = bList[0];
    var pCount      = wCount;
    var CAPTURE     = IS_BNK;
    var aligned     = ALIGNED[wList[0]];

    if (inCheck === 0 && rights !== 0) {

      if ((rights & WHITE_RIGHTS_KING) !== 0 && canCastle(0, BLACK) !== 0)
        addCastle(node, castleMove[0]);

      if ((rights & WHITE_RIGHTS_QUEEN) !== 0 && canCastle(1, BLACK) !== 0)
        addCastle(node, castleMove[1]);
    }

    //}}}
  }

  else {
    //{{{  black

    var offsetOrth  = 12;
    var offsetDiag1 = 13;
    var offsetDiag2 = 11;
    var homeRank    = 7;
    var promoteRank = 2;
    var rights      = bdRights & BLACK_RIGHTS;
    var pList       = bList;
    var theirKingSq = wList[0];
    var pCount      = bCount;
    var CAPTURE     = IS_WNK;
    var aligned     = ALIGNED[bList[0]];

    if (inCheck === 0 && rights !== 0) {

      if ((rights & BLACK_RIGHTS_KING) !== 0 && canCastle(2, WHITE) !== 0)
        addCastle(node, castleMove[2]);

      if ((rights & BLACK_RIGHTS_QUEEN) !== 0 && canCastle(3, WHITE) !== 0)
        addCastle(node, castleMove[3]);
    }

    //}}}
  }
  //}}}

  let next   = 0;
  let count  = 0;
  let to     = 0;
  let toObj  = 0;
  let myMove = 0;

  while (count < pCount) {

    //{{{  handle piece

    const fr = pList[next];

    if (fr === 0) {
      next++;
      continue;
    }

    const frObj     = b[fr];
    const frPiece   = frObj & PIECE_MASK;
    const frMove    = (frObj << MOVE_FROBJ_BITS) | (fr << MOVE_FR_BITS);
    const frRank    = RANK[fr];
    const legalMask = inCheck === 0 && aligned[fr] === 0 ? MOVE_LEGAL_MASK : 0;

    switch (frPiece) {
      //{{{  P

      case 1: {

        //{{{  orth

        to    = fr + offsetOrth;
        toObj = b[to];

        if (toObj === 0) {

          if (frRank === promoteRank)
            addPromotion(node, frMove | to | legalMask);

          else {
            addSlide(node, frMove | to | legalMask);

            if (frRank === homeRank) {

              to += offsetOrth;
              if (b[to] === 0)
                addSlide(node, frMove | to | MOVE_EPMAKE_MASK | legalMask);
            }
          }
        }


        //}}}
        //{{{  diag1

        to    = fr + offsetDiag1;
        toObj = b[to];

        if (CAPTURE[toObj] !== 0) {

          if (frRank === promoteRank)
            addPromotion(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to | legalMask);
          else
            addCapture(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to | legalMask);
        }

        else if (toObj === 0 && to === bdEp)
          addEPTake(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to | MOVE_EPTAKE_MASK);

        //}}}
        //{{{  diag2

        to    = fr + offsetDiag2;
        toObj = b[to];

        if (CAPTURE[toObj] !== 0) {

          if (frRank === promoteRank)
            addPromotion(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to | legalMask);
          else
            addCapture(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to | legalMask);
        }

        else if (toObj === 0 && to === bdEp)
          addEPTake(node, frMove | to | MOVE_EPTAKE_MASK);

        //}}}

        break;

      }

      //}}}
      //{{{  N

      case 2: {

        myMove = frMove | legalMask;

        to = fr + 25;
        if ((toObj = b[to]) === 0)
          addSlide(node, myMove | to);
        else if (CAPTURE[toObj] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 25;
        if ((toObj = b[to]) === 0)
          addSlide(node, myMove | to);
        else if (CAPTURE[toObj] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 23;
        if ((toObj = b[to]) === 0)
          addSlide(node, myMove | to);
        else if (CAPTURE[toObj] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 23;
        if ((toObj = b[to]) === 0)
          addSlide(node, myMove | to);
        else if (CAPTURE[toObj] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 14;
        if ((toObj = b[to]) === 0)
          addSlide(node, myMove | to);
        else if (CAPTURE[toObj] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 14;
        if ((toObj = b[to]) === 0)
          addSlide(node, myMove | to);
        else if (CAPTURE[toObj] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 10;
        if ((toObj = b[to]) === 0)
          addSlide(node, myMove | to);
        else if (CAPTURE[toObj] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 10;
        if ((toObj = b[to]) === 0)
          addSlide(node, myMove | to);
        else if (CAPTURE[toObj] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        break;

      }

      //}}}
      //{{{  B

      case 3: {

        myMove = frMove | legalMask;

        to = fr + 11;
        while (b[to] === 0)
          addSlide(node, myMove | to), to += 11;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 11;
        while (b[to] === 0)
          addSlide(node, myMove | to), to -= 11;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 13;
        while (b[to] === 0)
          addSlide(node, myMove | to), to += 13;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 13;
        while (b[to] === 0)
          addSlide(node, myMove | to), to -= 13;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        break;

      }

      //}}}
      //{{{  R

      case 4: {

        myMove = frMove | legalMask;

        to = fr + 1;
        while (b[to] === 0)
          addSlide(node, myMove | to), to += 1;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 1;
        while (b[to] === 0)
          addSlide(node, myMove | to), to -= 1;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 12;
        while (b[to] === 0)
          addSlide(node, myMove | to), to += 12;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 12;
        while (b[to] === 0)
          addSlide(node, myMove | to), to -= 12;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        break;

      }

      //}}}
      //{{{  Q

      case 5: {

        myMove = frMove | legalMask;

        to = fr + 11;
        while (b[to] === 0)
          addSlide(node, myMove | to), to += 11;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 11;
        while (b[to] === 0)
          addSlide(node, myMove | to), to -= 11;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 13;
        while (b[to] === 0)
          addSlide(node, myMove | to), to += 13;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 13;
        while (b[to] === 0)
          addSlide(node, myMove | to), to -= 13;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        // R

        myMove = frMove | legalMask;

        to = fr + 1;
        while (b[to] === 0)
          addSlide(node, myMove | to), to += 1;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 1;
        while (b[to] === 0)
          addSlide(node, myMove | to), to -= 1;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 12;
        while (b[to] === 0)
          addSlide(node, myMove | to), to += 12;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 12;
        while (b[to] === 0)
          addSlide(node, myMove | to), to -= 12;
        if (CAPTURE[toObj = b[to]] !== 0)
          addCapture(node, myMove | (toObj << MOVE_TOOBJ_BITS) | to);

        break;

      }

      //}}}
      //{{{  K

      case 6: {

        to = fr + 11;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0) {
          if ((toObj = b[to]) === 0)
            addSlide(node, frMove | to);
          else if (CAPTURE[toObj] !== 0)
            addCapture(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);
        }

        to = fr - 11;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0) {
          if ((toObj = b[to]) === 0)
            addSlide(node, frMove | to);
          else if (CAPTURE[toObj] !== 0)
            addCapture(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);
        }

        to = fr + 13;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0) {
          if ((toObj = b[to]) === 0)
            addSlide(node, frMove | to);
          else if (CAPTURE[toObj] !== 0)
            addCapture(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);
        }

        to = fr - 13;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0) {
          if ((toObj = b[to]) === 0)
            addSlide(node, frMove | to);
          else if (CAPTURE[toObj] !== 0)
            addCapture(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);
        }

        to = fr + 1;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0) {
          if ((toObj = b[to]) === 0)
            addSlide(node, frMove | to);
          else if (CAPTURE[toObj] !== 0)
            addCapture(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);
        }

        to = fr - 1;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0) {
          if ((toObj = b[to]) === 0)
            addSlide(node, frMove | to);
          else if (CAPTURE[toObj] !== 0)
            addCapture(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);
        }

        to = fr + 12;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0) {
          if ((toObj = b[to]) === 0)
            addSlide(node, frMove | to);
          else if (CAPTURE[toObj] !== 0)
            addCapture(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);
        }

        to = fr - 12;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0) {
          if ((toObj = b[to]) === 0)
            addSlide(node, frMove | to);
          else if (CAPTURE[toObj] !== 0)
            addCapture(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);
        }

        break;

      }

      //}}}
    }

    //}}}

    next++;
    count++

  }
}

//}}}
//{{{  genQMoves

function genQMoves (node, turn) {

  node.stage     = 0;
  node.numMoves  = 0;
  node.numMoves2 = 0;
  node.next      = 0;

  const b = bdB;

  //{{{  colour stuff

  if (turn === WHITE) {
    //{{{  white

    var offsetOrth  = -12;
    var offsetDiag1 = -13;
    var offsetDiag2 = -11;
    var promoteRank = 7;
    var pList       = wList;
    var theirKingSq = bList[0];
    var pCount      = wCount;
    var CAPTURE     = IS_BNK;

    //}}}
  }

  else {
    //{{{  black

    var offsetOrth  = 12;
    var offsetDiag1 = 13;
    var offsetDiag2 = 11;
    var promoteRank = 2;
    var pList       = bList;
    var theirKingSq = wList[0];
    var pCount      = bCount;
    var CAPTURE     = IS_WNK;

    //}}}
  }

  //}}}

  let next  = 0;
  let count = 0;
  let to    = 0;
  let toObj = 0;

  while (count < pCount) {

    //{{{  handle piece

    const fr = pList[next];
    if (fr === 0) {
      next++;
      continue;
    }

    const frObj   = b[fr];
    const frPiece = frObj & PIECE_MASK;
    const frMove  = (frObj << MOVE_FROBJ_BITS) | (fr << MOVE_FR_BITS);
    const frRank  = RANK[fr];

    switch (frPiece) {
      //{{{  P

      case 1: {

        //{{{  orth

        to    = fr + offsetOrth;
        toObj = b[to];

        if (toObj === 0) {

          if (frRank === promoteRank)
            addQPromotion(node, MOVE_PROMOTE_MASK | frMove | to);

        }

        //}}}
        //{{{  diag1

        to    = fr + offsetDiag1;
        toObj = b[to];

        if (CAPTURE[toObj] !== 0) {

          if (frRank === promoteRank)
            addQPromotion(node, MOVE_PROMOTE_MASK | frMove | (toObj << MOVE_TOOBJ_BITS) | to);
          else
            addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);
        }

        else if (toObj === 0 && to === bdEp)
          addQMove(node, MOVE_EPTAKE_MASK | frMove | to);

        //}}}
        //{{{  diag2

        to    = fr + offsetDiag2;
        toObj = b[to];

        if (CAPTURE[toObj] !== 0) {

          if (frRank === promoteRank)
            addQPromotion(node, MOVE_PROMOTE_MASK | frMove | (toObj << MOVE_TOOBJ_BITS) | to);
          else
            addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);
        }

        else if (toObj === 0 && to === bdEp)
          addQMove(node, MOVE_EPTAKE_MASK | frMove | to);

        //}}}

        break;

      }

      //}}}
      //{{{  N

      case 2: {

        to = fr + 25;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 25;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 23;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 23;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 14;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 14;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 10;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 10;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        break;

      }

      //}}}
      //{{{  B

      case 3: {

        to = fr + 11;
        while (b[to] === 0)
          to += 11;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 11;
        while (b[to] === 0)
          to -= 11;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 13;
        while (b[to] === 0)
          to += 13;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 13;
        while (b[to] === 0)
          to -= 13;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        break;

      }

      //}}}
      //{{{  R

      case 4: {

        to = fr + 1;
        while (b[to] === 0)
          to += 1;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 1;
        while (b[to] === 0)
          to -= 1;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 12;
        while (b[to] === 0)
          to += 12;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 12;
        while (b[to] === 0)
          to -= 12;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        break;

      }

      //}}}
      //{{{  Q

      case 5: {

        to = fr + 11;
        while (b[to] === 0)
          to += 11;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 11;
        while (b[to] === 0)
          to -= 11;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 13;
        while (b[to] === 0)
          to += 13;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 13;
        while (b[to] === 0)
          to -= 13;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        // R

        to = fr + 1;
        while (b[to] === 0)
          to += 1;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 1;
        while (b[to] === 0)
          to -= 1;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 12;
        while (b[to] === 0)
          to += 12;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 12;
        while (b[to] === 0)
          to -= 12;
        if (CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        break;

      }

      //}}}
      //{{{  K

      case 6: {

        to = fr + 11;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0 && CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 11;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0 && CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 13;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0 && CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 13;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0 && CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 1;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0 && CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 1;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0 && CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr + 12;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0 && CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        to = fr - 12;
        if (ADJACENT[Math.abs(to-theirKingSq)] === 0 && CAPTURE[toObj = b[to]] !== 0)
          addQMove(node, frMove | (toObj << MOVE_TOOBJ_BITS) | to);

        break;

      }

      //}}}
    }

    //}}}

    next++;
    count++

  }
}

//}}}

//{{{  history
//
// Three tables, all cleared in newGame(). objHistory is indexed by the moving piece and
// its to square. contHistory is the same thing again, but one table for each previous move -
// the row is the piece and to square of an earlier move (c1 for the move that led to this
// node, c2 for the move before that) and the column is the piece and to square of this move.
//

const objHistory  = new Int32Array(15 * 256);
const contHistory = new Int16Array((CONT_SIZE + 1) * CONT_SIZE);
const HMAP        = new Uint32Array(15 * 256);  // piece+colour and square -> 0..767, see initSearch()

//{{{  rankSlides
function rankSlides (node) {

  const c1 = node.prevBase;
  const c2 = prev2Base(node);

  for (let i=0; i < node.numMoves2; i++) {

    const move  = node.moves2[i];
    const to    = (move & MOVE_TO_MASK)    >>> MOVE_TO_BITS;
    const frObj = (move & MOVE_FROBJ_MASK) >>> MOVE_FROBJ_BITS;

    const fr          = (move & MOVE_FR_MASK) >>> MOVE_FR_BITS;
    const slideScores = SLIDE_SCORES[frObj];

    node.ranks2[i] = BASE_HISSLIDE + getHistory(move, c1, c2) + slideScores[to] - slideScores[fr];

  }
}

//}}}


//{{{  contBase
//
// The row of contHistory for a move.
//

function contBase (move) {

  const frObj = (move & MOVE_FROBJ_MASK) >>> MOVE_FROBJ_BITS;
  const to    = (move & MOVE_TO_MASK)    >>> MOVE_TO_BITS;

  return Math.imul(HMAP[(frObj << 8) + to], CONT_SIZE);

}

//}}}
//{{{  prev2Base
//
// The row of contHistory for the move before the one that led to node.
//

function prev2Base (node) {

  if (node.parentNode !== null)
    return node.parentNode.prevBase;

  return CONT_NONE;

}

//}}}
//{{{  historyStep
//
// The second term pulls the score back towards 0 in proportion to its size, which keeps it
// within +/- HISTORY_MAX and lets old results fade.
//

function historyStep (his, bonus) {

  return his + bonus - ((Math.imul(his, Math.abs(bonus)) / HISTORY_MAX) | 0);

}

//}}}
//{{{  addHistory

function addHistory (bonus, move, c1, c2) {

  const frObj = (move & MOVE_FROBJ_MASK) >>> MOVE_FROBJ_BITS;
  const to    = (move & MOVE_TO_MASK)    >>> MOVE_TO_BITS;
  const idx   = (frObj << 8) + to;
  const h     = HMAP[idx];

  objHistory[idx]     = historyStep(objHistory[idx],     bonus);
  contHistory[c1 + h] = historyStep(contHistory[c1 + h], bonus);
  contHistory[c2 + h] = historyStep(contHistory[c2 + h], bonus);

}

//}}}
//{{{  getHistory

function getHistory (move, c1, c2) {

  const frObj = (move & MOVE_FROBJ_MASK) >>> MOVE_FROBJ_BITS;
  const to    = (move & MOVE_TO_MASK)    >>> MOVE_TO_BITS;
  const idx   = (frObj << 8) + to;
  const h     = HMAP[idx];

  return objHistory[idx] + contHistory[c1 + h] + contHistory[c2 + h];

}

//}}}
//{{{  updateHistory
//
// A quiet move caused a cutoff: reward it and penalise the quiets searched before it.
//

function updateHistory (node, depth, bestMove) {

  const bonus  = Math.min(Math.imul(28, Math.imul(depth, depth)), HISTORY_BONUS_MAX);
  const quiets = node.quiets;
  const num    = node.numQuiets;
  const c1     = node.prevBase;
  const c2     = prev2Base(node);

  addHistory(bonus, bestMove, c1, c2);

  for (let i=0; i < num; i++)
    addHistory(-bonus, quiets[i], c1, c2);

}

//}}}
//{{{  capthist
//
// The same idea for captures: a table indexed by the moving piece and its to square, then
// the piece taken (0 for en passant). It only orders captures within their kind (good, even,
// bad), ahead of most valuable victim, see captRank().
//

const captHistory = new Int16Array(CONT_SIZE * 8);

//{{{  captIndex

function captIndex (move) {

  const frObj = (move & MOVE_FROBJ_MASK) >>> MOVE_FROBJ_BITS;
  const to    = (move & MOVE_TO_MASK)    >>> MOVE_TO_BITS;
  const taken = ((move & MOVE_TOOBJ_MASK) >>> MOVE_TOOBJ_BITS) & PIECE_MASK;

  return (HMAP[(frObj << 8) + to] << 3) + taken;

}

//}}}
//{{{  captRank
//
// The rank of a capture within its kind, 0..999: victim (64 a step) less attacker as before,
// and the history scaled to +/- 256.
//

function captRank (move, victim, attack) {

  return 300 + (victim << 6) - attack + (captHistory[captIndex(move)] >> 6);

}

//}}}
//{{{  updateCaptHistory
//
// A move caused a cutoff: reward it if it is a capture and penalise the captures searched before it.
//

function updateCaptHistory (node, depth, bestMove) {

  const bonus = Math.min(Math.imul(28, Math.imul(depth, depth)), HISTORY_BONUS_MAX);
  const takes = node.takes;
  const num   = node.numTakes;

  if ((bestMove & MOVE_NOISY_MASK) !== 0) {
    const idx = captIndex(bestMove);
    captHistory[idx] = historyStep(captHistory[idx], bonus);
  }

  for (let i=0; i < num; i++) {
    const idx = captIndex(takes[i]);
    captHistory[idx] = historyStep(captHistory[idx], -bonus);
  }

}

//}}}

//}}}
//{{{  corrhist
//
// The static eval tends to be wrong in the same direction for positions that share a
// pawn structure, or that share the pieces of one side. For each side to move there is
// a table for each of the three keys in corrKeys, holding a running average of how far
// the search score was from the static eval (in units of 1/CORR_GRAIN). The sum of the
// three entries for a position, over CORR_DIV, is added to its static eval.
//
// contCorr is a fourth table of the same kind, keyed by the last two moves (the piece and
// to square of each, as in contHistory), which also say whose turn it is.
//

const corrHist = new Int16Array(2 * 3 * CORR_SIZE);
const contCorr = new Int16Array((CONT_SIZE + 1) * (CONT_SIZE + 1));

//{{{  contCorrIndex

function contCorrIndex (node) {

  return Math.imul((node.prevBase / CONT_SIZE) | 0, CONT_SIZE + 1) + ((prev2Base(node) / CONT_SIZE) | 0);

}

//}}}

//{{{  corrGet

function corrGet (node, turn) {

  const base = Math.imul(turn >>> 3, 3 * CORR_SIZE);

  const sum = corrHist[base                 + (corrKeys[0] & CORR_MASK)]
            + corrHist[base + CORR_SIZE     + (corrKeys[1] & CORR_MASK)]
            + corrHist[base + 2 * CORR_SIZE + (corrKeys[2] & CORR_MASK)]
            + contCorr[contCorrIndex(node)];

  return (sum / CORR_DIV) | 0;

}

//}}}
//{{{  corrUpdate
//
// diff is the search score minus the (corrected) static eval. Deeper searches count for more.
//

function corrUpdate (node, turn, depth, diff) {

  const base   = Math.imul(turn >>> 3, 3 * CORR_SIZE);
  const weight = Math.min(depth + 1, 16);
  const target = Math.imul(Math.imul(diff, CORR_GRAIN), weight);

  for (let i=0; i < 3; i++) {
    const idx = base + Math.imul(i, CORR_SIZE) + (corrKeys[i] & CORR_MASK);
    const v   = ((Math.imul(corrHist[idx], 256 - weight) + target) / 256) | 0;
    corrHist[idx] = Math.max(Math.min(v, CORR_MAX), -CORR_MAX);
  }

  const idx = contCorrIndex(node);
  const v   = ((Math.imul(contCorr[idx], 256 - weight) + target) / 256) | 0;
  contCorr[idx] = Math.max(Math.min(v, CORR_MAX), -CORR_MAX);

}

//}}}

//}}}

//}}}

//}}}
//{{{  evaluate

function evaluate (node, turn) {

  //{{{  init counts

  const numPieces = wCount + bCount;

  const wNumQueens  = wCounts[QUEEN];
  const wNumRooks   = wCounts[ROOK];
  const wNumBishops = wCounts[BISHOP];
  const wNumKnights = wCounts[KNIGHT];
  const wNumPawns   = wCounts[PAWN];

  const bNumQueens  = bCounts[QUEEN];
  const bNumRooks   = bCounts[ROOK];
  const bNumBishops = bCounts[BISHOP];
  const bNumKnights = bCounts[KNIGHT];
  const bNumPawns   = bCounts[PAWN];

  //}}}
  //{{{  check counts

  if (numPieces === 2)
    return 0;

  if (numPieces === 3 && (wNumKnights !== 0 || wNumBishops !== 0 || bNumKnights !== 0 || bNumBishops !== 0))
    return 0;

  if (numPieces === 4 && (wNumKnights !== 0 || wNumBishops !== 0) && (bNumKnights !== 0 || bNumBishops !== 0))
    return 0;

  if (numPieces === 4 && (wNumKnights === 2 || bNumKnights === 2))
    return 0;

  if (numPieces === 5 && wNumKnights === 2 && (bNumKnights !== 0 || bNumBishops !== 0))
    return 0;

  if (numPieces === 5 && bNumKnights === 2 && (wNumKnights !== 0 || wNumBishops !== 0))
    return 0;

  if (numPieces === 5 && wNumBishops === 2 && bNumBishops !== 0)
    return 0;

  if (numPieces === 5 && bNumBishops === 2 && wNumBishops !== 0)
    return 0;

  if (numPieces === 4 && wNumRooks !== 0 && bNumRooks !== 0)
    return 0;

  if (numPieces === 4 && wNumQueens !== 0 && bNumQueens !== 0)
    return 0;

  //}}}

  return netEval(node, turn);

}

//}}}
//{{{  search

const LMR_LOOKUP = new Uint16Array(MAX_PLY * MAX_MOVES);  // in 1/100 plies, see initSearch()

//{{{  stats

let statsStartTime = 0;
let statsNodes     = 0;  // @i64
let statsSoftTime  = 0;  // stop between id iterations when this has gone (scaled, see go()); 0 when not playing to a clock
let statsMoveTime  = 0;  // stop mid search when this has gone
let statsRootNodes = 0;  // @i64 nodes in the last complete rootSearch()
let statsBestNodes = 0;  // @i64 those of them below its best move
let statsSoftNodes = 0;  // stop between id iterations when reached
let statsHardNodes = 0;  // stop mid search when reached
let statsTimeOut   = 0;
let statsSelDepth  = 0;
let statsRootDepth = 0;  // depth of the current root search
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
// In an iteration go() searches the lines in turn. rootSearch() skips the moves of the lines
// already found in this iteration, multiPVMove[0..rootNumExcluded-1], so each line is the best
// of the remaining moves. rootNumLegal is how many legal moves rootSearch() had left to look at.
//

let multiPV = 1;

const MAX_MULTIPV = 10;         // most lines the MultiPV option can ask for
const MAX_LINES   = MAX_MOVES;  // most lines go() can search

const multiPVMove  = new Uint32Array(MAX_LINES + 1);
const multiPVScore = new Int32Array(MAX_LINES + 1);
const multiPVPvLen = new Int32Array(MAX_LINES + 1);
const multiPVPv    = new Uint32Array((MAX_LINES + 1) * MAX_MOVES);

let multiPVNum = 0;

//{{{  multiPVCopy

function multiPVCopy (to, fr) {

  multiPVMove[to]  = multiPVMove[fr];
  multiPVScore[to] = multiPVScore[fr];
  multiPVPvLen[to] = multiPVPvLen[fr];

  multiPVPv.set(multiPVPv.subarray(fr * MAX_MOVES, fr * MAX_MOVES + multiPVPvLen[fr]), to * MAX_MOVES);

}

//}}}
//{{{  multiPVSet
//
// Store the root PV as line slot.
//

function multiPVSet (slot, move, score) {

  multiPVMove[slot]  = move;
  multiPVScore[slot] = score;
  multiPVPvLen[slot] = rootNode.pvLen;

  multiPVPv.set(rootNode.pv.subarray(0, rootNode.pvLen), slot * MAX_MOVES);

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

let rootNumExcluded = 0;  // see rootSearch()
let rootNumLegal    = 0;

//{{{  rootIsExcluded

function rootIsExcluded (move) {

  const m = move & MOVE_CLEAN_MASK;

  for (let i=0; i < rootNumExcluded; i++) {
    if ((multiPVMove[i] & MOVE_CLEAN_MASK) === m)
      return 1;
  }

  return 0;

}

//}}}

let reportedMove = 0;  // the first move of the last pv sent

//{{{  report

function report (units, value, depth) {

  reportedMove = rootNode.pvLen > 0 ? rootNode.pv[rootNode.pvLen-1] : 0;

  let pvStr = 'pv';
  for (let i=rootNode.pvLen-1; i >= 0; i--)
    pvStr += ' ' + formatMove(rootNode.pv[i]);

  const tim     = now() - statsStartTime;
  const nps     = (statsNodes * 1000) / tim | 0;
  const nodeStr = 'nodes ' + statsNodes + ' time ' + tim + ' nps ' + nps;

  const depthStr = 'depth ' + depth + ' seldepth ' + statsSelDepth;
  const scoreStr = 'score ' + units + ' ' + value;
  const hashStr  = 'hashfull ' + ttHashFull();

  uciSend('info', depthStr, scoreStr, nodeStr, hashStr, pvStr);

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
//{{{  reportMultiPV

function reportMultiPV (depth) {

  const tim     = now() - statsStartTime;
  const nps     = (statsNodes * 1000) / tim | 0;
  const nodeStr = 'nodes ' + statsNodes + ' time ' + tim + ' nps ' + nps;

  const depthStr = 'depth ' + depth + ' seldepth ' + statsSelDepth;
  const hashStr  = 'hashfull ' + ttHashFull();

  const n = Math.min(multiPV, multiPVNum);

  for (let i = 0; i < n; i++) {

    const pvLen = multiPVPvLen[i];
    const pvOff = i * MAX_MOVES;
    const s     = multiPVScore[i];

    let pvStr = 'pv';
    for (let j = pvLen - 1; j >= 0; j--)
      pvStr += ' ' + formatMove(multiPVPv[pvOff + j]);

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
//{{{  collectPV

function collectPV(node, move) {

  const cNode = node.childNode;

  node.pv.set(cNode.pv.subarray(0, cNode.pvLen), 0);

  node.pvLen            = cNode.pvLen;
  node.pv[node.pvLen++] = move;

}

//}}}

//}}}
//{{{  temperature
//
// With a temperature go() searches every root move as a multipv line and plays one of them at
// random, weighted by how close its score is to the best: exp((score - best) / temperature).
// 0 is off, higher is weaker.
//

const MAX_TEMPERATURE = 1000;

let temperature = 0;  // centipawns

// the lines of the last iteration to finish, so every move was searched to the same depth

const temperatureMove  = new Uint32Array(MAX_LINES);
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
//{{{  go
//
// When canYield is set (commands from stdin/onmessage), go() yields to the
// host after each rootSearch so stop/isready/quit can be picked up from
// the command queue. When not set (bench etc.) there are no awaits so go()
// runs synchronously as before.
//
// go() is Ethereal shaped - ish - no code was copied - no licence worries for Lozza embedders.
//

async function go (maxPly, canYield) {

  let bestMoveStr = '';
  let alpha       = 0;
  let beta        = 0;
  let score       = 0;
  let delta       = 0;
  let depth       = 0;
  let tmMove      = 0;  // the best move of the last iteration
  let tmStable    = 0;  // and how many iterations it has been best for

  const numLines = temperature > 0 ? MAX_LINES : multiPV;

  multiPVNum      = 0;
  temperatureNum  = 0;
  rootNumExcluded = 0;
  rootNumLegal    = 0;

  for (let ply=1; ply <= maxPly; ply++) {
    //{{{  id

    for (let pvIdx=0; pvIdx < numLines; pvIdx++) {

      // one line. slots 0..pvIdx-1 hold the lines found so far in this iteration and are
      // excluded by rootSearch; slots pvIdx.. still hold the previous iteration's lines.

      rootNumExcluded = pvIdx;

      alpha = -INF;
      beta  = INF;
      delta = 11;
      depth = ply;

      if (ply >= 4 && pvIdx < multiPVNum) {
        alpha = Math.max(-INF, multiPVScore[pvIdx] - delta);
        beta  = Math.min(INF,  multiPVScore[pvIdx] + delta);
      }

      while (1) {
        //{{{  asp

        score = rootSearch(rootNode, depth, bdTurn, alpha, beta);

        if (statsTimeOut || rootNumLegal === 0)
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

      if (statsTimeOut || rootNumLegal <= 1)
        break;  // out of time, or this line used the last legal move so there are no more lines

    }

    if (statsTimeOut)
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

  //{{{  bm
  //
  // A move that became best in an iteration that then ran out of time has not
  // been reported yet. Report it so that the last PV starts with the bestmove.
  //

  const pvMove = rootNode.pvLen > 0 ? rootNode.pv[rootNode.pvLen-1] : 0;

  if (numLines === 1 && statsBestMove !== 0 && statsBestMove !== reportedMove && pvMove === statsBestMove)
    reportScore(statsBestScore, depth);

  // multipv with nothing reported yet (a single legal move stops the search at ply 1)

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
//{{{  see
//
// Static exchange evaluation. see(move, threshold) is 1 if the captures that can follow
// move on its to square leave the side moving at least threshold up, and 0 if not. Each
// side takes with its least valuable piece and stops when taking again would lose. Pieces
// lined up behind the ones used join in. Pins and checks are not looked at.
//
// The board is changed while the exchange is played out (pieces that take are lifted off
// their squares so that the ones behind can be seen) and put back before returning.
//

const SEE_VALUE = new Int32Array([0, 100, 300, 300, 500, 900, 10000, 0]);  // by piece
const SEE_RAYS  = new Int8Array([1, -1, 12, -12, 11, -11, 13, -13]);       // rook directions then bishop directions

const seeFront = new Int32Array(8);   // the first piece (or the edge) out along each ray from the to square
const seeGone  = new Int32Array(32);  // squares emptied during the exchange
const seeWas   = new Int32Array(32);  // and what was on them

let seeNumGone = 0;

//{{{  seeAttacker
//
// The square of col's least valuable piece that attacks to, or 0.
//

function seeAttacker (to, col) {

  const b = bdB;

  //{{{  pawn

  const pawn = PAWN | col;

  if (col === WHITE) {
    if (b[to+11] === pawn) return to + 11;
    if (b[to+13] === pawn) return to + 13;
  }
  else {
    if (b[to-11] === pawn) return to - 11;
    if (b[to-13] === pawn) return to - 13;
  }

  //}}}
  //{{{  knight

  const knight = KNIGHT | col;

  if (b[to-10] === knight) return to - 10;
  if (b[to-23] === knight) return to - 23;
  if (b[to-14] === knight) return to - 14;
  if (b[to-25] === knight) return to - 25;
  if (b[to+10] === knight) return to + 10;
  if (b[to+23] === knight) return to + 23;
  if (b[to+14] === knight) return to + 14;
  if (b[to+25] === knight) return to + 25;

  //}}}
  //{{{  bishop, rook, queen

  const bishop = BISHOP | col;

  for (let r=4; r < 8; r++) {
    if (b[seeFront[r]] === bishop)
      return seeFront[r];
  }

  const rook = ROOK | col;

  for (let r=0; r < 4; r++) {
    if (b[seeFront[r]] === rook)
      return seeFront[r];
  }

  const queen = QUEEN | col;

  for (let r=0; r < 8; r++) {
    if (b[seeFront[r]] === queen)
      return seeFront[r];
  }

  //}}}
  //{{{  king

  const king = KING | col;

  for (let r=0; r < 8; r++) {
    if (b[to + SEE_RAYS[r]] === king)
      return to + SEE_RAYS[r];
  }

  //}}}

  return 0;

}

//}}}
//{{{  seeLift
//
// Take the piece on sq off the board and let the piece behind it see the to square.
//

function seeLift (sq) {

  const b = bdB;

  seeGone[seeNumGone]  = sq;
  seeWas[seeNumGone++] = b[sq];

  b[sq] = 0;

  for (let r=0; r < 8; r++) {
    if (seeFront[r] === sq) {
      const d = SEE_RAYS[r];
      let next = sq + d;
      while (b[next] === 0)
        next += d;
      seeFront[r] = next;
    }
  }

}

//}}}
//{{{  see

function see (move, threshold) {

  if ((move & (MOVE_CASTLE_MASK | MOVE_PROMOTE_MASK | MOVE_EPTAKE_MASK)) !== 0)
    return (threshold <= 0) | 0;

  const b       = bdB;
  const fr      = (move & MOVE_FR_MASK)    >>> MOVE_FR_BITS;
  const to      = (move & MOVE_TO_MASK)    >>> MOVE_TO_BITS;
  const frObj   = (move & MOVE_FROBJ_MASK) >>> MOVE_FROBJ_BITS;
  const toPiece = ((move & MOVE_TOOBJ_MASK) >>> MOVE_TOOBJ_BITS) & PIECE_MASK;

  // swap is what the side about to take would be down if it stopped now

  let swap = SEE_VALUE[toPiece] - threshold;

  if (swap < 0)
    return 0;  // not enough even if the piece is not taken back

  swap = SEE_VALUE[frObj & PIECE_MASK] - swap;

  if (swap <= 0)
    return 1;  // enough even if the piece is taken back for nothing

  //{{{  play it out

  for (let r=0; r < 8; r++)
    seeFront[r] = 0;

  seeNumGone = 0;
  seeLift(fr);

  for (let r=0; r < 8; r++) {
    const d = SEE_RAYS[r];
    let sq = to + d;
    while (b[sq] === 0)
      sq += d;
    seeFront[r] = sq;
  }

  let col = frObj & COLOR_MASK;
  let res = 1;

  while (1) {

    col ^= COLOR_MASK;

    const sq = seeAttacker(to, col);

    if (sq === 0)
      break;

    const piece = b[sq] & PIECE_MASK;

    res ^= 1;

    if (piece === KING) {
      seeLift(sq);
      if (seeAttacker(to, col ^ COLOR_MASK) !== 0)
        res ^= 1;  // the king cannot take a defended piece
      break;
    }

    swap = SEE_VALUE[piece] - swap;

    if (swap < res)
      break;

    seeLift(sq);

  }

  for (let i=0; i < seeNumGone; i++)
    b[seeGone[i]] = seeWas[i];

  //}}}

  return res;

}

//}}}

//}}}
//{{{  rootSearch

function rootSearch (node, depth, turn, alpha, beta) {

  //{{{  housekeeping

  node.pvLen = 0;

  statsRootDepth = depth;

  if (node.childNode === null) {
    statsTimeOut = 1;
    return 0;
  }

  statsNodes++;

  //}}}
  //{{{  data

  const nextTurn = turn ^ COLOR_MASK;
  const oAlpha   = alpha;
  const inCheck  = isKingAttacked(nextTurn);
  const doLMR    = (depth >= 3) | 0;
  const nodes0   = statsNodes;  // @i64
  const pvFlag   = TT_PV;       // for ttPut(): the root is on the PV

  let numLegalMoves = 0;
  let numPrunes     = 0;
  let move          = 0;
  let bestMove      = 0;
  let score         = 0;
  let bestScore     = -INF;
  let R             = 0;
  let E             = 0;

  //}}}

  score        = ttGet(node, depth, alpha, beta);  // load hash move and hash eval
  node.inCheck = inCheck;
  const rawEv  = node.hashEval !== INF ? node.hashEval : evaluate(node, turn);
  node.ev      = rawEv + corrGet(node, turn);            // see corrHist

  cache(node);
  genMoves(node, turn);

  while ((move = getNextMove(node)) !== 0) {
    //{{{  handle move

    if (rootNumExcluded !== 0 && rootIsExcluded(move) !== 0)
      continue;  // multipv: already a line in this iteration

    makeMoveA(node, move);
    ttPrefetch((loHash & ttMask) << TT_SHIFT);

    //{{{  legal?

    if ((move & MOVE_LEGAL_MASK) === 0 && isKingAttacked(nextTurn) !== 0) {

      unmakeMove(node, move);
      uncacheA(node);

      continue;

    }

    //}}}

    numLegalMoves++;
    if (node.base <= BASE_PRUNABLE)
      numPrunes++;

    node.childNode.prevBase = contBase(move);

    //{{{  report current move

    if (statsNodes > 10000000)
      uciSend('info currmove ' + formatMove(move) + ' currmovenumber ' + numLegalMoves);

    //}}}
    //{{{  extend/reduce

    E = 0;
    R = 0;

    if (inCheck !== 0) {
      E = 1;
    }

    else if (doLMR !== 0 && numLegalMoves > 4) {
      R = LMR_LOOKUP[(depth << 8) + numPrunes];  // in 1/100 plies
      if ((move & MOVE_NOISY_MASK) === 0)
        R -= (Math.imul(getHistory(move, node.prevBase, prev2Base(node)), 100) / HISTORY_LMR_DIV) | 0;  // good history reduces less, bad more
      R = Math.max((R / 100) | 0, 0);
    }

    //}}}

    const nullWindow = (numLegalMoves > 1 || R) | 0;
    const moveNodes0 = statsNodes;  // @i64

    score = alpha;

    if (nullWindow !== 0)
      score = -search(node.childNode, depth+E-R-1, nextTurn, -alpha-1, -alpha, 1);

    if (statsTimeOut === 0 && (nullWindow === 0 || score > alpha))
      score = -search(node.childNode, depth+E-1, nextTurn, -beta, -alpha, 0);

    //{{{  unmake move

    unmakeMove(node, move);
    uncacheA(node);

    //}}}

    if (statsTimeOut !== 0)
      return 0;

    if (score > bestScore) {

      bestScore = score;
      bestMove  = move;

      if (bestScore > alpha) {

        //{{{  alpha raise

        collectPV(node, move);

        alpha = bestScore;

        statsBestMove  = bestMove;
        statsBestScore = bestScore;
        statsBestNodes = statsNodes - moveNodes0;

        //}}}

        if (bestScore >= beta) {
          //{{{  beta cutoff

          addKiller(node, bestScore, bestMove);

          if ((move & MOVE_NOISY_MASK) === 0)
            updateHistory(node, depth, bestMove);

          updateCaptHistory(node, depth, bestMove);

          if (rootNumExcluded === 0)
            ttPut(TT_BETA | pvFlag, depth, bestScore, bestMove, node.ply, alpha, beta, rawEv);

          return bestScore;

          //}}}
        }
      }
    }

    if ((move & MOVE_NOISY_MASK) === 0)
      node.quiets[node.numQuiets++] = move;
    else
      node.takes[node.numTakes++] = move;

    //}}}
  }

  rootNumLegal   = numLegalMoves;
  statsRootNodes = statsNodes - nodes0;

  if (rootNumExcluded !== 0)
    return bestScore;  // multipv - a restricted move set, so not the position's score; keep it out of the tt

  //{{{  special cases for numLegal

  if (numLegalMoves === 1)
    statsTimeOut = 1;  // only one legal move so don't waste any more time

  if (numLegalMoves === 0) {
    statsTimeOut = 1;  // silly position
    statsBestMove = 0;
    statsBestScore = 0;
  }

  //}}}
  //{{{  update tt and return

  if (bestScore > oAlpha) {
    ttPut(TT_EXACT | pvFlag, depth, bestScore, bestMove, node.ply, alpha, beta, rawEv);
    return bestScore;
  }

  else {
    ttPut(TT_ALPHA | pvFlag, depth, bestScore, bestMove, node.ply, alpha, beta, rawEv);
    return bestScore;
  }

  //}}}

}

//}}}
//{{{  search
//
// cutNode is 1 when the node is expected to fail high: it is searched with a null window and its
// parent is not (so the first move of a cut node leads to a node where all moves should fail, and
// so on down), or it is being searched to a reduced depth to see if it is worth a proper look.
//

function search (node, depth, turn, alpha, beta, cutNode) {

  //{{{  housekeeping

  node.pvLen = 0;

  if (node.childNode === null) {
    statsTimeOut = 1;
    return 0;
  }

  checkTime();
  if (statsTimeOut !== 0)
    return 0;

  if (node.ply > statsSelDepth)
    statsSelDepth = node.ply;

  //}}}

  const nextTurn = turn ^ COLOR_MASK;
  const pvNode   = (beta !== (alpha + 1)) | 0;

  //{{{  mate distance pruning

  const matingValue1 = MATE - node.ply;

  if (matingValue1 < beta) {
     beta = matingValue1;
     if (alpha >= matingValue1)
       return matingValue1;
  }

  const matingValue2 = -MATE + node.ply;

  if (matingValue2 > alpha) {
     alpha = matingValue2;
     if (beta <= matingValue2)
       return matingValue2;
  }

  //}}}
  //{{{  draw

  if (isDraw() !== 0)
    return 0;

  //}}}

  const inCheck = isKingAttacked(nextTurn);

  //{{{  horizon

  if (inCheck === 0 && depth <= 0)
    return qSearch(node, -1, turn, alpha, beta);

  depth = Math.max(depth,0);

  //}}}

  let score = 0;

  //{{{  check tt
  //
  // A singular search (see below) leaves out one move, so it cannot use or store the hash score.
  //

  score = ttGet(node, depth, alpha, beta);  // sets/clears node.hashMove and node.hashEval

  const excluded = node.excluded;

  if (pvNode === 0 && score !== TTSCORE_UNKNOWN && excluded === 0)
    return score;

  //}}}

  const ttPv   = (pvNode !== 0 || node.hashPv !== 0) | 0;  // on a PV now or in an earlier search
  const pvFlag = Math.imul(ttPv, TT_PV);                   // for ttPut(): keep it in the hash table
  const doBeta = ((pvNode === 0 && inCheck === 0 && beta < MINMATE && excluded === 0)) | 0;

  let R = 0;
  let E = 0;

  const ttHit = (node.hashEval !== INF) | 0;  // the other hash fields of the node are only set on a hit
  const rawEv = ttHit !== 0 ? node.hashEval : evaluate(node, turn);
  const ev    = rawEv + corrGet(node, turn);  // see corrHist; the hash table keeps rawEv

  //{{{  ttEv
  //
  // A hash score from a search is a better guess than the eval when its bound is on the right
  // side of it. ttEv is used in the pruning tests; ev stays the eval for improving and corrHist.
  //

  let ttEv = ev;

  if (ttHit !== 0 && excluded === 0 && Math.abs(node.hashScore) < MINMATE) {
    if (node.hashType === TT_EXACT || (node.hashType === TT_BETA && node.hashScore > ev) || (node.hashType === TT_ALPHA && node.hashScore < ev))
      ttEv = node.hashScore;
  }

  //}}}
  //{{{  improving

  var improving = 0;

  if (inCheck === 0) {
    const n2 = node.grandparentNode;
    if (n2 !== null) {
      if (n2.inCheck === 0 && ev > n2.ev)
        improving = 1;
      else if (n2.inCheck !== 0) {
        const n4 = n2.grandparentNode;
        if (n4 !== null && n4.inCheck === 0 && ev > n4.ev)
          improving = 1;
      }
    }
  }

  //}}}
  //{{{  beta prune

  if (doBeta !== 0 && depth <= 8 && (ttEv - Math.imul(depth, 59)) >= (beta - Math.imul(improving, 48)))
    return ttEv;

  //}}}
  //{{{  alpha prune

  // hack if (pvNode == 0 && inCheck === 0 && alpha > -MINMATE && depth <= 4 && (ev + 900 * depth) <= alpha) {
    //const qs = qSearch(node, -1, turn, alpha, alpha + 1);
    //if (qs <= alpha) {
      //return qs;
    //}
  //}

  //}}}

  node.inCheck = inCheck;
  node.ev      = ev;

  cache(node);

  //{{{  NMP

  // not with only king and pawns: passing is then often the best move there is (zugzwang)

  const pieces = turn === WHITE ? wCount - wCounts[PAWN] : bCount - bCounts[PAWN];  // king included

  if (doBeta !== 0 && depth > 2 && ttEv > beta && pieces > 1) {

    // the first part is in 1/64 plies: more when improving and at depth. then more when well above beta

    R = ((182 + Math.imul(improving, 44) + Math.imul(depth, 15)) >> 6) + Math.min(((ttEv - beta) / 166) | 0, 3);

    loHash ^= loEP[bdEp];
    hiHash ^= hiEP[bdEp];

    bdEp = 0;

    loHash ^= loEP[bdEp];
    hiHash ^= hiEP[bdEp];

    loHash ^= loTurn;
    hiHash ^= hiTurn;

    repLo = repHi;

    node.childNode.prevBase = CONT_NONE;
    node.childNode.ueType   = UE_COPY;  // same pieces, so the child inherits our accumulators
    node.childNode.accDirty = 1;

    score = -search(node.childNode, depth-R-1, nextTurn, -beta, -beta+1, 0);

    uncacheA(node);

    if (score >= beta) {
      if (score > MINMATE)
        score = beta;
      return score;
    }

    if (statsTimeOut !== 0)
      return 0;
  }

  //}}}

  const oAlpha = alpha;
  const doFP   = (inCheck === 0 && depth <= 6) | 0;
  const doLMR  = (inCheck === 0 && depth >= 3) | 0;
  const doLMP  = (pvNode === 0 && inCheck === 0 && depth <= 2) | 0;
  const doSEE  = (inCheck === 0 && depth <= SEE_PRUNE_DEPTH) | 0;
  const doHP   = (inCheck === 0 && depth <= HISTORY_PRUNE_DEPTH) | 0;
  const doIIR  = (node.hashMove === 0 && depth > 3 && (pvNode !== 0 || cutNode !== 0)) | 0;

  let bestScore     = -INF;
  let move          = 0;
  let bestMove      = 0;
  let numLegalMoves = 0;
  let numPrunes     = 0;

  //{{{  ProbCut
  //
  // If a capture that does not lose material beats beta by a margin in a search 4 plies
  // shallower (after quiescence says the same) it will very likely beat beta at full depth,
  // so cut. Not when the hash table already says the position is below that.
  //

  const pcBeta = beta + PROBCUT_MARGIN;

  if (doBeta !== 0 && depth >= PROBCUT_DEPTH && beta > -MINMATE && (node.hashMove === 0 || node.hashDepth < depth - 3 || node.hashScore >= pcBeta)) {

    genQMoves(node, turn);

    while ((move = getNextMove(node)) !== 0) {

      if (see(move, pcBeta - ev) === 0)
        continue;

      makeMoveA(node, move);

      if (isKingAttacked(nextTurn) !== 0) {
        unmakeMove(node, move);
        uncacheA(node);
        continue;
      }

      node.childNode.prevBase = contBase(move);

      score = -qSearch(node.childNode, -1, nextTurn, -pcBeta, -pcBeta+1);

      if (score >= pcBeta)
        score = -search(node.childNode, depth-4, nextTurn, -pcBeta, -pcBeta+1, (cutNode === 0) | 0);

      unmakeMove(node, move);
      uncacheA(node);

      if (statsTimeOut !== 0)
        return 0;

      if (score >= pcBeta) {
        ttPut(TT_BETA | pvFlag, depth-3, score, move, node.ply, alpha, beta, rawEv);
        return score;
      }

    }

  }

  //}}}
  //{{{  IIR
  //
  // https://www.talkchess.com/forum3/viewtopic.php?f=7&t=74769
  //

  if (doIIR !== 0) {

    depth -= 1;

  }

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

  if (depth >= SE_DEPTH && excluded === 0 && node.hashMove !== 0 && node.hashDepth >= depth - 3 && node.hashType !== TT_ALPHA && Math.abs(node.hashScore) < MINMATE && node.ply < Math.imul(statsRootDepth, 2)) {

    const sMove = node.hashMove;
    const sBeta = node.hashScore - (depth >> 1);

    node.excluded = sMove;
    score = search(node, (depth - 1) >> 1, turn, sBeta - 1, sBeta, cutNode);
    node.excluded = 0;
    node.hashMove = sMove;

    if (statsTimeOut !== 0)
      return 0;

    if (score < sBeta) {
      singular = sMove;
      if (pvNode === 0 && score < sBeta - SE_DOUBLE)
        singularE = 2;
    }

    else if (sBeta >= beta)
      return sBeta;

  }

  //}}}

  genMoves(node, turn);

  statsNodes++;

  while ((move = getNextMove(node)) !== 0) {
    //{{{  handle move

    if (excluded !== 0 && (move & MOVE_CLEAN_MASK) === excluded)
      continue;

    //{{{  prune

    const prune = (numLegalMoves > 0 && node.base <= BASE_PRUNABLE && alpha > -MINMATE) | 0;

    if (doLMP !== 0 && prune !== 0 && numPrunes > Math.imul(depth, 3))
      continue;

    if (doFP !== 0 && prune !== 0 && (ttEv + Math.imul(depth, 121)) < alpha) {
      bestScore = Math.max(bestScore, ttEv + Math.imul(depth, 121));  // fail soft: the most the move is taken to be worth
      continue;
    }

    if (doHP !== 0 && prune !== 0 && getHistory(move, node.prevBase, prev2Base(node)) < -Math.imul(depth, HISTORY_PRUNE_MARGIN))
      continue;

    // moves that lose material: quiet moves to squares where the piece can be won, and the bad captures

    if (doSEE !== 0 && numLegalMoves > 0 && alpha > -MINMATE) {

      if (node.base <= BASE_PRUNABLE) {
        if (see(move, -Math.imul(depth, SEE_QUIET_MARGIN)) === 0)
          continue;
      }

      else if (node.base >= BASE_BADTAKES && node.base < BASE_CASTLING) {
        if (see(move, -Math.imul(Math.imul(depth, depth), SEE_NOISY_MARGIN)) === 0)
          continue;
      }

    }

    //}}}

    makeMoveA(node, move);
    ttPrefetch((loHash & ttMask) << TT_SHIFT);

    //{{{  legal?

    if ((move & MOVE_LEGAL_MASK) === 0 && isKingAttacked(nextTurn) !== 0) {

      unmakeMove(node, move);
      uncacheA(node);

      continue;

    }

    //}}}

    numLegalMoves++;
    if (node.base <= BASE_PRUNABLE)
      numPrunes++;

    node.childNode.prevBase = contBase(move);

    //{{{  extend/reduce

    E = 0;
    R = 0;

    if (inCheck !== 0 && (pvNode !== 0 || depth < 5)) {
      E = 1;
    }

    else if (doLMR !== 0 && numLegalMoves > 4) {
      R = LMR_LOOKUP[(depth << 8) + numPrunes];  // in 1/100 plies
      if ((move & MOVE_NOISY_MASK) === 0)
        R -= (Math.imul(getHistory(move, node.prevBase, prev2Base(node)), 100) / HISTORY_LMR_DIV) | 0;  // good history reduces less, bad more
      R += Math.imul(cutNode, LMR_CUT);  // the move is not expected to matter
      R -= Math.imul(ttPv, LMR_PV);
      R -= Math.imul(improving, LMR_IMP);
      R = Math.max((R / 100) | 0, 0);
    }

    if (singular !== 0 && (move & MOVE_CLEAN_MASK) === singular)
      E = singularE;

    //}}}

    const nullWindow = ((pvNode !== 0 && numLegalMoves > 1) || R) | 0;

    score = alpha;

    if (nullWindow !== 0)
      score = -search(node.childNode, depth+E-R-1, nextTurn, -alpha-1, -alpha, (R !== 0 || cutNode === 0) | 0);

    if (statsTimeOut === 0 && (nullWindow === 0 || score > alpha))
      score = -search(node.childNode, depth+E-1, nextTurn, -beta, -alpha, (pvNode === 0 && cutNode === 0) | 0);

    //{{{  unmake move

    unmakeMove(node, move);
    uncacheA(node);

    //}}}

    if (statsTimeOut !== 0)
      return 0;

    if (score > bestScore) {

      bestScore = score;
      bestMove  = move;

      if (bestScore > alpha) {

        //{{{  alpha raise

        if (pvNode !== 0)
          collectPV(node, move);

        alpha = bestScore;

        //}}}

        if (bestScore >= beta) {
          //{{{  beta cutoff

          addKiller(node, bestScore, bestMove);

          if ((move & MOVE_NOISY_MASK) === 0)
            updateHistory(node, depth, bestMove);

          updateCaptHistory(node, depth, bestMove);

          if (excluded === 0) {
            ttPut(TT_BETA | pvFlag, depth, bestScore, bestMove, node.ply, alpha, beta, rawEv);
            if (inCheck === 0 && (bestMove & MOVE_NOISY_MASK) === 0 && bestScore > ev && bestScore < MINMATE)
              corrUpdate(node, turn, depth, bestScore - ev);
          }

          return bestScore;

          //}}}
        }
      }
    }

    if ((move & MOVE_NOISY_MASK) === 0)
      node.quiets[node.numQuiets++] = move;
    else
      node.takes[node.numTakes++] = move;

    //}}}
  }

  //{{{  mate/stalemate

  if (numLegalMoves === 0) {

    if (excluded !== 0)
      return alpha;  // the left out move is the only legal one

    if (inCheck !== 0) {
      //ttPut(TT_EXACT, depth, -MATE + node.ply, 0, node.ply, alpha, beta, ev);
      return -MATE + node.ply;
    }

    else {
      //ttPut(TT_EXACT, depth, 0, 0, node.ply, alpha, beta, ev);
      return 0;
    }

  }

  //}}}

  if (excluded !== 0)
    return bestScore;

  // The search score says how wrong the static eval was, unless the best move wins
  // material or the score is only a bound on the wrong side of the eval.

  if (bestScore > oAlpha) {
    ttPut(TT_EXACT | pvFlag, depth, bestScore, bestMove, node.ply, alpha, beta, rawEv);
    if (inCheck === 0 && (bestMove & MOVE_NOISY_MASK) === 0 && Math.abs(bestScore) < MINMATE)
      corrUpdate(node, turn, depth, bestScore - ev);
    return bestScore;
  }
  else {
    ttPut(TT_ALPHA | pvFlag, depth, bestScore, 0, node.ply, alpha, beta, rawEv);  // no move beat alpha, so there is none worth trying first
    if (inCheck === 0 && bestScore < ev && bestScore > -MINMATE)
      corrUpdate(node, turn, depth, bestScore - ev);
    return bestScore;
  }

}

//}}}
//{{{  qsearch

function qSearch (node, depth, turn, alpha, beta) {

  //{{{  housekeeping

  node.pvLen = 0;

  if (node.ply > statsSelDepth)
    statsSelDepth = node.ply;

  if (node.childNode === null)
    return evaluate(node, turn);

  //}}}

  const nextTurn = turn ^ COLOR_MASK;

  //{{{  draw

  if (isDraw() !== 0)
    return 0;

  //}}}
  //{{{  check tt

  let score = ttGet(node, 0, alpha, beta);  // sets/clears node.hashMove and node.hashEval

  if (score !== TTSCORE_UNKNOWN)
    return score;

  //}}}

  const rawEv = node.hashEval !== INF ? node.hashEval : evaluate(node, turn);
  const ev    = rawEv + corrGet(node, turn);  // see corrHist; the hash table keeps rawEv

  if (ev >= beta)
    return ev;
  if (ev >= alpha)
    alpha = ev;

  let bestScore = ev;  // fail soft: the best of standing pat and the captures, which may be below alpha

  node.inCheck = 0;  // but not used

  cache(node);
  genQMoves(node, turn);

  statsNodes++;

  let numLegalMoves = 0;
  let move          = 0;

  while ((move = getNextMove(node)) !== 0) {
    //{{{  handle move

    //{{{  prune

    if ((wCount + bCount) > 6 && (move & MOVE_SPECIAL_MASK) === 0) {
      const most = ev + 190 + MATERIAL[((move & MOVE_TOOBJ_MASK) >>> MOVE_TOOBJ_BITS) & PIECE_MASK];  // the most the capture is taken to be worth
      if (most < alpha) {
        bestScore = Math.max(bestScore, most);
        continue;
      }
    }

    //}}}

    makeMoveA(node, move);
    ttPrefetch((loHash & ttMask) << TT_SHIFT);

    //{{{  legal?

    if (isKingAttacked(nextTurn) !== 0) {

      unmakeMove(node, move);
      uncacheA(node);

      continue;

    }

    //}}}
    numLegalMoves++;

    node.childNode.prevBase = contBase(move);

    score = -qSearch(node.childNode, depth-1, nextTurn, -beta, -alpha);

    //{{{  unmake move

    unmakeMove(node, move);
    uncacheA(node);

    //}}}

    if (score > bestScore) {

      bestScore = score;

      if (score > alpha) {

        if (score >= beta) {
          ttPut(TT_BETA | node.hashPv, 0, score, 0, node.ply, alpha, beta, rawEv);
          return score;
        }

        alpha = score;

      }
    }

    //}}}
  }

  ttPut(TT_ALPHA | node.hashPv, 0, bestScore, 0, node.ply, alpha, beta, rawEv);

  return bestScore;

}

//}}}
//{{{  perft

//{{{  perft

function perft (node, depth, turn) {

  if (depth === 0)
    return 1;

  const nextTurn = turn ^ COLOR_MASK;
  const inCheck  = isKingAttacked(nextTurn);

  let totalNodes = 0;
  let move       = 0;

  node.inCheck = inCheck;

  cache(node);

  genMoves(node, turn);

  while ((move = getNextMove(node)) !== 0) {

    makeMoveA(node, move);

    // legal?

    if ((move & MOVE_LEGAL_MASK) === 0 && isKingAttacked(nextTurn) !== 0) {

      unmakeMove(node, move);
      uncacheA(node);

      continue;

    }

    totalNodes += perft(node.childNode, depth-1, nextTurn);

    // unmake move

    unmakeMove(node, move);
    uncacheA(node);

  }

  return totalNodes;

}

//}}}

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

//{{{  initSearch

function initSearch () {

  //{{{  LMR_LOOKUP

  for (let p=0; p < MAX_PLY; p++) {
    for (let m=0; m < MAX_MOVES; m++) {
      LMR_LOOKUP[(p << 8) + m] = 100 + Math.imul(p, 12) + Math.imul(m, 6);  // in 1/100 plies. stride MAX_MOVES
    }
  }

  //}}}
  //{{{  HMAP
  //
  // HMAP numbers each piece on each square 0..767: white pieces first, pawn to king, 64 squares each.
  //

  for (let i=0; i < 64; i++) {
    const sq = B88[i];
    for (let piece=PAWN; piece <= KING; piece++) {
      HMAP[(piece << 8) + sq]           = (piece - 1) * 64 + i;
      HMAP[((piece | BLACK) << 8) + sq] = (piece + 5) * 64 + i;
    }
  }

  //}}}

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

"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkQ - 0 1",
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

        let bd     = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
        let turn   = 'w';
        let rights = 'KQkq';
        let ep     = '-';

        uciGetArr(tokens, 'fen', 'moves');

        let lo = uciArrLo;
        let hi = uciArrHi;

        if (lo > 0) {
          if (lo <= hi) bd     = tokens[lo]; lo++;
          if (lo <= hi) turn   = tokens[lo]; lo++;
          if (lo <= hi) rights = tokens[lo]; lo++;
          if (lo <= hi) ep     = tokens[lo]; lo++;
        }

        const moves = [];

        uciGetArr(tokens, 'moves', 'fen');

        if (uciArrLo > 0) {
          for (var i=uciArrLo; i <= uciArrHi; i++)
            moves.push(tokens[i]);
        }

        position(bd, turn, rights, ep, moves);

        break;

      }

      //}}}
      //{{{  go

      case 'go':
      case 'g': {

        if (ttSize == 1) {
          newGame();
        }

        if (bdB[0] !== EDGE) {
          position('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR','w','KQkq','-',[]);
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

          if (bdTurn === WHITE) {
            totTime = wTime;
            incTime = wInc;
          }
          else {
            totTime = bTime;
            incTime = bInc;
          }

          movTime = myround(totTime / movesToGo) + incTime;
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

        if (getWeights() === '')
          uciSend('id name Lozza', BUILD, '(dev)');
        else
          uciSend('id name Lozza', BUILD);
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
        const warm = uciGetInt(tokens, 'warm', 0);

        for (let w=0; w < warm; w++) {
          for (let depth=depth1; depth <= depth2; depth++) {
            const nodes = perft(rootNode, depth, bdTurn);
          }
        }

        for (let depth=depth1; depth <= depth2; depth++) {
          const start = now();
          const nodes = perft(rootNode, depth, bdTurn);
          const elapsed = now() - start;
          const nps = nodes / elapsed * 1000 | 0;
          uciSend('depth', depth, 'nodes', nodes, 'time', elapsed, 'nps', nps);
        }

        break;

      }

      //}}}
      //{{{  eval

      case 'eval':
      case 'e': {

        const e = netEval(rootNode, bdTurn);

        uciSend(e);

        break;

      }

      //}}}
      //{{{  board

      case 'board':
      case 'b': {

        uciSend(formatFen(bdTurn));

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
            uciExec('id bench' + i);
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
          uciExec('id bench' + i);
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

          const nodes = perft(rootNode, depth, bdTurn);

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

        initNode(rootNode);

        const nextTurn = bdTurn ^ COLOR_MASK;

        rootNode.inCheck = isKingAttacked(nextTurn);

        let move = 0;

        cache(rootNode);
        genMoves(rootNode, bdTurn);

        while ((move = getNextMove(rootNode)) !== 0) {
          makeMoveA(rootNode, move);
          if ((move & MOVE_LEGAL_MASK) !== 0 || isKingAttacked(nextTurn) === 0)
            uciSend(formatMove(move));
          unmakeMove(rootNode, move);
          uncacheA(rootNode);
        }

        initNode(rootNode);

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

const DG_STARTPOS = ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR', 'w', 'KQkq', '-'];

//{{{  dgBookFen
//
// Pick a random line from an EPD book by seeking to a random offset and
// taking the first complete line after it, so big books are never read
// into memory. Returns [board, turn, rights, ep] or null.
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
      return t.slice(0, 4);
  }

  return null;

}

//}}}
//{{{  dgRandomMove
//
// A random legal move string for the side to move, or '' if there are none.
//

function dgRandomMove () {

  const node     = rootNode;
  const turn     = bdTurn;
  const nextTurn = turn ^ COLOR_MASK;
  const legal    = [];

  let move = 0;

  initNode(node);

  node.inCheck = isKingAttacked(nextTurn);

  cache(node);
  genMoves(node, turn);

  while ((move = getNextMove(node)) !== 0) {

    makeMoveA(node, move);

    if ((move & MOVE_LEGAL_MASK) !== 0 || isKingAttacked(nextTurn) === 0)
      legal.push(move);

    unmakeMove(node, move);
    uncacheA(node);

  }

  initNode(node);

  if (legal.length === 0)
    return '';

  return formatMove(legal[Math.floor(Math.random() * legal.length)]);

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
    if (t !== null)
      start = t;
  }

  const bd     = start[0];
  const turn   = start[1];
  const rights = start[2];
  const ep     = start[3];
  const moves  = [];

  newGame();
  position(bd, turn, rights, ep, moves);

  //{{{  random moves

  const randPlies = cfg.randply + (Math.random() < 0.5 ? 1 : 0);

  for (let i=0; i < randPlies; i++) {

    const m = dgRandomMove();

    if (m === '')
      return null;

    moves.push(m);
    position(bd, turn, rights, ep, moves);

    if (isDraw())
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

    const stm = bdTurn;
    const ply = moves.length;

    if (isDraw() || ply >= DG_MAX_PLIES) {
      result = '0.5';
      break;
    }

    uciExec('go nodes ' + cfg.nodes);

    // after a fail low statsBestMove is 0, so fall back to the last exact result (as go() does)

    const move  = statsBestMove || (multiPVNum ? multiPVMove[0]  : 0);
    const score = statsBestMove ?  statsBestScore : (multiPVNum ? multiPVScore[0] : 0);

    const inCheck = isKingAttacked(stm ^ COLOR_MASK) !== 0;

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
    const noisy  = (move & (MOVE_NOISY_MASK | MOVE_PROMOTE_MASK)) !== 0;

    if (!inCheck && !noisy && rootNumLegal > 1 && !mate) {  // forced moves stop at depth 1 so their score is poor
      fens.push(formatFen(stm));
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

    moves.push(formatMove(move));
    position(bd, turn, rights, ep, moves);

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
    nodes:   uciGetInt(tokens, 'nodes',   5000),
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

