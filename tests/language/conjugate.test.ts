import { describe, expect, it } from 'vitest';
import { verbs } from '../../content/verbs.ts';
import {
  attachPronoun, conjugate, conjugateReflexive, gerund, participle, PERSONS,
  type Person, type Tense,
} from '../../src/language/conjugate.ts';

const STANDARD: Person[] = ['yo', 'tu', 'el', 'nosotros', 'vosotros', 'ellos'];
const row = (inf: string, tense: Tense) =>
  STANDARD.map((p) => conjugate(verbs[inf]!, tense, p)).join(' ');
const form = (inf: string, tense: Tense, person: Person) => conjugate(verbs[inf]!, tense, person);

describe('regular paradigms', () => {
  it.each<[string, Tense, string]>([
    ['hablar', 'present', 'hablo hablas habla hablamos habláis hablan'],
    ['comer', 'present', 'como comes come comemos coméis comen'],
    ['vivir', 'present', 'vivo vives vive vivimos vivís viven'],
    ['hablar', 'preterite', 'hablé hablaste habló hablamos hablasteis hablaron'],
    ['comer', 'preterite', 'comí comiste comió comimos comisteis comieron'],
    ['hablar', 'imperfect', 'hablaba hablabas hablaba hablábamos hablabais hablaban'],
    ['vivir', 'imperfect', 'vivía vivías vivía vivíamos vivíais vivían'],
    ['hablar', 'future', 'hablaré hablarás hablará hablaremos hablaréis hablarán'],
    ['comer', 'conditional', 'comería comerías comería comeríamos comeríais comerían'],
    ['hablar', 'subjPresent', 'hable hables hable hablemos habléis hablen'],
    ['vivir', 'subjPresent', 'viva vivas viva vivamos viváis vivan'],
    ['hablar', 'subjImperfect', 'hablara hablaras hablara habláramos hablarais hablaran'],
    ['comer', 'subjImperfect', 'comiera comieras comiera comiéramos comierais comieran'],
    ['hablar', 'presentPerfect',
      'he hablado has hablado ha hablado hemos hablado habéis hablado han hablado'],
  ])('%s %s', (inf, tense, expected) => expect(row(inf, tense)).toBe(expected));
});

describe('irregular paradigms', () => {
  it.each<[string, Tense, string]>([
    ['ser', 'present', 'soy eres es somos sois son'],
    ['ser', 'preterite', 'fui fuiste fue fuimos fuisteis fueron'],
    ['ser', 'imperfect', 'era eras era éramos erais eran'],
    ['ser', 'subjPresent', 'sea seas sea seamos seáis sean'],
    ['ser', 'subjImperfect', 'fuera fueras fuera fuéramos fuerais fueran'],
    ['estar', 'present', 'estoy estás está estamos estáis están'],
    ['estar', 'preterite', 'estuve estuviste estuvo estuvimos estuvisteis estuvieron'],
    ['estar', 'subjPresent', 'esté estés esté estemos estéis estén'],
    ['ir', 'present', 'voy vas va vamos vais van'],
    ['ir', 'imperfect', 'iba ibas iba íbamos ibais iban'],
    ['ir', 'subjPresent', 'vaya vayas vaya vayamos vayáis vayan'],
    ['tener', 'present', 'tengo tienes tiene tenemos tenéis tienen'],
    ['tener', 'future', 'tendré tendrás tendrá tendremos tendréis tendrán'],
    ['tener', 'subjPresent', 'tenga tengas tenga tengamos tengáis tengan'],
    ['hacer', 'present', 'hago haces hace hacemos hacéis hacen'],
    ['hacer', 'preterite', 'hice hiciste hizo hicimos hicisteis hicieron'],
    ['decir', 'present', 'digo dices dice decimos decís dicen'],
    ['decir', 'preterite', 'dije dijiste dijo dijimos dijisteis dijeron'],
    ['dar', 'preterite', 'di diste dio dimos disteis dieron'],
    ['ver', 'present', 'veo ves ve vemos veis ven'],
    ['ver', 'preterite', 'vi viste vio vimos visteis vieron'],
    ['ver', 'imperfect', 'veía veías veía veíamos veíais veían'],
    ['oír', 'present', 'oigo oyes oye oímos oís oyen'],
    ['oír', 'preterite', 'oí oíste oyó oímos oísteis oyeron'],
    ['reír', 'present', 'río ríes ríe reímos reís ríen'],
    ['pensar', 'present', 'pienso piensas piensa pensamos pensáis piensan'],
    ['dormir', 'subjPresent', 'duerma duermas duerma durmamos durmáis duerman'],
    ['pedir', 'subjPresent', 'pida pidas pida pidamos pidáis pidan'],
    ['pedir', 'preterite', 'pedí pediste pidió pedimos pedisteis pidieron'],
    ['jugar', 'present', 'juego juegas juega jugamos jugáis juegan'],
    ['construir', 'present', 'construyo construyes construye construimos construís construyen'],
    ['construir', 'preterite',
      'construí construiste construyó construimos construisteis construyeron'],
    ['leer', 'preterite', 'leí leíste leyó leímos leísteis leyeron'],
    ['traer', 'preterite', 'traje trajiste trajo trajimos trajisteis trajeron'],
    ['enviar', 'present', 'envío envías envía enviamos enviáis envían'],
    ['continuar', 'present', 'continúo continúas continúa continuamos continuáis continúan'],
    ['reunir', 'present', 'reúno reúnes reúne reunimos reunís reúnen'],
  ])('%s %s', (inf, tense, expected) => expect(row(inf, tense)).toBe(expected));
});

