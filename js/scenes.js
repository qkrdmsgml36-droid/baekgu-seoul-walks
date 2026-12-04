/* Hand-built SVG scenes — one per walk. No photo assets, no network, no licence issues. */
(function () {
  const T = {
    paper: '#FBF4E6', cream: '#FFF6E4', ink: '#2A2118', ink2: '#4A3A2A',
    gold: '#DFA63C', clay: '#C4553B', green: '#3E7A56', blue: '#2E5AA8', red: '#C0423A'
  };

  function hex(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function rgb(a) { return '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
  function mix(a, b, t) { const A = hex(a), B = hex(b); return rgb(A.map((v, i) => v + (B[i] - v) * t)); }
  function tone(base, t) { return t < 0 ? mix(base, '#000000', -t) : mix(base, '#FFF6E4', t); }

  let HIDE_DOG = false;
  // Baekgu, the real character (transparent PNG cropped from the hero art)
  const BAEKGU_SRC = 'img/baekgu-walk.png';
  const BAEKGU_AR = 275 / 360; // width / height
  // x, y, s keep the same anchor the old line-art dog used: the character's
  // right/bottom edge lands where the old drawing's paws and nose were.
  function dog(x, y, s) {
    if (HIDE_DOG) return '';
    s = s || 1;
    const h = 64 * s, w = h * BAEKGU_AR;
    const bx = x + 74 * s - w, by = y + 46 * s - h;
    const f = n => n.toFixed(1);
    return `<g>
      <ellipse cx="${f(bx + w / 2)}" cy="${f(by + h + 0.5)}" rx="${f(w * 0.46)}" ry="${f(Math.max(1.6, w * 0.085))}" fill="${T.ink}" opacity="0.14"/>
      <image href="${BAEKGU_SRC}" xlink:href="${BAEKGU_SRC}" x="${f(bx)}" y="${f(by)}" width="${f(w)}" height="${f(h)}" preserveAspectRatio="xMidYMid meet"/>
    </g>`;
  }

  const defs = (id, accent) => `<defs>
    <linearGradient id="sky-${id}" x1="0" y1="0" x2="0.25" y2="1">
      <stop offset="0" stop-color="${mix(accent, T.cream, 0.88)}"/>
      <stop offset="0.62" stop-color="${mix(accent, T.cream, 0.66)}"/>
      <stop offset="1" stop-color="${mix(accent, T.cream, 0.40)}"/>
    </linearGradient>
    <linearGradient id="water-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${mix(accent, T.cream, 0.42)}"/>
      <stop offset="1" stop-color="${mix(accent, T.ink, 0.18)}"/>
    </linearGradient>
    <linearGradient id="glow-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${T.gold}" stop-opacity="0.55"/>
      <stop offset="1" stop-color="${T.gold}" stop-opacity="0"/>
    </linearGradient>
  </defs>`;

  const sun = (cx, cy, r, o) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${T.gold}" opacity="${o || 0.55}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 1.9}" fill="url(#glow-ID)" opacity="0.6"/>`;

  const hills = (accent, y, h, o) => `<path d="M0 ${y} C60 ${y - h} 120 ${y - h * 0.4} 180 ${y - h * 0.75} C250 ${y - h * 1.15} 310 ${y - h * 0.2} 400 ${y - h * 0.8} L400 225 L0 225 Z" fill="${mix(accent, T.cream, o)}"/>`;

  const trees = (accent, list, t) => list.map(([x, y, r]) => `<g opacity="0.92"><rect x="${x - 1.2}" y="${y}" width="2.4" height="${r * 1.2}" fill="${tone(accent, -0.5)}"/><circle cx="${x}" cy="${y - r * 0.5}" r="${r}" fill="${tone(accent, t)}"/></g>`).join('');

  const motifs = {
    hanok(a, id) {
      const roof = (x, y, w, h, c) => {
        const e = 10;
        const top = `M${x - e} ${y} C${x + 2} ${y - 2} ${x + 6} ${y - h * 0.62} ${x + 16} ${y - h} L${x + w - 16} ${y - h} C${x + w - 6} ${y - h * 0.62} ${x + w - 2} ${y - 2} ${x + w + e} ${y} Z`;
        return `
        <path d="${top}" fill="${c}"/>
        <path d="${top}" fill="none" stroke="${T.ink}" stroke-width="1.6" stroke-opacity="0.45"/>
        <path d="M${x + 16} ${y - h - 2} L${x + w - 16} ${y - h - 2}" stroke="${T.ink}" stroke-opacity="0.35" stroke-width="3"/>
        <rect x="${x + w * 0.1}" y="${y}" width="${w * 0.8}" height="${h * 0.8}" fill="#FFF6E4" opacity="0.92"/>
        <rect x="${x + w * 0.2}" y="${y + h * 0.2}" width="${w * 0.17}" height="${h * 0.5}" fill="${tone(a, -0.35)}" opacity="0.6"/>
        <rect x="${x + w * 0.62}" y="${y + h * 0.2}" width="${w * 0.17}" height="${h * 0.5}" fill="${tone(a, -0.35)}" opacity="0.45"/>`;
      };
      return `${sun(316, 52, 30, 0.5)}
        ${hills(a, 150, 46, 0.72)}
        ${roof(30, 148, 108, 40, tone(a, -0.1))}
        ${roof(146, 143, 96, 34, mix(a, T.cream, 0.15))}
        ${roof(252, 150, 112, 44, tone(a, -0.25))}
        ${trees(a, [[14, 150, 13], [168, 158, 9], [378, 152, 12]], -0.2)}
        <rect x="0" y="176" width="400" height="49" fill="${mix(a, T.cream, 0.55)}"/>
        <path d="M0 176 H400" stroke="${T.ink}" stroke-opacity="0.18" stroke-width="1.4"/>
        <path d="M40 196 h60 M120 206 h80 M250 190 h70" stroke="${T.ink}" stroke-opacity="0.13" stroke-width="2" stroke-linecap="round"/>
        ${dog(322, 172, 0.9)}`;
    },
    stream(a, id) {
      return `${sun(90, 46, 24, 0.45)}
        <rect x="0" y="0" width="400" height="150" fill="url(#sky-${id})"/>
        <g fill="${mix(a, T.cream, 0.45)}">
          <rect x="8" y="92" width="42" height="58"/><rect x="58" y="74" width="30" height="76"/>
          <rect x="96" y="100" width="50" height="50"/><rect x="178" y="86" width="34" height="64"/>
          <rect x="220" y="104" width="52" height="46"/><rect x="292" y="80" width="28" height="70"/>
          <rect x="328" y="96" width="58" height="54"/>
        </g>
        <g fill="${T.ink}" opacity="0.13">
          <rect x="18" y="104" width="6" height="8"/><rect x="32" y="104" width="6" height="8"/>
          <rect x="66" y="88" width="6" height="8"/><rect x="80" y="88" width="6" height="8"/>
          <rect x="188" y="100" width="6" height="8"/><rect x="232" y="116" width="6" height="8"/>
          <rect x="344" y="112" width="6" height="8"/><rect x="358" y="112" width="6" height="8"/>
        </g>
        <rect x="0" y="146" width="400" height="79" fill="url(#water-${id})"/>
        <g stroke="#FFF6E4" stroke-opacity="0.5" stroke-width="2" stroke-linecap="round">
          <path d="M20 168 q22 -7 44 0 t44 0"/><path d="M180 160 q22 -7 44 0 t44 0"/>
          <path d="M60 194 q26 -8 52 0 t52 0"/><path d="M250 200 q24 -7 48 0 t48 0"/>
        </g>
        <path d="M120 146 q40 -34 80 0" fill="none" stroke="${T.ink}" stroke-opacity="0.5" stroke-width="3"/>
        <rect x="118" y="146" width="6" height="16" fill="${T.ink}" opacity="0.4"/>
        <rect x="196" y="146" width="6" height="16" fill="${T.ink}" opacity="0.4"/>
        ${dog(300, 176, 0.85)}`;
    },
    tower(a, id) {
      return `<rect width="400" height="225" fill="url(#sky-${id})"/>
        ${sun(70, 58, 26, 0.5)}
        <path d="M0 176 L70 96 L140 176 Z" fill="${mix(a, T.cream, 0.42)}"/>
        <path d="M120 176 L210 78 L300 176 Z" fill="${mix(a, T.cream, 0.28)}"/>
        <path d="M250 176 L330 108 L400 176 Z" fill="${mix(a, T.cream, 0.18)}"/>
        <g>
          <rect x="238" y="60" width="4" height="116" fill="${T.ink}" opacity="0.75"/>
          <ellipse cx="240" cy="86" rx="26" ry="7" fill="${T.cream}" stroke="${T.ink}" stroke-opacity="0.55" stroke-width="1.5"/>
          <rect x="214" y="66" width="52" height="20" rx="8" fill="${tone(a, -0.1)}" stroke="${T.ink}" stroke-opacity="0.4" stroke-width="1.4"/>
          <rect x="234" y="34" width="3" height="26" fill="${T.ink}" opacity="0.7"/>
          <circle cx="235.5" cy="32" r="4" fill="${T.gold}"/>
          <rect x="224" y="102" width="32" height="8" rx="3" fill="${T.cream}" opacity="0.7"/>
        </g>
        <g fill="${T.gold}" opacity="0.85">
          ${[20, 44, 68, 96, 118, 150, 172, 306, 332, 358, 382].map((x, i) => `<circle cx="${x}" cy="${182 + (i % 3) * 7}" r="1.7"/>`).join('')}
        </g>
        <rect x="0" y="176" width="400" height="49" fill="${mix(a, T.cream, 0.3)}" opacity="0.55"/>
        ${dog(30, 178, 0.85)}`;
    },
    cafe(a, id) {
      return `<rect width="400" height="225" fill="url(#sky-${id})"/>
        ${sun(340, 48, 22, 0.4)}
        <rect x="34" y="52" width="332" height="140" fill="${mix(a, T.cream, 0.72)}" stroke="${T.ink}" stroke-opacity="0.25" stroke-width="1.5"/>
        <g>${Array.from({ length: 9 }, (_, i) => `<path d="M${40 + i * 36} 52 l18 0 l-4 22 l-18 0 Z" fill="${i % 2 ? T.cream : tone(a, -0.05)}" opacity="0.95"/>`).join('')}</g>
        <rect x="40" y="74" width="320" height="10" fill="${T.ink}" opacity="0.35"/>
        <rect x="58" y="96" width="150" height="96" rx="4" fill="${mix(a, T.ink, 0.55)}" opacity="0.75"/>
        <rect x="70" y="108" width="126" height="72" rx="2" fill="${T.gold}" opacity="0.18"/>
        <g stroke="${T.cream}" stroke-opacity="0.55" stroke-width="2">
          <path d="M112 96 v96 M156 96 v96 M58 140 h150"/>
        </g>
        <g>
          <path d="M244 148 h44 v22 a12 12 0 0 1 -12 12 h-20 a12 12 0 0 1 -12 -12 Z" fill="${T.cream}" stroke="${T.ink}" stroke-width="1.6"/>
          <path d="M288 152 h8 a8 8 0 0 1 0 16 h-8" fill="none" stroke="${T.ink}" stroke-width="1.6"/>
          <path d="M252 138 q4 -10 0 -18 M264 138 q4 -10 0 -18 M276 138 q4 -10 0 -18" fill="none" stroke="${T.cream}" stroke-width="1.6" opacity="0.6"/>
        </g>
        <g stroke="${T.ink}" stroke-width="1.5" fill="none" opacity="0.7">
          <path d="M228 96 v96 M320 96 v96"/>
        </g>
        <path d="M0 192 H400" stroke="${T.ink}" stroke-opacity="0.25" stroke-width="1.5"/>
        <rect x="0" y="192" width="400" height="33" fill="${mix(a, T.cream, 0.45)}"/>
        ${dog(320, 186, 0.85)}`;
    },
    hill(a, id) {
      const house = (x, y, w, h, c) => `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${T.ink}" stroke-opacity="0.3" stroke-width="1.2"/>
        <path d="M${x - 5} ${y} L${x + w * 0.5} ${y - 14} L${x + w + 5} ${y} Z" fill="${tone(c, -0.18)}" stroke="${T.ink}" stroke-opacity="0.3" stroke-width="1.2"/>
        <rect x="${x + 8}" y="${y + 10}" width="12" height="14" fill="${T.cream}" opacity="0.75"/>
        <rect x="${x + w - 22}" y="${y + 10}" width="12" height="14" fill="${T.cream}" opacity="0.55"/>
      </g>`;
      return `<rect width="400" height="225" fill="url(#sky-${id})"/>
        ${sun(318, 50, 24, 0.45)}
        <path d="M0 190 L120 120 L250 190 Z" fill="${mix(a, T.cream, 0.55)}"/>
        ${house(30, 118, 62, 52, mix(a, T.cream, 0.3))}
        ${house(104, 96, 72, 58, mix(a, T.cream, 0.2))}
        ${house(190, 112, 60, 50, mix(a, T.cream, 0.35))}
        ${house(258, 88, 78, 62, mix(a, T.cream, 0.15))}
        ${trees(a, [[12, 120, 10], [180, 120, 8], [348, 150, 11]], -0.15)}
        <path d="M0 176 C80 152 140 190 210 168 C280 146 330 178 400 160 L400 225 L0 225 Z" fill="${mix(a, T.cream, 0.42)}"/>
        <g stroke="${T.cream}" stroke-width="2" opacity="0.7">
          <path d="M250 225 l30 -22 M270 225 l30 -22 M290 225 l30 -22"/>
        </g>
        ${dog(40, 186, 0.9)}`;
    },
    wall(a, id) {
      return `<rect width="400" height="225" fill="url(#sky-${id})"/>
        <circle cx="312" cy="52" r="20" fill="${T.cream}" opacity="0.9"/>
        ${hills(a, 150, 40, 0.6)}
        <path d="M0 178 C60 150 120 150 170 164 C230 180 280 150 340 146 C370 144 390 150 400 154 L400 225 L0 225 Z" fill="${mix(a, T.cream, 0.3)}"/>
        <g fill="${mix(a, T.ink, 0.28)}" stroke="${T.ink}" stroke-opacity="0.35" stroke-width="1.2">
          ${[[24, 158], [56, 152], [88, 148], [120, 150], [152, 156], [184, 164], [216, 168], [248, 164], [280, 156], [312, 148], [344, 142], [376, 140]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="32" height="${i % 2 ? 26 : 30}"/>${i % 2 ? '' : `<rect x="${x + 4}" y="${y - 8}" width="7" height="9"/><rect x="${x + 21}" y="${y - 8}" width="7" height="9"/>`}`).join('')}
        </g>
        ${trees(a, [[346, 136, 14], [12, 150, 10]], -0.35)}
        <path d="M0 196 C90 176 180 206 280 188 C330 180 370 186 400 182" fill="none" stroke="${T.cream}" stroke-opacity="0.45" stroke-width="2.5" stroke-dasharray="6 7"/>
        ${dog(60, 192, 0.85)}`;
    },
    neon(a, id) {
      return `<rect width="400" height="225" fill="${mix(a, T.ink, 0.55)}"/>
        <rect width="400" height="225" fill="url(#sky-${id})" opacity="0.25"/>
        <g fill="${mix(a, T.ink, 0.32)}">
          <rect x="0" y="60" width="90" height="140"/><rect x="96" y="86" width="70" height="114"/>
          <rect x="172" y="46" width="86" height="154"/><rect x="264" y="78" width="66" height="122"/>
          <rect x="336" y="64" width="64" height="136"/>
        </g>
        <g opacity="0.95">
          <rect x="18" y="96" width="46" height="10" rx="3" fill="${T.clay}"/>
          <rect x="18" y="118" width="30" height="8" rx="3" fill="${T.gold}"/>
          <rect x="110" y="112" width="42" height="9" rx="3" fill="${T.blue}"/>
          <rect x="188" y="72" width="54" height="12" rx="3" fill="${T.gold}"/>
          <rect x="188" y="94" width="34" height="8" rx="3" fill="${T.clay}"/>
          <rect x="276" y="104" width="40" height="9" rx="3" fill="${T.green}"/>
          <rect x="348" y="92" width="38" height="10" rx="3" fill="${T.clay}"/>
        </g>
        <g stroke="${T.ink}" stroke-opacity="0.6" stroke-width="1.4" fill="none">
          <path d="M0 44 C80 56 160 34 240 50 C300 62 360 40 400 48"/>
          <path d="M40 44 v10 M140 42 v12 M250 50 v10 M360 44 v12"/>
        </g>
        <g fill="${T.gold}">
          <circle cx="40" cy="54" r="3"/><circle cx="140" cy="54" r="3"/><circle cx="250" cy="60" r="3"/><circle cx="360" cy="56" r="3"/>
        </g>
        <g stroke="${T.cream}" stroke-opacity="0.18" stroke-width="1.2">
          ${Array.from({ length: 14 }, (_, i) => `<path d="M${20 + i * 27} 0 l-6 225"/>`).join('')}
        </g>
        <rect x="0" y="196" width="400" height="29" fill="${mix(a, T.ink, 0.4)}"/>
        ${dog(300, 178, 0.8)}`;
    },
    river(a, id) {
      return `<rect width="400" height="150" fill="url(#sky-${id})"/>
        <circle cx="290" cy="108" r="36" fill="${T.gold}" opacity="0.9"/>
        <circle cx="290" cy="108" r="78" fill="url(#glow-${id})" opacity="0.8"/>
        <path d="M0 148 L0 120 L400 120 L400 148 Z" fill="${mix(a, T.cream, 0.55)}"/>
        <rect x="0" y="140" width="400" height="85" fill="url(#water-${id})"/>
        <g opacity="0.55">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${268 + i * 7}" y="${152 + i * 11}" width="${44 - i * 5}" height="4" rx="2" fill="${T.gold}"/>`).join('')}</g>
        <g fill="none" stroke="${T.ink}" stroke-width="3.5" opacity="0.5">
          <path d="M40 152 C120 106 260 106 366 152"/>
        </g>
        <g fill="${T.ink}" opacity="0.5">
          <rect x="150" y="106" width="6" height="44"/><rect x="250" y="106" width="6" height="44"/>
        </g>
        <g fill="${mix(a, T.ink, 0.2)}" opacity="0.85">
          <ellipse cx="110" cy="168" rx="26" ry="9"/><ellipse cx="186" cy="176" rx="18" ry="7"/>
        </g>
        <g stroke="#FFF6E4" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round">
          <path d="M20 190 q20 -6 40 0 t40 0"/><path d="M200 200 q22 -6 44 0 t44 0"/>
        </g>
        ${dog(36, 172, 0.85)}`;
    },
    lantern(a, id) {
      const lantern = (x, y, r, c) => `<g><path d="M${x} ${y - r * 2} v${r}" stroke="${T.ink}" stroke-width="1.2" opacity="0.6"/><rect x="${x - r} " y="${y - r}" width="${r * 2}" height="${r * 1.8}" rx="${r * 0.6}" fill="${c}"/><rect x="${x - r * 0.45}" y="${y - r * 1.15}" width="${r * 0.9}" height="3" fill="${T.ink}" opacity="0.5"/><rect x="${x - r * 0.45}" y="${y + r * 0.75}" width="${r * 0.9}" height="3" fill="${T.ink}" opacity="0.5"/><circle cx="${x}" cy="${y + r * 0.4}" r="${r * 1.7}" fill="${T.gold}" opacity="0.18"/></g>`;
      return `<rect width="400" height="225" fill="${mix(a, T.ink, 0.42)}"/>
        <path d="M0 40 L150 96 L150 225 L0 225 Z" fill="${mix(a, T.ink, 0.22)}"/>
        <path d="M400 40 L250 96 L250 225 L400 225 Z" fill="${mix(a, T.ink, 0.22)}"/>
        <path d="M150 96 L250 96 L250 225 L150 225 Z" fill="${mix(a, T.cream, 0.18)}"/>
        <g fill="${mix(a, T.ink, 0.15)}">
          <path d="M0 40 L150 96 L150 108 L0 52 Z"/><path d="M400 40 L250 96 L250 108 L400 52 Z"/>
        </g>
        <g>${[[196, 96, 9, T.clay], [204, 140, 8, T.gold], [196, 182, 9, T.clay], [204, 224, 8, T.gold]].map(v => lantern(...v)).join('')}</g>
        <g fill="${T.cream}" opacity="0.14">
          <rect x="70" y="130" width="34" height="44"/><rect x="292" y="126" width="34" height="48"/>
        </g>
        <path d="M150 225 L250 225 L210 150 L190 150 Z" fill="${T.gold}" opacity="0.10"/>
        ${dog(52, 196, 0.8, '#F7E9CF')}`;
    },
    palace(a, id) {
      const roof = (cx, y, w, h) => `<path d="M${cx - w} ${y} C${cx - w * 0.75} ${y - h * 0.55} ${cx - w * 0.45} ${y - h} ${cx} ${y - h} C${cx + w * 0.45} ${y - h} ${cx + w * 0.75} ${y - h * 0.55} ${cx + w} ${y} Z" fill="${mix(a, T.ink, 0.5)}" stroke="${T.ink}" stroke-opacity="0.5" stroke-width="1.4"/>`;
      return `<rect width="400" height="225" fill="url(#sky-${id})"/>
        ${hills(a, 130, 60, 0.62)}
        ${roof(200, 78, 92, 26)}
        <rect x="120" y="78" width="160" height="14" fill="${mix(a, T.cream, 0.3)}" stroke="${T.ink}" stroke-opacity="0.3"/>
        ${roof(200, 122, 116, 30)}
        <g fill="${tone(a, -0.15)}" stroke="${T.ink}" stroke-opacity="0.3" stroke-width="1.2">
          <rect x="128" y="122" width="144" height="54"/>
        </g>
        <g fill="${T.clay}" opacity="0.65">
          <rect x="150" y="136" width="10" height="40"/><rect x="178" y="136" width="10" height="40"/><rect x="212" y="136" width="10" height="40"/><rect x="240" y="136" width="10" height="40"/>
        </g>
        <rect x="188" y="140" width="24" height="36" fill="${mix(a, T.ink, 0.35)}"/>
        <rect x="100" y="176" width="200" height="10" fill="${mix(a, T.cream, 0.45)}" stroke="${T.ink}" stroke-opacity="0.2"/>
        <rect x="0" y="186" width="400" height="39" fill="${mix(a, T.cream, 0.5)}"/>
        ${trees(a, [[44, 176, 13], [356, 172, 12], [76, 186, 9]], -0.2)}
        ${dog(324, 182, 0.85)}`;
    },
    market(a, id) {
      const awning = (x, w, c) => `<g>
        <path d="M${x} 108 h${w} l-6 26 h-${w - 12} Z" fill="${c}" stroke="${T.ink}" stroke-opacity="0.3" stroke-width="1.2"/>
        ${Array.from({ length: Math.floor(w / 14) }, (_, i) => `<path d="M${x + 4 + i * 14} 108 l-2 26" stroke="${T.cream}" stroke-opacity="0.55" stroke-width="5"/>`).join('')}
      </g>`;
      return `<rect width="400" height="225" fill="${mix(a, T.ink, 0.5)}"/>
        <rect width="400" height="120" fill="url(#sky-${id})" opacity="0.35"/>
        <g fill="${mix(a, T.ink, 0.25)}"><rect x="0" y="120" width="400" height="105"/></g>
        ${awning(16, 108, T.clay)}${awning(140, 118, T.gold)}${awning(274, 110, T.green)}
        <g fill="${T.cream}" opacity="0.14">
          <rect x="28" y="134" width="84" height="50" rx="4"/><rect x="152" y="134" width="94" height="50" rx="4"/><rect x="286" y="134" width="86" height="50" rx="4"/>
        </g>
        <g fill="${T.ink}" opacity="0.35">
          <rect x="32" y="188" width="76" height="10" rx="3"/><rect x="156" y="188" width="86" height="10" rx="3"/><rect x="290" y="188" width="78" height="10" rx="3"/>
        </g>
        <g stroke="${T.ink}" stroke-width="1.5" opacity="0.55" fill="none"><path d="M0 86 C100 96 200 78 300 90 C340 94 380 84 400 88"/></g>
        <g fill="${T.gold}">${[36, 96, 158, 220, 288, 352].map(x => `<circle cx="${x}" cy="${94 + (x % 3)}" r="3.4"/><circle cx="${x}" cy="${94 + (x % 3)}" r="9" fill="${T.gold}" opacity="0.18"/>`).join('')}</g>
        <g stroke="${T.cream}" stroke-opacity="0.45" stroke-width="2" fill="none">
          <path d="M62 138 q-6 -12 2 -20 q8 -8 0 -16"/><path d="M196 140 q-6 -12 2 -20 q8 -8 0 -16"/>
        </g>
        ${dog(30, 166, 0.85)}`;
    },
    mural(a, id) {
      const house = (x, y, w, h, c, roof) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${T.ink}" stroke-opacity="0.25" stroke-width="1.2"/><path d="M${x - 4} ${y} L${x + w / 2} ${y - 12} L${x + w + 4} ${y} Z" fill="${roof}" stroke="${T.ink}" stroke-opacity="0.25" stroke-width="1.2"/><rect x="${x + 7}" y="${y + 12}" width="12" height="12" fill="${T.cream}" opacity="0.7"/></g>`;
      return `<rect width="400" height="225" fill="url(#sky-${id})"/>
        ${sun(66, 46, 22, 0.4)}
        <path d="M0 200 L90 130 L200 200 Z" fill="${mix(a, T.cream, 0.55)}"/>
        ${house(20, 108, 66, 60, mix(a, T.cream, 0.4), tone(a, -0.1))}
        ${house(96, 128, 56, 46, mix(a, T.cream, 0.5), tone(a, -0.05))}
        ${house(300, 112, 72, 62, mix(a, T.cream, 0.35), tone(a, -0.15))}
        ${house(236, 140, 54, 44, mix(a, T.cream, 0.45), tone(a, -0.1))}
        <circle cx="330" cy="140" r="17" fill="${T.clay}" opacity="0.75"/>
        <circle cx="330" cy="140" r="9" fill="${T.gold}" opacity="0.8"/>
        <g stroke="${T.cream}" stroke-width="2" opacity="0.55"><path d="M200 210 l28 -18 M222 210 l28 -18 M244 210 l28 -18"/></g>
        <path d="M0 176 C90 190 150 156 230 178 C300 196 350 170 400 180 L400 225 L0 225 Z" fill="${mix(a, T.cream, 0.38)}"/>
        <g>${[[172, 168, 6, T.blue], [190, 176, 4, T.clay], [150, 182, 5, T.green]].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="0.7"/>`).join('')}</g>
        ${dog(276, 184, 0.9)}`;
    },
    sunset(a, id) {
      return `<rect width="400" height="225" fill="url(#sky-${id})"/>
        <circle cx="200" cy="118" r="46" fill="${T.gold}"/>
        <circle cx="200" cy="118" r="100" fill="url(#glow-${id})" opacity="0.85"/>
        <rect x="0" y="126" width="400" height="99" fill="url(#water-${id})"/>
        <g opacity="0.6">${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${176 - i * 6}" y="${132 + i * 12}" width="${48 + i * 12}" height="4" rx="2" fill="${T.gold}"/>`).join('')}</g>
        <g fill="none" stroke="${T.ink}" stroke-width="4" opacity="0.45">
          <path d="M0 150 C90 118 150 172 210 148 C270 124 340 156 400 140"/>
        </g>
        <g fill="${T.ink}" opacity="0.45">
          <rect x="60" y="132" width="5" height="34"/><rect x="300" y="136" width="5" height="32"/>
        </g>
        <g stroke="${T.ink}" stroke-opacity="0.35" stroke-width="1.5" fill="none">
          <path d="M300 54 q6 -6 12 0 q6 -6 12 0"/><path d="M330 42 q5 -5 10 0 q5 -5 10 0"/>
        </g>
        ${dog(44, 160, 0.85)}`;
    },
    court(a, id) {
      return `<rect width="400" height="225" fill="url(#sky-${id})"/>
        ${sun(330, 46, 20, 0.4)}
        <g fill="${T.gold}" opacity="0.85">
          ${[[60, 96, 20], [110, 82, 14], [368, 100, 22], [320, 86, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x - r * 0.7}" cy="${y + r * 0.5}" r="${r * 0.7}"/><circle cx="${x + r * 0.7}" cy="${y + r * 0.55}" r="${r * 0.65}"/>`).join('')}
        </g>
        <g fill="${tone(a, -0.5)}" opacity="0.6">
          <path d="M56 120 h8 v70 h-8 z"/><path d="M364 120 h8 v70 h-8 z"/>
        </g>
        <path d="M0 176 C70 150 130 190 200 170 C270 150 340 184 400 166 L400 225 L0 225 Z" fill="${mix(a, T.cream, 0.35)}"/>
        <path d="M20 200 C90 172 160 206 240 182 C300 164 360 190 400 178" fill="none" stroke="${mix(a, T.ink, 0.3)}" stroke-width="12" stroke-linecap="round"/>
        <path d="M20 192 C90 164 160 198 240 174 C300 156 360 182 400 170" fill="none" stroke="${T.cream}" stroke-width="2" opacity="0.5"/>
        <g>
          <rect x="300" y="58" width="16" height="54" fill="${mix(a, T.cream, 0.25)}" stroke="${T.ink}" stroke-opacity="0.3"/>
          <path d="M300 58 L308 30 L316 58 Z" fill="${tone(a, -0.2)}" stroke="${T.ink}" stroke-opacity="0.3"/>
          <rect x="306" y="24" width="3" height="8" fill="${T.ink}" opacity="0.6"/>
        </g>
        ${dog(150, 180, 0.9)}`;
    }
  };

  window.baekguScene = function (motif, accent, id, opts) {
    HIDE_DOG = !!(opts && opts.noDog);
    const fn = motifs[motif] || motifs.hanok;
    const body = fn(accent || '#C4553B', id);
    HIDE_DOG = false;
    return `<svg viewBox="0 0 400 225" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      ${defs(id, accent || '#C4553B')}
      <rect width="400" height="225" fill="${mix(accent || '#C4553B', T.cream, 0.8)}"/>
      ${body.replace(/glow-ID/g, `glow-${id}`)}
    </svg>`;
  };
})();
