import type { SimpleTense, VerbSpec } from '../src/language/conjugate.ts';

type Extra = Omit<VerbSpec, 'inf' | 'en'>;
const table: Record<string, VerbSpec> = {};

const add = (inf: string, en: string, extra: Extra = {}) => {
  if (table[inf]) throw new Error(`Verb listed twice: ${inf}`);
  table[inf] = { inf, en, ...extra };
};
/** Adds verbs written as "infinitive=meaning", all sharing the same pattern. */
const group = (list: string, extra: Extra = {}) => {
  for (const entry of list.split(';').map((s) => s.trim()).filter(Boolean)) {
    const [inf, en] = entry.split('=');
    add(inf!, en!, extra);
  }
};
/** Adds a prefixed verb that conjugates like an existing one: tener → mantener. */
const like = (base: string, prefix: string, en: string, extra: Extra = {}) => {
  const b = table[base]!;
  const pre = (s?: string) => (s === undefined ? undefined : prefix + s);
  const forms = Object.fromEntries(
    Object.entries(b.forms ?? {}).map(([tense, map]) => [
      tense,
      Object.fromEntries(Object.entries(map).map(([p, f]) => [p, prefix + f])),
    ]),
  ) as VerbSpec['forms'];
  const spec: Record<string, unknown> = {
    stem: b.stem, yo: pre(b.yo), pret: pre(b.pret), fut: pre(b.fut), subj: pre(b.subj),
    gerund: pre(b.gerund), participle: pre(b.participle), forms, ...extra,
  };
  for (const key of Object.keys(spec)) if (spec[key] === undefined) delete spec[key];
  add(prefix + base, en, spec as Extra);
};
const same = (tense: SimpleTense, forms: string) => {
  const [yo, tu, el, nosotros, vosotros, ellos] = forms.split(' ');
  return { [tense]: { yo, tu, el, nosotros, vosotros, ellos } } as VerbSpec['forms'];
};

