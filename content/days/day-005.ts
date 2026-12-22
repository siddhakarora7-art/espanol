import type { DayLesson } from '../../src/content/schema.ts';
import { as, b, choice, fix, gap, hear, match, order, say, tf, toEn, toEs } from '../author.ts';

export const lesson: DayLesson = {
  day: 5,
  welcome:
    'This is your first checkpoint. There are no new words today. You will bring four days together in full conversations, then take a short assessment that shows which parts are solid and which need another look. Nothing here can be failed: weak spots simply come back sooner in your reviews.',
  vocabulary: {
    items: [],
    practice: [
      match('v1', 'Match each question to its answer.', [
        ['¿Cómo estás?', 'Muy bien, gracias.'], ['¿Cómo te llamas?', 'Me llamo Carmen.'], ['¿De dónde eres?', 'Soy de Madrid.'], ['¿Quién es él?', 'Es Pablo.'], ['Mucho gusto.', 'Igualmente.'],
      ], 'A first meeting is mostly these five exchanges.'),
      match('v2', 'Match each word with its meaning.', [
        ['la ciudad', 'city'], ['el país', 'country'], ['la palabra', 'word'], ['la pregunta', 'question'], ['el apellido', 'surname'], ['la persona', 'person'],
      ], 'If you hesitated on any of these, it will come back in your next review.'),
      choice('v3', 'Which phrase asks someone to repeat?', 'Otra vez, por favor.', ['Más despacio, por favor.', 'Hasta luego.', 'Mucho gusto.'], 'otra vez is "again". más despacio is "more slowly".'),
      choice('v4', 'What do you hear?', 'the answer', ['the question', 'the word', 'the letter'], 'respuesta is "answer".', { audio: 'la respuesta' }),
      toEs('v5', 'Welcome, friends!', ['¡Bienvenidos, amigos!', '¡Bienvenidas, amigas!'], 'For a group, both words end in -s.'),
    ],
  },
  grammar: {
    title: 'What you know so far',
    explanation: [
      'You already have enough grammar for a complete first meeting. It rests on two verbs. Llamarse gives names: me llamo, te llamas, se llama. Ser gives identity and origin: soy, eres, es, somos, son.',
      'Every question you ask has a friendly version and a polite one. Decide which you need before you open your mouth: a friend is tú, an older stranger is usted. usted always borrows the he/she form of the verb.',
      'If you are unsure about something below, open that day again from the course map. Going back is part of the course.',
    ],
    rules: [
      'Names: me llamo, te llamas, se llama. Never add es.',
      'Identity and origin: soy, eres, es, somos, son.',
      'usted takes es, está and se llama.',
      'Leave out yo, tú, él and the rest unless you are contrasting people.',
      'Nationalities take a small letter and match the person: mexicano, mexicana.',
    ],
    tables: [{
      caption: 'A first meeting, friendly and polite',
      head: ['Step', 'With a friend', 'With someone older'],
      rows: [['Greet', 'Hola, ¿cómo estás?', 'Buenos días, ¿cómo está usted?'], ['Name', '¿Cómo te llamas?', '¿Cómo se llama usted?'], ['Origin', '¿De dónde eres?', '¿De dónde es usted?'], ['Return', '¿Y tú?', '¿Y usted?'], ['Close', 'Hasta luego.', 'Mucho gusto, señor. Hasta luego.']],
    }],
    examples: [
      b('Hola, soy Pablo. ¿Y tú? | Hi, I am Pablo. And you?'),
      b('Nosotros somos de México, pero él es de Colombia. | We are from Mexico, but he is from Colombia.'),
      b('¿Es usted la señora Castillo? | Are you Mrs Castillo?'),
      b('No, no soy de aquí. | No, I am not from here.'),
    ],
    mistakes: [
      { wrong: 'Yo me llamo es Ana y yo soy de Lima y yo soy peruana.', right: 'Me llamo Ana, soy de Lima y soy peruana.', why: 'Remove es after me llamo, and drop the repeated yo.' },
      { wrong: '¿Usted eres de Madrid?', right: '¿Usted es de Madrid?', why: 'usted takes es.' },
    ],
    practice: [
      gap('g1', 'Carmen y Pablo ___ españoles.', 'Carmen and Pablo are Spanish.', 'son', 'Two people: they are.', { concepts: ['ser-identity'], verb: { inf: 'ser', tense: 'present', person: 'ellos' } }),
      choice('g2', 'Which word replaces "Mateo y yo"?', 'nosotros', ['ellos', 'ustedes', 'vosotros'], 'Any group that includes yo is "we".', { concepts: ['subject-pronouns'] }),
      gap('g3', '¿Cómo ___ llama usted?', 'What is your name? (polite)', 'se', 'usted takes se.', { concepts: ['tu-usted', 'naming'] }),
      fix('g4', '¿Usted eres mexicana?', 'Are you Mexican? (polite)', ['¿Usted es mexicana?', '¿Es usted mexicana?'], 'usted borrows es from él and ella.', { concepts: ['tu-usted', 'ser-identity'] }),
      order('g5', 'She is not from the city.', 'Ella no es de la ciudad.', 'no goes between the person and the verb.', { concepts: ['ser-identity'] }),
      gap('g6', '¿___ tú de Argentina?', 'Are you from Argentina?', 'Eres', 'tú goes with eres.', { concepts: ['ser-identity'], verb: { inf: 'ser', tense: 'present', person: 'tu' } }),
    ],
  },
  listening: {
    title: 'Two first meetings',
    setting: 'First, Mateo meets Sofía, another student, at the café. Then he meets señor Castillo, an older man. Notice what changes.',
    cast: { Sofía: 'mx-b', Mateo: 'mx-a', Castillo: 'es-m' },
    lines: [
      say('Sofía: ¡Hola! ¿Cómo estás? | Hi! How are you?'),
      say('Mateo: Muy bien, gracias. Me llamo Mateo. ¿Y tú? | Very well, thanks. My name is Mateo. And you?'),
      say('Sofía: Sofía. Mucho gusto. ¿De dónde eres, Mateo? | Sofía. Nice to meet you. Where are you from, Mateo?'),
      say('Mateo: Soy de Colombia, de Bogotá. ¿Tú eres de aquí? | I am from Colombia, from Bogotá. Are you from here?'),
      say('Sofía: No, soy de Oaxaca. | No, I am from Oaxaca.'),
      say('Mateo: Perdón, no entiendo. ¿Cómo se escribe? | Sorry, I don’t understand. How do you spell it?'),
      say('Sofía: O, a, equis, a, ce, a. ¡Hasta luego, Mateo! | O, a, x, a, c, a. See you later, Mateo!'),
      say('Castillo: Buenas tardes. | Good afternoon.'),
      say('Mateo: Buenas tardes, señor. ¿Cómo está usted? | Good afternoon, sir. How are you?'),
      say('Castillo: Bien, gracias. ¿Y usted? | Fine, thank you. And you?'),
      say('Mateo: Muy bien. Me llamo Mateo Rojas. | Very well. My name is Mateo Rojas.'),
      say('Castillo: Encantado. Soy Ramón Castillo. No es usted mexicano, ¿no? | Pleased to meet you. I am Ramón Castillo. You are not Mexican, are you?'),
      say('Mateo: No, señor, soy colombiano. ¿De dónde es usted? | No, sir, I am Colombian. Where are you from?'),
      say('Castillo: Soy español, pero también soy mexicano. Mucho gusto, Mateo. | I am Spanish, but I am Mexican too. Nice to meet you, Mateo.'),
      say('Mateo: Igualmente, señor Castillo. Hasta luego. | Likewise, Mr Castillo. See you later.'),
    ],
    glosses: { aquí: 'here', pero: 'but' },
    questions: [
      choice('l1', 'Where is Sofía from?', 'Oaxaca', ['Bogotá', 'Mexico City', 'Madrid'], 'She says soy de Oaxaca and spells it.'),
      choice('l2', 'Which conversation uses usted?', 'the second', ['the first', 'both', 'neither'], 'Mateo and señor Castillo say ¿Cómo está usted? and ¿Y usted?'),
      tf('l3', 'Señor Castillo has two nationalities.', true, 'Soy español, pero también soy mexicano.'),
      choice('l4', 'Why does Mateo ask ¿Cómo se escribe?', 'He did not catch the name of the place.', ['He wants her email.', 'He is filling in a form.'], 'The x in Oaxaca sounds like a j, so the spelling is a surprise.'),
      hear('l5', '¿De dónde es usted?', 'Where are you from? (polite)', 'es, not eres, with usted.'),
    ],
  },
  speaking: {
    focus: {
      title: 'Reading words you have never seen',
      explanation: [
        'Spanish spelling is reliable, so you can now say words you do not know. Split the word into syllables, find the stress, and trust each letter.',
        'Try the names below. They mix h, j, ñ, r and rr, and none of them has appeared before. Say each one before you play it, then compare.',
      ],
    },
    drills: [
      { es: 'Guadalajara', en: 'a city in Mexico', tip: 'A breathy j. The stress is on JA.' },
      { es: 'Logroño', en: 'a city in Spain', tip: 'One smooth ñ.' },
      { es: 'Honduras', en: 'a country', tip: 'The H is silent.' },
      { es: 'Tijuana', en: 'a city in Mexico', tip: 'ti-JUA-na has three beats, not four.' },
      { es: 'Roberto Herrera', en: 'a name', tip: 'Roll the first R, then silent H and a rolled rr.' },
      { es: 'Sevilla', en: 'a city in Spain', tip: 'v is a soft b, and ll is y.' },
      { es: 'Buenas tardes, señor Herrera. ¿Cómo está usted?', en: 'Good afternoon, Mr Herrera. How are you?' },
    ],
    respond: [
      { prompt: 'Hold a full first meeting with someone your age: greet, give your name and origin, ask for theirs, close politely. Record the whole thing.', model: b('¡Hola! ¿Cómo estás? Me llamo Daniel y soy de Chicago. ¿Cómo te llamas? ¿De dónde eres? Mucho gusto. ¡Hasta luego! | Hi! How are you? My name is Daniel and I am from Chicago. What is your name? Where are you from? Nice to meet you. See you later!') },
      { prompt: 'Now do the same with an older woman, using usted.', model: b('Buenos días, señora. ¿Cómo está usted? Me llamo Daniel. ¿Cómo se llama usted? ¿De dónde es? Mucho gusto, señora. | Good morning, madam. How are you? My name is Daniel. What is your name? Where are you from? Nice to meet you, madam.') },
    ],
    selfCheck: ['I kept going without switching to English.', 'I changed every verb when I changed to usted.', 'My recording is close to the model in rhythm, not only in words.'],
  },
  reading: {
    title: 'The conference desk',
    kind: 'Badge list and email',
    paragraphs: [
      b('Ana Torres, Perú. Luis Peña, Colombia. Julia Ferrer, España. Hugo Ruiz, México. | Ana Torres, Peru. Luis Peña, Colombia. Julia Ferrer, Spain. Hugo Ruiz, Mexico.'),
      b('Buenos días, señora Ferrer: Me llamo Hugo Ruiz y soy de Guadalajara, México. Bienvenida a la ciudad. | Good morning, Mrs Ferrer: My name is Hugo Ruiz and I am from Guadalajara, Mexico. Welcome to the city.'),
      b('Una pregunta, por favor: ¿cómo se escribe el correo electrónico de usted? Muchas gracias y hasta luego. Hugo Ruiz | One question, please: how do you spell your email address? Many thanks and see you later. Hugo Ruiz'),
    ],
    glosses: { una: 'a, one', muchas: 'many' },
    questions: [
      choice('r1', 'Who on the list is from Spain?', 'Julia Ferrer', ['Ana Torres', 'Luis Peña', 'Hugo Ruiz'], 'Julia Ferrer, España.'),
      choice('r2', 'Why does Hugo use usted?', 'The email is formal.', ['Julia is a friend.', 'Julia is a child.'], 'He writes señora Ferrer to someone he has not met.'),
      tf('r3', 'Hugo is from the capital of Mexico.', false, 'He writes soy de Guadalajara.'),
      choice('r4', 'What does Hugo need?', 'an email address', ['a surname', 'a phone number'], '¿cómo se escribe el correo electrónico?'),
    ],
  },
  writing: {
    practice: [
      toEs('w1', 'He is Pablo. He is from Valencia.', ['Él es Pablo. Es de Valencia.', 'Es Pablo. Es de Valencia.', 'Él es Pablo. Él es de Valencia.'], 'The second sentence does not need él.', { concepts: ['ser-identity', 'subject-pronouns'] }),
      gap('w2', 'Ella es Rosa. Es ___.', 'She is Rosa. She is Mexican.', 'mexicana', 'A woman takes the -a ending.', { concepts: ['ser-identity'] }),
      fix('w3', 'Hola, señora. ¿Cómo estás?', 'Hello, madam. How are you?', ['Hola, señora. ¿Cómo está?', 'Hola, señora. ¿Cómo está usted?'], 'señora calls for usted.', { concepts: ['tu-usted'] }),
      order('w4', 'We are friends from the city.', 'Somos amigos de la ciudad.', 'somos already includes "we".', { concepts: ['ser-identity'] }),
    ],
    task: {
      prompt: 'Write your profile in five sentences: a greeting, your name, your nationality, your city, and a question for the reader.',
      minWords: 15,
      checklist: ['Five sentences, each with a full stop or question mark.', 'me llamo or soy for my name, never both.', 'My nationality has a small letter and the right ending.', 'I dropped yo where I could.', 'Accent marks: cómo, dónde, tú.'],
      model: b('¡Hola! Me llamo Daniel. Soy estadounidense. Soy de la ciudad de Chicago. ¿De dónde eres tú? | Hello! My name is Daniel. I am American. I am from the city of Chicago. Where are you from?'),
    },
  },
  quiz: [
    ...as('vocabulary', [
      match('q1', 'Match each word with its meaning.', [['el idioma', 'language'], ['la letra', 'letter'], ['el teléfono', 'phone'], ['el nombre', 'name'], ['la respuesta', 'answer']], 'idioma is a language, not an idiom.', { concepts: ['naming'] }),
      choice('q2', 'What does también mean?', 'also', ['never', 'again', 'slowly'], 'Yo también is "me too".', { concepts: ['ser-identity'] }),
      toEn('q3', 'Perdón, no entiendo.', ['Sorry, I don’t understand.', 'Excuse me, I don’t understand.', 'Sorry, I do not understand.', 'Excuse me, I do not understand.', 'I’m sorry, I don’t understand.'], 'perdón can be "sorry" or "excuse me".', { concepts: ['greetings'] }),
      choice('q4', 'Someone says "Mucho gusto". What do you answer?', 'Igualmente.', ['Por favor.', 'Bienvenido.', 'Adiós.'], 'igualmente returns the courtesy.', { concepts: ['greetings'] }),
    ]),
    ...as('grammar', [
      gap('q5', 'Yo ___ de Estados Unidos.', 'I am from the United States.', 'soy', 'yo goes with soy.', { concepts: ['ser-identity'], verb: { inf: 'ser', tense: 'present', person: 'yo' } }),
      gap('q6', '¿Cómo te ___?', 'What is your name?', 'llamas', 'te goes with -as.', { concepts: ['naming'] }),
      choice('q7', 'Ana, Carmen and Lucía are talking about themselves. Which word do they use?', 'nosotras', ['nosotros', 'ellas', 'ustedes'], 'A group of women saying "we" uses nosotras.', { concepts: ['subject-pronouns'] }),
      fix('q8', 'Bien, gracias, señora. ¿Y tú?', 'Fine, thank you, madam. And you?', 'Bien, gracias, señora. ¿Y usted?', 'señora calls for usted.', { concepts: ['tu-usted'] }),
      choice('q9', 'Which sentence is correct?', 'Lucía es mexicana.', ['Lucía es mexicano.', 'Lucía soy mexicana.', 'Lucía eres mexicana.'], 'es for she, and -a for a woman.', { concepts: ['ser-identity'] }),
    ]),
    ...as('listening', [
      choice('q10', 'What time of day is it?', 'after dark', ['morning', 'early afternoon'], 'buenas noches.', { audio: 'Buenas noches, señora Rosa.', concepts: ['greetings'] }),
      choice('q11', 'Where is this person from?', 'Colombia', ['Mexico', 'Spain', 'Argentina'], 'Soy colombiana.', { audio: 'Hola, me llamo Andrea. Soy colombiana.', concepts: ['ser-identity'] }),
      choice('q12', 'Which surname is being spelled?', 'Rojas', ['Rosas', 'Rocas', 'Rubio'], 'jota is j.', { audio: 'Erre, o, jota, a, ese.', concepts: ['alphabet'] }),
      choice('q13', 'Is the speaker being friendly or polite?', 'polite', ['friendly'], 'está and usted are the polite forms.', { audio: 'Buenos días. ¿Cómo está usted?', concepts: ['tu-usted'] }),
      hear('q14', 'Me llamo Jorge. Soy de España.', 'My name is Jorge. I am from Spain.', 'Listen for the two breathy sounds in Jorge and the ñ in España.', { concepts: ['naming'] }),
    ]),
    ...as('reading', [
      choice('q15', 'What nationality is the writer?', 'Argentinian', ['Mexican', 'Spanish', 'Colombian'], 'He corrects the guess: no soy mexicano, soy argentino.', { passage: 'Buenas tardes. Soy Hugo. No soy mexicano: soy argentino.', concepts: ['ser-identity'] }),
      tf('q16', 'The two people already know each other.', false, 'mucho gusto is for first meetings.', { passage: 'Mucho gusto, Ana. Me llamo Luis.', concepts: ['naming'] }),
      choice('q17', 'What is the writer asking for?', 'the spelling of a word', ['the meaning of a word', 'a phone number'], '¿cómo se escribe? asks for spelling.', { passage: 'Perdón, una pregunta: ¿cómo se escribe la palabra «ciudad»?', concepts: ['alphabet'] }),
    ]),
    ...as('writing', [
      toEs('q18', 'What is your name? (to a friend)', ['¿Cómo te llamas?', '¿Cómo te llamas tú?'], 'te llamas is the tú form.', { concepts: ['naming'] }),
      toEs('q19', 'We are not from Mexico.', ['No somos de México.', 'Nosotros no somos de México.', 'Nosotras no somos de México.'], 'no comes before the verb.', { concepts: ['ser-identity', 'subject-pronouns'] }),
      order('q20', 'More slowly, please, sir.', ['Más despacio, por favor, señor.'], 'The request comes first.', { concepts: ['tu-usted'] }),
    ]),
    ...as('speaking', [
      choice('q21', 'teléfono: which syllable is stressed?', 'LÉ', ['TE', 'FO', 'NO'], 'The accent mark shows the stress.', { concepts: ['stress-accents'] }),
      choice('q22', 'Which word has a silent letter?', 'hola', ['gracias', 'señor', 'país'], 'h is silent.', { concepts: ['vowels'] }),
    ]),
  ],
  realLife: {
    task: 'Record a 20-second introduction and keep it. You will compare it with a new recording on Day 60, and the difference will surprise you.',
    phrases: [b('Hola, me llamo… y soy de… | Hello, my name is… and I am from…'), b('Mucho gusto. ¿Y tú? ¿De dónde eres? | Nice to meet you. And you? Where are you from?')],
  },
};
