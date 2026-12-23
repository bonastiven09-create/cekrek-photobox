/* ===== 1. Inti: susunan, filter, stiker, kamera, sesi 9 foto, simpan ===== */
const $ = (id) => document.getElementById(id),
  cv = $("cv"),
  x = cv.getContext("2d");
const L = {
  "Strip 4": [1, 4, 520, 360],
  "Strip 3": [1, 3, 520, 400],
  "Grid 2x2": [2, 2, 440, 440],
  Polaroid: [1, 1, 720, 760],
};
// nama: [latar, aksen, teks, pola]
const F = {
  "Kartu ID": ["#fbfbf8", "#cfdcf2", "#fff", "id"],
  "Grid kertas": ["#f8f5ec", "#d8d0bc", "#333", "grid"],
  "Surat udara": ["#e9dcc3", "#b3263a", "#1f3f73", "air"],
  Denim: ["#31598c", "#f3e9d2", "#fff", "denim"],
  "Apel merah": ["#f6f4ea", "#b5121b", "#b5121b", "star"],
  Koran: ["#eeede8", "#222", "#111", "news"],
  "Y2K pink": ["#ffc2de", "#ff4f9a", "#8a1550", "heart"],
  "Kotak piknik": ["#fff", "#e2485566", "#8b1e2b", "check"],
  Film: ["#161616", "#eee", "#f5c542", "film"],
  Langit: ["#8ecbff", "#fff", "#12457a", "dot"],
  Matcha: ["#cfe3b4", "#7fa05a", "#2f4a1d", "dot"],
  Malam: ["#1b1640", "#ffe27a", "#ffe27a", "star"],
  Polos: ["#fff", "#fff", "#222", ""],
};
const FL = {
  Asli: "none",
  "Hitam putih": "grayscale(1)",
  Noir: "grayscale(1) contrast(1.6)",
  Sepia: "sepia(.9)",
  Vintage: "sepia(.4) contrast(.9) brightness(1.1)",
  Cerah: "brightness(1.15) saturate(1.2)",
  Pop: "saturate(1.9) contrast(1.15)",
  Hangat: "sepia(.3) saturate(1.5)",
  Dingin: "hue-rotate(15deg) saturate(.85) brightness(1.05)",
  Lembut: "brightness(1.12) contrast(.85) blur(1px)",
  Pudar: "saturate(.5) brightness(1.15) contrast(.85)",
  Mimpi: "hue-rotate(-20deg) brightness(1.1) saturate(1.3)",
  Retro: "sepia(.5) hue-rotate(-25deg) saturate(1.6)",
  Alien: "hue-rotate(120deg)",
  Negatif: "invert(1)",
};
const S = [
  ..."⭐🌟✨💫🌈☁️🌙☀️⚡🔥❤️🩷💙💚💛💜💕💘💌🎀🌸🌼🌻🌹🌷🍀🍓🍒🍎🍑🍋🧁🍰🍭🍩🧋🍕🐱🐶🐰🐻🐼🦊🐸🐥🦋🐝🐞🍄👑🎩👓🕶️💋📸🎞️☎️📎📌✈️🎈🎉🎁🎓🎵🎧💎🪩🧸👻🤩😎🥳",
]
  .filter((c) => c !== "\uFE0F")
  .map((c) => ("☁☀❤🎞☎✈🕶".includes(c) ? c + "\uFE0F" : c));
const WORDS = [
  "PHOTO INTERN",
  "deg-degan!",
  "say cheese!",
  "besties",
  "cute!",
  "LOVE",
  "wow!",
  "hari ini",
];
let lay = "Polaroid",
  frame = "Kartu ID",
  filt = "Asli",
  photos = [],
  sel = 0,
  stickers = [],
  cur = null,
  slots = [],
  stream,
  ring = [],
  busy = false,
  exporting = false,
  tick = 0,
  adjs = [],
  panI = -1,
  pan0 = null,
  pinch = null,
  ptrs = new Map();

function chips(id, names, get, set) {
  const el = $(id);
  el.innerHTML = "";
  names.forEach((n) => {
    const b = document.createElement("button");
    b.textContent = n;
    b.className = get() === n ? "on" : "";
    b.onclick = () => {
      set(n);
      chips(id, names, get, set);
      draw();
    };
    el.append(b);
  });
}
let tpl = "Editorial",
  shape = "Asli";
const face = (n, f) =>
  f.startsWith("italic:") ? `italic ${n}px '${f.slice(7)}'` : `${n}px '${f}'`;