// Regular, including spelling changes the conjugator derives by rule.
group(`
  hablar=to speak; escuchar=to listen; estudiar=to study; trabajar=to work; llamar=to call;
  practicar=to practise; comprar=to buy; pagar=to pay; buscar=to look for; llegar=to arrive;
  tomar=to take, to drink; mirar=to look at; llevar=to carry, to wear; caminar=to walk;
  cocinar=to cook; limpiar=to clean; ayudar=to help; necesitar=to need; preguntar=to ask;
  contestar=to answer; esperar=to wait, to hope; entrar=to enter; viajar=to travel;
  visitar=to visit; bailar=to dance; cantar=to sing; nadar=to swim; descansar=to rest;
  desayunar=to have breakfast; cenar=to have dinner; terminar=to finish; usar=to use;
  dejar=to leave, to let; pasar=to pass, to happen; tocar=to touch, to play; sacar=to take out;
  cambiar=to change; ganar=to win, to earn; gastar=to spend; olvidar=to forget;
  levantar=to lift; duchar=to shower; lavar=to wash; bañar=to bathe; afeitar=to shave;
  peinar=to comb; maquillar=to put on make-up; quedar=to stay, to remain; preocupar=to worry;
  enojar=to anger; alegrar=to make happy; cansar=to tire; casar=to marry; mudar=to move house;
  relajar=to relax; quejar=to complain; equivocar=to mistake; imaginar=to imagine;
  gustar=to be pleasing; encantar=to delight; interesar=to interest; molestar=to bother;
  importar=to matter; faltar=to be lacking; opinar=to think, to have an opinion;
  invitar=to invite; celebrar=to celebrate; planear=to plan; organizar=to organise;
  reservar=to reserve; alquilar=to rent; manejar=to drive; doblar=to turn, to fold;
  cruzar=to cross; bajar=to go down; explicar=to explain; expresar=to express;
  comparar=to compare; mejorar=to improve; aumentar=to increase; lograr=to achieve;
  intentar=to try; evitar=to avoid; aceptar=to accept; rechazar=to reject; dudar=to doubt;
  desear=to wish; aconsejar=to advise; solicitar=to request; entregar=to hand in;
  firmar=to sign; contratar=to hire; renunciar=to resign; negociar=to negotiate;
  presentar=to present; analizar=to analyse; publicar=to publish; informar=to inform;
  destacar=to highlight; señalar=to point out; afirmar=to state; criticar=to criticise;
  apoyar=to support; respetar=to respect; considerar=to consider;
  participar=to take part; votar=to vote; protestar=to protest; causar=to cause;
  afectar=to affect; solucionar=to solve; cuidar=to look after; ahorrar=to save;
  arreglar=to fix; prestar=to lend; regalar=to give as a gift; enseñar=to teach, to show;
  abrazar=to hug; besar=to kiss; llorar=to cry; gritar=to shout;
  tratar=to treat, to try; lamentar=to regret; extrañar=to miss;
  adaptar=to adapt; superar=to overcome; fracasar=to fail; confirmar=to confirm;
  cancelar=to cancel; revisar=to check; subrayar=to underline, to stress; resaltar=to highlight;
  charlar=to chat; chismear=to gossip; colaborar=to collaborate;
  comentar=to comment; concentrar=to concentrate; funcionar=to work, to function;
  guardar=to keep, to save; anotar=to note down; matizar=to qualify, to nuance;
  argumentar=to argue; reclamar=to complain, to claim; investigar=to investigate;
  luchar=to fight; crear=to create; desarrollar=to develop; aprovechar=to make the most of;
  comer=to eat; beber=to drink; leer=to read; vender=to sell; aprender=to learn;
  comprender=to understand; correr=to run; deber=to owe, must; responder=to respond;
  creer=to believe; meter=to put in; prometer=to promise;
  depender=to depend; sorprender=to surprise; coger=to take (Spain); proteger=to protect;
  recoger=to pick up; escoger=to choose; ofrecer=to offer; conocer=to know, to meet;
  parecer=to seem; crecer=to grow; agradecer=to thank; nacer=to be born;
  reconocer=to recognise; desaparecer=to disappear; convencer=to convince; vencer=to defeat;
  establecer=to establish; suceder=to happen;
  vivir=to live; recibir=to receive; subir=to go up; decidir=to decide; compartir=to share;
  permitir=to allow; discutir=to argue, to discuss; asistir=to attend; existir=to exist;
  insistir=to insist; ocurrir=to happen; dirigir=to direct; exigir=to demand;
  construir=to build; incluir=to include; influir=to influence; contribuir=to contribute;
  concluir=to conclude; resumir=to summarise; añadir=to add; admitir=to admit;
  quitar=to remove; cepillar=to brush; disfrutar=to enjoy; escapar=to escape;
  observar=to observe; tirar=to throw; perdonar=to forgive; obedecer=to obey; mezclar=to mix;
  cortar=to cut; batir=to beat; exagerar=to exaggerate; sospechar=to suspect; temer=to fear;
  jubilar=to pension off; donar=to donate; adjuntar=to attach; echar=to throw; atacar=to attack;
  mencionar=to mention; reciclar=to recycle; verificar=to verify; fomentar=to encourage;
  desempeñar=to carry out; reflejar=to reflect; susurrar=to whisper; captar=to capture;
  ceder=to give way; ofender=to offend; empeorar=to get worse; inspirar=to inspire;
  valorar=to value; perfeccionar=to perfect; avanzar=to advance; atrever=to dare;
  sufrir=to suffer; cumplir=to fulfil, to turn (an age); ocupar=to occupy
`);

// Stem changes.
group(`pensar=to think; empezar=to begin; comenzar=to begin; cerrar=to close;
  despertar=to wake up; sentar=to seat; recomendar=to recommend; entender=to understand;
  perder=to lose; negar=to deny; defender=to defend; nevar=to snow`, { stem: 'ie' });
