import type { DayLesson } from '../../src/content/schema.ts';
import { b, choice, fix, gap, hear, match, order, say, tf, toEn, toEs, verb, w } from '../author.ts';

export const lesson: DayLesson = {
  day: 3,
  welcome:
    'Where are you from? It is usually the second question anyone asks. Today you answer it, using ser, the most important verb in Spanish. You also start work on the famous Spanish r.',
  vocabulary: {
    items: [
      w('el país', 'México es el país de Lucía.', 'Mexico is Lucía’s country.', 'Two beats: pah-EES. The accent mark splits the a from the í.'),
      w('la ciudad', 'La ciudad es Bogotá.', 'The city is Bogotá.', 'ciu is one beat: syoo-DAHD. The last d is very soft.'),
      w('mexicano', 'Diego es mexicano.', 'Diego is Mexican.', 'The x sounds like a Spanish j: meh-hee-KAH-noh.', { note: 'mexicana for a woman. Nationalities have no capital letter.' }),
      w('español', 'Carmen es española.', 'Carmen is Spanish.', 'Start on e: ehs-pah-NYOHL. Do not begin with "sp".', { note: 'It is also the name of the language: español.' }),
      w('colombiano', 'Mateo es colombiano.', 'Mateo is Colombian.', 'Every o is the same clean sound.', { note: 'The country is Colombia, with an o, never "Columbia".' }),
      w('argentino', '¿Eres argentino?', 'Are you Argentinian?', 'g before e is breathy, like the j: ar-hehn-TEE-noh.'),
      w('estadounidense', 'Daniel es estadounidense.', 'Daniel is American.', 'Six beats. Build it up in two halves: estado, unidense.', {
        note: 'It is the same for men and women.',
        regional: [{ region: 'Everyday speech', es: 'americano', note: 'Common, but some people object, since América is the whole continent.' }],
      }),
      w('inglés', 'Pablo no es inglés.', 'Pablo is not English.', 'The weight falls on the end: een-GLEHS.', { note: 'inglesa for a woman, with no accent mark. It is also the language: inglés.' }),
      w('el idioma', 'El idioma es el español.', 'The language is Spanish.', 'Three beats: ee-DYOH-mah. The io is one quick sound.', { note: 'It ends in -a but takes el.' }),
      w('la persona', 'Carmen es la persona de Madrid.', 'Carmen is the person from Madrid.', 'The r is one light tap.', { note: 'Always la persona, even for a man.' }),
      w('¿de dónde eres?', 'Hola, Mateo. ¿De dónde eres?', 'Hello, Mateo. Where are you from?', 'de and dónde run together: deh-DOHN-deh.', { note: 'Word for word: "From where are you?"' }),
      w('también', 'Lucía también es mexicana.', 'Lucía is Mexican too.', 'The weight is on the end: tahm-BYEHN.'),
    ],
    practice: [
      match('v1', 'Match each person’s country to the word that describes them.', [
        ['México', 'mexicano'], ['España', 'español'], ['Colombia', 'colombiano'], ['Argentina', 'argentino'], ['Estados Unidos', 'estadounidense'],
      ], 'Countries take a capital letter, but nationalities do not.'),
      choice('v2', 'What do you hear?', 'the city', ['the country', 'the language', 'the person'], 'ciudad is "city". país is "country".', { audio: 'la ciudad' }),
      choice('v3', 'Which word means "also"?', 'también', ['encantado', 'igualmente', 'bien'], 'también adds something: Yo también means "me too".'),
      toEs('v4', 'Where are you from?', ['¿De dónde eres?', '¿De dónde eres tú?'], 'Spanish never leaves de at the end. It goes first.', { concepts: ['ser-identity'] }),
      choice('v5', 'Lucía is from Mexico. She is…', 'mexicana', ['mexicano', 'México', 'mexicanos'], 'One woman takes -a. México is the country, not the nationality.'),
    ],
  },
  grammar: {
    title: 'Ser: who you are and where you are from',
    explanation: [
      'Ser is one of two Spanish verbs for "to be". Use it for things that define someone: who they are, their nationality, and where they are from. The other verb, estar, appears in ¿Cómo estás? and has its own lessons from Day 28 onwards.',
      'Ser is irregular, so its forms have to be learned one by one. You will use them so often that they soon feel automatic.',
      'Because each form shows who it belongs to, Spanish usually drops the word for "I", "you" or "we". Soy de Bogotá is a full sentence. Add yo or tú only for contrast or emphasis: Yo soy mexicana, y él es colombiano.',
    ],
    rules: [
      'Origin: ser + de + place. Soy de México.',
      'Nationality: ser + adjective, in lower case. Soy mexicana.',
      'To make it negative, put no before the verb: No soy argentino.',
      'Leave out yo, tú and the others unless you are contrasting people.',
      'ustedes means "you" for any group in Latin America. nosotras and ellas are for groups made up only of women.',
    ],
    tables: [
      { conjugation: { verbs: ['ser'], tense: 'present' }, caption: 'Ser in the present' },
      {
        caption: 'The words for people',
        head: ['One person', 'More than one'],
        rows: [['yo: I', 'nosotros, nosotras: we'], ['tú: you (friendly)', 'ustedes: you all'], ['usted: you (polite)', 'ustedes: you all (polite)'], ['él: he · ella: she', 'ellos, ellas: they']],
      },
    ],
    examples: [
      b('Soy de Colombia. | I am from Colombia.'),
      b('¿Eres de aquí? | Are you from here?'),
      b('Ella es Lucía. Es mexicana. | She is Lucía. She is Mexican.'),
      b('Somos amigos. | We are friends.'),
      b('Ellos no son de la ciudad. | They are not from the city.'),
      b('¿Quién es él? Es Diego. | Who is he? He is Diego.'),
    ],
    mistakes: [
      { wrong: 'Soy desde México.', right: 'Soy de México.', why: 'For origin, "from" is de. Desde is for distance and time.' },
      { wrong: 'Lucía es Mexicana.', right: 'Lucía es mexicana.', why: 'Nationalities and languages take a small letter in Spanish.' },
      { wrong: '¿Dónde eres de?', right: '¿De dónde eres?', why: 'de cannot sit at the end of a question. It moves to the front.' },
    ],
    regions: 'In Spain a group of friends is vosotros, with the form sois: ¿De dónde sois? In Latin America everyone says ustedes son: ¿De dónde son?',
    practice: [
      gap('g1', 'Yo ___ de Colombia.', 'I am from Colombia.', 'soy', 'yo goes with soy.', { verb: { inf: 'ser', tense: 'present', person: 'yo' }, concepts: ['ser-identity'] }),
      gap('g2', '¿De dónde ___ tú?', 'Where are you from?', 'eres', 'tú goes with eres.', { verb: { inf: 'ser', tense: 'present', person: 'tu' }, concepts: ['ser-identity'], whyWrong: { es: 'es is for he, she and usted.' } }),
      gap('g3', 'Lucía y yo ___ amigos.', 'Lucía and I are friends.', 'somos', 'Lucía y yo means "we".', { verb: { inf: 'ser', tense: 'present', person: 'nosotros' }, concepts: ['ser-identity', 'subject-pronouns'] }),
      gap('g4', 'Rosa y Diego ___ mexicanos.', 'Rosa and Diego are Mexican.', 'son', 'Two people you are talking about: "they".', { verb: { inf: 'ser', tense: 'present', person: 'ellos' }, concepts: ['ser-identity', 'subject-pronouns'] }),
      choice('g5', 'Which word replaces "Lucía y Carmen"?', 'ellas', ['ellos', 'nosotras', 'ustedes'], 'A group made up only of women takes ellas.', { concepts: ['subject-pronouns'] }),
      choice('g6', 'You are talking to three friends in Mexico. How do you say "you"?', 'ustedes', ['usted', 'tú', 'ellos'], 'Latin America uses ustedes for any group.', { concepts: ['subject-pronouns'] }),
      order('g7', 'I am not from Mexico.', 'No soy de México.', 'no goes straight before the verb.', { concepts: ['ser-identity'] }),
      fix('g8', 'Carmen es español.', 'Carmen is Spanish.', 'Carmen es española.', 'Carmen is a woman, so the nationality takes -a.', { concepts: ['ser-identity'] }),
      verb('g9', 'ser', 'present', 'el', 'es is for él, ella and usted.', { concepts: ['ser-identity'] }),
    ],
  },
  listening: {
    title: 'Four friends, three countries',
    setting: 'A table at Café Luna. Mateo meets Lucía’s friends. Carmen and Pablo speak with accents from Spain, so listen for the difference.',
    cast: { Lucía: 'mx-b', Mateo: 'mx-a', Carmen: 'es-f', Pablo: 'es-m' },
    lines: [
      say('Lucía: Mateo, ella es Carmen y él es Pablo. | Mateo, this is Carmen and this is Pablo.'),
      say('Mateo: Mucho gusto. ¿De dónde son? | Nice to meet you. Where are you from?'),
      say('Carmen: Yo soy española. Soy de Madrid. | I am Spanish. I am from Madrid.'),
      say('Mateo: ¿Y tú, Pablo? ¿Eres argentino? | And you, Pablo? Are you Argentinian?'),
      say('Pablo: No, no soy argentino. Soy español también. | No, I am not Argentinian. I am Spanish too.'),
      say('Mateo: ¿Eres de Madrid? | Are you from Madrid?'),
      say('Pablo: No. Soy de Valencia. ¿De dónde eres tú? | No. I am from Valencia. Where are you from?'),
      say('Mateo: Soy colombiano, de Bogotá. | I am Colombian, from Bogotá.'),
      say('Carmen: ¿Y Lucía? | And Lucía?'),
      say('Lucía: Yo soy de aquí, de la Ciudad de México. | I am from here, from Mexico City.'),
      say('Mateo: Tres países y un idioma. | Three countries and one language.'),
    ],
    glosses: { aquí: 'here', tres: 'three', un: 'one, a' },
    questions: [
      choice('l1', 'Where is Carmen from?', 'Madrid', ['Valencia', 'Bogotá', 'Mexico City'], 'Soy de Madrid.'),
      tf('l2', 'Pablo is Argentinian.', false, 'He says no soy argentino and soy español también.'),
      match('l3', 'Match each person to their city.', [['Mateo', 'Bogotá'], ['Lucía', 'Mexico City'], ['Carmen', 'Madrid'], ['Pablo', 'Valencia']], 'Each one says soy de and then the city.'),
      choice('l4', 'Where is this person from?', 'Argentina', ['Spain', 'Colombia', 'Mexico'], 'argentino gives it away.', { audio: 'Hola, me llamo Hugo. Soy argentino.' }),
      hear('l5', '¿De dónde eres?', 'Where are you from?', 'Two short words and one long one, spoken as a single phrase.'),
    ],
  },
  speaking: {
    focus: {
      title: 'One r taps, two r’s roll',
      explanation: [
        'A single r between vowels is a quick tap, the tongue touching once behind the top teeth. You already make this sound if you say "butter" or "ladder" fast in American English. Try it in señora and eres.',
        'rr is a roll: the same place, but the tongue bounces several times. It needs loose lips and steady air. An r at the start of a word rolls too, as in Rosa.',
        'If you cannot roll yet, tap firmly and keep going. People will understand you, and the roll usually arrives with weeks of practice, not in a day.',
      ],
      ipa: 'r /ɾ/ · rr /r/',
    },
    drills: [
      { es: 'eres', en: 'you are', tip: 'One quick tap.' },
      { es: 'pero, perro', en: 'but, dog', tip: 'Tap once in the first, then roll in the second.' },
      { es: 'Rosa', en: 'Rosa', tip: 'Roll at the start of a word.' },
      { es: 'Soy de Costa Rica.', en: 'I am from Costa Rica.', tip: 'The R in Rica rolls.' },
      { es: 'La señora es Rosa.', en: 'The lady is Rosa.', tip: 'A tap, then a roll.' },
      { es: '¿De dónde eres?', en: 'Where are you from?' },
      { es: 'Soy mexicana, de Monterrey.', en: 'I am Mexican, from Monterrey.', tip: 'rr in the middle of Monterrey.' },
    ],
    respond: [
      { prompt: 'Mateo asks: ¿De dónde eres? Answer with your country and your city, then ask him.', model: b('Soy de Estados Unidos, de Chicago. ¿Y tú? | I am from the United States, from Chicago. And you?') },
      { prompt: 'Introduce Lucía to a friend: say who she is and where she is from.', model: b('Ella es Lucía. Es mexicana. | This is Lucía. She is Mexican.') },
      { prompt: 'Give a full introduction: greeting, name, origin.', model: b('Buenas tardes. Me llamo Daniel. Soy estadounidense. | Good afternoon. My name is Daniel. I am American.') },
    ],
    selfCheck: ['The r in eres is a quick tap, not an English r.', 'My tongue touches the ridge behind my top teeth, and does not curl back.', 'I can give my name and origin without a pause.'],
  },
  reading: {
    title: 'Who wants to practise?',
    kind: 'Profiles from a language exchange app',
    paragraphs: [
      b('Hola, soy Valeria. Soy argentina, de Córdoba. El español es mi idioma. | Hello, I am Valeria. I am Argentinian, from Córdoba. Spanish is my language.'),
      b('Me llamo Daniel. Soy estadounidense, de Chicago. ¿Mi idioma? El inglés. | My name is Daniel. I am American, from Chicago. My language? English.'),
      b('¡Buenas! Somos Ana y Luis. Somos de México, pero no somos de la capital: somos de Oaxaca. | Hi! We are Ana and Luis. We are from Mexico, but we are not from the capital: we are from Oaxaca.'),
    ],
    glosses: { mi: 'my', pero: 'but', capital: 'capital city' },
    questions: [
      choice('r1', 'Whose first language is English?', 'Daniel', ['Valeria', 'Ana', 'Luis'], '¿Mi idioma? El inglés.'),
      choice('r2', 'Where are Ana and Luis from?', 'Oaxaca', ['Mexico City', 'Córdoba', 'Chicago'], 'no somos de la capital: somos de Oaxaca.'),
      tf('r3', 'Valeria is a woman.', true, 'She writes argentina, with -a. A man would write argentino.'),
      choice('r4', 'Which profile is written by two people?', 'The third', ['The first', 'The second'], 'somos means "we are".'),
    ],
  },
  writing: {
    practice: [
      order('w1', 'She is Colombian, from Bogotá.', 'Ella es colombiana, de Bogotá.', 'Nationality first, then the city with de.', { concepts: ['ser-identity'] }),
      gap('w2', 'Ustedes ___ de Argentina.', 'You are all from Argentina.', 'son', 'ustedes shares its form with ellos.', { concepts: ['ser-identity'], verb: { inf: 'ser', tense: 'present', person: 'ellos' } }),
      toEs('w3', 'We are from Spain.', ['Somos de España.', 'Nosotros somos de España.', 'Nosotras somos de España.'], 'somos already says "we".', { concepts: ['ser-identity'] }),
      fix('w4', '¿Dónde eres?', 'Where are you from?', ['¿De dónde eres?', '¿De dónde eres tú?'], 'Without de, the question loses "from".', { concepts: ['ser-identity'] }),
    ],
    task: {
      prompt: 'Write your own profile for the language exchange app. Give your name, your nationality, your city and your language.',
      minWords: 12,
      checklist: ['I used soy de for the place.', 'My nationality has a small letter and the right ending for me.', 'I left out yo where I did not need it.', 'I ended with a question for the reader.'],
      model: b('Hola, me llamo Daniel. Soy estadounidense y soy de Chicago. El idioma de la ciudad es el inglés. ¿De dónde eres tú? | Hello, my name is Daniel. I am American and I am from Chicago. The language of the city is English. Where are you from?'),
    },
  },
  quiz: [
    gap('q1', 'Nosotros ___ de México.', 'We are from Mexico.', 'somos', 'nosotros goes with somos.', { skill: 'grammar', concepts: ['ser-identity'], verb: { inf: 'ser', tense: 'present', person: 'nosotros' } }),
    choice('q2', 'Which r rolls?', 'the r in Rosa', ['the r in eres', 'the r in señora', 'the r in Carmen'], 'An r at the start of a word rolls.', { skill: 'speaking', concepts: ['r-sounds'] }),
    choice('q3', 'Where are they from?', 'Colombia', ['Mexico', 'Spain', 'Argentina'], 'Somos colombianos.', { skill: 'listening', audio: 'Somos colombianos. ¿Y tú? ¿De dónde eres?', concepts: ['ser-identity'] }),
    toEn('q4', 'Ellas son españolas.', ['They are Spanish.', 'They are Spanish women.', 'They are from Spain.'], 'ellas is "they" for a group of women.', { skill: 'vocabulary', concepts: ['subject-pronouns'] }),
    fix('q5', 'Me llamo es Pablo.', 'My name is Pablo.', ['Me llamo Pablo.', 'Soy Pablo.'], 'Use me llamo or soy, never both.', { skill: 'grammar', concepts: ['naming'] }),
    choice('q6', 'What can you tell about the writer?', 'She is a woman from Mexico.', ['He is a man from Mexico.', 'She is a woman from Spain.', 'He is a man from Spain.'], 'encantada and mexicana both end in -a.', { skill: 'reading', passage: 'Hola, encantada. Soy de Monterrey. Soy mexicana.', concepts: ['ser-identity', 'naming'] }),
    toEs('q7', 'My name is Julia and I am Argentinian.', ['Me llamo Julia y soy argentina.', 'Me llamo Julia, y soy argentina.', 'Soy Julia y soy argentina.'], 'Julia takes the -a ending.', { skill: 'writing', concepts: ['naming', 'ser-identity'] }),
  ],
  realLife: {
    task: 'Look up how to say your own nationality in Spanish, in the form that fits you, and save it as a note. Then add it to yesterday’s introduction.',
    phrases: [b('Soy de… | I am from…'), b('¿De dónde eres? | Where are you from?'), b('Yo también soy de aquí. | I am from here too.')],
  },
};
