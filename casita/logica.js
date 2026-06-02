// Colores por pieza
const COLORES = {
  "Pared larga (x2)":     "#f0a500",
  "Pared angosta (x2)":   "#ffd166",
  "Triangulo techo (x2)": "#3dd6c8",
  "Cara inclinada (x2)":  "#06b6d4",
  "Piso":                 "#a78bfa",
  "Cielo raso":           "#4ade80",
};

// Calcular (toda la logica en JS, sin servidor)
function calcular(L1, L2, h, ht, piso, cielo) {
  const ap = Math.sqrt((L2 / 2) ** 2 + ht ** 2);
  const piezas = {
    "Pared larga (x2)":     { dim: `${L1} x ${h} cm`,        area: 2 * L1 * h },
    "Pared angosta (x2)":   { dim: `${L2} x ${h} cm`,        area: 2 * L2 * h },
    "Triangulo techo (x2)": { dim: `base ${L2}, h ${ht} cm`, area: L2 * ht },
    "Cara inclinada (x2)":  { dim: `${L1} x ${ap.toFixed(2)} cm`, area: 2 * L1 * ap },
    "Piso":                 { dim: `${L1} x ${L2} cm`,        area: piso  ? L1 * L2 : 0 },
    "Cielo raso":           { dim: `${L1} x ${L2} cm`,        area: cielo ? L1 * L2 : 0 },
  };
  return { apotema: ap.toFixed(2), piezas, total: Object.values(piezas).reduce((s, p) => s + p.area, 0).toFixed(2) };
}

// Boton calcular
function enviar() {
  const L1  = +document.getElementById("L1").value;
  const L2  = +document.getElementById("L2").value;
  const h   = +document.getElementById("h").value;
  const ht  = +document.getElementById("ht").value;
  const piso  = document.getElementById("opt-piso").checked;
  const cielo = document.getElementById("opt-cielo").checked;

  if ([L1, L2, h, ht].some(v => isNaN(v) || v <= 0))
    return alert("Completa todos los campos con valores mayores a 0.");

  mostrarResultados(calcular(L1, L2, h, ht, piso, cielo), { L1, L2, h, ht });
}

// Mostrar resultados
function mostrarResultados(data, d) {
  const panel = document.getElementById("resultados");
  panel.style.display = "block";
  setTimeout(() => panel.classList.add("visible"), 10);

  document.getElementById("r-total").textContent   = data.total + " cm²";
  document.getElementById("r-apotema").textContent = data.apotema + " cm";

  const p = data.piezas;
  const paredes = (p["Pared larga (x2)"].area || 0) + (p["Pared angosta (x2)"].area || 0);
  const techo   = (p["Triangulo techo (x2)"].area || 0) + (p["Cara inclinada (x2)"].area || 0);
  document.getElementById("r-paredes").textContent = paredes.toFixed(2) + " cm²";
  document.getElementById("r-techo").textContent   = techo.toFixed(2)   + " cm²";

  // Tarjetas por pieza
  const grid = document.getElementById("tabla");
  grid.innerHTML = "";
  for (const [nombre, pieza] of Object.entries(p)) {
    if (pieza.area === 0) continue;
    const color = COLORES[nombre] || "#888";
    grid.innerHTML += `
      <div class="pieza-card" style="border-left-color:${color}">
        <span class="pieza-nombre">${nombre}</span>
        <span class="pieza-dim">${pieza.dim}</span>
        <span class="pieza-area" style="color:${color}">${pieza.area.toFixed(2)} cm²</span>
      </div>`;
  }

  dibujarCasa(d, data.apotema);
}

// Dibujo isometrico
function dibujarCasa({ L1, L2, h, ht }, apotema) {
  const canvas = document.getElementById("canvas");
  canvas.width  = canvas.offsetWidth;
  canvas.height = canvas.offsetWidth * 0.75;
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;

  const escala = Math.min(W, H) * 0.30 / Math.max(L1, L2, h + ht);
  const cos30 = Math.cos(Math.PI / 6), sin30 = Math.sin(Math.PI / 6);

  function isoRaw(x, y, z) {
    return { x: (x - y) * cos30 * escala, y: -z * escala + (x + y) * sin30 * escala };
  }

  const esquinas = [[0,0,0],[L1,0,0],[0,L2,0],[L1,L2,0],
                    [0,0,h],[L1,0,h],[0,L2,h],[L1,L2,h],
                    [0,L2/2,h+ht],[L1,L2/2,h+ht]].map(([x,y,z]) => isoRaw(x,y,z));
  const minX = Math.min(...esquinas.map(p => p.x)), maxX = Math.max(...esquinas.map(p => p.x));
  const minY = Math.min(...esquinas.map(p => p.y)), maxY = Math.max(...esquinas.map(p => p.y));
  const ox = W/2 - (minX + maxX)/2, oy = H/2 - (minY + maxY)/2;

  function iso(x, y, z) { const r = isoRaw(x,y,z); return { x: r.x+ox, y: r.y+oy }; }

  const v = {
    A: iso(0,0,0), B: iso(L1,0,0), C: iso(L1,L2,0), D: iso(0,L2,0),
    E: iso(0,0,h), F: iso(L1,0,h), G: iso(L1,L2,h), H2: iso(0,L2,h),
    R1: iso(0,L2/2,h+ht), R2: iso(L1,L2/2,h+ht),
  };

  function cara(pts, relleno, borde) {
    ctx.beginPath();
    pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fillStyle = relleno; ctx.fill();
    ctx.strokeStyle = borde; ctx.lineWidth = 1.2; ctx.stroke();
  }

  cara([v.A, v.B, v.C, v.D], "#a78bfa22", "#a78bfa66");
  cara([v.D, v.C, v.G, v.H2], "#f0a50018", "#f0a50088");
  cara([v.B, v.C, v.G, v.F],  "#f0a50030", "#f0a500aa");
  cara([v.A, v.B, v.F, v.E],  "#ffd16618", "#ffd16666");
  cara([v.A, v.D, v.H2, v.E], "#ffd16622", "#ffd16677");
  cara([v.E, v.H2, v.R1],      "#3dd6c840", "#3dd6c8bb");
  cara([v.F, v.G,  v.R2],      "#3dd6c840", "#3dd6c8bb");
  cara([v.E, v.F, v.R2, v.R1], "#06b6d435", "#06b6d4aa");
  cara([v.H2, v.G, v.R2, v.R1],"#3dd6c835", "#3dd6c8aa");

  ctx.font = "bold 11px 'Space Grotesk', sans-serif";
  ctx.textAlign = "center";
  [
    [iso(L1/2, -8, 0),    `L1 = ${L1} cm`, "#ffd166"],
    [iso(L1+10, L2/2, 0), `L2 = ${L2} cm`, "#f0a500"],
    [iso(-12, 0, h/2),    `h = ${h} cm`,   "#a78bfa"],
    [iso(-12, 0, h+ht/2), `ht = ${ht} cm`, "#3dd6c8"],
  ].forEach(([pos, txt, color]) => { ctx.fillStyle = color; ctx.fillText(txt, pos.x, pos.y); });
}

document.addEventListener("keydown", e => { if (e.key === "Enter") enviar(); });