group(`encontrar=to find; almorzar=to have lunch; costar=to cost; contar=to count, to tell;
  recordar=to remember; mostrar=to show; probar=to try, to taste; soñar=to dream;
  acostar=to put to bed; jugar=to play; mover=to move; doler=to hurt; llover=to rain;
  acordar=to agree; demostrar=to demonstrate; volar=to fly; rogar=to beg; sonar=to ring, to sound;
  soltar=to let go`, { stem: 'ue' });
group('sentir=to feel; preferir=to prefer; divertir=to amuse; sugerir=to suggest; mentir=to lie; '
  + 'referir=to refer; convertir=to convert; invertir=to invest; arrepentir=to regret', { stem: 'ie' });
group('dormir=to sleep', { stem: 'ue' });
group(`pedir=to ask for; servir=to serve; repetir=to repeat; vestir=to dress; seguir=to follow;
  conseguir=to get, to manage; elegir=to choose; despedir=to say goodbye to; medir=to measure`,
  { stem: 'i' });
add('morir', 'to die', { stem: 'ue', participle: 'muerto' });
add('volver', 'to return', { stem: 'ue', participle: 'vuelto' });
like('volver', 'de', 'to give back');
add('resolver', 'to resolve', { stem: 'ue', participle: 'resuelto' });

// Written accent when the stem is stressed.
group('enviar=to send; confiar=to trust; variar=to vary; esquiar=to ski; continuar=to continue; '
  + 'actuar=to act; graduar=to graduate; evaluar=to evaluate; reunir=to gather; '
  + 'prohibir=to forbid', { hiatus: true });

// Irregular participles.
add('abrir', 'to open', { participle: 'abierto' });
add('cubrir', 'to cover', { participle: 'cubierto' });
like('cubrir', 'des', 'to discover');
add('escribir', 'to write', { participle: 'escrito' });
add('describir', 'to describe', { participle: 'descrito' });
add('romper', 'to break', { participle: 'roto' });
add('imprimir', 'to print', { participle: 'impreso' });