["Playfair Display", "italic:Playfair Display", "Space Mono", "Archivo Black"].forEach((f) =>
  document.fonts.load(face(40, f)),
);
const D = () => new Date().toLocaleDateString("id-ID").replace(/\//g, ".");
function t(v, a, b, size, col, font = "Space Mono", al = "center", sp = 0) {
  x.font = face(size, font);
  x.fillStyle = col;
  x.textAlign = al;
  x.letterSpacing = sp + "px";
  x.fillText(v, a, b);
  x.letterSpacing = "0px";
  x.textAlign = "center";
}
function box(a, b, w, h, c) {
  x.fillStyle = c;
  x.fillRect(a, b, w, h);
}
function bars(a, b, w, h, c) {
  for (let i = 0, p = 0; p < w; i++) {
    const n = 2 + ((i * 7) % 5);
    box(a + p, b, n, h, c);
    p += n + 3 + ((i * 3) % 4);
  }
}
const col = (n, y, h, gap, X = 40, W = 520) =>
  Array.from({ length: n }, (_, i) => [X, y + i * (h + gap), W, h]);
const strip = (bg, ink, sub) => [
  600,
  1800,
  bg,
  bg,
  col(4, 40, 370, 20),
  () => {
    box(40, 1625, 520, 2, ink);
    t("CEKREK STUDIO", 40, 1765, 20, sub, "Space Mono", "left", 4);
    t(D(), 560, 1765, 20, sub, "Space Mono", "right");
  },
  [300, 1685, 54, ink, "italic:Playfair Display", 520],
];
const TP = {
  "Studio Putih": strip("#f7f5f0", "#161616", "#777"),
  Noir: strip("#0f0f0f", "#f2efe8", "#888"),
  Editorial: [
    900,
    1300,
    "#eee8dd",
    "#eee8dd",
    [
      [50, 290, 800, 710],
      [50, 1020, 260, 220],
      [330, 1020, 260, 220],
    ],
    () => {
      box(50, 40, 800, 3, "#151515");
      t("MOMEN", 450, 160, 182, "#151515", "Playfair Display");
      box(50, 255, 800, 1, "#151515");
      t("EDISI SPESIAL", 50, 272, 18, "#151515", "Space Mono", "left", 5);
      t(D(), 850, 272, 18, "#151515", "Space Mono", "right");
      box(615, 1020, 1, 220, "#151515");
      t("CERITA HARI INI", 735, 1040, 17, "#9b2226", "Space Mono", "center", 3);
      bars(640, 1170, 190, 70, "#151515");
    },
    [735, 1105, 46, "#151515", "italic:Playfair Display", 215],
  ],
  "Film 35mm": [
    700,
    1600,
    "#121110",
    "#121110",
    col(3, 80, 450, 40, 110, 480),
    () => {
      for (let y = 20; y < 1600; y += 62) {
        box(28, y, 44, 30, "#eee9df");
        box(628, y, 44, 30, "#eee9df");
      }
      [0, 1, 2].forEach((i) =>
        t(`▸ ${24 + i}A   CEKREK 400`, 110, 550 + i * 490, 20, "#e8912d", "Space Mono", "left", 2),
      );
    },
    [350, 1568, 40, "#eee9df", "italic:Playfair Display", 460],
  ],
  Struk: [
    600,
    1700,
    "#fbfaf5",
    "#fbfaf5",
    col(3, 240, 330, 15, 60, 480),
    () => {
      const g = "- ".repeat(24);
      t("CEKREK STUDIO", 300, 80, 36, "#1a1a1a", "Archivo Black");
      t("STRUK KENANGAN", 300, 135, 20, "#1a1a1a", "Space Mono", "center", 6);
      t(D(), 300, 175, 18, "#666");
      [210, 1290, 1460].forEach((y) => t(g, 300, y, 18, "#999"));
      [
        ["TAWA", "tak terhitung"],
        ["TOTAL", "tak ternilai"],
      ].forEach(([a, b], i) => {
        t(a, 60, 1335 + i * 45, 22, "#1a1a1a", "Space Mono", "left");
        t(b, 540, 1335 + i * 45, 22, "#1a1a1a", "Space Mono", "right");
      });
      bars(120, 1560, 360, 80, "#1a1a1a");
    },
    [300, 1515, 44, "#1a1a1a", "italic:Playfair Display", 480],
  ],
  Galeri: [
    1000,
    1280,
    "#fff",
    "#fff",
    [
      [60, 60, 430, 500],
      [510, 60, 430, 500],
      [60, 580, 430, 500],
      [510, 580, 430, 500],
    ],
    () => {
      t("CEKREK", 60, 1215, 24, "#111", "Archivo Black", "left", 6);
      t(D(), 940, 1215, 22, "#777", "Space Mono", "right");
    },
    [500, 1150, 68, "#111", "italic:Playfair Display", 880],
  ],
  "Merah Klasik": [
    800,
    1200,
    "#8f141b",
    "#8f141b",
    [[50, 50, 700, 880]],
    () => {
      t("the best day", 400, 1010, 88, "#f3e7d3", "italic:Playfair Display");
      box(330, 1075, 140, 1, "#f3e7d3");
      t(D(), 400, 1165, 20, "#f3e7d3", "Space Mono", "center", 5);
    },
    [400, 1120, 34, "#f3e7d3", "Space Mono", 600],
  ],
};
const dot = (a, b, r, c, line) => {
  x.beginPath();
  x.arc(a, b, r, 0, 7);
  if (line) {
    x.strokeStyle = c;
    x.lineWidth = line;
    x.stroke();
  } else {
    x.fillStyle = c;
    x.fill();
  }
};
const tri = (a, b, s, c) => {
  x.beginPath();
  x.moveTo(a - s / 2, b - s * 0.6);
  x.lineTo(a + s * 0.6, b);
  x.lineTo(a - s / 2, b + s * 0.6);
  x.fillStyle = c;
  x.fill();
};
Object.assign(TP, {
  Koran: [
    900,
    1300,
    "#f1ede2",
    "#f1ede2",
    [
      [40, 260, 820, 560],
      [40, 850, 400, 310],
    ],
    () => {
      t("HARIAN CEKREK", 450, 95, 82, "#141414", "Playfair Display");
      [140, 148].forEach((y) => box(40, y, 820, 3, "#141414"));
      t("Momen Paling Dicari Tahun Ini", 450, 205, 46, "#141414", "italic:Playfair Display");
      t("EDISI " + D(), 450, 242, 18, "#141414", "Space Mono", "center", 5);
      for (let i = 0; i < 13; i++) {
        box(470, 860 + i * 23, 185, 7, "#aaa49a");
        box(675, 860 + i * 23, i % 5 === 4 ? 120 : 185, 7, "#aaa49a");
      }
    },
    [450, 1235, 56, "#141414", "italic:Playfair Display", 800],
  ],
  "Pemutar Musik": [
    700,
    1200,
    "#1d2740",
    "#1d2740",
    [[60, 110, 580, 580, "round"]],
    () => {
      t("SEDANG DIPUTAR", 350, 62, 20, "#aab4d0", "Space Mono", "center", 6);
      t("Cekrek Studio · " + D(), 350, 822, 20, "#aab4d0");
      box(60, 885, 580, 6, "#3b476b");
      box(60, 885, 330, 6, "#f4efe4");
      dot(390, 888, 13, "#f4efe4");
      t("1:27", 60, 925, 18, "#aab4d0", "Space Mono", "left");
      t("3:06", 640, 925, 18, "#aab4d0", "Space Mono", "right");
      dot(350, 1040, 62, "#f4efe4");
      tri(350, 1040, 44, "#1d2740");
      tri(520, 1040, 34, "#f4efe4");
      box(545, 1020, 7, 40, "#f4efe4");
      x.save();
      x.translate(180, 1040);
      x.scale(-1, 1);
      tri(0, 0, 34, "#f4efe4");
      box(25, -20, 7, 40, "#f4efe4");
      x.restore();
    },
    [350, 775, 58, "#f4efe4", "italic:Playfair Display", 580],
  ],
  Tiket: [
    1400,
    600,
    "#e8c468",
    "#e8c468",
    [
      [60, 110, 320, 400],
      [400, 110, 320, 400],
      [740, 110, 320, 400],
    ],
    () => {
      t("CEKREK CINEMA", 60, 72, 40, "#3a1712", "Archivo Black", "left", 4);
      t(D() + "  ·  STUDIO 1", 1060, 72, 22, "#3a1712", "Space Mono", "right");
      for (let y = 20; y < 600; y += 28) box(1100, y, 4, 14, "#3a1712");
      dot(1102, 0, 30, "#fbfbf8");
      dot(1102, 600, 30, "#fbfbf8");
      t("ADMIT ONE", 1250, 130, 34, "#3a1712", "Archivo Black");
      t("KURSI A-7", 1250, 185, 22, "#3a1712");
      bars(1150, 420, 200, 90, "#3a1712");
    },
    [1250, 300, 44, "#3a1712", "italic:Playfair Display", 240],
  ],
  "Jendela Retro": [
    900,
    1100,
    "#b7c6e6",
    "#f4f1ea",
    [
      [70, 145, 760, 520],
      [70, 690, 370, 260],
      [460, 690, 370, 260],
    ],
    () => {
      t("cekrek.exe", 75, 77, 28, "#fff", "Space Mono", "left");
      [0, 1, 2].forEach((i) => {
        box(715 + i * 48, 58, 36, 36, "#f4f1ea");
        t(["_", "□", "×"][i], 733 + i * 48, 76, 24, "#1d2a55");
      });
    },
    [450, 1000, 54, "#1d2a55", "italic:Playfair Display", 740],
    () => {
      box(52, 56, 820, 1012, "#1d2a5544");
      box(40, 40, 820, 1010, "#f4f1ea");
      box(40, 40, 820, 74, "#2f4b9a");
    },
  ],
  Prangko: [
    800,
    1150,
    "#2c5a49",
    "#f8f4e9",
    [[90, 110, 620, 780]],
    () => {
      dot(660, 850, 95, "#1a1a1acc", 4);
      dot(660, 850, 72, "#1a1a1acc", 2);
      t("CEKREK", 660, 832, 24, "#1a1a1a");
      t(D(), 660, 868, 18, "#1a1a1a");
      t("INDONESIA", 95, 1045, 24, "#2c5a49", "Space Mono", "left", 6);
      t("3000", 705, 1045, 54, "#b23a2b", "Playfair Display", "right");
    },
    [400, 965, 54, "#1f3d32", "italic:Playfair Display", 600],
    () => {
      box(45, 65, 710, 1025, "#f8f4e9");
      for (let a = 45; a <= 755; a += 44.375) {
        dot(a, 65, 13, "#2c5a49");
        dot(a, 1090, 13, "#2c5a49");
      }
      for (let b = 65; b <= 1090; b += 41) {
        dot(45, b, 13, "#2c5a49");
        dot(755, b, 13, "#2c5a49");
      }
    },
  ],
  Kalender: [
    800,
    1300,
    "#faf7f0",
    "#faf7f0",
    [[40, 40, 720, 720]],
    () => {
      const n = new Date(),
        y = n.getFullYear(),
        m = n.getMonth(),
        first = new Date(y, m, 1).getDay(),
        len = new Date(y, m + 1, 0).getDate();
      t(
        n.toLocaleDateString("id-ID", { month: "long" }).toUpperCase() + " " + y,
        400,
        905,
        30,
        "#1a1a1a",
        "Archivo Black",
        "center",
        6,
      );
      ["M", "S", "S", "R", "K", "J", "S"].forEach((d, i) =>
        t(d, 100 + i * 100, 965, 22, i ? "#888" : "#b23a2b"),
      );
      for (let d = 1; d <= len; d++) {
        const k = first + d - 1,
          a = 100 + (k % 7) * 100,
          b = 1015 + Math.floor(k / 7) * 50;
        if (d === n.getDate()) dot(a, b, 25, "#b23a2b");
        t(d, a, b, 24, d === n.getDate() ? "#fff" : "#1a1a1a");
      }
    },
    [400, 825, 58, "#1a1a1a", "italic:Playfair Display", 700],
  ],
});
function tplChips() {
  chips(
    "tpls",
    ["Biasa", ...Object.keys(TP)],
    () => tpl,
    (v) => {
      tpl = v;
      sel = 0;
    },
  );
}
tplChips();
chips(
  "shapes",
  ["Asli", "Kotak", "Bulat", "Oval", "Hati", "Kubah", "Bunga"],
  () => shape,
  (v) => (shape = v),
);
chips(
  "layouts",
  Object.keys(L),
  () => lay,
  (v) => {
    lay = v;
    sel = 0;
    tpl = "Biasa";
    tplChips();
  },
);
chips(
  "frames",
  Object.keys(F),
  () => frame,
  (v) => {
    frame = v;
    tpl = "Biasa";
    tplChips();
  },
);
chips(
  "filters",
  Object.keys(FL),
  () => filt,
  (v) => (filt = v),
);
S.concat(WORDS).forEach((s) => {
  const b = document.createElement("button");
  b.textContent = s;
  if (!WORDS.includes(s)) b.className = "st";
  b.onclick = () => {
    cur = {
      t: s,
      x: cv.width / 2 + (Math.random() * 120 - 60),
      y: cv.height / 2 + (Math.random() * 120 - 60),
      s: +$("size").value,
      r: 0,
      w: WORDS.includes(s),
    };
    stickers.push(cur);
    $("rot").value = 0;
    draw();
  };
  $("stickers").append(b);
});
let curTab = "Foto";
function tab(n) {
  curTab = n;
  document.querySelectorAll("[data-t]").forEach((d) => (d.hidden = d.dataset.t !== n));
  chips("tabs", ["Foto", "Frame", "Stiker", "Filter"], () => curTab, tab);
}
tab("Foto");
const deco = (t, c, css = "") => {
  const e = document.createElement("i");
  e.className = c;
  e.textContent = t;
  e.style.cssText = css;
  e.setAttribute("aria-hidden", "true");
  document.body.append(e);
};
deco("CEKREK STUDIO ★ ".repeat(20), "lan");
deco("PHOTO CLUB ♥ ".repeat(24), "lan r");
["⭐", "✨", "📸", "🎀", "🍓", "🍀", "🎞️", "✂️", "📎", "💫"]
  .flatMap((t) => [t, t, t])
  .forEach((t, i) =>
    deco(
      t,
      "d",
      `top:${((i * 37) % 30) * 3.2 + 2}%;${i % 2 ? "right" : "left"}:${36 + ((i * 53) % 110)}px;transform:rotate(${((i * 47) % 60) - 30}deg)`,
    ),
  );
["senyum dulu! ↘", "jangan lupa gaya ✌", "foto bareng bestie ♡", "cekrek!"].forEach((t, i) =>
  deco(
    t,
    "d w",
    `top:${18 + i * 22}%;${i % 2 ? "right" : "left"}:48px;transform:rotate(${i % 2 ? 7 : -7}deg)`,
  ),
);
document.body.insertAdjacentHTML(
  "beforeend",
  '<svg width="0" height="0" style="position:absolute"><filter id="s"><feTurbulence baseFrequency=".04" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></svg>',
);
const sv = (b, v = "0 0 100 100") =>
  `<svg viewBox="${v}" width="100%" fill="none" stroke="#2b3a67" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" filter="url(#s)">${b}</svg>`;
const P = [
  '<path fill="#ffe27a" d="M50 8l12 28 30 3-23 20 7 31-26-17-26 17 7-31L8 39l30-3z"/>',
  '<path fill="#bfe0ff" d="M50 5q6 39 45 45-39 6-45 45-6-39-45-45 39-6 45-45z"/>',
  '<path fill="#ffc2d4" d="M50 88C-20 45 20-5 50 28 80-5 120 45 50 88z"/>',
  '<path fill="#cfe3b4" d="M8 30h24l8-12h22l8 12h22v55H8z"/><circle cx="50" cy="56" r="18" fill="#fff"/>',
];
document.querySelectorAll(".d:not(.w)").forEach((e, i) => {
  if (i % 3 === 2) return e.remove();
  e.innerHTML = sv(P[i % 4]);
  e.style.width = 34 + (i % 5) * 11 + "px";
});
const booth = document.querySelector(".wand");
booth.style.width = "160px";
booth.innerHTML = sv(
  '<path fill="#cfe6ff" d="M15 34h90v106H15z"/><path fill="#ffd23f" d="M8 8h104v26H8z"/><path fill="#ff8a8a" d="M26 46h42q-9 42 0 90H26q9-48 0-90z"/><path d="M40 50q-5 40 0 82M55 50q5 40 0 82M78 74h19M78 90h19M78 106h19M4 141h112"/><path d="M78 58h19v64H78z"/><text x="60" y="28" text-anchor="middle" fill="#2b3a67" stroke="none" font-size="20" font-family="Luckiest Guy">FOTO</text>',
  "0 0 120 145",
);
$("w-cam").onclick = () => {
  $("welcome").hidden = true;
  $("open").click();
};
$("w-gal").onclick = () => {
  $("welcome").hidden = true;
  tab("Foto");
  window.scrollTo(0, 0);
};
["left:7%;top:14%", "right:8%;top:22%", "left:10%;bottom:12%", "right:7%;bottom:10%"].forEach(
  (c, i) => {
    const e = document.createElement("i");
    e.style.cssText = "position:absolute;width:70px;z-index:-1;" + c;
    e.innerHTML = sv(P[i]);
    $("welcome").append(e);
  },
);

function pattern(W, H, [bg, a, , p]) {
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);
  x.fillStyle = x.strokeStyle = a;
  x.lineWidth = 2;
  if (p === "id") {
    for (let i = 40; i < H; i += 40) x.fillRect(0, i, W, 3);
    x.strokeStyle = "#4a4e5a";
    x.lineWidth = 34;
    x.beginPath();
    x.moveTo(W * 0.18, -20);
    x.lineTo(W / 2, 70);
    x.lineTo(W * 0.82, -20);
    x.stroke();
    x.fillStyle = "#fff";
    x.fillRect(16, 80, W - 32, H - 96);
    x.strokeStyle = "#2b2b33";
    x.lineWidth = 3;
    x.strokeRect(16, 80, W - 32, H - 96);
    x.fillStyle = "#3b82d6";
    x.fillRect(24, H - 175, W - 48, 151);
    x.fillStyle = "#aeb3bf";
    x.fillRect(W / 2 - 28, 52, 56, 46);
    x.font = "48px serif";
    x.textAlign = "center";
    x.fillStyle = "#000";
    x.fillText("⭐", W - 52, 52);
    x.fillText("✨", 52, 52);
  }
  if (p === "grid")
    for (let i = 0; i < Math.max(W, H); i += 36) {
      x.fillRect(i, 0, 2, H);
      x.fillRect(0, i, W, 2);
    }
  if (p === "check")
    for (let i = 0; i < Math.max(W, H); i += 60) {
      x.fillRect(i, 0, 30, H);
      x.fillRect(0, i, W, 30);
    }
  if (p === "denim") {
    x.globalAlpha = 0.18;
    for (let i = -H; i < W; i += 7) {
      x.beginPath();
      x.moveTo(i, 0);
      x.lineTo(i + H, H);
      x.stroke();
    }
    x.globalAlpha = 1;
    x.setLineDash([12, 8]);
    x.strokeRect(14, 14, W - 28, H - 28);
    x.setLineDash([]);
  }
  if (p === "air")
    for (let i = 0; i < Math.max(W, H); i += 50) {
      x.fillStyle = (i / 50) % 2 ? "#1f3f73" : a;
      x.fillRect(i, 0, 28, 20);
      x.fillRect(i, H - 20, 28, 20);
      x.fillRect(0, i, 20, 28);
      x.fillRect(W - 20, i, 20, 28);
    }
  if (p === "film")
    for (let i = 12; i < H; i += 48) {
      x.fillRect(9, i, 18, 26);
      x.fillRect(W - 27, i, 18, 26);
    }
  if (p === "news") {
    x.fillRect(40, 20, W - 80, 4);
    x.fillRect(40, 88, W - 80, 4);
    x.font = "600 46px Georgia,serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText("BERITA HARI INI", W / 2, 56, W - 80);
  }
  const g = { star: "★", heart: "♥", dot: "●" }[p];
  if (g) {
    x.font = "26px serif";
    x.textAlign = "center";
    for (let i = 0; i < H / 70; i++) {
      x.fillText(g, i % 2 ? 20 : 44, i * 70 + 30);
      x.fillText(g, W - (i % 2 ? 44 : 20), i * 70 + 60);
    }
  }
}

