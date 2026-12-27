import { P } from './ink.ts';

/** The departures hall, with a plane waiting outside. */
export function Airport() {
  return (
    <>
      <rect width="1200" height="750" fill={P.verdigrisDeep} /><path d="M0 0h1200v64H0z" fill="#082c28" />
      {[90, 330, 570, 810, 1050].map((x) => <path key={x} d={`M${x} 26h90v12h-90z`} fill={P.paper} opacity="0.8" />)}

      {/* The window */}
      <path d="M770 108h430v222H770z" fill="#a9cfe6" /><path d="M770 262h430v68H770z" fill="#8d9aa3" /><path d="M770 252q80-26 170-8t260-10v28H770z" fill="#6d8f86" />
      <path d="M800 156h74q-4-20-26-16-18-18-32 2-18-4-16 14zM1040 138h60q-4-16-22-12-14-14-26 2-12-2-12 10z" fill={P.paper} opacity="0.85" />
      <g><path d="M1134 296v-90h24v90z" fill={P.silver} /><path d="m1112 206 8-38h52l8 38z" fill={P.slate} /><path d="M1118 176h56v14h-56z" fill={P.marigoldLight} /><path d="M1114 160h64v10h-64z" fill={P.paper} /><path d="M1146 160v-28" stroke={P.paper} strokeWidth="4" /></g>
      <g>
        <path d="M822 272q-2-26 34-30h170l42-54h26l-20 62q8 26-30 30H862q-36 2-40-8z" fill={P.paper} /><path d="m1026 242 42-54h26l-20 62z" fill={P.brickLight} />
        <path d="M832 262q4-14 24-16l6 14z" fill={P.slate} />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={884 + i * 16} y="252" width="8" height="10" rx="3" fill={P.slate} />)}
        <path d="m920 272 60 36h34l-24-36z" fill={P.silverDeep} /><path d="M826 270h232l-6 8H862q-28 2-36-8z" fill={P.brickLight} /><path d="M868 280v18M986 282v16" stroke={P.ink} strokeWidth="5" /><circle cx="868" cy="302" r="8" fill={P.ink} /><circle cx="986" cy="302" r="8" fill={P.ink} />
      </g>
      <path d="M770 108h430M770 330h430M770 108v222M912 108v222M1056 108v222" stroke={P.silverDeep} strokeWidth="9" />

      {/* Floor */}
      <path d="M0 520h1200v230H0z" fill="#55716c" /><path d="M0 520h1200v10H0z" fill="#0a332e" /><path d="M0 610h1200M0 690h1200M250 530 120 750M500 530l-60 220M720 530l30 220M960 530l120 220" stroke="#4a645f" strokeWidth="4" />

      {/* Gate */}
      <path d="M796 520V402h172v118z" fill={P.ink} /><path d="M806 412h74v108h-74zM886 412h74v108h-74z" fill="#7fa0ad" /><path d="M883 402v118" stroke={P.silver} strokeWidth="5" />
      <circle cx="844" cy="464" r="25" fill={P.marigold} /><text x="844" y="474" textAnchor="middle" fontSize="28" fontWeight="800" fill={P.ink} className="font-en">14</text>
      <path d="M790 334h184v36H790z" fill={P.marigold} /><text x="868" y="361" textAnchor="middle" fontSize="24" fontWeight="700" fill={P.ink} className="font-en">Salidas</text><path d="M934 352h22m-9-9 9 9-9 9" stroke={P.ink} strokeWidth="5" fill="none" />

      {/* Clock and departures */}
      <path d="M480 0v52" stroke={P.silverDeep} strokeWidth="6" /><circle cx="480" cy="97" r="46" fill={P.paper} stroke={P.slate} strokeWidth="9" /><path d="M480 97V66M480 97V76" stroke={P.ink} strokeWidth="6" strokeLinecap="round" /><circle cx="480" cy="97" r="5" fill={P.brickLight} />
      <path d="M600 40v36M744 40v36" stroke={P.silverDeep} strokeWidth="6" /><rect x="556" y="72" width="194" height="172" fill={P.ink} stroke={P.slate} strokeWidth="6" />
      {[['12:40', 'Bogotá'], ['13:00', 'Madrid'], ['13:25', 'Lima'], ['14:10', 'Quito'], ['14:45', 'Cancún']].map(([time, city], i) => <g key={city} className="font-en" fontSize="20" fontWeight="600"><text x="570" y={106 + i * 30} fill={P.marigold}>{time}</text><text x="636" y={106 + i * 30} fill={P.paper}>{city}</text></g>)}

      {/* The agent behind the desk */}
      <path d="M160 450c0-60 22-90 86-90s86 30 86 90z" fill={P.indigo} /><path d="m224 362 22 34 22-34z" fill={P.paper} /><path d="m228 372 18 12 18-12-4 26h-28z" fill={P.brickLight} />
      <rect x="230" y="326" width="32" height="42" rx="10" fill={P.skinLight} /><ellipse cx="246" cy="296" rx="37" ry="44" fill={P.skinLight} /><path d="M206 304c-8-56 16-74 42-74 30 0 48 24 38 76 14 14 8 40-6 40-2-24-6-50-18-68-16 12-34 14-44 12-4 18-2 40-6 54-14-4-16-24-6-40z" fill={P.woodDeep} /><path d="M234 312q12 10 24 0" stroke={P.brick} strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="233" cy="294" r="3.500" fill={P.ink} /><circle cx="260" cy="294" r="3.500" fill={P.ink} />

      {/* The desk */}
      <path d="M100 440h300v134H100z" fill={P.brick} /><path d="M88 430h324v18H88z" fill={P.paper} /><path d="M132 478h236v64H132z" fill={P.brickDeep} /><text x="250" y="520" textAnchor="middle" fontSize="30" fontWeight="700" fill={P.paper} className="font-en">Documentación</text>
      <path d="m128 428 5-36h64l5 36z" fill={P.paper} /><path d="M142 404h34M140 416h26" stroke={P.silverDeep} strokeWidth="4" /><path d="M184 396v30" stroke={P.brickLight} strokeWidth="5" strokeDasharray="4 4" />
      <path d="m322 428 3-46h38l3 46z" fill={P.cochineal} /><circle cx="344" cy="403" r="9" fill="none" stroke={P.marigold} strokeWidth="4" /><path d="M334 420h20" stroke={P.marigold} strokeWidth="4" />

      {/* Scales */}
      <path d="M36 596h110v26H36z" fill={P.silver} /><path d="M26 620h130v16H26z" fill={P.slate} /><path d="M46 596V540h36v56" fill={P.slate} /><path d="M51 546h26v20H51z" fill="#0f3a2a" /><text x="64" y="562" textAnchor="middle" fontSize="16" fontWeight="700" fill="#8ff0b4" className="font-en">0.0</text>

      {/* Suitcase, backpack, trolley */}
      <path d="M440 530h44v26h-44z" fill="none" stroke={P.silver} strokeWidth="7" /><rect x="412" y="550" width="100" height="116" rx="10" fill={P.marigold} /><path d="M436 552v112M462 552v112M488 552v112" stroke={P.marigoldDeep} strokeWidth="5" /><circle cx="430" cy="672" r="9" fill={P.ink} /><circle cx="494" cy="672" r="9" fill={P.ink} />
      <path d="M548 584q22-32 44 0" fill="none" stroke={P.cochinealDeep} strokeWidth="8" /><path d="M530 676v-66q0-34 40-34t40 34v66z" fill={P.cochinealLight} /><path d="M544 632h52v40h-52z" fill={P.cochineal} /><path d="M544 612h52" stroke={P.cochinealDeep} strokeWidth="5" /><path d="M570 632v14" stroke={P.marigold} strokeWidth="5" />
      <g fill="none" stroke={P.silver} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"><path d="M664 520h30l18 122h84" /><path d="M700 560h52M704 588h60M708 616h72" strokeWidth="6" /></g><path d="M706 640h96v10h-96z" fill={P.silverDeep} /><circle cx="722" cy="668" r="13" fill={P.ink} /><circle cx="788" cy="668" r="13" fill={P.ink} />

      {/* Seats */}
      <path d="M986 640h200v12H986z" fill={P.slate} /><path d="M1010 650v40M1162 650v40" stroke={P.slate} strokeWidth="10" />
      {[990, 1056, 1122].map((x) => <g key={x}><path d={`M${x} 540h56v66h-56z`} fill={P.indigoLight} /><path d={`M${x - 3} 606h62v34h-62z`} fill={P.indigo} /></g>)}
    </>
  );
}