describe('single forms', () => {
  it.each<[string, Tense, Person, string]>([
    ['buscar', 'preterite', 'yo', 'busqué'],
    ['llegar', 'preterite', 'yo', 'llegué'],
    ['empezar', 'preterite', 'yo', 'empecé'],
    ['empezar', 'subjPresent', 'nosotros', 'empecemos'],
    ['proteger', 'present', 'yo', 'protejo'],
    ['elegir', 'present', 'yo', 'elijo'],
    ['seguir', 'present', 'yo', 'sigo'],
    ['conocer', 'present', 'yo', 'conozco'],
    ['convencer', 'present', 'yo', 'convenzo'],
    ['traducir', 'preterite', 'yo', 'traduje'],
    ['dormir', 'preterite', 'el', 'durmió'],
    ['enviar', 'subjPresent', 'el', 'envíe'],
    ['jugar', 'subjPresent', 'nosotros', 'juguemos'],
    ['jugar', 'subjPresent', 'yo', 'juegue'],
    ['tener', 'subjImperfect', 'nosotros', 'tuviéramos'],
    ['decir', 'subjImperfect', 'el', 'dijera'],
    ['decir', 'conditional', 'yo', 'diría'],
    ['oír', 'future', 'yo', 'oiré'],
    ['haber', 'subjPresent', 'el', 'haya'],
    ['saber', 'present', 'yo', 'sé'],
    ['saber', 'subjPresent', 'yo', 'sepa'],
    ['caber', 'present', 'yo', 'quepo'],
    ['mantener', 'present', 'el', 'mantiene'],
    ['proponer', 'preterite', 'el', 'propuso'],
    ['andar', 'preterite', 'yo', 'anduve'],
    ['ser', 'present', 'vos', 'sos'],
    ['tener', 'present', 'vos', 'tenés'],
    ['pensar', 'present', 'vos', 'pensás'],
    ['vivir', 'present', 'vos', 'vivís'],
    ['hacer', 'imperative', 'tu', 'haz'],
    ['hablar', 'imperative', 'tu', 'habla'],
    ['hablar', 'imperative', 'vos', 'hablá'],
    ['ir', 'imperative', 'vos', 'andá'],
    ['decir', 'imperative', 'vos', 'decí'],
    ['mantener', 'imperative', 'tu', 'mantén'],
    ['ver', 'imperative', 'vos', 've'],
    ['dar', 'imperative', 'vos', 'da'],
    ['ser', 'imperative', 'vos', 'sé'],
    ['oír', 'imperative', 'vos', 'oí'],
    ['seguir', 'subjPresent', 'nosotros', 'sigamos'],
    ['prohibir', 'present', 'el', 'prohíbe'],
    ['dar', 'subjPresent', 'vosotros', 'deis'],
    ['sonreír', 'preterite', 'el', 'sonrió'],
    ['hablar', 'imperative', 'el', 'hable'],
    ['comer', 'imperative', 'vosotros', 'comed'],
    ['decir', 'imperative', 'ellos', 'digan'],
    ['ir', 'negativeImperative', 'tu', 'no vayas'],
    ['escribir', 'presentPerfect', 'yo', 'he escrito'],
    ['salir', 'pluperfect', 'ellos', 'habían salido'],
    ['tener', 'subjPluperfect', 'yo', 'hubiera tenido'],
    ['hacer', 'conditionalPerfect', 'nosotros', 'habríamos hecho'],
  ])('%s %s %s → %s', (inf, tense, person, expected) =>
    expect(form(inf, tense, person)).toBe(expected));
});