function path(s, w, h) {
  const a = w / 2,
    b = h / 2;
  x.beginPath();
  if (s === "oval") x.ellipse(0, 0, a, b, 0, 0, 7);
  else if (s === "round" && x.roundRect) x.roundRect(-a, -b, w, h, 44);
  else if (s === "hati") {
    x.moveTo(0, b);
    x.bezierCurveTo(-a * 1.9, -b * 0.2, -a * 0.7, -b * 1.5, 0, -b * 0.55);
    x.bezierCurveTo(a * 0.7, -b * 1.5, a * 1.9, -b * 0.2, 0, b);
  } else if (s === "kubah") {
    x.moveTo(-a, b);
    x.ellipse(0, -b * 0.2, a, b * 0.8, 0, Math.PI, 0);
    x.lineTo(a, b);
  } else if (s === "bunga")
    for (let t = 0; t < 6.3; t += 0.05) {
      const r = 0.93 + 0.07 * Math.cos(12 * t);
      x.lineTo(a * r * Math.cos(t), b * r * Math.sin(t));
    }
  else x.rect(-a, -b, w, h);
  x.closePath();
}
// Posisi & zoom tiap foto di slot. Disimpan per slot, dan ikut direset kalau fotonya diganti.
function adjOf(i) {
  const p = photos[i], a = adjs[i];
  if (a && a.ref === p) return a;
  return (adjs[i] = { ref: p, ox: 0, oy: 0, z: 1 });
}
function slot(i, [px, py, w, h, s = "kotak", ang = 0, col], edge) {
  slots.push([px, py, w, h]);
  if (shape !== "Asli") s = { Bulat: "round" }[shape] || shape.toLowerCase();
  x.save();
  x.translate(px + w / 2, py + h / 2);
  x.rotate(ang);
  path(s, w, h);
  x.strokeStyle = col || edge;
  x.lineWidth = 18;
  x.stroke();
  x.save();
  x.clip();
  const p = photos[i];
  if (p) {
    const img = p.frames.length ? p.frames[tick % p.frames.length] : p.still,
      a = adjOf(i),
      k = Math.max(w / img.width, h / img.height) * a.z,
      cw = w / k,
      ch = h / k,
      mx = Math.max(0, (img.width - cw) / 2),
      my = Math.max(0, (img.height - ch) / 2),
      ox = Math.max(-mx, Math.min(mx, a.ox * img.width)),
      oy = Math.max(-my, Math.min(my, a.oy * img.height));
    a.ox = ox / img.width;
    a.oy = oy / img.height;
    x.filter = FL[filt];
    x.drawImage(img, (img.width - cw) / 2 + ox, (img.height - ch) / 2 + oy, cw, ch, -w / 2, -h / 2, w, h);
    x.filter = "none";
  } else {
    x.fillStyle = "#e4e6ec";
    x.fillRect(-w / 2, -h / 2, w, h);
    x.fillStyle = "#777";
    x.font = "40px Fredoka";
    x.fillText("Foto " + (i + 1), 0, 0);
  }
  x.restore();
  if (i === sel && !exporting) {
    path(s, w, h);
    x.strokeStyle = "#ff2d55";
    x.lineWidth = 8;
    x.stroke();
  }
  x.restore();
}
function word([t, px, py, s, col, bg, a = 0, font = "Fredoka"]) {
  x.save();
  x.translate(px, py);
  x.rotate(a);
  x.font = `600 ${s}px '${font}'`;
  if (bg) {
    const w = x.measureText(t).width + s * 0.6;
    x.fillStyle = bg;
    x.fillRect(-w / 2, -s * 0.65, w, s * 1.3);
  }
  x.fillStyle = col || "#000";
  x.fillText(t, 0, 0);
  x.restore();
}
function draw() {
  const T = TP[tpl],
    [c, r, sw, sh] = L[lay],
    W = T ? T[0] : c * sw + (c - 1) * 24 + 80,
    H = T ? T[1] : 110 + r * sh + (r - 1) * 24 + 150,
    f = F[frame];
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  slots = [];
  $("zoom").value = photos[sel] ? adjOf(sel).z : 1;
  const sc = $("stkctl");
  if (sc) sc.hidden = !stickers.length && document.querySelector('[data-t="Stiker"]').hidden;
  x.textAlign = "center";
  x.textBaseline = "middle";
  if (T) {
    x.fillStyle = T[2];
    x.fillRect(0, 0, W, H);
    T[7]?.();
    T[4].forEach((s, i) => slot(i, s, T[3]));
    T[5]();
    const [nx, ny, ns, nc, cf, mw] = T[6];
    x.fillStyle = nc;
    x.font = face(ns, cf);
    x.fillText($("cap").value, nx, ny, mw);
  } else {
    pattern(W, H, f);
    x.textAlign = "center";
    for (let i = 0; i < c * r; i++)
      slot(
        i,
        [40 + (i % c) * (sw + 24), 110 + Math.floor(i / c) * (sh + 24), sw, sh],
        f[3] === "star" ? f[1] : "#fff",
      );
    x.fillStyle = f[2];
    x.font = "700 68px Caveat";
    x.fillText($("cap").value, W / 2, H - 95, W - 80);
    x.font = "24px Fredoka";
    x.fillText(new Date().toLocaleDateString("id-ID"), W / 2, H - 45);
  }
  stickers.forEach((s) => {
    x.save();
    x.translate(s.x, s.y);
    x.rotate((s.r * Math.PI) / 180);
    if (s.img) {
      const k = (s.s * 1.4) / Math.max(s.img.width, s.img.height);
      x.drawImage(
        s.img,
        (-s.img.width * k) / 2,
        (-s.img.height * k) / 2,
        s.img.width * k,
        s.img.height * k,
      );
    } else if (s.w) {
      x.font = `${s.s * 0.45}px 'Luckiest Guy'`;
      x.lineJoin = "round";
      x.lineWidth = s.s * 0.14;
      x.strokeStyle = "#fff";
      x.strokeText(s.t, 0, 0);
      x.fillStyle = "#f5a300";
    } else {
      x.font = s.s + "px serif";
      x.fillStyle = "#000";
    }
    x.fillText(s.t, 0, 0);
    x.restore();
  });
}
setInterval(() => {
  tick++;
  if (
    $("welcome").hidden &&
    !document.hidden &&
    (tick % 10 === 0 || photos.some((p) => p?.frames.length))
  )
    draw();
}, 100);
let queued = false;
["input", "click", "pointerup"].forEach((n) =>
  document.addEventListener(n, () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      draw();
    });
  }),
);

let drag = null;
const pos = (e) => {
  const b = cv.getBoundingClientRect();
  return [
    ((e.clientX - b.left) * cv.width) / b.width,
    ((e.clientY - b.top) * cv.height) / b.height,
  ];
};
cv.onpointerdown = (e) => {
  const [mx, my] = pos(e);
  cur = [...stickers].reverse().find((s) => Math.hypot(s.x - mx, s.y - my) < s.s * 0.6) || null;
  if (cur) {
    drag = [mx - cur.x, my - cur.y];
    $("size").value = cur.s;
    $("rot").value = cur.r;
    cv.setPointerCapture(e.pointerId);
  } else {
    ptrs.set(e.pointerId, [mx, my]);
    cv.setPointerCapture(e.pointerId);
    const i = slots.findIndex(([a, b, w, h]) => mx > a && mx < a + w && my > b && my < b + h);
    if (i >= 0) sel = i;
    if (ptrs.size === 1) {
      panI = i >= 0 && photos[i] ? i : -1;
      if (panI >= 0) {
        const a = adjOf(panI);
        pan0 = { x: mx, y: my, ox: a.ox, oy: a.oy };
      }
    } else if (ptrs.size === 2 && panI >= 0) {
      const [[x1, y1], [x2, y2]] = [...ptrs.values()];
      pinch = { d: Math.hypot(x2 - x1, y2 - y1) || 1, z: adjOf(panI).z };
      pan0 = null;
    }
  }
  draw();
};
cv.onpointermove = (e) => {
  if (drag && cur) {
    const [mx, my] = pos(e);
    cur.x = mx - drag[0];
    cur.y = my - drag[1];
    draw();
    return;
  }
  if (!ptrs.has(e.pointerId)) return;
  const [mx, my] = pos(e);
  ptrs.set(e.pointerId, [mx, my]);
  if (pinch && ptrs.size >= 2 && panI >= 0) {
    const [[x1, y1], [x2, y2]] = [...ptrs.values()];
    adjOf(panI).z = Math.min(4, Math.max(1, pinch.z * (Math.hypot(x2 - x1, y2 - y1) / pinch.d)));
    draw();
  } else if (pan0 && panI >= 0 && ptrs.size === 1) {
    const w = slots[panI][2],
      h = slots[panI][3],
      img = photos[panI].still,
      a = adjOf(panI),
      k = Math.max(w / img.width, h / img.height) * a.z;
    a.ox = pan0.ox - (mx - pan0.x) / k / img.width;
    a.oy = pan0.oy - (my - pan0.y) / k / img.height;
    draw();
  }
};
const endPointer = (e) => {
  ptrs.delete(e.pointerId);
  drag = null;
  if (ptrs.size < 2) pinch = null;
  if (ptrs.size === 0) {
    panI = -1;
    pan0 = null;
  } else if (ptrs.size === 1 && panI >= 0) {
    const [[rx, ry]] = [...ptrs.values()],
      a = adjOf(panI);
    pan0 = { x: rx, y: ry, ox: a.ox, oy: a.oy };
  }
};
cv.onpointerup = cv.onpointercancel = endPointer;
// Scroll mouse untuk memperbesar foto di slot yang ditunjuk.
cv.addEventListener(
  "wheel",
  (e) => {
    const [mx, my] = pos(e);
    const i = slots.findIndex(([a, b, w, h]) => mx > a && mx < a + w && my > b && my < b + h);
    if (i < 0 || !photos[i]) return;
    e.preventDefault();
    sel = i;
    const a = adjOf(i);
    a.z = Math.min(4, Math.max(1, a.z * (e.deltaY < 0 ? 1.1 : 1 / 1.1)));
    draw();
  },
  { passive: false },
);
// Slider "Perbesar foto" untuk slot yang sedang dipilih.
$("zoom").oninput = (e) => {
  if (!photos[sel]) return;
  adjOf(sel).z = +e.target.value;
  draw();
};
$("size").oninput = (e) => {
  if (cur) cur.s = +e.target.value;
};
$("rot").oninput = (e) => {
  if (cur) cur.r = +e.target.value;
};
$("del").onclick = () => {
  stickers = stickers.filter((s) => s !== cur);
  cur = null;
};
$("clear").onclick = () => {
  if (!photos[sel]) return ($("msg").textContent = "Slot ini sudah kosong.");
  photos[sel] = null;
  draw();
  $("msg").textContent = "Foto terpilih dibuang ke tong sampah.";
};

