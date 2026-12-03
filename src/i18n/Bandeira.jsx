import React from "react";

// Bandeiras desenhadas em SVG (proporção 3:2, simplificadas para 24 px).
// Não usamos emoji de bandeira: o Windows não desenha esses emojis e mostraria
// só as letras ("BR", "US"…).

function estrela(cx, cy, r, rotacao = 0) {
  const pontos = [];
  for (let i = 0; i < 10; i++) {
    const raio = i % 2 === 0 ? r : r * 0.382;
    const angulo = (Math.PI / 5) * i - Math.PI / 2 + rotacao;
    pontos.push(`${(cx + raio * Math.cos(angulo)).toFixed(2)},${(cy + raio * Math.sin(angulo)).toFixed(2)}`);
  }
  return pontos.join(" ");
}

const DESENHOS = {
  gw: (
    <>
      <rect width="30" height="20" fill="#CE1126" />
      <rect y="10" width="30" height="10" fill="#FCD116" />
      <rect width="10" height="20" fill="#008000" />
      <polygon points={estrela(15, 10, 4)} fill="#000" />
    </>
  ),
  pt: (
    <>
      <rect width="30" height="20" fill="#FF0000" />
      <rect width="12" height="20" fill="#006600" />
      <circle cx="12" cy="10" r="4.2" fill="#FFCC00" stroke="#fff" strokeWidth="0.4" />
    </>
  ),
  br: (
    <>
      <rect width="30" height="20" fill="#009C3B" />
      <polygon points="15,2.2 27.6,10 15,17.8 2.4,10" fill="#FFDF00" />
      <circle cx="15" cy="10" r="4.6" fill="#002776" />
      <path d="M10.6 9.1 Q15 7.6 19.5 10.6" fill="none" stroke="#fff" strokeWidth="0.9" />
    </>
  ),
  us: (
    <>
      <rect width="30" height="20" fill="#fff" />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} y={(i * 2 * 20) / 13} width="30" height={20 / 13} fill="#B22234" />
      ))}
      <rect width="13" height={(20 * 7) / 13} fill="#3C3B6E" />
      {[2, 5, 8, 11].flatMap((x) => [2, 5, 8].map((y) => (
        <circle key={`${x}-${y}`} cx={x + (y === 5 ? 0.6 : 0)} cy={y} r="0.55" fill="#fff" />
      )))}
    </>
  ),
  es: (
    <>
      <rect width="30" height="20" fill="#AA151B" />
      <rect y="5" width="30" height="10" fill="#F1BF00" />
    </>
  ),
  cn: (
    <>
      <rect width="30" height="20" fill="#EE1C25" />
      <polygon points={estrela(5, 5, 3)} fill="#FFFF00" />
      <polygon points={estrela(10, 2, 1, 0.4)} fill="#FFFF00" />
      <polygon points={estrela(12, 4, 1, 0.9)} fill="#FFFF00" />
      <polygon points={estrela(12, 7, 1, 0)} fill="#FFFF00" />
      <polygon points={estrela(10, 9, 1, 0.4)} fill="#FFFF00" />
    </>
  ),
  in: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <rect width="30" height="6.67" fill="#FF9933" />
      <rect y="13.33" width="30" height="6.67" fill="#138808" />
      <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth="0.5" />
      <circle cx="15" cy="10" r="0.6" fill="#000080" />
    </>
  ),
};

export default function Bandeira({ pais, largura = 24 }) {
  return (
    <svg
      viewBox="0 0 30 20"
      width={largura}
      height={(largura * 2) / 3}
      aria-hidden="true"
      focusable="false"
      data-bandeira={pais}
      style={{ display: "block", borderRadius: 3, boxShadow: "0 0 0 1px rgba(0,0,0,.18)", flexShrink: 0 }}
    >
      {DESENHOS[pais]}
    </svg>
  );
}
