import type { PhaseSource } from '../../src/content/build-syllabus.ts';

/** Days 1–20. Mateo arrives in Mexico City from Colombia and meets Lucía at her family's café. */
export const phase1: PhaseSource = [
  {
    t: 'Primeras palabras | First words',
    cefr: 'A1',
    days: [
      {
        t: 'Hola | Hello', topic: 'greetings',
        can: [
          'V: Greet someone and say goodbye at any time of day',
          'S: Say the five Spanish vowels as short, steady sounds',
          'L: Tell a morning greeting from an evening one',
        ],
        new: {
          vowels: 'P: The five pure vowels',
          greetings: ['C: Greetings and goodbyes', { forms: 'y muy a' }],
        },
        words: `hola=hello:interj; buenos días=good morning:phrase; buenas tardes=good afternoon:phrase;
          buenas noches=good evening, good night:phrase; adiós=goodbye:interj;
          hasta luego=see you later:phrase; gracias=thank you:interj; por favor=please:phrase;
          sí=yes:adv; no=no:adv; bien=well, fine:adv; ¿cómo estás?=how are you?:phrase`,
        sound: 'a, e, i, o, u: one sound each, never sliding like English "oh" or "ay"',
        listen: 'Four short greetings at the café door, from breakfast to closing time',
        speak: 'Shadow each vowel, then greet the café owner at three times of day',
        read: 'The handwritten signs on the café door and counter',
        write: 'Match greetings to clock times, then write a four-line hello and goodbye',
        real: 'Say buenos días out loud to yourself in the mirror tomorrow morning',
      },
      {
        t: 'Me llamo… | My name is…', topic: 'greetings',
        can: [
          'S: Give your name and ask for someone else’s',
          'G: Use me llamo, te llamas and se llama correctly',
          'L: Catch a name when two people meet',
        ],
        new: {
          'soft-consonants': 'P: h, j, g, ñ, ll and qu',
          naming: ['C: Giving and asking names', { forms: 'me te se llamo llamas llama cómo el la', verbs: 'llamar' }],
        },
        again: 'vowels greetings',
        words: `el nombre=name; el apellido=surname; el amigo, la amiga=friend; el señor=sir, Mr;
          la señora=madam, Mrs; mucho gusto=nice to meet you:phrase;
          encantado=pleased to meet you:adj; igualmente=likewise:adv; perdón=sorry, excuse me:interj;
          ¿cómo te llamas?=what is your name?:phrase; ¿y tú?=and you?:phrase; bienvenido=welcome:adj`,
        sound: 'Silent h, the throaty j, and ñ as one sound, not n plus y',
        listen: 'Mateo walks into the café and introduces himself to Lucía',
        speak: 'Introduce yourself, respond to mucho gusto, and return the question',
        read: 'Name badges and a welcome note at a language exchange',
        write: 'Complete an introduction and write your own in three sentences',
        real: 'Prepare the exact introduction you would use with a Spanish speaker',
      },
      {
        t: 'Soy de… | I’m from…', topic: 'greetings',
        can: [
          'S: Say where you are from and ask others',
          'G: Use ser with people: soy, eres, es, somos, son',
          'R: Understand a short personal profile',
        ],
        new: {
          'subject-pronouns': ['G: Subject pronouns, and when to leave them out',
            { forms: 'yo tú él ella usted nosotros nosotras ustedes ellos ellas vosotros vosotras' }],
          'ser-identity': ['G: Ser for identity and origin',
            { forms: 'soy eres es somos son sois de dónde quién en', verbs: 'ser' }],
          'r-sounds': 'P: Single r and rolled rr',
        },
        again: 'naming soft-consonants',
        words: `el país=country; la ciudad=city; mexicano=Mexican:adj; español=Spanish:adj;
          colombiano=Colombian:adj; argentino=Argentinian:adj; estadounidense=American (US):adj;
          inglés=English:adj; el idioma=language; la persona=person;
          ¿de dónde eres?=where are you from?:phrase; también=also:adv`,
        sound: 'The quick tap in pero against the roll in perro',
        listen: 'Four people at the café say their names, countries and cities',
        speak: 'Tap and roll practice, then a three-line introduction with your origin',
        read: 'Three short profiles from a language exchange app',
        write: 'Build sentences with ser and write a profile for yourself',
        real: 'Look up how to say your own nationality and add it as a note',
      },
      {
        t: '¿Cómo se escribe? | How do you spell it?', topic: 'greetings',
        can: [
          'S: Spell your name and ask for help when you are lost',
          'G: Choose between tú and usted',
          'L: Write down a name that is spelled aloud',
        ],
        new: {
          alphabet: ['P: The alphabet and letter names', {
            forms: 'a be ce de e efe ge hache i jota ka ele eme ene eñe o pe cu erre ese te u ve uve doble equis '
              + 'ye zeta acento con arroba punto guion',
          }],
          'stress-accents': 'P: Where the stress falls and what an accent mark does',
          'tu-usted': ['C: Tú and usted', { forms: 'está cómo' }],
        },
        again: 'ser-identity r-sounds vowels',
        words: `la letra=letter; la palabra=word; el alfabeto=alphabet; la pregunta=question;
          la respuesta=answer; el correo electrónico=email; el teléfono=phone;
          más despacio=more slowly:phrase; otra vez=again:phrase; no entiendo=I don't understand:phrase;
          ¿cómo se escribe?=how do you spell it?:phrase; ¿qué significa?=what does it mean?:phrase`,
        sound: 'Two stress rules and the accent mark that overrides them',
        listen: 'Lucía takes a phone order and has to check the spelling of a surname',
        speak: 'Spell your name, your city and your email address',
        read: 'A contact form and a short note with accents that change meaning',
        write: 'Dictation of spelled names, then rewrite a chat from tú to usted',
        real: 'Practise the three rescue phrases until you can say them without thinking',
      },
      {
        t: 'Repaso: conocerse | Checkpoint: meeting people', topic: 'greetings',
        can: [
          'S: Hold a first meeting from hello to goodbye',
          'L: Follow a short introduction at natural speed',
          'G: Show control of ser and tú or usted',
        ],
        again: 'vowels greetings naming ser-identity subject-pronouns tu-usted stress-accents alphabet',
        sound: 'Mixed vowels, h, j, ñ, r and rr in words you have not seen',
        listen: 'Two complete first meetings, one formal and one informal',
        speak: 'A full first meeting, recorded and compared with a model',
        read: 'A conference badge list and an introductory email',
        write: 'Your profile in five sentences, checked against a list',
        real: 'Record an introduction to keep and compare with on Day 60',
      },
    ],
  },
  {
    t: 'Números, fechas y horas | Numbers, dates and times',
    cefr: 'A1',
    days: [
      {
        t: 'De cero a veinte | Zero to twenty', topic: 'numbers',
        can: [
          'V: Count from 0 to 20',
          'S: Say your age and give a phone number',
          'L: Write down numbers you hear',
        ],
        new: {
          'numbers-20': ['G: Numbers 0–20', {
            forms: 'cero once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte',
          }],
          'tener-age': ['G: Tener for age', { forms: 'tengo tienes tiene cuántos', verbs: 'tener' }],
        },
        again: 'ser-identity naming',
        words: `el número=number; uno=one:num; dos=two:num; tres=three:num; cuatro=four:num;
          cinco=five:num; seis=six:num; siete=seven:num; ocho=eight:num; nueve=nine:num;
          diez=ten:num; el año=year`,
        sound: 'The glides in siete, nueve and seis',
        listen: 'Lucía calls out table numbers and takes down two phone numbers',
        speak: 'Count forwards and backwards, then say your age and phone number',
        read: 'A price board and a list of café tables',
        write: 'Write numbers as words and answer ¿cuántos años tienes?',
        real: 'Count the stairs you climb today in Spanish',
      },
      {
        t: 'Un libro, una mesa | A book, a table', topic: 'home',
        can: [
          'G: Predict the gender of a noun and choose its article',
          'V: Name things on a desk and in a classroom',
          'S: Say what something is',
        ],
        new: {
          gender: 'G: Masculine and feminine nouns',
          articles: ['G: The and a: el, la, los, las, un, una', { forms: 'el la los las un una unos unas qué' }],
        },
        again: 'numbers-20 ser-identity',
        words: `el libro=book; la mesa=table; la silla=chair; el cuaderno=notebook; el lápiz=pencil;
          la pluma=pen; la mochila=backpack; la puerta=door; la ventana=window; el papel=paper;
          la clase=class; el estudiante, la estudiante=student`,
        sound: 'Linking an article to its noun: una‿amiga, el‿año',
        listen: 'Mateo unpacks his bag on the first day of class',
        speak: 'Point at ten objects and name each with its article',
        read: 'A teacher’s list of what to bring to class',
        write: 'Sort nouns by gender and correct five wrong articles',
        real: 'Put Spanish labels, with articles, on ten things in your home',
      },
      {
        t: 'Dos cafés, por favor | Two coffees, please', topic: 'food',
        can: [
          'G: Make nouns plural',
          'S: Order a number of things politely',
          'R: Say what there is in a picture or place',
        ],
        new: {
          plurals: ['G: Plural nouns', { forms: 'tienen' }],
          hay: ['G: Hay: there is, there are', { forms: 'hay cuántas', verbs: 'haber' }],
        },
        again: 'articles gender numbers-20',
        words: `el café=coffee, café; el agua (f)=water; el pan=bread; la botella=bottle;
          el vaso=glass; la taza=cup; la cosa=thing; la mujer=woman; el hombre=man;
          el niño, la niña=child; el perro, la perra=dog; el gato, la gata=cat`,
        sound: 'Keeping the final s clear without adding an extra vowel',
        listen: 'A busy counter: four customers order drinks and bread',
        speak: 'Order two and three of everything on the counter',
        read: 'A description of the café: what there is and how many',
        write: 'Turn singular sentences into plurals and describe your kitchen with hay',
        real: 'Look around any room and say five sentences with hay',
      },
      {
        t: '¿Qué hora es? | What time is it?', topic: 'time',
        can: [
          'S: Ask for and tell the time',
          'V: Use days, months and dates',
          'L: Catch the time and day of an appointment',
        ],
        new: {
          'telling-time': ['G: Telling the time', { forms: 'son las la y menos media cuarto punto al' }],
          dates: ['G: Days, months and dates', {
            forms: 'lunes martes miércoles jueves viernes sábado sábados domingo domingos enero febrero marzo '
              + 'abril mayo junio julio agosto septiembre octubre noviembre diciembre primero '
              + 'veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve treinta',
          }],
        },
        again: 'numbers-20 plurals articles',
        words: `la hora=hour, time; el minuto=minute; el día=day; la semana=week; el mes=month;
          hoy=today:adv; mañana=tomorrow:adv; ayer=yesterday:adv; la mañana=morning;
          la tarde=afternoon; la noche=night; ahora=now:adv`,
        sound: 'The j of jueves, junio and julio',
        listen: 'Three short phone calls that each fix a day and a time',
        speak: 'Read six clocks aloud and say today’s full date',
        read: 'A weekly timetable and a cinema schedule',
        write: 'Fill in a calendar from clues and write three appointments',
        real: 'Set one device to Spanish dates for the week',
      },
      {
        t: 'Repaso: cuándo y cuánto | Checkpoint: when and how many', topic: 'time',
        can: [
          'L: Note numbers, times and dates accurately',
          'G: Match articles, nouns and plurals',
          'S: Arrange a simple appointment',
        ],
        again: 'numbers-20 gender articles plurals hay telling-time dates tener-age',
        sound: 'Numbers at natural speed, including the pairs dos/doce and seis/siete',
        listen: 'A voicemail with a date, a time, an address number and a phone number',
        speak: 'Arrange to meet: propose, check and confirm a day and time',
        read: 'An events poster with dates, times and prices',
        write: 'A short message that confirms an appointment',
        real: 'Write tomorrow’s plans with Spanish times',
      },
    ],
  },
  {
    t: 'Las cosas a mi alrededor | The things around me',
    cefr: 'A1',
    days: [
      {
        t: 'Rojo, grande, nuevo | Red, big, new', topic: 'descriptions',
        can: [
          'G: Make adjectives agree with their noun',
          'V: Describe objects by colour, size and age',
          'R: Identify an object from its description',
        ],
        new: { 'adjective-agreement': 'G: Adjective agreement' },
        again: 'gender plurals ser-identity',
        words: `rojo=red:adj; azul=blue:adj; verde=green:adj; blanco=white:adj; negro=black:adj;
          grande=big:adj; pequeño=small:adj; nuevo=new:adj; viejo=old:adj; bonito=pretty, nice:adj;
          bueno=good:adj; malo=bad:adj`,
        sound: 'b and v are the same sound: soft between vowels, firm at the start',
        listen: 'Lost property: three people describe a missing item',
        speak: 'Describe five objects near you in full sentences',
        read: 'Small ads for second-hand things',
        write: 'Repair sentences with wrong agreement, then write two small ads',
        real: 'Describe everything you are wearing',
      },
      {
        t: 'Mi casa | My home', topic: 'home',
        can: [
          'V: Name the rooms and main furniture of a home',
          'G: Put adjectives after nouns and link nouns with de',
          'S: Describe where you live',
        ],
        new: {
          'adjective-position': 'G: Where adjectives go',
          'de-possession': ['G: De for belonging', { forms: 'del en con' }],
        },
        again: 'hay adjective-agreement articles',
        words: `la casa=house; el apartamento=apartment; la cocina=kitchen; el baño=bathroom;
          el cuarto=room, bedroom; la sala=living room; el jardín=garden; la cama=bed;
          la lámpara=lamp; la llave=key; el piso=floor; la calle=street`,
        sound: 'c before a, o, u against c before e, i',
        listen: 'Lucía shows Mateo an apartment for rent',
        speak: 'Give a one-minute tour of your home',
        read: 'Two rental listings to compare',
        write: 'Write a listing for your own home',
        real: 'Walk through your home naming each room and one thing in it',
      },
      {
        t: '¿Este o ese? | This one or that one?', topic: 'descriptions',
        can: [
          'G: Point things out with este, ese and aquel',
          'S: Ask what something is and choose between items',
          'V: Name personal belongings',
        ],
        new: {
          demonstratives: ['G: This, that and that over there', {
            forms: 'este esta estos estas ese esa esos esas aquel aquella aquellos aquellas esto eso',
          }],
        },
        again: 'adjective-agreement de-possession plurals',
        words: `el celular=mobile phone; la computadora=computer; la ropa=clothes; la camisa=shirt;
          los zapatos=shoes; el reloj=watch, clock; la bolsa=bag; el carro=car;
          la bicicleta=bicycle; la foto=photo; aquí=here:adv; allí=there:adv`,
        sound: 'Clear unstressed vowels: este, ese, esa, eso',
        listen: 'A market stall: a shopper keeps changing their mind',
        speak: 'Choose between pairs of objects and say why',
        read: 'Captions in a family photo album',
        write: 'Complete a stall dialogue and caption three photos',
        real: 'Point at things near and far and name them with este, ese or aquel',
      },
      {
        t: 'Tengo un hermano | I have a brother', topic: 'descriptions',
        can: [
          'G: Use tener to say what people have',
          'S: Describe people you know',
          'L: Match people to their descriptions',
        ],
        new: {
          'tener-possession': ['G: Tener for possession', { forms: 'tenemos tienen tenéis' }],
          'muy-mucho': ['G: Muy, mucho and other amounts', {
            forms: 'mucho mucha muchos muchas poco poca pocos pocas más menos todo toda todos todas otro otra otros otras',
          }],
        },
        again: 'tener-age adjective-agreement demonstratives',
        words: `el dinero=money; el problema=problem; la idea=idea; el tiempo=time, weather;
          el hermano, la hermana=brother, sister; el hijo, la hija=son, daughter; alto=tall:adj;
          bajo=short, low:adj; joven=young:adj; simpático=friendly:adj; inteligente=intelligent:adj;
          divertido=fun:adj`,
        sound: 'The soft g between vowels and the hard g of tengo',
        listen: 'Mateo describes his brother and sister to Lucía',
        speak: 'Describe two people you know well',
        read: 'A message introducing a new flatmate',
        write: 'Write a portrait of a friend with muy and mucho',
        real: 'Describe the first three people you see today, silently, in Spanish',
      },
      {
        t: 'Repaso: descripciones | Checkpoint: descriptions', topic: 'descriptions',
        can: [
          'S: Describe a person, a place and an object',
          'G: Keep articles, nouns and adjectives in agreement',
          'R: Follow a descriptive paragraph',
        ],
        again: 'adjective-agreement adjective-position demonstratives tener-possession muy-mucho de-possession hay',
        sound: 'b/v, c, g and qu in connected sentences',
        listen: 'Find the right apartment and the right flatmate from two conversations',
        speak: 'Describe a picture for one minute without stopping',
        read: 'A longer description of a house and the people in it',
        write: 'Eight sentences about your home and who lives there',
        real: 'Describe your favourite room to someone, or to your phone',
      },
    ],
  },
  {
    t: 'Todos los días | Every day',
    cefr: 'A1',
    days: [
      {
        t: 'Hablo español | I speak Spanish', topic: 'everyday',
        can: [
          'G: Conjugate regular -ar verbs in the present',
          'S: Say what you do every day',
          'L: Pick out who does what from verb endings',
        ],
        new: { 'present-ar': ['G: Present tense: -ar verbs', { tenses: ['present'] }] },
        again: 'subject-pronouns telling-time',
        words: `hablar=to speak; trabajar=to work; estudiar=to study; escuchar=to listen;
          comprar=to buy; caminar=to walk; cocinar=to cook; llegar=to arrive; necesitar=to need;
          mirar=to look at, to watch; el trabajo=work, job; la música=music`,
        sound: 'Stress moves in hablo, hablas, hablamos',
        listen: 'Lucía describes her working day at the café',
        speak: 'Say six things you do and ask the same questions back',
        read: 'A day in the life of a university student',
        write: 'Conjugate in context and write six sentences about your week',
        real: 'Say aloud what you are doing as you do three ordinary things',
      },
      {
        t: 'Como, bebo, vivo | I eat, I drink, I live', topic: 'everyday',
        can: [
          'G: Conjugate regular -er and -ir verbs',
          'R: Understand a short text about habits',
          'S: Ask and answer about daily habits',
        ],
        new: { 'present-er-ir': 'G: Present tense: -er and -ir verbs' },
        again: 'present-ar dates muy-mucho',
        words: `comer=to eat; beber=to drink; leer=to read; aprender=to learn; correr=to run;
          vender=to sell; vivir=to live; escribir=to write; abrir=to open; recibir=to receive;
          la comida=food, meal; el mensaje=message`,
        sound: 'Hearing the difference between come and como, vive and vivo',
        listen: 'Two flatmates compare what they eat and drink in a day',
        speak: 'Interview: ten quick questions about your habits',
        read: 'A blog post by someone learning to run',
        write: 'Choose the right ending, then describe a typical Saturday',
        real: 'Describe your next meal in three Spanish sentences',
      },
      {
        t: '¿Dónde? ¿Cuándo? ¿Por qué? | Where? When? Why?', topic: 'city',
        can: [
          'G: Form questions with question words',
          'S: Keep a conversation going by asking',
          'V: Name common places in town',
        ],
        new: {
          'question-words': ['G: Question words', {
            forms: 'qué quién quiénes dónde cuándo cómo cuánto cuánta cuál cuáles por porque a',
          }],
        },
        again: 'present-ar present-er-ir naming',
        words: `la escuela=school; la oficina=office; el parque=park; la tienda=shop;
          el mercado=market; el restaurante=restaurant; el hospital=hospital; el banco=bank;
          la playa=beach; el cine=cinema; la biblioteca=library; la gente=people`,
        sound: 'Falling pitch in ¿dónde vives?, rising pitch in ¿vives aquí?',
        listen: 'A survey interviewer stops people in the street',
        speak: 'Ask seven questions to learn about a new classmate',
        read: 'Questions and answers from a neighbourhood forum',
        write: 'Write the question for each answer, then five of your own',
        real: 'Think of three questions you would ask a Spanish speaker tonight',
      },
      {
        t: 'Siempre, a veces, casi nunca | Always, sometimes, hardly ever', topic: 'everyday',
        can: [
          'S: Say how often you do things',
          'W: Join ideas with y, pero, porque and con',
          'R: Understand a text about free time',
        ],
        new: {
          frequency: 'G: Saying how often',
          'basic-connectors': ['G: And, but, because, with, for', { forms: 'o pero para sin e u si' }],
        },
        again: 'question-words present-er-ir dates',
        words: `siempre=always:adv; a veces=sometimes:phrase; casi nunca=hardly ever:phrase;
          todos los días=every day:phrase; mucho=a lot:adv; poco=not much:adv;
          el fin de semana=weekend; la televisión=television; la película=film; la canción=song;
          la revista=magazine; la noticia=news item`,
        sound: 'Running words together: a veces, casi nunca, todos los días',
        listen: 'Friends compare how they spend their weekends',
        speak: 'Talk about your week for a minute, joining your sentences',
        read: 'Results of a survey on free time',
        write: 'Turn eight short sentences into four longer ones',
        real: 'Tell someone two things you always do and one you hardly ever do',
      },
      {
        t: 'Examen de la fase 1 | Phase 1 final', topic: 'everyday',
        can: [
          'S: Introduce yourself and talk about your daily life',
          'L: Follow slow, clear conversations on familiar topics',
          'R: Read short everyday texts',
          'W: Write a simple personal message',
        ],
        again: `ser-identity gender articles plurals adjective-agreement present-ar present-er-ir question-words
          frequency basic-connectors telling-time demonstratives r-sounds soft-consonants`,
        sound: 'A read-aloud paragraph that uses every sound taught so far',
        listen: 'Mateo’s first month: four linked conversations',
        speak: 'Five-part interview about you, your home, your day and your friends',
        read: 'Emails, a notice and a short article about a neighbourhood',
        write: 'An email to a host family introducing yourself',
        real: 'Send or say your introduction to a real person if you can',
      },
    ],
  },
];
