import type { DayLesson } from '../../src/content/schema.ts';
import { as, b, choice, fix, gap, hear, match, order, say, tf, toEn, toEs } from '../author.ts';

export const lesson: DayLesson = {
  day: 10,
  welcome:
    'Second checkpoint. You can now count, name things, and fix a day and a time, which is enough to make real arrangements. Today you do that from start to finish, then see how solid each part is.',
  vocabulary: {
    items: [],
    practice: [
      match('v1', 'Match each word with its meaning.', [['la silla', 'chair'], ['el vaso', 'glass'], ['la puerta', 'door'], ['la semana', 'week'], ['el hombre', 'man'], ['ahora', 'now']], 'All six come from the last four days.'),
      choice('v2', 'Which one can you drink from?', 'la taza', ['la mochila', 'el cuaderno', 'la ventana'], 'taza is "cup".'),
      choice('v3', 'What do you hear?', 'yesterday', ['today', 'now', 'tomorrow'], 'ayer.', { audio: 'ayer' }),
      match('v4', 'Match each month to the one that follows it.', [['enero', 'febrero'], ['marzo', 'abril'], ['mayo', 'junio'], ['julio', 'agosto'], ['octubre', 'noviembre']], 'Months take a small letter.', { concepts: ['dates'] }),
      toEs('v5', 'a glass of water and a cup of coffee', ['un vaso de agua y una taza de café'], 'vaso is masculine and taza is feminine.', { concepts: ['articles'] }),
    ],
  },
  grammar: {
    title: 'Three questions to ask every noun',
    explanation: [
      'Before you use a noun, ask three things. Is it masculine or feminine? Is there one, or more than one? Is it new to the conversation, or already known? The answers choose the article: un, una, unos, unas for something new, and el, la, los, las for something known.',
      'Hay and es are easy to confuse. Hay says that something exists: Hay una mesa. Es says what or whose it is: Es la mesa de Lucía.',
      'Time has the same trap. Son las cinco is the time now. A las cinco is when something happens.',
    ],
    rules: [
      'New: un, una, unos, unas. Known: el, la, los, las.',
      'Plural: vowel + s, consonant + es, z to ces.',
      'hay for what exists. ser for what it is.',
      'Es la una. Son las dos. A las dos.',
      'Age uses tener: tengo, tienes, tiene.',
    ],
    tables: [{
      caption: 'Pairs that are easy to mix up',
      head: ['This', 'Not this', 'Meaning'],
      rows: [['Hay un perro.', 'Hay el perro.', 'There is a dog.'], ['Tiene diez años.', 'Es diez años.', 'He is ten.'], ['A las tres.', 'Son las tres.', 'At three o’clock.'], ['El lunes.', 'En lunes.', 'On Monday.']],
    }],
    examples: [
      b('Hay una clase el martes. La clase es a las diez. | There is a class on Tuesday. The class is at ten.'),
      b('Las mujeres tienen dos niños. | The women have two children.'),
      b('Nico tiene ocho años. | Nico is eight.'),
      b('Hoy es domingo y no hay clase. | Today is Sunday and there is no class.'),
    ],
    mistakes: [
      { wrong: 'Hay los libros en la mesa.', right: 'Hay unos libros en la mesa.', why: 'hay introduces something new, so it needs unos, a number, or nothing.' },
      { wrong: 'La clase es son las diez.', right: 'La clase es a las diez.', why: '"At" is a.' },
    ],
    practice: [
      choice('g1', '"There is a problem with table two." How does the Spanish start?', 'Hay un…', ['Hay el…', 'Es un…', 'Son un…'], 'Something new exists: hay un.', { concepts: ['hay', 'articles'] }),
      gap('g2', '___ ciudades de México', 'the cities of Mexico', 'las', 'ciudad is feminine and here it is plural.', { concepts: ['articles', 'gender', 'plurals'] }),
      gap('g3', 'Son las ocho y ___.', 'It is half past eight.', 'media', 'media is "half".', { concepts: ['telling-time'] }),
      fix('g4', 'Sofía es diecinueve años.', 'Sofía is nineteen.', 'Sofía tiene diecinueve años.', 'Age uses tener.', { concepts: ['tener-age'] }),
      order('g5', 'The class is on Thursday at eleven.', ['La clase es el jueves a las once.'], 'Day first, then time.', { concepts: ['dates', 'telling-time'] }),
      gap('g6', 'Tengo dos ___.', 'I have two pencils.', 'lápices', 'z to ces.', { concepts: ['plurals'], hint: 'lápiz' }),
    ],
  },
  listening: {
    title: 'A change of plan',
    setting: 'Mateo listens to a voicemail from his teacher, Elena. Then he phones Lucía to arrange a coffee.',
    cast: { Elena: 'mx-b', Mateo: 'mx-a', Lucía: 'mx-b' },
    lines: [
      say('Elena: Hola, Mateo. Soy Elena, de la clase de diseño. | Hello, Mateo. This is Elena, from the design class.'),
      say('Elena: La clase del jueves no es a las nueve. Es a las diez y media. | Thursday’s class is not at nine. It is at half past ten.'),
      say('Elena: Es en la calle Durango, número dieciocho. | It is on Durango Street, number eighteen.'),
      say('Elena: El teléfono es cinco, cinco, cuatro, cero, siete, seis, uno, dos, nueve, tres. ¡Gracias! | The phone number is five, five, four, zero, seven, six, one, two, nine, three. Thank you!'),
      say('Mateo: Lucía, ¿tienes tiempo mañana? ¿Un café? | Lucía, do you have time tomorrow? A coffee?'),
      say('Lucía: ¿Mañana, miércoles? Sí. ¿A qué hora? | Tomorrow, Wednesday? Yes. What time?'),
      say('Mateo: ¿A las cuatro? | At four?'),
      say('Lucía: No, a las cuatro no. ¿A las cinco y cuarto? | No, not at four. At quarter past five?'),
      say('Mateo: Muy bien. El miércoles a las cinco y cuarto. | Very good. Wednesday at quarter past five.'),
      say('Lucía: ¡Hasta mañana, Mateo! | See you tomorrow, Mateo!'),
    ],
    glosses: { diseño: 'design', del: 'of the', calle: 'street', tiempo: 'time' },
    questions: [
      choice('l1', 'What time is Thursday’s class now?', '10:30', ['9:00', '10:00', '11:30'], 'No es a las nueve. Es a las diez y media.', { concepts: ['telling-time'] }),
      choice('l2', 'What number is the building?', '18', ['8', '17', '80'], 'número dieciocho.', { concepts: ['numbers-20'] }),
      choice('l3', 'Which digits come right after 55 40?', '7 6', ['6 7', '1 2', '7 9'], 'siete, seis.', { concepts: ['numbers-20'] }),
      choice('l4', 'When do Mateo and Lucía meet?', 'Wednesday at 5:15', ['Wednesday at 4:00', 'Thursday at 5:15', 'Wednesday at 5:45'], 'Lucía turns down four and suggests las cinco y cuarto.', { concepts: ['telling-time', 'dates'] }),
      hear('l5', 'La clase es a las diez y media.', 'The class is at half past ten.', 'a las, not son las.', { concepts: ['telling-time'] }),
    ],
  },
  speaking: {
    focus: {
      title: 'Numbers at full speed',
      explanation: [
        'Native speakers read numbers in quick groups. The pairs that cause trouble are dos and doce, tres and trece, and seis and siete. Listen for the ending: doce and trece finish with a clear -ce, and siete with -te.',
        'Say each group in one breath. If you stop between digits, it is harder to follow.',
      ],
    },
    drills: [
      { es: 'dos, doce, dos, doce', en: '2, 12, 2, 12' },
      { es: 'seis, siete, dieciséis, diecisiete', en: '6, 7, 16, 17' },
      { es: 'tres, trece, treinta', en: '3, 13, 30', tip: 'Three different endings.' },
      { es: 'Son las doce menos cuarto.', en: 'It is a quarter to twelve.' },
      { es: 'El doce de diciembre, a las dos.', en: 'The twelfth of December, at two.' },
      { es: 'Cinco, cinco, uno, dos, ocho, nueve.', en: '5 5 1 2 8 9', tip: 'One breath.' },
    ],
    respond: [
      { prompt: 'Suggest meeting a friend for coffee: propose a day and a time.', model: b('¿Un café el viernes a las seis? | A coffee on Friday at six?') },
      { prompt: 'Your friend says: No, a las seis no. ¿A las siete y media? Agree and repeat the plan to confirm it.', model: b('Muy bien. El viernes a las siete y media. ¡Hasta el viernes! | Very good. Friday at half past seven. See you on Friday!') },
    ],
    selfCheck: ['I confirmed the plan by repeating the day and the time.', 'My doce and dos cannot be confused.', 'I used a las, not son las.'],
  },
  reading: {
    title: 'What’s on this week',
    kind: 'An events poster',
    paragraphs: [
      b('Semana del libro. Del lunes dos al domingo ocho de septiembre. | Book week. From Monday the second to Sunday the eighth of September.'),
      b('Martes, a las seis de la tarde: café con Valeria Ortiz, «Doce gatos y un perro». Veinte personas. Es gratis. | Tuesday, at six in the evening: coffee with Valeria Ortiz, "Twelve Cats and a Dog". Twenty people. It is free.'),
      b('Sábado, a las once de la mañana: libros para niños de cinco a diez años. Quince pesos. Hay pan y agua. | Saturday, at eleven in the morning: books for children aged five to ten. Fifteen pesos. There is bread and water.'),
    ],
    glosses: { del: 'of the, from the', al: 'to the', con: 'with', gratis: 'free', para: 'for', pesos: 'pesos, the currency of Mexico' },
    questions: [
      choice('r1', 'How long does book week last?', 'seven days', ['two days', 'eight days', 'a month'], 'From Monday to Sunday.', { concepts: ['dates'] }),
      choice('r2', 'How much is the Tuesday event?', 'nothing', ['15 pesos', '20 pesos'], 'Es gratis. The twenty is the number of people.', { concepts: ['numbers-20'] }),
      choice('r3', 'Nico is eight. Which day suits him?', 'Saturday', ['Tuesday', 'Monday'], 'libros para niños de cinco a diez años.', { concepts: ['tener-age'] }),
      tf('r4', 'You can get something to eat on Saturday.', true, 'Hay pan y agua.', { concepts: ['hay'] }),
    ],
  },
  writing: {
    practice: [
      fix('w1', 'Hay la mesa en la puerta.', 'There is a table at the door.', 'Hay una mesa en la puerta.', 'hay takes una.', { concepts: ['hay', 'articles'] }),
      gap('w2', '¿Cuántos años ___ el señor Castillo?', 'How old is Mr Castillo?', 'tiene', 'Someone else’s age: tiene.', { concepts: ['tener-age'], verb: { inf: 'tener', tense: 'present', person: 'el' } }),
      toEs('w3', 'Today is Thursday, the twelfth of October.', ['Hoy es jueves, doce de octubre.', 'Hoy es jueves doce de octubre.', 'Hoy es el jueves, doce de octubre.'], 'Number, de, month.', { concepts: ['dates'] }),
      order('w4', 'There are three women in the class.', ['Hay tres mujeres en la clase.', 'En la clase hay tres mujeres.'], 'hay plus a number.', { concepts: ['hay', 'plurals'] }),
    ],
    task: {
      prompt: 'Write a short message to a friend that confirms an appointment: greeting, day, date, time, and a goodbye.',
      minWords: 15,
      checklist: ['The day has el and a small letter.', 'The time starts with a la or a las.', 'I added de la mañana, de la tarde or de la noche.', 'I greeted my friend and said goodbye.'],
      model: b('Hola, Ana. ¿Cómo estás? El café es el sábado, diez de mayo, a las cinco de la tarde. ¡Hasta el sábado! | Hi, Ana. How are you? Coffee is on Saturday, 10 May, at five in the afternoon. See you on Saturday!'),
    },
  },
  quiz: [
    ...as('vocabulary', [
      match('q1', 'Match each word with its meaning.', [['el lápiz', 'pencil'], ['la ventana', 'window'], ['la botella', 'bottle'], ['la mujer', 'woman'], ['el gato', 'cat']], 'Any that slowed you down will return in your reviews.', { concepts: ['gender'] }),
      match('q2', 'Match the numbers.', [['6', 'seis'], ['7', 'siete'], ['12', 'doce'], ['13', 'trece'], ['17', 'diecisiete'], ['20', 'veinte']], 'These include the pairs that sound alike.', { concepts: ['numbers-20'] }),
      choice('q3', 'What does "ahora" mean?', 'now', ['hour', 'today', 'tomorrow'], 'ahora is "now". hora is "hour".', { concepts: ['telling-time'] }),
      toEn('q4', 'una botella de agua', ['a bottle of water', 'one bottle of water'], 'de is "of".', { concepts: ['articles'] }),
    ]),
    ...as('grammar', [
      choice('q5', 'Which is right?', 'el día', ['la día', 'los día', 'una día'], 'día is masculine.', { concepts: ['gender'] }),
      gap('q6', 'Hay dos ___ en la mesa.', 'There are two pieces of paper on the table.', 'papeles', 'papel ends in a consonant, so add -es.', { concepts: ['plurals'], hint: 'papel' }),
      gap('q7', 'Tengo ___ mochila.', 'I have a backpack.', 'una', 'mochila is feminine.', { concepts: ['articles'] }),
      gap('q8', '¿___ perros en el café?', 'Are there any dogs in the café?', 'Hay', 'hay asks whether something is there.', { concepts: ['hay'] }),
      gap('q9', '___ las cinco de la tarde.', 'It is five in the afternoon.', 'Son', 'All hours except one take son.', { concepts: ['telling-time'] }),
      fix('q10', 'Yo soy veinte años.', 'I am twenty.', ['Yo tengo veinte años.', 'Tengo veinte años.'], 'Age uses tener.', { concepts: ['tener-age'] }),
      choice('q11', 'How do you say "on Friday"?', 'el viernes', ['en viernes', 'a viernes', 'los viernes'], 'el viernes is one Friday. los viernes is every Friday.', { concepts: ['dates'] }),
    ]),
    ...as('listening', [
      choice('q12', 'What time is it?', '9:45', ['10:15', '10:45', '9:15'], 'las diez menos cuarto.', { audio: 'Son las diez menos cuarto.', concepts: ['telling-time'] }),
      choice('q13', 'What is the date?', '13 July', ['3 July', '13 June', '3 June'], 'trece de julio.', { audio: 'Hoy es trece de julio.', concepts: ['dates', 'numbers-20'] }),
      choice('q14', 'How old is Ana?', '16', ['6', '17', '7'], 'dieciséis.', { audio: 'Ana tiene dieciséis años.', concepts: ['tener-age', 'numbers-20'] }),
      choice('q15', 'What is the order?', 'three coffees and two waters', ['two coffees and three waters', 'three coffees and twelve waters'], 'tres cafés, dos aguas.', { audio: 'Tres cafés y dos aguas, por favor.', concepts: ['plurals'] }),
      hear('q16', 'Hay clase el lunes a las ocho.', 'There is class on Monday at eight.', 'hay starts with a vowel sound.', { concepts: ['hay', 'dates'] }),
    ]),
    ...as('reading', [
      choice('q17', 'When can you visit on a Sunday?', 'in the morning', ['in the afternoon', 'at night', 'never'], 'Los domingos, a las diez de la mañana.', { passage: 'Los sábados, a las cuatro de la tarde. Los domingos, a las diez de la mañana.', concepts: ['dates', 'telling-time'] }),
      choice('q18', 'What is missing?', 'chairs', ['tables', 'people', 'books'], 'Fifteen people but only twelve chairs.', { passage: 'En la clase hay quince estudiantes, cinco mesas y doce sillas.', concepts: ['hay', 'numbers-20'] }),
      tf('q19', 'The pen belongs to the writer.', false, 'es de Sofía.', { passage: 'Tengo una pluma, un lápiz y un cuaderno. La pluma es de Sofía.', concepts: ['articles'] }),
    ]),
    ...as('writing', [
      toEs('q20', 'There is a cat on the chair.', ['Hay un gato en la silla.', 'En la silla hay un gato.'], 'Something new: hay un.', { concepts: ['hay', 'articles'] }),
      toEs('q21', 'The class is on Tuesday at half past nine.', ['La clase es el martes a las nueve y media.'], 'el martes, a las nueve y media.', { concepts: ['dates', 'telling-time'] }),
      toEs('q22', 'How old are you? (to a friend)', ['¿Cuántos años tienes?', '¿Cuántos años tienes tú?'], 'años keeps its ñ.', { concepts: ['tener-age'] }),
      order('q23', 'The men have two dogs.', 'Los hombres tienen dos perros.', 'Two plurals and a plural verb.', { concepts: ['plurals'] }),
    ]),
  ],
  realLife: {
    task: 'Tonight, write tomorrow’s plans with Spanish days and times, even if there are only two of them.',
    phrases: [b('¿Tienes tiempo mañana? | Do you have time tomorrow?'), b('¿A qué hora? | What time?'), b('El viernes a las siete. | On Friday at seven.')],
  },
};
