import { P } from './ink.ts';

const Windows = ({ x, y, across, down, gap = 62, fall = 88 }: { x: number; y: number; across: number; down: number; gap?: number; fall?: number }) => (
  <>{Array.from({ length: across * down }, (_, i) => {
    const left = x + (i % across) * gap, top = y + Math.floor(i / across) * fall;
    return <g key={i}><rect x={left} y={top} width="30" height="52" fill={P.slate} /><path d={`M${left + 15} ${top}v52M${left} ${top + 24}h30`} stroke={P.paper} strokeWidth="3" /><path d={`M${left - 5} ${top + 55}h40`} stroke={P.ink} strokeWidth="5" /></g>;
  })}</>
);

/** The centre of Madrid on a bright morning, built up in layers like a paper theatre. */
export function Street() {
  return (
    <>
      <rect width="1200" height="750" fill="#9cc3e6" /><path d="M0 330h1200v130H0z" fill="#c7dcec" />
      <circle cx="640" cy="70" r="36" fill={P.marigoldLight} />

      {/* Far down the street */}
      <path d="M560 440V250h50v-34h60v224z" fill={P.silver} /><path d="M640 440V290h70v150z" fill={P.silverDeep} opacity="0.6" />

      {/* The old building with its dome */}
      <g>
        <path d="M396 440V150h196v290z" fill={P.paper} /><path d="M388 150h212v16H388z" fill={P.paperDeep} /><path d="M396 372h196v68H396z" fill={P.paperDeep} />
        <path d="M428 150V112h132v38z" fill={P.paperDeep} /><path d="M436 112q0-72 58-72t58 72z" fill={P.slate} /><path d="M494 40V12" stroke={P.marigold} strokeWidth="6" /><circle cx="494" cy="12" r="6" fill={P.marigold} />
        <path d="M466 110q0-46 28-68M522 110q0-46-28-68" stroke={P.marigold} strokeWidth="3" fill="none" /><Windows x={414} y={184} across={3} down={2} gap={66} /><path d="M414 440v-46h36v46zM480 440v-46h36v46zM546 440v-46h30v46z" fill={P.slate} />
      </g>

      {/* The right-hand side: chemist's below, flats above */}
      <path d="M690 452V60h510v392z" fill={P.brickLight} /><path d="M682 52h518v16H682z" fill={P.paper} /><Windows x={776} y={96} across={7} down={2} gap={62} fall={98} />
      <path d="M690 312h510v140H690z" fill={P.paper} /><path d="M766 336h112v116H766z" fill={P.slate} /><path d="M898 336h76v116h-76z" fill={P.verdigrisDeep} /><path d="M766 336h112v14H766zM898 336h76v14h-76z" fill={P.verdigrisLight} />
      <path d="M690 296h22" stroke={P.ink} strokeWidth="5" />
      <path d="M704 256h32v28h28v32h-28v28h-32v-28h-28v-32h28z" fill="#1f9d55" stroke={P.paper} strokeWidth="5" />
      <path d="M1000 336h180v116h-180z" fill={P.slate} /><path d="M1012 348h72v104h-72zM1096 348h72v104h-72z" fill="#7d93a8" />

      {/* The left-hand side: café below, balconies above */}
      <path d="M0 470V20h262v450z" fill={P.marigoldLight} /><path d="M0 12h272v18H0z" fill={P.paper} />
      {[34, 134].map((x) => <g key={x}><rect x={x} y="60" width="60" height="66" fill={P.slate} /><path d={`M${x + 30} 60v66`} stroke={P.paper} strokeWidth="4" /></g>)}
      <g><rect x="128" y="160" width="70" height="92" fill={P.slate} /><path d="M163 160v92" stroke={P.paper} strokeWidth="4" /><rect x="28" y="160" width="60" height="92" fill={P.slate} /><path d="M58 160v92" stroke={P.paper} strokeWidth="4" />
        <path d="M100 250h126v10H100z" fill={P.ink} /><path d="M104 202h118M108 202v50M126 202v50M144 202v50M162 202v50M180 202v50M198 202v50M216 202v50" stroke={P.ink} strokeWidth="4" />
        {[116, 142, 168, 194].map((x, i) => <g key={x}><circle cx={x} cy="206" r="10" fill={i % 2 ? P.cochinealLight : P.brickLight} /><circle cx={x + 11} cy="211" r="8" fill={P.leaf} /></g>)}</g>
      <path d="M0 340h262v130H0z" fill={P.verdigrisDeep} /><rect x="26" y="376" width="94" height="94" fill="#f3d99a" /><rect x="142" y="376" width="54" height="94" fill="#c99f52" />
      <path d="M12 330h238v30H12z" fill={P.verdigris} /><text x="131" y="353" textAnchor="middle" fontSize="22" fontWeight="700" letterSpacing="3" fill={P.paper} className="font-en">CAFETERÍA</text>
      <path d="M46 470v-46h54v46M60 424q13-26 26 0" fill={P.woodDeep} />

      {/* Pavements and road */}
      <path d="M0 440h1200v310H0z" fill="#59616b" />
      <path d="M0 452h600L470 750H0z" fill={P.paperDeep} /><path d="m600 452-130 298h16l128-298z" fill={P.silverDeep} />
      <path d="M730 452h470v92z" fill={P.paperDeep} /><path d="m730 452 470 92v14L718 452z" fill={P.silverDeep} />
      <path d="M0 520h570M0 604h534M0 694h494M120 452 30 750M260 452l-70 298M400 452l-60 298" stroke={P.silver} strokeWidth="2.500" />
      {/* Zebra crossing */}
      {[520, 606, 692, 778, 864, 950, 1036].map((x) => <path key={x} d={`M${x + 18} 616h46l${(x - 780) * 0.05} 78h-52z`} fill={P.paper} transform={`translate(${(x - 600) * 0.03} 0)`} />)}

      {/* The tree and the lamp */}
      <path d="M276 470V300h16v170z" fill={P.woodDeep} /><path d="M284 156c40-10 70 20 62 54 26 20 14 62-20 64-18 20-60 22-78 2-36 2-52-38-28-62-6-36 28-62 64-58z" fill={P.leaf} /><path d="M286 186c22-8 42 12 36 32M246 236c8 18 30 20 42 8" stroke={P.leafDeep} strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M256 466h56v14h-56z" fill={P.silverDeep} />
      <path d="M362 510V330" stroke={P.ink} strokeWidth="9" /><path d="M350 510h24l5 16h-34z" fill={P.ink} /><path d="m344 316 7-46h22l7 46z" fill={P.marigoldLight} stroke={P.ink} strokeWidth="5" /><path d="M346 270q16-24 32 0zM350 316h24l-5 16h-14z" fill={P.ink} />

      {/* Tables outside */}
      <path d="M222 640V478" stroke={P.silverDeep} strokeWidth="8" /><path d="M108 510q114-92 228 0z" fill={P.brickLight} /><path d="M184 510q14-50 38-68 24 18 38 68zM108 510q30-40 76-58-22 24-34 58z" fill={P.paper} />
      <ellipse cx="222" cy="580" rx="58" ry="13" fill={P.silver} /><path d="M196 644h52" stroke={P.silverDeep} strokeWidth="8" strokeLinecap="round" /><path d="M206 562h16v14h-16zM234 564h14v12h-14z" fill={P.paper} />
      {[[132, 1], [312, -1]].map(([x, s]) => <g key={x} transform={`translate(${x} 0) scale(${s} 1)`} stroke={P.verdigris} strokeWidth="8" strokeLinecap="round" fill="none"><path d="M0 540v104M0 604h42v40" /><path d="M0 546q10 24 0 48" strokeWidth="14" /></g>)}

      {/* Underground sign and stairs */}
      <path d="M414 592h78v-54h-78z" fill={P.ink} /><path d="M414 538h78M414 538v54M440 538v54M466 538v54M492 538v54" stroke={P.silver} strokeWidth="5" /><path d="M453 540v-26" stroke={P.silver} strokeWidth="9" />
      <path d="m453 446 50 40-50 40-50-40z" fill="#fff" stroke="#d8232a" strokeWidth="11" /><rect x="409" y="471" width="88" height="30" fill={P.indigo} /><text x="453" y="494" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff" className="font-en">Metro</text>

      {/* Postbox */}
      <path d="M514 574v-78q0-22 21-22t21 22v78z" fill={P.marigold} /><path d="M514 512h42" stroke={P.marigoldDeep} strokeWidth="5" /><path d="M522 500h26" stroke={P.ink} strokeWidth="6" /><path d="M526 532q9 10 18 0" stroke={P.indigo} strokeWidth="5" fill="none" /><path d="M510 570h50v10h-50z" fill={P.marigoldDeep} />

      {/* Traffic light */}
      <path d="M600 600V424" stroke={P.ink} strokeWidth="10" /><rect x="580" y="324" width="40" height="102" rx="8" fill={P.ink} /><circle cx="600" cy="344" r="13" fill="#ff4a36" /><circle cx="600" cy="375" r="12" fill="#5d4a13" /><circle cx="600" cy="406" r="12" fill="#16402a" />

      {/* Bus */}
      <path d="M784 556h160v18H784z" fill={P.ink} opacity="0.35" /><path d="M792 552h26v20h-26zM910 552h26v20h-26z" fill={P.ink} />
      <rect x="780" y="378" width="168" height="180" rx="14" fill={P.indigo} /><rect x="794" y="418" width="140" height="78" rx="6" fill="#bfd9ea" /><path d="M864 418v78" stroke={P.indigo} strokeWidth="5" /><rect x="800" y="388" width="128" height="24" fill={P.ink} /><text x="864" y="407" textAnchor="middle" fontSize="19" fontWeight="700" fill={P.marigold} className="font-en">27 CENTRO</text>
      <circle cx="804" cy="526" r="11" fill={P.marigoldLight} /><circle cx="924" cy="526" r="11" fill={P.marigoldLight} /><path d="M832 520h64v16h-64z" fill={P.paper} /><path d="M780 430h-16v32h10M948 430h16v32h-10" stroke={P.ink} strokeWidth="6" fill="none" />

      {/* Stop */}
      <path d="M1060 524V376h116v148" fill="none" stroke={P.slate} strokeWidth="9" /><path d="M1068 400h100v96h-100z" fill="#dcebf4" opacity="0.75" /><path d="M1046 362h144v18h-144z" fill={P.indigo} /><path d="M1072 484h92v12h-92z" fill={P.wood} /><circle cx="1116" cy="334" r="24" fill={P.indigo} stroke={P.paper} strokeWidth="5" /><path d="M1104 322h24v20h-24zM1107 344h6M1119 344h6" stroke={P.paper} strokeWidth="4" fill="none" />

      {/* Bicycle */}
      <g stroke={P.ink} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="970" cy="622" r="37" /><circle cx="1072" cy="622" r="37" /><g stroke={P.cochinealLight} strokeWidth="8"><path d="M970 622l28-54h52l22 54M998 568l20 54h-48M1018 622l32-54" /></g><path d="M1050 568l-6-26h-20M998 568l-5-18M978 548h30" /></g>
    </>
  );
}
