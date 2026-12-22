import type { DayLesson } from '../../src/content/schema.ts';
import { b, choice, fix, gap, hear, match, order, say, tf, toEn, toEs, w } from '../author.ts';

export const lesson: DayLesson = {
  day: 4,
  welcome:
    'Today is about not getting lost. You will spell your name, ask people to slow down or repeat, and learn when to be friendly and when to be formal. You will also learn the two rules that tell you which part of any Spanish word to stress.',
  vocabulary: {
    items: [
      w('la letra', '¿Qué letra es?', 'What letter is it?', 'A light tap after the t: LEH-trah.', { note: 'It also means the lyrics of a song.' }),
      w('la palabra', '¿Qué significa la palabra?', 'What does the word mean?', 'Three beats, with the weight in the middle: pah-LAH-brah.'),
      w('el alfabeto', 'La eñe es una letra del alfabeto.', 'Ñ is a letter of the alphabet.', 'Four clear beats: ahl-fah-BEH-toh.'),
      w('la pregunta', 'Una pregunta, por favor.', 'A question, please.', 'gu before n is a normal goo: preh-GOON-tah.'),
      w('la respuesta', 'La respuesta es no.', 'The answer is no.', 'ue is one glide: rrehs-PWEHS-tah.'),
      w('el correo electrónico', '¿Cómo se escribe el correo electrónico?', 'How do you spell the email address?', 'Roll the rr in correo.', { note: 'People also say just el correo, or el email.' }),
      w('el teléfono', 'El teléfono, por favor.', 'The phone number, please.', 'The accent mark moves the weight to LÉ: teh-LEH-foh-noh.'),
      w('más despacio', 'Más despacio, por favor.', 'More slowly, please.', 'cio is one beat: dehs-PAH-syoh.'),
      w('otra vez', 'Otra vez, por favor.', 'Again, please.', 'v is a soft b, and the final z is an s in Latin America.'),
      w('no entiendo', 'Perdón, no entiendo.', 'Sorry, I don’t understand.', 'no and entiendo join: noh-ehn-TYEHN-doh.'),
      w('¿cómo se escribe?', '¿Cómo se escribe el apellido?', 'How do you spell the surname?', 'se escribe runs together as one word: sehs-KREE-beh.', { note: 'Word for word: "How is it written?"' }),
      w('¿qué significa?', '¿Qué significa «apellido»?', 'What does "apellido" mean?', 'g before n is spoken lightly: seeg-nee-FEE-kah.'),
    ],
    practice: [
      match('v1', 'Match each rescue phrase to the moment you need it.', [
        ['Más despacio, por favor.', 'They are talking too fast.'], ['Otra vez, por favor.', 'You want to hear it one more time.'], ['No entiendo.', 'You did not understand.'],
        ['¿Qué significa?', 'You do not know a word.'], ['¿Cómo se escribe?', 'You need the spelling.'],
      ], 'These five phrases keep a conversation in Spanish when it gets difficult.'),
      choice('v2', 'What do you hear?', 'again', ['more slowly', 'question', 'word'], 'otra vez is "another time", so "again".', { audio: 'Otra vez, por favor.' }),
      choice('v3', 'Which one is the opposite of la pregunta?', 'la respuesta', ['la palabra', 'la letra', 'el alfabeto'], 'pregunta is "question" and respuesta is "answer".'),
      toEs('v4', 'I don’t understand.', ['No entiendo.', 'Yo no entiendo.'], 'no goes before the verb.'),
      toEn('v5', '¿Cómo se escribe el apellido?', ['How do you spell the surname?', 'How is the surname spelled?', 'How do you spell your surname?', 'How is the surname written?'], 'escribe comes from "to write", like "scribe".'),
    ],
  },
  grammar: {
    title: 'Tú or usted?',
    explanation: [
      'English has one word for "you". Spanish has a friendly one, tú, and a polite one, usted. Choosing well makes people comfortable, and the choice changes the verb.',
      'Use tú with friends, children, classmates and people your own age. Use usted with older people you do not know, officials, and customers. If you are unsure, start with usted. The other person will often say you can switch.',
      'usted takes the same verb forms as "he" and "she". So ¿Cómo estás? becomes ¿Cómo está?, and ¿Cómo te llamas? becomes ¿Cómo se llama? Adding usted is optional, but it makes the question clearly polite.',
    ],
    rules: [
      'tú: ¿Cómo estás? ¿Cómo te llamas? ¿De dónde eres?',
      'usted: ¿Cómo está? ¿Cómo se llama? ¿De dónde es?',
      'To return a question politely, say ¿Y usted? instead of ¿Y tú?',
      'Use señor or señora with usted, and first names with tú.',
      'The plural of both, in Latin America, is ustedes.',
    ],
    tables: [
      {
        caption: 'The same questions, friendly and polite',
        head: ['Meaning', 'tú', 'usted'],
        rows: [['How are you?', '¿Cómo estás?', '¿Cómo está?'], ['What is your name?', '¿Cómo te llamas?', '¿Cómo se llama?'], ['Where are you from?', '¿De dónde eres?', '¿De dónde es?'], ['And you?', '¿Y tú?', '¿Y usted?']],
      },
      {
        caption: 'The names of the letters',
        head: ['Letters', 'Names'],
        rows: [
          ['a b c d e', 'a, be, ce, de, e'], ['f g h i j', 'efe, ge, hache, i, jota'], ['k l m n ñ', 'ka, ele, eme, ene, eñe'],
          ['o p q r s', 'o, pe, cu, erre, ese'], ['t u v w x', 'te, u, ve, doble u, equis'], ['y z', 'ye, zeta'], ['é @ . -', 'e con acento, arroba, punto, guion'],
        ],
      },
    ],
    examples: [
      b('Buenos días, señora. ¿Cómo está usted? | Good morning, madam. How are you?'),
      b('Muy bien, gracias. ¿Y usted? | Very well, thank you. And you?'),
      b('Perdón, señor, ¿cómo se llama? | Excuse me, sir, what is your name?'),
      b('¿De dónde es usted? | Where are you from?'),
      b('Hola, Ana. ¿Cómo estás tú? | Hi, Ana. How are you?'),
    ],
    mistakes: [
      { wrong: '¿Cómo estás usted?', right: '¿Cómo está usted?', why: 'usted uses the he/she form, so the -s disappears.' },
      { wrong: '¿Cómo te llama usted?', right: '¿Cómo se llama usted?', why: 'With usted, te becomes se.' },
      { wrong: 'Hola, señora. ¿Y tú?', right: 'Hola, señora. ¿Y usted?', why: 'señora signals respect, so mixing it with tú sounds odd.' },
    ],
    regions:
      'In Spain, tú is common even with strangers. In Colombia, many people use usted with family and close friends. In Mexico, v is ve or ve chica, and b is be or be grande, because the two letters sound alike. Spain says uve for v and uve doble for w.',
    practice: [
      choice('g1', 'You are talking to your friend’s grandmother. Which question fits?', '¿Cómo está usted?', ['¿Cómo estás?', '¿Cómo estás usted?', '¿Cómo está tú?'], 'An older person you do not know well: usted, with está.', { concepts: ['tu-usted'] }),
      gap('g2', 'Señor, ¿cómo ___ llama usted?', 'Sir, what is your name?', 'se', 'usted takes se llama.', { concepts: ['tu-usted'], whyWrong: { te: 'te belongs with tú: ¿Cómo te llamas?' } }),
      gap('g3', '¿De dónde ___ usted, señora?', 'Where are you from, madam?', 'es', 'usted shares es with él and ella.', { concepts: ['tu-usted', 'ser-identity'], verb: { inf: 'ser', tense: 'present', person: 'el' } }),
      fix('g4', '¿Cómo estás usted?', 'How are you? (polite)', '¿Cómo está usted?', 'Drop the -s for usted.', { concepts: ['tu-usted'] }),
      choice('g5', 'A classmate your age asks ¿Cómo estás? What do you answer?', 'Bien, ¿y tú?', ['Bien, ¿y usted?', 'Bien, ¿y ustedes?'], 'They used tú with you, so use tú back.', { concepts: ['tu-usted'] }),
      order('g6', 'Excuse me, how do you spell the word?', 'Perdón, ¿cómo se escribe la palabra?', 'The question word first, the thing you ask about last.', { concepts: ['tu-usted'] }),
      choice('g7', 'Which letter is called jota?', 'j', ['g', 'h', 'y'], 'jota begins with its own sound.', { concepts: ['alphabet'] }),
      choice('g8', 'palabra ends in a vowel and has no accent mark. Where is the stress?', 'on the middle syllable: la', ['on the first syllable: pa', 'on the last syllable: bra'], 'Words ending in a vowel, n or s are stressed on the second-to-last syllable.', { concepts: ['stress-accents'] }),
    ],
  },
  listening: {
    title: 'An order by phone',
    setting: 'Lucía answers the phone at the café. The customer is from Spain and speaks quickly. She has to get his surname and email right.',
    cast: { Lucía: 'mx-b', Jorge: 'es-a' },
    lines: [
      say('Lucía: Café Luna, buenos días. | Café Luna, good morning.'),
      say('Jorge: Buenos días, señora. Me llamo Jorge Ibáñez. | Good morning, madam. My name is Jorge Ibáñez.'),
      say('Lucía: Perdón, más despacio, por favor. ¿Cómo se llama usted? | Sorry, more slowly, please. What is your name?'),
      say('Jorge: Jorge Ibáñez. | Jorge Ibáñez.'),
      say('Lucía: ¿Cómo se escribe el apellido? | How do you spell the surname?'),
      say('Jorge: I, be, a con acento, eñe, e, zeta. | I, b, a with an accent, ñ, e, z.'),
      say('Lucía: Otra vez, por favor. | Again, please.'),
      say('Jorge: I, be, a con acento, eñe, e, zeta. | I, b, a with an accent, ñ, e, z.'),
      say('Lucía: Gracias, señor Ibáñez. ¿Y el correo electrónico? | Thank you, Mr Ibáñez. And the email address?'),
      say('Jorge: Jorge, punto, Madrid, arroba, correo, punto, es. | Jorge, dot, Madrid, at, correo, dot, es.'),
      say('Lucía: Muy bien. Una pregunta: ¿es usted de Madrid? | Very good. One question: are you from Madrid?'),
      say('Jorge: Sí, soy español. ¿Y usted? | Yes, I am Spanish. And you?'),
      say('Lucía: Soy mexicana. Gracias, señor. Hasta luego. | I am Mexican. Thank you, sir. See you later.'),
    ],
    glosses: { una: 'a, one', café: 'café' },
    questions: [
      choice('l1', 'How is the surname spelled?', 'Ibáñez', ['Ibánez', 'Ivañes', 'Ibañes'], 'He says a con acento, then eñe, and ends with zeta.', { concepts: ['alphabet'] }),
      choice('l2', 'What does Lucía ask for after the name?', 'his email address', ['his phone number', 'his country', 'his order'], '¿Y el correo electrónico?'),
      tf('l3', 'Lucía and Jorge use usted with each other.', true, 'They say ¿cómo se llama usted? and ¿y usted?', { concepts: ['tu-usted'] }),
      choice('l4', 'Which name is being spelled?', 'Peña', ['Pena', 'Piña', 'Pérez'], 'pe, e, eñe, a.', { audio: 'Pe, e, eñe, a.', concepts: ['alphabet'] }),
      hear('l5', 'Más despacio, por favor.', 'More slowly, please.', 'más has an accent mark when it means "more".'),
    ],
  },
  speaking: {
    focus: {
      title: 'Two stress rules and one accent mark',
      explanation: [
        'Rule one: if a word ends in a vowel, n or s, stress the second-to-last syllable: pa-LA-bra, a-MI-go, E-res.',
        'Rule two: if it ends in any other consonant, stress the last syllable: es-pa-ÑOL, ciu-DAD, se-ÑOR.',
        'An accent mark means the word breaks the rules, so stress the marked vowel: per-DÓN, te-LÉ-fo-no, in-GLÉS. The mark never changes the sound of the vowel itself.',
        'A few short words carry an accent only to tell them apart in writing: tú (you) and tu (your), sí (yes) and si (if), él (he) and el (the).',
      ],
    },
    drills: [
      { es: 'palabra, pregunta, respuesta', en: 'word, question, answer', tip: 'Rule one: the second-to-last beat.' },
      { es: 'español, ciudad, señor', en: 'Spanish, city, sir', tip: 'Rule two: the last beat.' },
      { es: 'perdón, teléfono, inglés', en: 'sorry, phone, English', tip: 'Follow the accent mark.' },
      { es: 'a, be, ce, de, e, efe, ge', en: 'A to G', tip: 'be and ce use the clear Spanish e.' },
      { es: 'hache, jota, eñe, erre, ye, zeta', en: 'h, j, ñ, r, y, z', tip: 'Roll the rr in erre.' },
      { es: 'Perdón, no entiendo.', en: 'Sorry, I don’t understand.' },
      { es: 'Más despacio, por favor.', en: 'More slowly, please.' },
      { es: '¿Cómo se escribe?', en: 'How do you spell it?' },
    ],
    respond: [
      { prompt: 'Someone asks: ¿Cómo se escribe el nombre? Spell your first name. The model spells Ana.', model: b('A, ene, a. | A, n, a.') },
      { prompt: 'Someone speaks too fast. Apologise, say you don’t understand, and ask them to slow down.', model: b('Perdón, no entiendo. Más despacio, por favor. | Sorry, I don’t understand. More slowly, please.') },
      { prompt: 'Greet an older woman politely, ask how she is and where she is from.', model: b('Buenas tardes, señora. ¿Cómo está usted? ¿De dónde es? | Good afternoon, madam. How are you? Where are you from?') },
    ],
    selfCheck: ['The stressed syllable is longer and stronger than the others.', 'I can spell my name without looking at the table.', 'I say está, not estás, with usted.'],
  },
  reading: {
    title: 'A form and a message',
    kind: 'Contact form and note',
    paragraphs: [
      b('Nombre: Mateo. Apellido: Rojas. País: Colombia. Idioma: español. Teléfono: 55 1234 5678. Correo electrónico: mateo@correo.mx | First name: Mateo. Surname: Rojas. Country: Colombia. Language: Spanish. Phone: 55 1234 5678. Email: mateo@correo.mx'),
      b('Hola, Mateo. Una pregunta: ¿cómo se escribe tu apellido? ¿Rojas, con jota? ¿Y el correo electrónico? Gracias. Lucía | Hi, Mateo. One question: how do you spell your surname? Rojas, with a j? And your email? Thanks. Lucía'),
      b('Hola, Lucía. Sí, con jota. Y tú, ¿eres Lucía con acento? Él, tú, sí: el acento es muy importante. Mateo | Hi, Lucía. Yes, with a j. And you, are you Lucía with an accent? Él, tú, sí: the accent is very important. Mateo'),
    ],
    glosses: { una: 'a, one', tu: 'your', importante: 'important', mx: 'the ending of Mexican web addresses' },
    questions: [
      choice('r1', 'Which country is on the form?', 'Colombia', ['Mexico', 'Spain'], 'País: Colombia.'),
      choice('r2', 'What does Lucía want to check?', 'the spelling of a surname', ['the name of a country', 'a phone number'], '¿cómo se escribe tu apellido?'),
      choice('r3', 'In "¿cómo se escribe tu apellido?", what does tu mean?', 'your', ['you', 'the'], 'tu without an accent is "your". tú with one is "you".', { concepts: ['stress-accents'] }),
      tf('r4', 'Mateo and Lucía write to each other with usted.', false, 'He writes ¿eres Lucía con acento?, which is the tú form.', { concepts: ['tu-usted'] }),
    ],
  },
  writing: {
    practice: [
      hear('w1', 'eme, a, erre, i, ene', 'M, A, R, I, N', 'Write the letter names you hear. Together they spell the surname Marín.', { concepts: ['alphabet'] }),
      fix('w2', 'Buenas tardes, señor. ¿Cómo te llamas usted?', 'Good afternoon, sir. What is your name?', 'Buenas tardes, señor. ¿Cómo se llama usted?', 'usted takes se llama.', { concepts: ['tu-usted'] }),
      toEs('w3', 'And you? (polite)', ['¿Y usted?'], 'usted returns the question politely.', { concepts: ['tu-usted'] }),
      toEs('w4', 'What does the word mean?', ['¿Qué significa la palabra?'], '¿Qué significa…? works with any word you do not know.', { concepts: ['alphabet'] }),
    ],
    task: {
      prompt: 'This chat uses tú: "Hola. ¿Cómo estás? ¿Cómo te llamas? ¿De dónde eres?" Rewrite it for an older gentleman, using usted. Add a polite greeting and one rescue phrase.',
      minWords: 14,
      checklist: ['I used está, se llama and es.', 'I used señor.', 'Every question has ¿ and ?.', 'My rescue phrase includes por favor.'],
      model: b('Buenas tardes, señor. ¿Cómo está usted? ¿Cómo se llama? ¿De dónde es? Perdón, otra vez, por favor. | Good afternoon, sir. How are you? What is your name? Where are you from? Sorry, again, please.'),
    },
  },
  quiz: [
    choice('q1', 'Where is the stress in ciudad?', 'on the last syllable', ['on the first syllable', 'it has none'], 'It ends in d, so the last syllable is stressed.', { skill: 'speaking', concepts: ['stress-accents'] }),
    choice('q2', 'Which word is being spelled?', 'hola', ['hoja', 'ola', 'gota'], 'hache is h, and ele is l.', { skill: 'listening', audio: 'Hache, o, ele, a.', concepts: ['alphabet'] }),
    gap('q3', 'Señora Rosa, ¿cómo ___ usted?', 'How are you, Rosa? (polite)', 'está', 'usted takes está, without -s.', { skill: 'grammar', concepts: ['tu-usted'] }),
    toEs('q4', 'Again, please.', ['Otra vez, por favor.'], 'otra vez means "another time".', { skill: 'vocabulary', concepts: ['tu-usted'] }),
    gap('q5', 'Ellos ___ de Colombia.', 'They are from Colombia.', 'son', 'ellos goes with son.', { skill: 'grammar', concepts: ['ser-identity'], verb: { inf: 'ser', tense: 'present', person: 'ellos' } }),
    choice('q6', 'Who is this message probably for?', 'an older person or a customer', ['a close friend', 'a child'], 'señor, está and usted are all polite.', { skill: 'reading', passage: 'Buenas tardes, señor Rojas. ¿Cómo está usted?', concepts: ['tu-usted'] }),
    toEs('q7', 'Where are you from, madam?', ['¿De dónde es usted, señora?', '¿De dónde es, señora?', 'Señora, ¿de dónde es usted?', 'Señora, ¿de dónde es?'], 'With señora, use es, not eres.', { skill: 'writing', concepts: ['tu-usted', 'ser-identity'] }),
  ],
  realLife: {
    task: 'Practise the three rescue phrases below until you can say them without thinking. They matter most when you are nervous.',
    phrases: [b('Perdón, no entiendo. | Sorry, I don’t understand.'), b('Más despacio, por favor. | More slowly, please.'), b('Otra vez, por favor. | Again, please.')],
  },
};
