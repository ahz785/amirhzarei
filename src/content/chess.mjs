// Forced-mate puzzles used by the chess widget on the home page.
// Every line starts with White to move; line[] alternates White and Black moves.
// from/to are algebraic squares (files a-h, ranks 1-8); a promotion piece can be
// set with promo ("q", "r", "b", "n"). "rating" is a rough puzzle rating and
// "mate" is the number of White moves needed for mate.
export default [
  {
    fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w - - 0 16",
    rating: 2000,
    mate: 2,
    line: [
      { from: "b3", to: "b8", san: "Qb8+!!" },
      { from: "d7", to: "b8", san: "Nxb8" },
      { from: "d1", to: "d8", san: "Rd8#" },
    ],
    solution: {
      en: "Qb8+!! Nxb8 Rd8# — Morphy's Opera Game finish: the queen sacrifice deflects the knight, and the rook mates on the back rank.",
      fa: "Qb8+!! Nxb8 Rd8# — پایان بازی اپرای مورفی: وزیر فدا می‌شود تا اسب منحرف شود و رخ در ردیف آخر مات می‌کند.",
    },
  },
  {
    fen: "r2qkbnr/ppp2ppp/2np4/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w - - 0 6",
    rating: 1900,
    mate: 2,
    line: [
      { from: "c4", to: "f7", san: "Bxf7+!" },
      { from: "e8", to: "e7", san: "Ke7" },
      { from: "c3", to: "d5", san: "Nd5#" },
    ],
    solution: {
      en: "Bxf7+! Ke7 Nd5# — Légal's classic: the bishop check drags the king up the board, and the knight delivers mate.",
      fa: "Bxf7+! Ke7 Nd5# — مات مشهور لگال: کیش فیل شاه را به بالا می‌کشد و اسب مات می‌کند.",
    },
  },
  {
    fen: "rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w - - 0 9",
    rating: 2100,
    mate: 3,
    line: [
      { from: "d3", to: "d8", san: "Qd8+!!" },
      { from: "e8", to: "d8", san: "Kxd8" },
      { from: "d2", to: "g5", san: "Bg5+!" },
      { from: "d8", to: "c7", san: "Kc7" },
      { from: "g5", to: "d8", san: "Bd8#" },
    ],
    solution: {
      en: "Qd8+!! Kxd8 Bg5+ Kc7 Bd8# — Réti's immortal queen sacrifice: the bishops take over and mate on the long diagonal.",
      fa: "Qd8+!! Kxd8 Bg5+ Kc7 Bd8# — فداکاری جاودانه‌ی وزیر از رتی: فیل‌ها کار را تمام می‌کنند و در قطر بلند مات می‌دهند.",
    },
  },
  {
    fen: "5r1k/6pp/7N/3Q4/8/8/8/6K1 w - - 0 1",
    rating: 1900,
    mate: 2,
    line: [
      { from: "d5", to: "g8", san: "Qg8+!!" },
      { from: "f8", to: "g8", san: "Rxg8" },
      { from: "h6", to: "f7", san: "Nf7#" },
    ],
    solution: {
      en: "Qg8+!! Rxg8 Nf7# — the classic smothered mate: the queen gives herself up so the knight can seal every escape square.",
      fa: "Qg8+!! Rxg8 Nf7# — مات خفه‌ی کلاسیک: وزیر خودش را فدا می‌کند تا اسب همه‌ی راه‌های فرار شاه را ببندد.",
    },
  },
];
