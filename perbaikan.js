/* Perbaikan HP: geser layar di atas frame tetap bisa, foto hanya digeser kalau mode "Geser foto" aktif */
{
  let geser = false;
  if (matchMedia("(pointer: coarse)").matches) {
    const tombol = document.createElement("button");
    tombol.id = "geserFoto";
    const tulis = () => {
      tombol.textContent = geser ? "✋ Geser foto: ON" : "✋ Geser foto: OFF";
      tombol.classList.toggle("on", geser);
    };
    tombol.onclick = () => { geser = !geser; tulis(); };
    tulis();
    $("cv").after(tombol);
  }
  // Layar hanya dikunci saat menyentuh stiker, mencubit dua jari, atau mode geser foto aktif
  cv.addEventListener("touchstart", (e) => {
    const [a, b] = pos(e.touches[0]);
    const diStiker = stickers.some((s) => Math.hypot(s.x - a, s.y - b) < s.s * 0.7);
    if (e.touches.length > 1 || diStiker || geser) e.preventDefault();
  }, { passive: false });
  const gerak = cv.onpointermove;
  cv.onpointermove = (e) => {
    if (e.pointerType === "touch" && !geser && !drag && ptrs.size < 2) return;
    gerak(e);
  };
}