function put(p) {
  photos[sel] = p;
  const n = slots.length;
  for (let k = 1; k <= n; k++) {
    const j = (sel + k) % n;
    if (!photos[j]) {
      sel = j;
      break;
    }
  }
  draw();
}
$("file").onchange = async (e) => {
  for (const f of [...e.target.files].slice(0, slots.length)) {
    const im = new Image();
    im.src = URL.createObjectURL(f);
    try {
      await im.decode();
      put({ still: im, frames: [] });
    } catch (_) {
      $("msg").textContent = "Format foto ini tidak bisa dibuka. Coba JPG atau PNG.";
    }
  }
  e.target.value = "";
};

function grab(max) {
  const v = $("vid");
  const vw = v.videoWidth, vh = v.videoHeight;
  if (!vw || !vh) return null;
  // Crop exactly like the 3:4 portrait preview so the saved image matches the guide.
  const target = 3 / 4;
  let sx = 0, sy = 0, sw = vw, sh = vh;
  if (vw / vh > target) {
    sw = vh * target;
    sx = (vw - sw) / 2;
  } else {
    sh = vw / target;
    sy = (vh - sh) / 2;
  }
  const scale = Math.min(1, max / Math.max(sw, sh));
  const c = document.createElement("canvas");
  c.width = Math.round(sw * scale);
  c.height = Math.round(sh * scale);
  const g = c.getContext("2d");
  if (facing === "user") {
    g.translate(c.width, 0);
    g.scale(-1, 1);
  }
  g.drawImage(v, sx, sy, sw, sh, 0, 0, c.width, c.height);
  return c;
}

