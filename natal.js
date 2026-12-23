/* ===== Frame Natal (7 desain) ===== */
{
  const L = document.createElement("link");
  L.rel = "stylesheet";
  L.href = "https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap";
  document.head.append(L);
  const GV = "Great Vibes";
  L.onload = () => document.fonts.load(`80px '${GV}'`).then(() => draw());
  let benih = 5;
  const R = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
  const bulat = (g, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); };
  const cahaya = (g, a, b, r, c) => {
    const q = g.createRadialGradient(a, b, 0, a, b, r);
    q.addColorStop(0, c); q.addColorStop(1, "transparent");
    g.fillStyle = q; g.fillRect(a - r, b - r, r * 2, r * 2);
  };
  const latar = (g, W, H, atas, bawah) => {
    const q = g.createLinearGradient(0, 0, 0, H);
    q.addColorStop(0, atas); q.addColorStop(1, bawah);
    g.fillStyle = q; g.fillRect(0, 0, W, H);
  };
  // Ranting pinus: ratusan jarum, gelap dulu lalu terang
  const pinus = (g, x1, y1, x2, y2, len = 60, lengkung = 0) => {
    const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 9);
    for (const [warna, k, p] of [["#0d3320", 14, 1], ["#1d5a34", 10, 0.85], ["#3d8a52", 6, 0.7], ["#8fbf8a", 2, 0.55]])
      for (let i = 0; i <= n; i++) {
        const t = i / n, a = x1 + (x2 - x1) * t, b = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * lengkung;
        for (let j = 0; j < k; j++) {
          const s = R() * 7, l = len * p * (0.4 + R() * 0.6);
          g.strokeStyle = warna; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a, b);
          g.quadraticCurveTo(a + Math.cos(s) * l * 0.5, b + Math.sin(s) * l * 0.4, a + Math.cos(s) * l, b + Math.sin(s) * l * 0.8);
          g.stroke();
        }
      }
  };
  const bola = (g, a, b, r, c, tali = 0) => {
    if (tali) { g.strokeStyle = "#d9b45b"; g.lineWidth = 2; g.beginPath(); g.moveTo(a, b - tali); g.lineTo(a, b - r); g.stroke(); }
    g.save(); g.shadowColor = "#0008"; g.shadowBlur = 14; g.shadowOffsetY = 6;
    const q = g.createRadialGradient(a - r * 0.35, b - r * 0.4, r * 0.05, a, b, r);
    q.addColorStop(0, "#fff"); q.addColorStop(0.18, c); q.addColorStop(0.75, c); q.addColorStop(1, "#1a0805");
    bulat(g, a, b, r, q); g.restore();
    g.fillStyle = "#d9b45b"; g.fillRect(a - r * 0.22, b - r * 1.18, r * 0.44, r * 0.26);
    bulat(g, a - r * 0.4, b - r * 0.4, r * 0.11, "#ffffffdd");
  };
  const lampu = (g, W, y, turun = 30) => {
    g.strokeStyle = "#1c2a1c"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(W / 2, y + turun * 2, W, y); g.stroke();
    for (let a = 25; a < W; a += 48) {
      const t = a / W, b = y + 4 * turun * t * (1 - t) + 9;
      g.globalCompositeOperation = "lighter"; cahaya(g, a, b, 30, "#ffb13c99"); g.globalCompositeOperation = "source-over";
      bulat(g, a, b, 6, "#fff1c4");
    }
  };
  const salju = (g, W, H, n) => { for (let i = 0; i < n; i++) cahaya(g, R() * W, R() * H, 2 + R() ** 3 * 14, "#ffffffdd"); };
  const bokeh = (g, W, H, warna) => {
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 60; i++) { const a = R() * W, b = R() * H, r = 12 + R() * 36; bulat(g, a, b, r, warna + "14"); cahaya(g, a, b, r, warna + "22"); }
    g.globalCompositeOperation = "source-over";
  };
  const pita = (g, a, b, s) => {
    g.save(); g.translate(a, b); g.shadowColor = "#0007"; g.shadowBlur = 12;
    const q = g.createLinearGradient(-s, -s, s, s); q.addColorStop(0, "#e8323c"); q.addColorStop(0.5, "#9c0f1c"); q.addColorStop(1, "#d0212d");
    g.fillStyle = q;
    for (const d of [-1, 1]) {
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(d * s, -s * 0.9, d * s * 1.3, s * 0.3, 0, s * 0.12); g.fill();
      g.beginPath(); g.moveTo(0, 0); g.lineTo(d * s * 0.75, s * 1.3); g.lineTo(d * s * 0.45, s * 1.15); g.lineTo(d * s * 0.25, s * 1.4); g.fill();
    }
    bulat(g, 0, s * 0.05, s * 0.18, "#b5121f"); g.restore();
  };
  const hutan = (g, W, H) => {
    for (let a = 0; a < W; a += 55) {
      const t = 130 + R() * 150;
      for (let i = 0; i < 9; i++) {
        const y = H - 40 - t + (i * t) / 9, w = 8 + i * 8;
        g.fillStyle = "#0b2233"; g.beginPath(); g.moveTo(a, y - 24); g.lineTo(a + w, y + 16); g.lineTo(a - w, y + 16); g.fill();
        g.strokeStyle = "#cfe4f5aa"; g.lineWidth = 2; g.beginPath(); g.moveTo(a - w * 0.7, y + 8); g.quadraticCurveTo(a, y - 8, a + w * 0.7, y + 8); g.stroke();
      }
    }
    g.fillStyle = "#eef5fc"; g.beginPath(); g.moveTo(0, H - 90);
    g.bezierCurveTo(W * 0.3, H - 130, W * 0.6, H - 40, W, H - 100); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  };
  const simpan = (W, H, f) => { const c = document.createElement("canvas"); c.width = W; c.height = H; if (f) f(c.getContext("2d"), W, H); return c; };
  const judul = (teks, a, b, s, c) => { x.shadowColor = "#000a"; x.shadowBlur = 10; t(teks, a, b, s, c, GV); x.shadowBlur = 0; };
  const buat = (nama, W, H, garis, slot, cap, belakang, depan, tulisan) => {
    let bg, fg;
    TP[nama] = [W, H, "#000", garis, slot,
      () => { x.drawImage((fg ||= simpan(W, H, depan)), 0, 0); if (tulisan) judul(...tulisan); },
      cap, () => x.drawImage((bg ||= simpan(W, H, belakang)), 0, 0)];
  };
  delete TP["Natal Merah"];
  delete TP["Natal Salju"];

  buat("Natal Pinus", 600, 1800, "#f3e2bd", col(3, 240, 420, 35, 55, 490), [300, 1650, 62, "#ffe9b0", GV, 420],
    (g, W, H) => { latar(g, W, H, "#7d0c17", "#3c0409"); salju(g, W, H, 90); },
    (g, W, H) => {
      pinus(g, -20, 30, 620, 30, 80, 25); lampu(g, W, 40);
      pinus(g, -20, 1775, 620, 1775, 80, -20);
      [[70, 110, 34, "#c31324"], [530, 115, 36, "#d9a520"], [135, 75, 24, "#d9a520"], [465, 72, 24, "#c31324"],
       [65, 1720, 36, "#d9a520"], [135, 1755, 26, "#c31324"], [535, 1720, 36, "#c31324"], [465, 1758, 26, "#d9a520"]].forEach((v) => bola(g, ...v));
      pita(g, 300, 55, 55);
    }, ["Merry Christmas", 300, 188, 72, "#fff3d6"]);

  buat("Natal Kayu", 900, 1250, "#fbf6ea", [[60, 240, 375, 390], [465, 240, 375, 390], [60, 660, 375, 390], [465, 660, 375, 390]], [450, 1135, 66, "#fff1cf", GV, 520],
    (g, W, H) => {
      for (let a = 0; a < W; a += 112) {
        g.fillStyle = ["#6b4226", "#5d3820", "#74492b"][(a / 112) % 3]; g.fillRect(a, 0, 112, H);
        for (let i = 0; i < 40; i++) { const u = a + R() * 108, v = R() * H; g.strokeStyle = R() < 0.5 ? "#2a150944" : "#c08a5a33"; g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(u, v); g.bezierCurveTo(u + 6, v + 40, u - 6, v + 80, u + 2, v + 130); g.stroke(); }
        g.fillStyle = "#1e0f06"; g.fillRect(a, 0, 3, H);
      }
    },
    (g, W, H) => {
      pinus(g, -20, 20, 280, 30, 90, 20); pinus(g, 620, 30, 920, 20, 90, 20); pinus(g, -10, 1230, 260, 1225, 85); pinus(g, 640, 1225, 910, 1230, 85);
      lampu(g, W, 75, 22);
      [[60, 95, 34, "#c31324"], [145, 65, 24, "#d9a520"], [840, 95, 34, "#d9a520"], [755, 65, 24, "#c31324"], [70, 1170, 38, "#d9a520"], [830, 1170, 38, "#c31324"]].forEach((v) => bola(g, ...v));
      pita(g, 450, 35, 48);
    }, ["Selamat Natal", 450, 180, 84, "#fff1cf"]);

  buat("Natal Malam Salju", 900, 1300, "#e8f2fb", [[60, 220, 780, 520], [60, 770, 375, 280], [465, 770, 375, 280]], [450, 1255, 58, "#12314d", GV, 500],
    (g, W, H) => { latar(g, W, H, "#06142b", "#2a5a84"); bokeh(g, W, H, "#bfe0ff"); cahaya(g, 780, 105, 110, "#fff8d888"); bulat(g, 780, 105, 40, "#fdf6d8"); hutan(g, W, H); },
    (g, W, H) => salju(g, W, H, 130), ["Merry Christmas", 420, 135, 90, "#fff"]);

  buat("Natal Jendela", 900, 1200, "#f4efe4", [[120, 270, 320, 360], [460, 270, 320, 360], [120, 650, 320, 360], [460, 650, 320, 360]], [450, 1135, 64, "#ffe9b0", GV, 600],
    (g, W, H) => {
      latar(g, W, H, "#4a1c12", "#2a0e08");
      for (let v = 0; v < H; v += 44) for (let u = (v / 44) % 2 ? -50 : 0; u < W; u += 100) { g.fillStyle = ["#7a3322", "#8a3d28", "#6c2a1c"][Math.floor(R() * 3)]; g.fillRect(u + 3, v + 3, 94, 38); }
      cahaya(g, 450, 640, 620, "#ffb45a55");
      g.shadowColor = "#000a"; g.shadowBlur = 24; g.fillStyle = "#f4efe4"; g.fillRect(90, 240, 720, 800); g.shadowBlur = 0; g.fillRect(65, 1035, 770, 34);
    },
    (g, W, H) => {
      g.fillStyle = "#fff"; g.beginPath(); g.moveTo(70, 1042);
      for (let a = 70; a < 830; a += 76) g.quadraticCurveTo(a + 38, 1008 + R() * 14, a + 76, 1040);
      g.lineTo(830, 1052); g.lineTo(70, 1052); g.fill();
      for (let i = 0; i < 24; i++) { const s = (i / 24) * 6.283; pinus(g, 450 + Math.cos(s) * 105, 140 + Math.sin(s) * 105, 450 + Math.cos(s + 0.27) * 105, 140 + Math.sin(s + 0.27) * 105, 42); }
      for (let i = 0; i < 8; i++) { const s = i * 0.785 + 0.4; bola(g, 450 + Math.cos(s) * 108, 140 + Math.sin(s) * 108, 15, i % 2 ? "#d9a520" : "#c31324"); }
      pita(g, 450, 238, 46); lampu(g, W, 20, 18);
    });

  buat("Natal Emas", 600, 1850, "#d9b45b", col(4, 230, 340, 28, 60, 480), [300, 1775, 60, "#ffe6a3", GV, 500],
    (g, W, H) => { latar(g, W, H, "#0c3b2a", "#04160f"); bokeh(g, W, H, "#ffd36b"); g.strokeStyle = "#d9b45b"; g.lineWidth = 3; g.strokeRect(16, 16, W - 32, H - 32); g.lineWidth = 1; g.strokeRect(27, 27, W - 54, H - 54); },
    (g) => { [[60, 120, 30, "#d9a520", 120], [125, 75, 22, "#e9e4d6", 75], [540, 130, 32, "#d9a520", 130], [475, 70, 22, "#e9e4d6", 70]].forEach((v) => bola(g, ...v)); },
    ["Merry Christmas", 300, 160, 62, "#ffe6a3"]);

  buat("Natal Permen", 900, 1200, "#b5121f", [[80, 230, 740, 480], [80, 740, 355, 270], [465, 740, 355, 270]], [450, 1105, 68, "#9c0f1c", GV, 440],
    (g, W, H) => { latar(g, W, H, "#fff8ec", "#f1e3cb"); for (let a = -H; a < W; a += 70) { g.strokeStyle = "#c8102e"; g.lineWidth = 26; g.beginPath(); g.moveTo(a, 0); g.lineTo(a + H, H); g.stroke(); } g.fillStyle = "#fff8ec"; g.fillRect(34, 34, W - 68, H - 68); salju(g, W, H, 0); },
    (g) => {
      const permen = (a, b, s, m) => {
        g.save(); g.translate(a, b); g.rotate(m); g.lineCap = "round"; g.shadowColor = "#0006"; g.shadowBlur = 8;
        for (const [c, putus] of [["#fff", []], ["#d0101f", [16, 20]]]) { g.strokeStyle = c; g.lineWidth = s; g.setLineDash(putus); g.beginPath(); g.moveTo(0, 110); g.lineTo(0, 0); g.arc(30, 0, 30, Math.PI, 0); g.stroke(); g.shadowBlur = 0; }
        g.restore();
      };
      permen(75, 75, 20, -0.35); permen(800, 55, 20, 0.35); pinus(g, 20, 1180, 210, 1170, 65); pinus(g, 690, 1170, 880, 1180, 65);
      for (const [a, b, s, c] of [[55, 1070, 100, "#1d6b42"], [145, 1110, 70, "#c8102e"], [750, 1065, 105, "#c8102e"], [690, 1115, 65, "#d9a520"]]) {
        g.fillStyle = c; g.fillRect(a, b, s, s * 0.85); g.fillStyle = "#ffe6a3"; g.fillRect(a + s * 0.42, b, s * 0.16, s * 0.85); pita(g, a + s / 2, b, s * 0.28);
      }
    }, ["Selamat Natal", 450, 160, 88, "#c8102e"]);

  buat("Natal Karangan", 900, 1100, "#f3e2bd", [[170, 220, 560, 560, "oval"]], [450, 990, 76, "#ffe9b0", GV, 700],
    (g, W, H) => { latar(g, W, H, "#5c0711", "#24030a"); bokeh(g, W, H, "#ffb45a"); salju(g, W, H, 60); },
    (g) => {
      for (let i = 0; i < 40; i++) { const s = (i / 40) * 6.283; pinus(g, 450 + Math.cos(s) * 320, 500 + Math.sin(s) * 320, 450 + Math.cos(s + 0.16) * 320, 500 + Math.sin(s + 0.16) * 320, 68); }
      for (let i = 0; i < 12; i++) { const s = i * 0.524; bola(g, 450 + Math.cos(s) * 322, 500 + Math.sin(s) * 322, i % 3 ? 22 : 32, i % 2 ? "#d9a520" : "#c31324"); }
      pita(g, 450, 815, 85);
    }, ["Merry Christmas", 450, 100, 90, "#fff3d6"]);
  tplChips();
}