// Irregular verbs.
add('ser', 'to be', {
  subj: 'se', forms: {
    present: { yo: 'soy', tu: 'eres', vos: 'sos', el: 'es', nosotros: 'somos', vosotros: 'sois', ellos: 'son' },
    ...same('preterite', 'fui fuiste fue fuimos fuisteis fueron'),
    ...same('imperfect', 'era eras era éramos erais eran'),
    imperative: { tu: 'sé', vos: 'sé' },
  },
});
add('estar', 'to be', {
  pret: 'estuv', forms: {
    ...same('present', 'estoy estás está estamos estáis están'),
    ...same('subjPresent', 'esté estés esté estemos estéis estén'),
  },
});
add('ir', 'to go', {
  subj: 'vay', gerund: 'yendo', forms: {
    present: { yo: 'voy', tu: 'vas', vos: 'vas', el: 'va', nosotros: 'vamos', vosotros: 'vais', ellos: 'van' },
    ...same('preterite', 'fui fuiste fue fuimos fuisteis fueron'),
    ...same('imperfect', 'iba ibas iba íbamos ibais iban'),
    imperative: { tu: 've', vos: 'andá', nosotros: 'vamos' },
  },
});
add('haber', 'to have (auxiliary)', {
  pret: 'hub', fut: 'habr', subj: 'hay', forms: {
    present: { yo: 'he', tu: 'has', vos: 'has', el: 'ha', nosotros: 'hemos', vosotros: 'habéis', ellos: 'han' },
  },
});
add('tener', 'to have', {
  stem: 'ie', yo: 'tengo', pret: 'tuv', fut: 'tendr', forms: { imperative: { tu: 'ten' } },
});
like('tener', 'man', 'to maintain', { forms: { imperative: { tu: 'mantén' } } });
like('tener', 'ob', 'to obtain', { forms: { imperative: { tu: 'obtén' } } });
add('hacer', 'to do, to make', {
  yo: 'hago', pret: 'hic', fut: 'har', participle: 'hecho',
  forms: { preterite: { el: 'hizo' }, imperative: { tu: 'haz' } },
});
add('decir', 'to say, to tell', {
  stem: 'i', yo: 'digo', pret: 'dij', fut: 'dir', participle: 'dicho',
  forms: { imperative: { tu: 'di' } },
});
add('poder', 'to be able to', { stem: 'ue', pret: 'pud', fut: 'podr', gerund: 'pudiendo' });
add('querer', 'to want', { stem: 'ie', pret: 'quis', fut: 'querr' });
add('poner', 'to put', {
  yo: 'pongo', pret: 'pus', fut: 'pondr', participle: 'puesto', forms: { imperative: { tu: 'pon' } },
});
like('poner', 'pro', 'to propose', { forms: { imperative: { tu: 'propón' } } });
like('poner', 'su', 'to suppose', { forms: { imperative: { tu: 'supón' } } });
like('poner', 'o', 'to oppose', { forms: { imperative: { tu: 'opón' } } });
add('venir', 'to come', {
  stem: 'ie', yo: 'vengo', pret: 'vin', fut: 'vendr', forms: { imperative: { tu: 'ven' } },
});
add('salir', 'to go out', { yo: 'salgo', fut: 'saldr', forms: { imperative: { tu: 'sal' } } });
add('valer', 'to be worth', { yo: 'valgo', fut: 'valdr' });
add('saber', 'to know', { yo: 'sé', pret: 'sup', fut: 'sabr', subj: 'sep' });
add('caber', 'to fit', { yo: 'quepo', pret: 'cup', fut: 'cabr' });
add('dar', 'to give', {
  forms: {
    present: { yo: 'doy', vos: 'das', vosotros: 'dais' },
    ...same('preterite', 'di diste dio dimos disteis dieron'),
    subjPresent: { yo: 'dé', el: 'dé', vosotros: 'deis' },
  },
});
add('ver', 'to see', {
  yo: 'veo', participle: 'visto', forms: {
    present: { vos: 'ves', vosotros: 'veis' },
    preterite: { yo: 'vi', el: 'vio' },
    ...same('imperfect', 'veía veías veía veíamos veíais veían'),
  },
});
add('traer', 'to bring', { yo: 'traigo', pret: 'traj' });
add('caer', 'to fall', { yo: 'caigo' });
add('oír', 'to hear', {
  yo: 'oigo', forms: { present: { tu: 'oyes', el: 'oye', ellos: 'oyen' } },
});
const LAUGH = {
  ...same('present', 'río ríes ríe reímos reís ríen'),
  ...same('preterite', 'reí reíste rio reímos reísteis rieron'),
  ...same('subjPresent', 'ría rías ría riamos riais rían'),
};
add('reír', 'to laugh', { gerund: 'riendo', forms: LAUGH });
like('reír', 'son', 'to smile', {
  forms: {
    ...same('present', 'sonrío sonríes sonríe sonreímos sonreís sonríen'),
    ...same('preterite', 'sonreí sonreíste sonrió sonreímos sonreísteis sonrieron'),
    ...same('subjPresent', 'sonría sonrías sonría sonriamos sonriais sonrían'),
  },
});
group('conducir=to drive', { pret: 'conduj' });
group('traducir=to translate', { pret: 'traduj' });
group('producir=to produce', { pret: 'produj' });
group('reducir=to reduce', { pret: 'reduj' });
add('andar', 'to walk', { pret: 'anduv' });
add('oler', 'to smell', {
  forms: {
    present: { yo: 'huelo', tu: 'hueles', el: 'huele', ellos: 'huelen' },
    subjPresent: { yo: 'huela', tu: 'huelas', el: 'huela', ellos: 'huelan' },
  },
});

export const verbs: Readonly<Record<string, VerbSpec>> = table;