setInterval(() => {
  if (stream && $("live").checked && $("vid").videoWidth) {
    ring.push(grab(480));
    if (ring.length > 20) ring.shift();
  }
}, 100);
// Kamera tampil sebagai bubble/modal terpisah agar area editor tidak terdorong panjang.
const camModal = document.createElement("div");
camModal.id = "cameraModal";
camModal.hidden = true;
camModal.innerHTML = `<div class="camera-dialog" role="dialog" aria-modal="true" aria-label="Kamera photobox"><div id="camBox"></div><div id="camControls"></div></div>`;
document.body.append(camModal);
const originalVideo = $("vid");
// Move the existing camera controls into the popup, then place the video in its guide frame.
const camControls = camModal.querySelector("#camControls");
[...$("cam").childNodes].forEach((node) => { if (node !== originalVideo) camControls.append(node); });
camModal.querySelector("#camBox").prepend(originalVideo);
$("cam").remove();
$("native").onchange = $("file").onchange;
function showCameraModal() {
  camModal.hidden = false;
  document.body.classList.add("camera-open");
  $("open").hidden = true;
}
function hideCameraModal(stop = true) {
  if (stop) {
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    ring = [];
  }
  camModal.hidden = true;
  document.body.classList.remove("camera-open");
  $("open").hidden = false;
}
$("open").onclick = async () => {
  $("msg").textContent = "Meminta izin kamera...";
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1600 } },
    });
    $("vid").srcObject = stream;
    await $("vid").play();
    showCameraModal();
    $("msg").textContent = "Kamera aktif. Tekan \"Mulai sesi 9 foto\" untuk mulai.";
  } catch (e) {
    $("native").hidden = false;
    $("msg").textContent = e.name === "NotFoundError"
      ? "Kamera tidak ditemukan di perangkat ini."
      : "Kamera belum diizinkan. Izinkan akses kamera atau gunakan tombol galeri HP (" + e.name + ").";
  }
};
$("close").onclick = () => hideCameraModal(true);
camModal.addEventListener("click", (e) => { if (e.target === camModal) hideCameraModal(true); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !camModal.hidden) hideCameraModal(true); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function capture() {
  for (let t = +$("timer").value; t > 0; t--) {
    $("count").textContent = t;
    $("msg").textContent = "Siap... " + t;
    await wait(1000);
  }
  $("count").textContent = "";
  if (!stream || !$("vid").videoWidth) return null;
  const still = grab(1280),
    live = $("live").checked;
  if (live) {
    $("msg").textContent = "Tahan pose...";
    await wait(1000);
  }
  $("msg").textContent = "Cekrek!";
  return { still, frames: live ? ring.slice(-14) : [] };
}
let shots = [],
  left = 3,
  armed = false;
const tray = document.createElement("div");
tray.id = "tray";
$("cv").after(tray);
let sure = 0;
$("exit").onclick = () => {
  const b = $("exit");
  if (Date.now() - sure > 4000) {
    sure = Date.now();
    b.textContent = "Klik lagi untuk keluar (foto terhapus)";
    setTimeout(() => (b.textContent = "🚪 Keluar"), 4000);
    return;
  }
  sure = 0;
  b.textContent = "🚪 Keluar";
  $("close").click();
  photos = [];
  shots = [];
  stickers = [];
  cur = null;
  sel = 0;
  armed = false;
  left = 3;
  renderTray();
  $("cap").value = "NAMA KAMU";
  $("shot").textContent = "";
  $("out").replaceChildren();
  $("welcome").hidden = false;
  window.scrollTo(0, 0);
};
const nm = document.createElement("label");
nm.id = "nm";
nm.append("✏️ Nama di frame: ", $("cap"));
$("cv").after(nm);
$("cap").onfocus = (e) => e.target.select();
cv.addEventListener("click", (e) => {
  if (!cur && pos(e)[1] > cv.height - 150) $("cap").focus();
});
function renderTray() {
  tray.innerHTML = shots.length ? `<p>Seret foto ke frame. Sisa ulang: <b>${left}</b></p>` : "";
  shots.forEach((p, k) => {
    const d = document.createElement("div"),
      t = document.createElement("canvas"),
      b = document.createElement("button"),
      s = p.still,
      r = Math.max(160 / s.width, 120 / s.height);
    t.width = 160;
    t.height = 120;
    t.getContext("2d").drawImage(
      s,
      (160 - s.width * r) / 2,
      (120 - s.height * r) / 2,
      s.width * r,
      s.height * r,
    );
    b.textContent = "↻ Ulang";
    b.disabled = !left;
    b.onclick = () => retake(k);
    const trash = document.createElement("button");
    trash.type = "button";
    trash.className = "mini-trash";
    trash.textContent = "🗑️";
    trash.setAttribute("aria-label", `Hapus foto ${k + 1}`);
    trash.onclick = () => {
      const removed = shots.splice(k, 1)[0];
      photos = photos.map((photo) => photo === removed ? null : photo);
      if (sel >= photos.length) sel = Math.max(0, photos.length - 1);
      draw(); renderTray();
      $("msg").textContent = "Foto dibuang ke tong sampah.";
    };
    dragShot(t, k);
    d.append(t, b, trash);
    tray.append(d);
  });
}
function dragShot(t, k) {
  let g = null, x0, y0, px, py, moved, raf, before;
  // Slot di bawah jari/kursor, atau -1 kalau di luar kanvas.
  const slotAt = () => {
    const [mx, my] = pos({ clientX: px, clientY: py });
    return slots.findIndex(([a, b, w, h]) => mx > a && mx < a + w && my > b && my < b + h);
  };
  // Sorot slot tujuan selama foto ditarik.
  const hover = () => {
    const i = slotAt(),
      next = i >= 0 ? i : before;
    if (next !== sel) {
      sel = next;
      draw();
    }
  };
  // Gulir halaman otomatis saat foto dibawa ke tepi atas/bawah layar.
  const autoScroll = () => {
    if (moved) {
      const edge = 90,
        dy = py < edge ? -Math.ceil((edge - py) / 5) : py > innerHeight - edge ? Math.ceil((py - innerHeight + edge) / 5) : 0;
      if (dy) {
        window.scrollBy({ top: dy, behavior: "instant" });
        hover();
      }
    }
    raf = requestAnimationFrame(autoScroll);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    g.remove();
    g = null;
  };
  t.onpointerdown = (e) => {
    if (g || e.button > 0) return;
    e.preventDefault();
    x0 = px = e.clientX;
    y0 = py = e.clientY;
    moved = false;
    before = sel;
    t.setPointerCapture(e.pointerId);
    g = document.createElement("img");
    g.src = t.toDataURL();
    g.style.cssText =
      "position:fixed;width:110px;pointer-events:none;z-index:10001;opacity:.85;display:none";
    document.body.append(g);
    raf = requestAnimationFrame(autoScroll);
  };
  t.onpointermove = (e) => {
    if (!g) return;
    px = e.clientX;
    py = e.clientY;
    if (!moved && Math.hypot(px - x0, py - y0) < 8) return;
    moved = true;
    g.style.display = "block";
    g.style.left = px - 55 + "px";
    g.style.top = py - 40 + "px";
    hover();
  };
  t.onpointerup = (e) => {
    if (!g) return;
    px = e.clientX;
    py = e.clientY;
    stop();
    if (!moved) return put(shots[k]);
    const i = slotAt();
    if (i >= 0) {
      photos[i] = shots[k];
      sel = i;
    } else sel = before;
    draw();
  };
  t.onpointercancel = () => {
    if (!g) return;
    stop();
    sel = before;
    draw();
  };
}
$("snap").onclick = async () => {
  if (busy) return;
  if (!stream) return;
  if (shots.length === 9 && !armed) {
    armed = true;
    $("msg").textContent = "Klik sekali lagi untuk sesi baru. 9 foto lama akan dihapus.";
    return;
  }
  busy = true;
  armed = false;
  shots = [];
  left = 3;
  photos = [];
  sel = 0;
  lay = "Strip 4";
  chips(
    "layouts",
    Object.keys(L),
    () => lay,
    (v) => {
      lay = v;
      sel = 0;
    },
  );
  draw();
  renderTray();
  for (let i = 0; i < 9 && stream; i++) {
    $("shot").textContent = `Foto ${i + 1}/9`;
    const p = await capture();
    if (!p) break;
    shots.push(p);
    renderTray();
    await wait(700);
  }
  busy = false;
  $("msg").textContent =
    shots.length === 9 ? "Sesi selesai! Seret fotomu ke frame." : "Sesi terhenti.";
};
async function retake(k) {
  if (busy || !left) return;
  busy = true;
  // Tray hanya bisa diakses saat kamera tertutup, jadi buka kamera otomatis untuk ulang foto.
  const reopened = !stream;
  if (reopened) {
    await $("open").onclick();
    if (!stream) {
      busy = false;
      return;
    }
    await wait(600);
  }
  $("shot").textContent = `Ulang foto ${k + 1}`;
  const p = await capture();
  if (p) {
    const old = shots[k];
    shots[k] = p;
    photos.forEach((q, i) => {
      if (q === old) photos[i] = p;
    });
    left--;
    renderTray();
    draw();
  }
  busy = false;
  if (reopened) hideCameraModal(true);
}

async function save(blob, name) {
  const d = await window.claude?.use?.("downloads");
  if (d) {
    try {
      await d.save({ filename: name, data: blob });
      $("msg").textContent = "Tersimpan.";
    } catch (_) {
      $("msg").textContent = "Penyimpanan dibatalkan atau gagal.";
    }
  } else {
    const u = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = u;
    a.download = name;
    a.click();
    const m = document.createElement(name.endsWith("png") ? "img" : "video");
    m.src = u;
    m.controls = true;
    m.style.maxWidth = "100%";
    $("out").replaceChildren(m);
    $("msg").textContent = "Tekan lama atau klik kanan hasil di bawah untuk menyimpan.";
  }
}
$("png").onclick = () => {
  exporting = true;
  draw();
  cv.toBlob((b) => save(b, "cekrek.png"));
  exporting = false;
};
$("mov").onclick = () => {
  if (!photos.some((p) => p?.frames.length))
    return ($("msg").textContent = "Ambil minimal satu live photo dari kamera dulu.");
  if (!window.MediaRecorder || !cv.captureStream)
    return ($("msg").textContent = "Browser ini belum bisa merekam video.");
  const type = MediaRecorder.isTypeSupported("video/mp4") ? "video/mp4" : "video/webm",
    rec = new MediaRecorder(cv.captureStream(10), { mimeType: type }),
    parts = [];
  exporting = true;
  tick = 0;
  $("msg").textContent = "Membuat video...";
  rec.ondataavailable = (e) => parts.push(e.data);
  rec.onstop = () => {
    exporting = false;
    save(new Blob(parts, { type }), "cekrek-live." + type.split("/")[1]);
  };
  rec.start();
  setTimeout(() => rec.stop(), 4000);
};
/* ===== 2. Hiasan lama layar awal (disembunyikan CSS) ===== */
const ic = (b) =>
  `<svg viewBox="0 0 40 40" width="42" stroke="#2b2b33" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
document
  .querySelector(".wbtns")
  .insertAdjacentHTML(
    "beforebegin",
    `<div class="hang"></div><b class="burst">STARTER<br>PACK!</b><h2 class="title">CEKREK!</h2><div class="pack"><div class="bl fig"><svg viewBox="0 0 120 192" width="100%" style="max-height:210px" stroke="#2b2b33" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-label="Maskot kamera"><path d="M22 82Q4 100 12 124M98 82q18 18 10 42" fill="none" stroke-width="7"/><path fill="#4a7fd0" d="M37 122h19v50H37zM64 122h19v50H64z"/><path fill="#d7362b" d="M28 172h30v14H28zM62 172h30v14H62z"/><rect x="20" y="44" width="80" height="80" rx="22" fill="#ffd23f"/><path fill="#2fa7a0" d="M34 44q26-36 52 0z"/><circle cx="60" cy="86" r="27" fill="#fff"/><path fill="none" d="M51 78v7M69 78v7M48 95q12 13 24 0"/></svg></div><div class="acc"><div class="bl"><span class="lbl">BEKAL</span>${ic('<path fill="#c98b52" d="M9 12h22l-3 24H12z"/><path fill="#fff" d="M7 7h26v6H7z"/>')}${ic('<path fill="#e5484d" d="M20 36C2 22 6 8 20 12c14-4 18 10 0 24z"/><path fill="#5a8f4a" d="M12 10l8-6 8 6-8 4z"/>')}</div><div class="bl"><span class="lbl">ALAT</span>${ic('<path fill="#5a8f4a" d="M10 10h20v26H10z"/><path fill="#ddd" d="M15 4h10v6H15z"/>')}${ic('<path fill="none" stroke-width="4" d="M8 28v-8a12 12 0 0124 0v8"/><path fill="#2f4b9a" d="M4 24h9v13H4zM27 24h9v13h-9z"/>')}</div></div></div>`,
  );
document.querySelector(".wcard").insertAdjacentHTML("beforeend", '<div class="code"></div>');
/* ===== 3. Ilustrasi layar selamat datang ===== */
document.querySelector(".wbtns").insertAdjacentHTML(
  "beforebegin",
  `<svg viewBox="0 0 400 540" width="100%" style="max-height:64vh;overflow:visible" role="img" aria-label="Kartu ID Cekrek Photobox" stroke="#25304f" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" font-family="Fredoka">
<filter id="wb" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence baseFrequency=".035" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>
<g filter="url(#wb)" opacity=".55" fill="#a9cbf0" stroke="#6f9bd6"><path d="M292 60h84v92h-84zM284 38h100v24H284z"/><path fill="#fff" d="M304 78h34v74h-34zM348 80h18v60h-18z"/><path d="M262 40l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM386 8l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/></g>
<g class="swing"><g filter="url(#wb)"><path id="ly" d="M100-600Q130 0 196 140" fill="none" stroke="#3d4254" stroke-width="26"/><path d="M300-600Q272 0 206 140" fill="none" stroke="#3d4254" stroke-width="26"/>
<rect x="32" y="182" width="338" height="248" rx="24" fill="#fff"/><rect x="48" y="222" width="306" height="192" rx="6" fill="#4a90d9"/><path d="M60 232q120-14 280 6-90 8-280 40z" fill="#fff" opacity=".18" stroke="none"/>
<circle cx="201" cy="146" r="13" fill="none" stroke="#8d94a6" stroke-width="7"/><rect x="170" y="196" width="62" height="13" rx="6" fill="#e7ebf3"/><rect x="192" y="156" width="18" height="48" rx="7" fill="#b9bfcc"/>
<rect x="62" y="244" width="116" height="146" fill="#fff"/><image x="66" y="248" width="108" height="138" href="${ASET[0]}"/>
<path d="M334 270l36 104" stroke="#ffd23f" stroke-width="9"/><path fill="#ffe27a" d="M330 236l9 19 21 3-16 14 4 21-18-10-19 10 4-21-15-14 21-3z"/></g>
<g stroke="none" fill="#fff" text-anchor="middle"><text x="264" y="276" font-family="Caveat" font-size="40" font-weight="700">Cekrek</text><text x="264" y="302" font-size="19">Photo Company</text><text x="262" y="358" font-size="21" font-weight="600">NAMA KAMU</text><text x="262" y="382" font-size="13">anggota baru</text></g></g>
<g stroke="none" fill="#1f3f9a" font-family="Caveat" font-size="23" font-weight="700" transform="rotate(-8 80 100)"><text x="20" y="92">deg-degan tapi</text><text x="36" y="118">siap bergaya!</text></g><path filter="url(#wb)" fill="none" stroke="#1f3f9a" d="M34 126Q4 156 34 184m-14-4 14 4-1-15"/>
<g transform="rotate(-7 110 460)" font-family="Luckiest Guy" font-size="42" fill="#ffc93c" stroke="#fff" stroke-width="11" paint-order="stroke" style="filter:drop-shadow(2px 3px 0 #25304f)"><text x="26" y="440">PHOTO</text><text x="72" y="478">BOOTH</text><text x="54" y="516">CREW 📸</text></g>
</svg>`,
);
/* ===== 4. Header halaman editor ===== */
document.querySelector("header").innerHTML =
  "<div>" + document.querySelector(".wcard>svg").outerHTML + "</div>";
/* ===== 5. Stiker dari gambar ===== */
[ASET[1], ASET[2], ASET[3], ASET[4], ASET[5], ASET[6]].reverse().forEach((u) => {
  const img = new Image();
  img.src = u;
  const b = document.createElement("button");
  b.className = "st";
  b.setAttribute("aria-label", "Stiker gambar");
  const v = img.cloneNode();
  v.alt = "";
  v.style.cssText = "width:56px;height:56px;object-fit:contain;display:block";
  b.append(v);
  b.onclick = () => {
    cur = { t: "", img, x: cv.width / 2, y: cv.height / 2, s: +$("size").value, r: 0 };
    stickers.push(cur);
    $("rot").value = 0;
    draw();
  };
  $("stickers").prepend(b);
});
/* ===== 6. Stiker gambar tangan ===== */
{
  const c = (a, b, r, f) => `<circle cx='${a}' cy='${b}' r='${r}' fill='${f}'/>`,
    p = (d, f = "none") => `<path d='${d}' fill='${f}'/>`,
    ink = "#2a2438";
  const eyes = c(39, 55, 3.5, ink) + c(61, 55, 3.5, ink),
    blush = `<g stroke='none' opacity='.6'>${c(30, 64, 6, "#ff7b8a") + c(70, 64, 6, "#ff7b8a")}</g>`,
    smile = p("M43 65q7 7 14 0"),
    wink = c(39, 55, 3.5, ink) + p("M55 56q6-7 12 0"),
    sleepy = p("M33 55h12M55 55h12");
  const face = (hair, top, e, m, skin = "#ffd9bd") =>
    c(17, 58, 8, skin) +
    c(83, 58, 8, skin) +
    `<ellipse cx='50' cy='55' rx='34' ry='32' fill='${skin}'/>` +
    p(top, hair) +
    e +
    m +
    blush;
  const cat = (f) =>
    p("M20 45L18 14l22 15h20l22-15-2 31q10 40-30 42T20 45z", f) +
    eyes +
    p("M44 63q3 5 6 0q3 5 6 0") +
    p("M8 56h16M9 68l15-4M92 56H76M91 68l-15-4");
  const S = [
    face("#3b2a24", "M16 52Q12 12 52 16t34 38Q66 44 60 30 46 48 16 52z", eyes, smile),
    face(
      "#1f1b2e",
      "M15 55Q10 10 50 13q42 0 36 44l-12-18-8 8-7-10-12 9-10-7-10 10z",
      wink,
      p("M42 64q8 12 16 0z", "#c2485a"),
    ),
    face(
      "#e2664f",
      "M17 46l2-22 10 6 4-18 12 10 9-14 7 15 15-6-2 14 10 6-4 12Q50 30 17 46z",
      sleepy,
      `<ellipse cx='50' cy='71' rx='7' ry='10' fill='#a83c55'/>`,
    ),
    face(
      "#6b4330",
      "M14 66Q6 14 50 14t36 52l-10-4V42Q52 46 40 32 34 44 24 44v18z",
      eyes,
      p("M44 68h12"),
    ) + p("M18 30Q20 2 58 6t24 26Q50 18 18 30z", "#a08a74"),
    cat("#b9b4bd") + p("M42 30l3 10M50 29v11M58 30l-3 10"),
    cat("#ffb44c") + p("M24 80Q4 100 16 66M76 80q20 20 8-14", "#e5484d"),
    cat("#fff") + blush,
    p("M12 52q14-34 46-28 18 4 22 16l14-12v44L80 62Q64 90 34 80 14 72 12 52z", "#f2a541") +
      c(30, 48, 4, ink) +
      p("M46 40q10 14 0 28M60 42q9 12 0 24M84 40l8-4M84 60l8 6"),
    p("M8 56q4-34 42-30t30 30q10-6 6-24l14 8-10 6q4 34-36 38T8 56z", "#4a90d9") +
      p("M10 62q28 6 52-2-8 24-28 22T10 62z", "#fff") +
      c(28, 50, 3.5, ink) +
      p("M38 24q-6-14-16-10m16 10q4-16 16-12"),
    p("M26 58q-20 6-14 24t30 12q20-6 16-22l-6-10z", "#d7362b") +
      p("M42 58L74 12l10 8-32 46z", "#e0a458") +
      p("M72 12l8-10 16 12-10 8z", "#8a5a3b") +
      c(34, 76, 10, "#fff") +
      p("M32 80l48-66M40 84l46-66"),
    `<rect x='8' y='22' width='84' height='56' rx='9' fill='#2fa7a0'/><rect x='18' y='30' width='64' height='28' rx='5' fill='#fdf6e3'/>` +
      c(33, 44, 8, "#fff") +
      c(67, 44, 8, "#fff") +
      p("M41 44h18M26 78l8-14h32l8 14", "#1f7d78"),
    `<rect x='24' y='6' width='52' height='88' rx='12' fill='#b8c4dd'/><rect x='32' y='14' width='36' height='28' rx='4' fill='#fff1a8'/>` +
      c(50, 68, 18, "#fff") +
      c(50, 68, 6, "#b8c4dd") +
      p("M46 34V22l12-3v12") +
      c(43, 34, 4, ink) +
      c(55, 31, 4, ink),
    p("M18 40h56l-7 50H25z", "#f7e1c4") +
      p("M22 62h48l-4 28H26z", "#c98b52") +
      c(34, 78, 4, ink) +
      c(47, 82, 4, ink) +
      c(59, 77, 4, ink) +
      p("M14 30h64v10H14z", "#ff8fb1") +
      p("M52 30L64 4"),
    p("M50 92Q8 66 16 38q10-22 34-8 24-14 34 8 8 28-34 54z", "#e5484d") +
      p("M28 28l16-4 6-14 6 14 16 4-22 8z", "#5a9a4a") +
      p("M34 48v3M50 56v3M66 48v3M42 70v3M60 70v3"),
    p("M12 52Q14 10 50 10t38 42q-38 10-76 0z", "#c9713d") +
      p("M34 56h32l4 32q-20 8-40 0z", "#fbeed8") +
      c(32, 32, 7, "#fbeed8") +
      c(62, 26, 9, "#fbeed8") +
      c(43, 72, 3, ink) +
      c(57, 72, 3, ink),
    p("M20 92V46Q22 10 50 10t30 36v46l-10-8-10 8-10-8-10 8-10-8z", "#fff") +
      eyes +
      `<ellipse cx='50' cy='68' rx='5' ry='7' fill='${ink}'/>` +
      blush,
    c(28, 24, 13, "#8fbf5a") +
      c(72, 24, 13, "#8fbf5a") +
      `<ellipse cx='50' cy='58' rx='40' ry='32' fill='#8fbf5a'/>` +
      c(28, 24, 4, ink) +
      c(72, 24, 4, ink) +
      p("M30 62q20 18 40 0") +
      blush,
    p("M50 4l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 36l31-4z", "#ffd23f") + eyes + smile,
    p("M58 4L18 56h24L34 96l48-58H56z", "#ffd23f"),
    p("M6 20h88v48H52L30 88l4-20H6z", "#fff") +
      `<text x='50' y='52' text-anchor='middle' font-size='22' font-weight='bold' font-family='Comic Sans MS,cursive' fill='${ink}' stroke='none'>cekrek!</text>`,
    p("M50 50C10 20 2 40 16 52 2 64 18 82 50 54c32 28 48 10 34-2 14-12 6-32-34-2z", "#ff8fb1") +
      p("M46 56L30 92l12-4 8 10 4-42m0 0l16 36-12-4", "#ff8fb1") +
      c(50, 52, 8, "#e0607f"),
    face(
      "#c9772f",
      "M14 52a12 12 0 018-20 14 14 0 0118-18 14 14 0 0124 2 13 13 0 0116 18 11 11 0 016 18Q62 40 50 44 28 38 14 52z",
      eyes,
      p("M42 66q8 9 16 0z", "#c2485a"),
    ),
    c(12, 36, 13, "#5a3a2a") +
      c(88, 36, 13, "#5a3a2a") +
      face("#5a3a2a", "M16 52Q14 14 50 15t34 37Q64 46 50 28 38 48 16 52z", wink, smile),
    face("#222", "M16 46Q20 8 52 14t32 34L60 32z", eyes, smile) +
      c(39, 55, 10, "none") +
      c(61, 55, 10, "none") +
      p("M49 55h2"),
    face("#6b4330", "M18 46l-2 16 8-8V42z", sleepy, p("M44 69q6-6 12 0")) +
      p("M14 40Q18 8 52 10t34 30z", "#4a7fd0") +
      p("M60 40h36q-4 10-26 6z", "#4a7fd0"),
    p("M22 30Q2 30 8 64q10 10 18-8zM78 30q20 0 14 34-10 10-18-8z", "#8a5a3b") +
      c(50, 54, 33, "#e8b87a") +
      eyes +
      p("M44 64q6-4 12 0l-6 7z", ink) +
      p("M46 74q4 14 10 0", "#ff7b8a"),
    c(22, 26, 13, "#a9714b") +
      c(78, 26, 13, "#a9714b") +
      c(50, 55, 36, "#a9714b") +
      c(50, 69, 14, "#f1d9b8") +
      eyes +
      c(50, 64, 4, ink) +
      blush,
    p("M34 44Q20 2 34 4t12 36M66 44Q80 2 66 4T54 40", "#fff") +
      c(50, 64, 30, "#fff") +
      eyes +
      smile +
      blush,
    c(50, 56, 36, "#ffe066") +
      eyes +
      p("M42 62h16l-8 10z", "#f5932f") +
      p("M44 20q2-14 8 0 8-12 6 2") +
      blush,
    p("M50 8q34 0 34 50T50 94 16 58 50 8z", "#2f3a5a") +
      p("M50 32q12-14 22 4t-4 44q-18 12-36 0-14-26-4-44t22-4z", "#fff") +
      eyes +
      p("M43 63h14l-7 8z", "#f5932f"),
    p(
      "M16 56Q14 10 50 10t34 46q14 30 0 28t-8-10q0 22-12 16t-4-14q-2 24-12 16t0-16q-8 22-18 12t0-20q-6 18-16 10t2-22z",
      "#ff8a80",
    ) +
      eyes +
      smile,
    p("M24 76Q2 74 10 56q4-12 18-10 2-24 28-22t26 24q18-2 16 16t-24 16z", "#cfe8ff") +
      eyes +
      smile +
      blush,
    p("M50 6v12M50 82v12M6 50h12M82 50h12M19 19l9 9M72 72l9 9M81 19l-9 9M28 72l-9 9") +
      c(50, 54, 28, "#ffc93c") +
      eyes +
      smile,
    p("M64 8Q20 14 22 54t58 38Q40 100 18 74V28Q34 10 64 8z", "#ffe27a") +
      p("M28 50q6 7 12 0M30 68q5 5 10 1"),
    [
      [50, 20],
      [79, 37],
      [79, 69],
      [50, 85],
      [21, 69],
      [21, 37],
    ]
      .map(([a, b]) => c(a, b, 17, "#fff"))
      .join("") +
      c(50, 53, 22, "#ffd23f") +
      eyes +
      smile,
    p("M34 62Q40 24 72 10M68 62Q64 30 72 10") +
      c(32, 72, 20, "#d7263d") +
      c(70, 72, 20, "#d7263d") +
      p("M72 10q22-4 20 16-18 4-20-16z", "#5a9a4a"),
    p("M6 34h88q-6 56-44 56T6 34z", "#5a9a4a") +
      p("M14 34h72q-6 46-36 46T14 34z", "#ff6b6b") +
      p("M34 46v5M50 56v5M66 46v5M42 66v4M60 66v4"),
    c(50, 50, 40, "#d99a5b") +
      c(50, 48, 32, "#ff9ec4") +
      c(50, 50, 11, "#fff") +
      p("M30 34l6 4M62 28l4 8M72 56l8 2M30 64l8-3M54 72l2 7"),
    p("M32 52h36L50 96z", "#d99a5b") +
      c(50, 42, 23, "#ffc2d4") +
      c(50, 22, 16, "#bfe0a8") +
      c(50, 8, 6, "#e5484d"),
    p("M50 10q10 0 28 36t10 44H12q-8-8 10-44t28-36z", "#fff") +
      p("M34 70h32v20H34z", "#2f3a2f") +
      eyes +
      smile,
    p("M8 30h24l8-12h22l8 12h22v56H8z", "#ffd23f") + c(50, 57, 20, "#fff") + c(50, 57, 9, ink),
    p("M16 62V48Q18 12 50 12t34 36v14") + p("M8 56h20v34H8zM72 56h20v34H72z", "#e5484d"),
    p("M12 80L8 28l24 22 18-36 18 36 24-22-4 52z", "#ffc93c") + c(50, 64, 7, "#e5484d"),
    p("M50 4q28 24 18 68H32Q22 28 50 4z", "#fff") +
      c(50, 36, 10, "#8fd0ff") +
      p("M32 52L14 80h20zM68 52l18 28H66z", "#e5484d") +
      p("M40 74q10 30 20 0z", "#ffb02e"),
    c(50, 50, 30, "#b48cff") + p("M22 58Q-4 76 14 76t46-14 34-30-18-2") + eyes,
    p("M50 74q-14 10 0 16t-4 8") + c(50, 40, 33, "#ff6b6b") + p("M45 73h10l-5-6z", "#ff6b6b"),
    p("M50 92C-24 46 22-4 50 30 78-4 124 46 50 92z", "#ff6b8b") + eyes + smile,
  ];
  S.reverse().forEach((body) => {
    const img = new Image();
    img.src =
      "data:image/svg+xml," +
      encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='-12 -12 124 124'><filter id='f' x='-20%' y='-20%' width='140%' height='140%'><feTurbulence baseFrequency='.06' numOctaves='2'/><feDisplacementMap in='SourceGraphic' scale='2.5' result='d'/><feMorphology in='d' operator='dilate' radius='5'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 20 0'/><feDropShadow dx='1' dy='2' stdDeviation='1.5' flood-opacity='.35' result='w'/><feMerge><feMergeNode in='w'/><feMergeNode in='d'/></feMerge></filter><g filter='url(#f)' stroke='${ink}' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'>${body}</g></svg>`,
      );
    const b = document.createElement("button"),
      v = img.cloneNode();
    b.className = "st";
    b.setAttribute("aria-label", "Stiker gambar");
    v.alt = "";
    v.style.cssText = "width:56px;height:56px;display:block";
    b.append(v);
    b.onclick = () => {
      cur = { t: "", img, x: cv.width / 2, y: cv.height / 2, s: +$("size").value, r: 0 };
      stickers.push(cur);
      $("rot").value = 0;
      draw();
    };
    $("stickers").prepend(b);
  });
}
/* ===== 7. Frame pixel ===== */
{
  const PF = "Press Start 2P";
  document.fonts.load(`30px '${PF}'`);
  const block = (a, b, s, pal) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        box(
          a + (i * s) / 4,
          b + (j * s) / 4,
          s / 4 + 1,
          s / 4 + 1,
          pal[Math.abs(((a * 3 + b * 7) / s) | (0 + i * 5 + j * 11 + i * j * 3)) % pal.length],
        );
  };
  const fill = (W, y0, H, s, pal) => {
    for (let b = y0; b < H; b += s) for (let a = 0; a < W; a += s) block(a, b, s, pal);
  };
  const heart = (a, b, u, c) =>
    ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"].forEach((r, j) =>
      [...r].forEach((v, i) => {
        if (+v) box(a + i * u, b + j * u, u, u, c);
      }),
    );
  const title = (v, a, b, s, c) => {
    t(v, a + 4, b + 4, s, "#00000088", PF);
    t(v, a, b, s, c, PF);
  };
  const DIRT = ["#8a5a35", "#7a4c2b", "#96653d", "#8a5a35", "#6b4226"],
    GRASS = ["#5fae3f", "#52993a", "#6cc04a", "#5fae3f"],
    STONE = ["#8b8b8b", "#7d7d7d", "#959595", "#8b8b8b", "#737373"],
    PLANK = ["#b88a52", "#ad7f4a", "#c29560", "#b88a52"];
  Object.assign(TP, {
    "Pixel Dunia": [
      600,
      1600,
      "#86ccf4",
      "#3b2616",
      col(3, 170, 360, 30, 60, 480),
      () => {
        title("DUNIA FOTO", 300, 90, 36, "#fff");
        title(D(), 300, 1550, 18, "#ffe27a");
      },
      [300, 1470, 30, "#fff", PF, 520],
      () => {
        [
          [30, 30],
          [450, 120],
          [20, 560],
          [520, 900],
        ].forEach(([a, b]) => {
          box(a, b, 90, 30, "#fff");
          box(a + 22, b - 20, 46, 20, "#fff");
        });
        fill(600, 1340, 1600, 60, DIRT);
        for (let a = 0; a < 600; a += 60) {
          block(a, 1340, 60, GRASS);
          box(a, 1400, 30, 14, "#5fae3f");
        }
      },
    ],
    "Pixel Gua": [
      600,
      1800,
      "#888",
      "#222",
      col(4, 150, 350, 30, 60, 480),
      () => {
        title("TAMBANG", 300, 60, 34, "#fff");
        title("KENANGAN", 300, 108, 26, "#7ff0ea");
        title(D(), 300, 1765, 16, "#ddd");
      },
      [300, 1710, 30, "#ffe27a", PF, 520],
      () => {
        fill(600, 0, 1800, 60, STONE);
        [
          [0, 240, "#54e0d8"],
          [552, 520, "#ffd23f"],
          [6, 900, "#e5484d"],
          [552, 1260, "#54e0d8"],
          [10, 1620, "#ffd23f"],
          [540, 1700, "#4fd36a"],
          [540, 40, "#e5484d"],
        ].forEach(([a, b, c]) =>
          [
            [6, 6],
            [30, 18],
            [14, 36],
          ].forEach(([i, j]) => box(a + i, b + j, 14, 14, c)),
        );
      },
    ],
    "Pixel Rakit 9": [
      900,
      1150,
      "#b88a52",
      "#4a2f16",
      Array.from({ length: 9 }, (_, i) => [
        75 + (i % 3) * 260,
        190 + Math.floor(i / 3) * 260,
        230,
        230,
      ]),
      () => {
        title("MEJA KENANGAN", 450, 95, 36, "#fff");
      },
      [450, 1040, 32, "#fff", PF, 780],
      () => {
        fill(900, 0, 1150, 75, PLANK);
        for (let b = 0; b < 1150; b += 75) box(0, b, 900, 6, "#8a6136");
        box(50, 165, 800, 800, "#6b4a28");
      },
    ],
    "Pixel Arcade": [
      900,
      1150,
      "#171433",
      "#59f3ff",
      [
        [60, 210, 370, 340],
        [470, 210, 370, 340],
        [60, 590, 370, 340],
        [470, 590, 370, 340],
      ],
      () => {
        title("PLAYER 1", 450, 110, 44, "#ffd23f");
        [0, 1, 2].forEach((i) => heart(60 + i * 62, 50, 7, "#ff4d6d"));
        title("LEVEL " + new Date().getDate(), 770, 70, 18, "#59f3ff");
        title("HIGH SCORE: BESTIE", 450, 1100, 20, "#7dff8a");
      },
      [450, 1010, 34, "#fff", PF, 800],
      () => {
        for (let i = 0; i < 70; i++)
          box((i * 137) % 900, (i * 211) % 1150, 6, 6, i % 3 ? "#ffffff66" : "#ff4d6d");
      },
    ],
  });
  tplChips();
}
/* ===== 8. Pemutar musik ===== */
{
  const au = new Audio();
  const list = [];
  let n = 0;
  au.preload = "metadata";
  au.volume = 0.6;

  const nameEl = $("mname");
  const sync = () => {
    $("mplay").textContent = au.paused ? "▶" : "⏸";
    $("mbub").classList.toggle("play", !au.paused);
  };

  const load = (i) => {
    if (!list.length) {
      nameEl.textContent = "Belum ada lagu";
      return;
    }
    n = (i + list.length) % list.length;
    au.pause();
    au.src = list[n].url;
    au.load();
    nameEl.textContent = list[n].name;
  };

  const play = async () => {
    if (!list.length) {
      nameEl.textContent = "Pilih lagu dulu ya";
      return;
    }
    try {
      await au.play();
      nameEl.textContent = list[n].name;
    } catch (err) {
      console.error("Gagal memutar musik:", err);
      nameEl.textContent = "Gagal memutar. Coba pilih lagu lain.";
      sync();
    }
  };

  au.addEventListener("play", sync);
  au.addEventListener("pause", sync);
  au.addEventListener("ended", () => {
    if (list.length) {
      load(n + 1);
      play();
    }
  });
  au.addEventListener("error", () => {
    const code = au.error ? au.error.code : 0;
    console.error("Audio gagal dimuat. Kode:", code, "Sumber:", au.currentSrc);
    nameEl.textContent = "File musik tidak ditemukan / format tidak didukung";
    sync();
  });

  $("mbub").onclick = () => {
    const open = $("mbox").hidden;
    $("mbox").hidden = !open;
    $("mbub").setAttribute("aria-expanded", String(open));
  };
  $("mplay").onclick = () => {
    if (au.paused) play();
    else au.pause();
  };
  $("mprev").onclick = () => {
    if (list.length) {
      load(n - 1);
      play();
    }
  };
  $("mnext").onclick = () => {
    if (list.length) {
      load(n + 1);
      play();
    }
  };
  $("mvol").oninput = (e) => {
    au.volume = Number(e.target.value);
  };

  const add = (file) => {
    const name = file.name.replace(/\.[^.]+$/, "");
    if (!list.some((song) => song.name === name)) {
      list.push({ name, url: URL.createObjectURL(file) });
    }
  };

  // Daftar musik bawaan. Gunakan path relatif agar tetap berfungsi di GitHub Pages.
  [
    "Autumn.mp3",
    "drop dead.mp3",
    "FALLEN ANGEL.mp3",
    "Hannah Montana.mp3",
    "MONEYMONEYMONEY.mp3",
    "past life.mp3",
    "SUN KISS.mp3",
  ].forEach((file) => {
    list.push({
      name: file.replace(/\.mp3$/i, ""),
      url: new URL("musik/" + encodeURIComponent(file), document.baseURI).href,
    });
  });

  load(0);
  sync();

  // Lagu pilihan pengguna disimpan di browser (jika IndexedDB tersedia).
  const db = new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) return reject(new Error("IndexedDB tidak tersedia"));
    const request = indexedDB.open("cekrek", 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("songs")) {
        request.result.createObjectStore("songs");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  db.then((database) => {
    const request = database.transaction("songs").objectStore("songs").getAll();
    request.onsuccess = () => {
      request.result.forEach(add);
    };
  }).catch((err) => console.warn("Penyimpanan lagu tambahan tidak tersedia:", err));

  $("mfile").onchange = (event) => {
    const files = [...event.target.files].filter((file) =>
      file.type.startsWith("audio/") || /\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(file.name)
    );
    const firstNewIndex = list.length;
    files.forEach(add);

    db.then((database) => {
      const store = database.transaction("songs", "readwrite").objectStore("songs");
      files.forEach((file) => store.put(file, file.name));
    }).catch((err) => console.warn("Lagu tidak dapat disimpan untuk sesi berikutnya:", err));

    if (list.length > firstNewIndex) {
      load(firstNewIndex);
      play();
    }
    event.target.value = "";
  };
}
/* ===== 9. Animasi ayunan kartu ===== */
document.querySelectorAll("header svg,.wcard>svg").forEach((s) => {
  const g = s.querySelector(".swing");
  if (!g) return;
  const w = document.createElement("div"),
    o = s.cloneNode(false);
  w.className = "stage";
  o.classList.add("sway");
  g.classList.remove("swing");
  s.before(w);
  o.append(g);
  w.append(o, s);
});
/* ===== 10. Animasi tombol layar awal ===== */
document.querySelectorAll("#w-cam,#w-gal").forEach((b) =>
  b.addEventListener(
    "click",
    () => {
      if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
      const r = b.getBoundingClientRect(),
        o = document.createElement("div");
      o.className = "grow";
      o.style.cssText =
        "left:0;top:0;width:100%;height:100%;transform-origin:0 0;will-change:transform,opacity";
      document.body.append(o);
      const from = `translate(${r.left}px,${r.top}px) scale(${r.width / innerWidth},${r.height / innerHeight})`;
      o.animate(
        [
          { transform: from, opacity: 1, easing: "cubic-bezier(.22,1,.36,1)" },
          { transform: "none", opacity: 1, offset: 0.6 },
          { transform: "none", opacity: 0 },
        ],
        { duration: 850, fill: "forwards" },
      ).onfinish = () => o.remove();
    },
    true,
  ),
);
/* ===== 11. Frame Natal dan Tahun Baru ===== */
{
  const YR = new Date().getFullYear() + (new Date().getMonth() > 0 ? 1 : 0),
    PL = "italic:Playfair Display";
  const snow = (W, H) => {
    for (let i = 0; i < H / 9; i++) dot((i * 137) % W, (i * 89) % H, 2 + (i % 4), "#ffffffaa");
  };
  const tree = (a, b, s) => {
    for (let k = 0; k < 3; k++) {
      x.beginPath();
      x.moveTo(a, b - s * (2.1 - k * 0.5));
      x.lineTo(a + s * (0.45 + k * 0.2), b - s * (1.3 - k * 0.55));
      x.lineTo(a - s * (0.45 + k * 0.2), b - s * (1.3 - k * 0.55));
      x.fillStyle = "#1f7a4a";
      x.fill();
    }
    box(a - s * 0.1, b - s * 0.2, s * 0.2, s * 0.2, "#7a4c2b");
    t("★", a, b - s * 2.1, s * 0.45, "#ffd23f", "Fredoka");
  };
  const lamps = (W) => {
    box(0, 24, W, 3, "#2b3a2f");
    for (let a = 20; a < W; a += 50)
      dot(a, 38, 11, ["#ffd23f", "#ff5a5a", "#4fd36a", "#59c8ff"][((a - 20) / 50) % 4]);
  };
  const fire = (a, b, r, c) => {
    for (let i = 0; i < 18; i++) {
      const g = (i * Math.PI) / 9,
        cs = Math.cos(g),
        sn = Math.sin(g);
      x.beginPath();
      x.moveTo(a + cs * r * 0.3, b + sn * r * 0.3);
      x.lineTo(a + cs * r, b + sn * r);
      x.strokeStyle = c;
      x.lineWidth = 4;
      x.stroke();
      dot(a + cs * r * 1.15, b + sn * r * 1.15, 4, c);
    }
    dot(a, b, 7, "#fff");
  };
  Object.assign(TP, {
    "Natal Merah": [
      600,
      1700,
      "#9e1b24",
      "#f6ead2",
      col(3, 190, 400, 40, 60, 480),
      () => {
        lamps(600);
        t("Selamat Natal", 300, 125, 68, "#f6ead2", PL);
        tree(70, 1670, 70);
        tree(530, 1670, 70);
        t(D(), 300, 1660, 20, "#f6ead2");
      },
      [300, 1560, 52, "#ffe9a8", PL, 460],
      () => snow(600, 1700),
    ],
    "Natal Salju": [
      900,
      1200,
      "#123a5c",
      "#fff",
      [
        [60, 200, 380, 400],
        [460, 200, 380, 400],
        [60, 620, 380, 400],
        [460, 620, 380, 400],
      ],
      () => {
        lamps(900);
        t("Merry Christmas", 450, 125, 78, "#fff", PL);
        tree(55, 1180, 62);
        tree(845, 1180, 62);
      },
      [450, 1085, 52, "#ffe9a8", PL, 620],
      () => {
        snow(900, 1200);
        box(0, 1160, 900, 40, "#eef6ff");
      },
    ],
    "Kembang Api": [
      900,
      1300,
      "#0b1030",
      "#f5d98b",
      [
        [60, 330, 780, 520],
        [60, 880, 380, 280],
        [460, 880, 380, 280],
      ],
      () => {
        t("SELAMAT TAHUN BARU", 450, 160, 40, "#fff", "Archivo Black");
        t(String(YR), 450, 265, 120, "#f5d98b", "Playfair Display");
      },
      [450, 1225, 52, "#fff", PL, 780],
      () => {
        [
          [110, 110, 70, "#ff5a7a"],
          [800, 90, 80, "#59f3ff"],
          [790, 260, 48, "#ffd23f"],
          [105, 265, 44, "#7dff8a"],
          [20, 860, 60, "#b48cff"],
          [885, 1200, 70, "#ff9d3f"],
        ].forEach((f) => fire(...f));
      },
    ],
    "Pesta Tahun Baru": [
      600,
      1800,
      "#101010",
      "#d9b45b",
      col(4, 170, 340, 26, 60, 480),
      () => {
        t("HAPPY NEW YEAR", 300, 70, 34, "#d9b45b", "Archivo Black");
        t(String(YR), 300, 135, 56, "#fff", "Playfair Display");
        t(D(), 300, 1760, 18, "#d9b45b");
      },
      [300, 1690, 50, "#fff", PL, 520],
      () => {
        for (let i = 0; i < 140; i++)
          box(
            (i * 97) % 600,
            (i * 173) % 1800,
            6,
            12,
            ["#d9b45b", "#fff", "#ff5a7a", "#59c8ff"][i % 4],
          );
        [
          [50, 90, 36, "#ff5a7a"],
          [550, 95, 36, "#59f3ff"],
          [30, 900, 44, "#ffd23f"],
          [570, 1400, 44, "#7dff8a"],
        ].forEach((f) => fire(...f));
      },
    ],
  });
  tplChips();
}
/* ===== 12. Gambar kembang api ===== */
{
  const cache = {};
  function sky(W, H, bursts) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    let seed = 11;
    const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const glow = (a, b, r, col) => {
      const q = g.createRadialGradient(a, b, 0, a, b, r);
      q.addColorStop(0, col);
      q.addColorStop(1, "transparent");
      g.fillStyle = q;
      g.fillRect(a - r, b - r, r * 2, r * 2);
    };
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#02040b");
    bg.addColorStop(0.65, "#0b1230");
    bg.addColorStop(1, "#2b1b35");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 220; i++) {
      g.fillStyle = `rgba(255,255,255,${R() * 0.6})`;
      g.fillRect(R() * W, R() * H * 0.8, 1.5, 1.5);
    }
    g.globalCompositeOperation = "lighter";
    g.lineCap = "round";
    for (const [cx, cy, r, h] of bursts) {
      for (let i = 0; i < 6; i++)
        glow(cx + (R() - 0.5) * r, cy + (R() - 0.3) * r, r * 0.7, "rgba(120,110,130,.09)");
      glow(cx, cy, r * 1.25, `hsla(${h},100%,55%,.28)`);
      for (let i = 0; i < 260; i++) {
        const a = R() * 6.283,
          z = R() * 2 - 1,
          v = r * Math.sqrt(1 - z * z) * (i % 5 ? 0.9 + R() * 0.15 : R() * 0.6),
          co = Math.cos(a),
          sn = Math.sin(a),
          drop = r * 0.22 * (v / r) ** 2,
          sx = cx + co * v * 0.3,
          sy = cy + sn * v * 0.3,
          ex = cx + co * v,
          ey = cy + sn * v + drop,
          q = g.createLinearGradient(sx, sy, ex, ey);
        q.addColorStop(0, "transparent");
        q.addColorStop(0.7, `hsla(${h},100%,60%,.75)`);
        q.addColorStop(1, `hsla(${h + 25},100%,85%,1)`);
        g.strokeStyle = q;
        g.lineWidth = 0.8 + R() * 1.8;
        g.beginPath();
        g.moveTo(sx, sy);
        g.quadraticCurveTo(cx + co * v * 0.72, cy + sn * v * 0.72, ex, ey);
        g.stroke();
        glow(ex, ey, 3 + R() * 5, `hsla(${h + 30},100%,85%,.9)`);
        if (R() < 0.3) {
          g.fillStyle = "#fff8";
          g.fillRect(ex + (R() - 0.5) * 14, ey + R() * 26, 1.6, 1.6);
        }
      }
      glow(cx, cy, r * 0.22, "rgba(255,245,220,.8)");
    }
    g.globalCompositeOperation = "source-over";
    for (let a = 0; a < W; ) {
      const w = 30 + R() * 50,
        bh = 30 + R() * 80;
      g.fillStyle = "#05060c";
      g.fillRect(a, H - bh, w, bh);
      for (let u = a + 6; u < a + w - 6; u += 10)
        for (let v = H - bh + 8; v < H - 6; v += 13)
          if (R() < 0.3) {
            g.fillStyle = R() < 0.5 ? "#ffd98a" : "#ffb45e";
            g.fillRect(u, v, 3, 5);
          }
      a += w + 2;
    }
    return c;
  }
  const use = (n, b) => {
    const T = TP[n];
    T[7] = () => x.drawImage((cache[n] ||= sky(T[0], T[1], b)), 0, 0);
  };
  const year = String(new Date().getFullYear() + (new Date().getMonth() > 0 ? 1 : 0));
  const lit = (f) => {
    x.shadowColor = "#000";
    x.shadowBlur = 14;
    f();
    x.shadowBlur = 0;
  };
  use("Kembang Api", [
    [120, 150, 200, 42],
    [790, 130, 220, 345],
    [450, 20, 150, 190],
    [20, 820, 170, 280],
    [890, 1010, 190, 130],
  ]);
  TP["Kembang Api"][5] = () =>
    lit(() => {
      t("SELAMAT TAHUN BARU", 450, 160, 40, "#fff", "Archivo Black");
      t(year, 450, 265, 120, "#ffe3a3", "Playfair Display");
    });
  use("Pesta Tahun Baru", [
    [60, 80, 170, 345],
    [545, 110, 180, 42],
    [0, 650, 160, 190],
    [600, 1150, 170, 280],
    [60, 1710, 170, 42],
    [560, 1740, 130, 345],
  ]);
  TP["Pesta Tahun Baru"][5] = () =>
    lit(() => {
      t("HAPPY NEW YEAR", 300, 70, 34, "#ffe3a3", "Archivo Black");
      t(year, 300, 135, 56, "#fff", "Playfair Display");
      t(D(), 300, 1760, 18, "#ffe3a3");
    });
}
/* ===== 13. Ganti kamera dan layar hasil akhir ===== */
let facing = "user";
// Ganti kamera depan / belakang
$("flip").onclick = async () => {
  if (busy || !stream) return;
  const next = facing === "user" ? "environment" : "user";
  stream.getTracks().forEach((t) => t.stop());
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: next, width: { ideal: 1280 } },
    });
    facing = next;
  } catch (e) {
    $("msg").textContent = "Kamera itu tidak bisa dibuka.";
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing } });
    } catch (_) {
      stream = null;
    }
  }
  ring = [];
  $("vid").srcObject = stream;
  $("vid").style.transform = facing === "user" ? "scaleX(-1)" : "none";
  await $("vid").play().catch(() => {});
};
// Layar hasil akhir
const done = document.createElement("button");
done.id = "done";
done.className = "main";
done.textContent = "Lihat hasil";
$("cv").after(done);
done.onclick = () => {
  if (!photos.some(Boolean)) return ($("msg").textContent = "Isi minimal satu foto dulu.");
  exporting = true;
  draw();
  $("rimg").src = cv.toDataURL();
  exporting = false;
  $("rmov").hidden = !photos.some((p) => p?.frames.length);
  $("rmsg").textContent = "";
  $("result").hidden = false;
};
new MutationObserver(() => ($("rmsg").textContent = $("msg").textContent)).observe($("msg"), {
  childList: true,
});
$("rsave").onclick = () => {
  $("png").click();
  if (!window.claude) $("rmsg").textContent = "Foto disimpan ke perangkatmu.";
};
$("rmov").onclick = () => $("mov").click();
$("redit").onclick = () => ($("result").hidden = true);
$("redo").onclick = () => {
  photos = [];
  shots = [];
  stickers = [];
  cur = null;
  sel = 0;
  left = 3;
  armed = false;
  renderTray();
  $("shot").textContent = "";
  $("out").replaceChildren();
  $("result").hidden = true;
  draw();
};

/* Kontrol stiker ditaruh tepat di bawah kanvas, supaya kelihatan sambil melihat hasilnya. */
const stkctl = document.createElement("div");
stkctl.id = "stkctl";
stkctl.hidden = true;
stkctl.append($("size").parentElement, $("rot").parentElement, $("del"));
cv.after(stkctl);