describe('gerunds and participles', () => {
  it.each([
    ['hablar', 'hablando', 'hablado'],
    ['comer', 'comiendo', 'comido'],
    ['leer', 'leyendo', 'leído'],
    ['oír', 'oyendo', 'oído'],
    ['ir', 'yendo', 'ido'],
    ['dormir', 'durmiendo', 'dormido'],
    ['pedir', 'pidiendo', 'pedido'],
    ['decir', 'diciendo', 'dicho'],
    ['poder', 'pudiendo', 'podido'],
    ['venir', 'viniendo', 'venido'],
    ['construir', 'construyendo', 'construido'],
    ['ver', 'viendo', 'visto'],
    ['volver', 'volviendo', 'vuelto'],
    ['devolver', 'devolviendo', 'devuelto'],
    ['abrir', 'abriendo', 'abierto'],
    ['reír', 'riendo', 'reído'],
  ])('%s: %s, %s', (inf, ger, part) => {
    expect(gerund(verbs[inf]!)).toBe(ger);
    expect(participle(verbs[inf]!)).toBe(part);
  });
});

describe('pronouns', () => {
  it.each<[string, Tense, Person, string]>([
    ['levantar', 'present', 'yo', 'me levanto'],
    ['acostar', 'present', 'el', 'se acuesta'],
    ['levantar', 'preterite', 'nosotros', 'nos levantamos'],
    ['levantar', 'imperative', 'tu', 'levántate'],
    ['levantar', 'imperative', 'vos', 'levantate'],
    ['levantar', 'imperative', 'ellos', 'levántense'],
    ['levantar', 'imperative', 'nosotros', 'levantémonos'],
    ['levantar', 'imperative', 'vosotros', 'levantaos'],
    ['poner', 'imperative', 'tu', 'ponte'],
    ['ir', 'imperative', 'tu', 'vete'],
    ['levantar', 'negativeImperative', 'tu', 'no te levantes'],
    ['levantar', 'presentPerfect', 'yo', 'me he levantado'],
  ])('%s %s %s → %s', (inf, tense, person, expected) =>
    expect(conjugateReflexive(verbs[inf]!, tense, person)).toBe(expected));

  it('keeps the stress when pronouns are attached', () => {
    expect(attachPronoun('di', 'me', 'lo')).toBe('dímelo');
    expect(attachPronoun('da', 'me')).toBe('dame');
    expect(attachPronoun('comprar', 'lo')).toBe('comprarlo');
    expect(attachPronoun('comprar', 'me', 'lo')).toBe('comprármelo');
    expect(attachPronoun('haciendo', 'lo')).toBe('haciéndolo');
    expect(attachPronoun('oír', 'lo')).toBe('oírlo');
  });
});

it('produces a form for every verb, tense and person', () => {
  const tenses: Tense[] = ['present', 'preterite', 'imperfect', 'future', 'conditional',
    'subjPresent', 'subjImperfect'];
  for (const [inf, spec] of Object.entries(verbs)) {
    expect(inf).toMatch(/(ar|er|ir|ír)$/);
    for (const tense of tenses) {
      for (const person of PERSONS) {
        expect(conjugate(spec, tense, person), `${inf} ${tense} ${person}`)
          .toMatch(/^[a-záéíóúüñ]+$/);
      }
    }
  }
});
