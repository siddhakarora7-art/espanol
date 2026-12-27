import { P } from './ink.ts';

/** Evening at the small restaurant: a cochineal wall, a laid table and the waiter on his way. */
export function Restaurant() {
  return (
    <>
      <rect width="1200" height="750" fill={P.cochineal} />
      <rect y="330" width="1200" height="120" fill={P.cochinealDeep} />
      <rect y="322" width="1200" height="12" fill={P.woodDeep} />
      {/* Lamplight on the wall */}
      <ellipse cx="620" cy="90" rx="430" ry="250" fill={P.cochinealLight} opacity="0.28" />
      <path d="M620 0v44" stroke={P.ink} strokeWidth="5" /><path d="M556 86q64-84 128 0z" fill={P.marigold} /><ellipse cx="620" cy="87" rx="64" ry="9" fill={P.marigoldLight} />

      {/* The picture: a volcano at dusk */}
      <g transform="translate(332 80)">
        <rect width="200" height="164" fill={P.woodDeep} /><rect x="10" y="10" width="180" height="144" fill={P.marigoldLight} />
        <circle cx="140" cy="54" r="19" fill={P.brickLight} />
        <path d="M10 124 78 48l14 10 14-8 64 74z" fill={P.indigo} /><path d="m62 66 16-18 14 10 14-8 13 15-14 8-12-8-13 9z" fill={P.paper} />
        <path d="M10 118q48-16 96 0t84-6v42H10z" fill={P.verdigris} />
      </g>

      {/* A window onto the night street */}
      <g transform="translate(60 60)">
        <rect width="180" height="200" fill={P.woodDeep} /><rect x="12" y="12" width="156" height="176" fill={P.indigoDeep} />
        <path d="M12 120h44V84h40v50h30v-34h42v88H12z" fill={P.indigo} />
        {[[66, 96], [80, 96], [66, 114], [136, 112], [150, 112], [24, 134], [38, 150], [104, 148]].map(([x, y]) => <rect key={`${x} ${y}`} x={x} y={y} width="8" height="10" fill={P.marigold} />)}
        <circle cx="132" cy="44" r="13" fill={P.paper} /><path d="M90 12v176M12 100h156" stroke={P.woodDeep} strokeWidth="8" />
      </g>

      {/* The waiter */}
      <g>
        <path d="M856 470c0-116 22-176 98-176s98 60 98 176z" fill={P.ink} />
        <path d="m922 298 32 92 32-92z" fill={P.paper} /><path d="m938 310 16 10 16-10v22l-16-9-16 9z" fill={P.brickLight} />
        <rect x="936" y="258" width="36" height="46" rx="12" fill={P.skin} />
        <ellipse cx="954" cy="222" rx="42" ry="50" fill={P.skin} />
        <path d="M910 218c-6-60 26-74 50-72 34 2 46 26 38 72-4-22-12-32-20-38-20 10-48 6-58 4-6 8-8 18-10 34z" fill={P.ink} />
        <path d="M938 238q16 13 32 0" stroke={P.woodDeep} strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="938" cy="216" r="3.500" fill={P.ink} /><circle cx="970" cy="216" r="3.500" fill={P.ink} />
        <path d="M858 460c-4-60 0-100 26-132l28 26-14 112z" fill={P.ink} />
        <path d="M1046 372 1108 330l-10-24-70 24z" fill={P.ink} /><circle cx="1112" cy="312" r="16" fill={P.skin} />
        <ellipse cx="1112" cy="292" rx="74" ry="10" fill={P.silver} /><path d="M1076 288q0-44 36-44t36 44z" fill={P.silverDeep} /><circle cx="1112" cy="240" r="7" fill={P.silver} />
      </g>

      {/* The next table's chair, close on the left */}
      <g fill={P.wood}>
        <path d="M-20 360q0-24 22-24h88q22 0 22 24v30H-20z" /><rect x="-16" y="380" width="20" height="300" /><rect x="90" y="380" width="22" height="300" />
        <rect x="-10" y="410" width="110" height="16" /><rect x="-10" y="446" width="110" height="16" /><rect x="-10" y="482" width="110" height="16" />
        <path d="M-20 536h150v30H-20z" fill={P.brickLight} />
      </g>

      {/* The table */}
      <path d="M150 440h900l150 212v98H0V652z" fill={P.paper} />
      <path d="M0 652h1200v98H0z" fill={P.paperDeep} />
      <path d="M212 466h776l128 160H84z" fill="none" stroke={P.indigoLight} strokeWidth="4" opacity="0.5" />
      <path d="M0 652h1200v12H0z" fill={P.indigoLight} opacity="0.35" />

      {/* Menu, standing open */}
      <path d="m126 560 14-136 58-10v148z" fill={P.verdigrisDeep} /><path d="m198 414 52 16-6 138-46-6z" fill={P.verdigris} />
      <path d="m138 546 10-112 42-8v122z" fill={P.paper} /><path d="M154 452h28M153 470h29M152 488h30M151 506h30M150 524h31" stroke={P.silverDeep} strokeWidth="4" />
      <path d="m208 436 32 9M208 458l31 7M207 480l31 5M207 502l31 3" stroke={P.marigoldLight} strokeWidth="4" />

      {/* Candle, with its light on the cloth */}
      <ellipse cx="390" cy="512" rx="112" ry="22" fill={P.marigoldLight} opacity="0.5" />
      <ellipse cx="390" cy="508" rx="38" ry="9" fill={P.marigoldDeep} /><rect x="378" y="430" width="24" height="78" fill={P.marigoldLight} /><path d="M390 380c22 26 14 46 0 46s-20-18 0-46z" fill={P.marigold} /><path d="M390 400c9 12 6 22 0 22s-9-9 0-22z" fill={P.paper} />

      {/* Napkin, fork, plate, soup, knife, spoon */}
      <path d="m244 566 62-6 10 98-88 6z" fill={P.brickLight} /><path d="m244 566 62-6-66 66z" fill={P.brick} />
      <g stroke={P.silverDeep} strokeWidth="8" strokeLinecap="round" fill="none">
        <path d="M354 590v74M340 540v30q0 20 14 20t14-20v-30M354 540v44" strokeWidth="6" /><path d="M354 604v60" />
        <path d="M642 612v54" /><path d="M690 598v68" />
      </g>
      <path d="M636 616V536q18 12 14 80z" fill={P.silver} stroke={P.silverDeep} strokeWidth="2" /><ellipse cx="690" cy="566" rx="15" ry="28" fill={P.silver} stroke={P.silverDeep} strokeWidth="2" />
      <ellipse cx="504" cy="586" rx="124" ry="58" fill={P.indigoDeep} opacity="0.25" /><ellipse cx="504" cy="576" rx="122" ry="56" fill={P.indigo} /><ellipse cx="504" cy="572" rx="98" ry="42" fill={P.indigoLight} />
      <path d="M422 530q4 64 82 64t82-64z" fill={P.paperDeep} /><ellipse cx="504" cy="530" rx="82" ry="27" fill={P.paper} /><ellipse cx="504" cy="532" rx="68" ry="20" fill={P.brickLight} />
      <path d="M470 530q16-10 32 2t36-4" stroke={P.marigoldLight} strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="528" cy="540" r="5" fill={P.leaf} /><circle cx="484" cy="541" r="4" fill={P.leaf} />

      {/* Glass, jug, salt */}
      <path d="m720 466 8 102h44l8-102z" fill={P.silver} opacity="0.55" /><path d="m723 500 5 68h44l5-68z" fill={P.indigoLight} opacity="0.5" /><ellipse cx="750" cy="466" rx="30" ry="7" fill="none" stroke={P.silverDeep} strokeWidth="3" />
      <path d="M806 400h74l-6 50q26 30 16 66-6 18-46 18t-46-18q-10-36 14-66z" fill={P.verdigrisLight} /><path d="M878 420q44-8 40 40-4 32-32 34" fill="none" stroke={P.verdigrisLight} strokeWidth="11" /><path d="M806 400h74l-1 12h-72z" fill={P.verdigris} /><path d="M808 470q34 12 70 0" stroke={P.paper} strokeWidth="5" fill="none" />
      <path d="m944 528 8-28h28l8 28v46h-44z" fill={P.paperDeep} stroke={P.silverDeep} strokeWidth="3" /><path d="M950 506q0-16 16-16t16 16z" fill={P.silverDeep} /><text x="966" y="560" textAnchor="middle" fontSize="24" fontWeight="700" fill={P.slate}>S</text>

      {/* The bill, on its little tray */}
      <path d="m1010 636 14-54h128l22 54z" fill={P.ink} /><path d="m1040 622 8-64 76-4 10 66z" fill={P.paper} />
      <path d="M1062 574h42M1061 588h34M1060 602h48" stroke={P.silverDeep} strokeWidth="4" /><circle cx="1146" cy="616" r="11" fill={P.marigold} />
    </>
  );
}
