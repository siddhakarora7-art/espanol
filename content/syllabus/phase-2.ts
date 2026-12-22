import type { PhaseSource } from '../../src/content/build-syllabus.ts';

/** Days 21–40. Mateo settles in: routines, Lucía's family, meals out and finding his way around. */
export const phase2: PhaseSource = [
  {
    t: 'Mi rutina | My routine',
    cefr: 'A1',
    days: [
      {
        t: 'De la mañana a la noche | From morning to night', topic: 'routine',
        can: [
          'G: Use regular verbs with every person, including nosotros',
          'S: Describe a full day in order',
          'L: Put someone’s day in sequence',
        ],
        new: { 'present-all-persons': 'G: Regular verbs with every person' },
        again: 'present-ar present-er-ir telling-time',
        words: `desayunar=to have breakfast; cenar=to have dinner; terminar=to finish;
          descansar=to rest; limpiar=to clean; lavar=to wash; tomar=to take, to drink; usar=to use;
          temprano=early:adv; tarde=late:adv; el desayuno=breakfast; la cena=dinner`,
        sound: 'The -amos, -emos, -imos endings and where they are stressed',
        listen: 'Lucía’s parents explain how they share the work at the café',
        speak: 'Describe your day hour by hour, then a day you share with someone',
        read: 'Two routines side by side: a baker and a musician',
        write: 'Change a text from yo to nosotros, then write your weekday',
        real: 'Tomorrow, name each part of your routine as you do it',
      },
      {
        t: 'Primero, luego, después | First, then, after that', topic: 'routine',
        can: [
          'G: Put the parts of a sentence in a natural order',
          'W: Sequence events in a paragraph',
          'S: Say when you are busy and when you are free',
        ],
        new: {
          'word-order': 'G: Sentence structure',
          'time-sequence': ['G: Before, after, from and until', { forms: 'desde hasta durante' }],
        },
        again: 'present-all-persons frequency basic-connectors',
        words: `antes=before:adv; después=after, afterwards:adv; primero=first:adv; luego=then:adv;
          por fin=finally:phrase; el almuerzo=lunch; el ejercicio=exercise; la tarea=homework, task;
          el descanso=break, rest; ocupado=busy:adj; libre=free:adj; cansado=tired:adj`,
        sound: 'Words stressed on the last syllable: después, también, descansar',
        listen: 'A coach gives an athlete the plan for the day',
        speak: 'Explain how you prepare something, step by step',
        read: 'A student’s study plan for exam week',
        write: 'Order scrambled sentences, then write a paragraph with five time words',
        real: 'Write tomorrow’s to-do list in Spanish, in order',
      },
      {
        t: 'Nada, nadie, nunca | Nothing, nobody, never', topic: 'everyday',
        can: [
          'G: Make negative sentences, including double negatives',
          'S: Say what you never do and what you don’t have',
          'L: Notice when someone says no indirectly',
        ],
        new: {
          negation: ['G: Negation and double negatives', {
            forms: 'nada nadie nunca ningún ninguno ninguna tampoco alguien algo algún alguna algunos algunas jamás ni',
          }],
        },
        again: 'frequency question-words present-all-persons',
        words: `contestar=to answer; preguntar=to ask; buscar=to look for; esperar=to wait, to hope;
          olvidar=to forget; ayudar=to help; entrar=to enter; el ruido=noise; difícil=difficult:adj;
          fácil=easy:adj; todavía no=not yet:phrase; ya=already, now:adv`,
        sound: 'The soft d between vowels: nada, nadie, todavía',
        listen: 'A frustrating morning: nobody answers and nothing works',
        speak: 'Answer ten questions in the negative with full sentences',
        read: 'A complaint in a residents’ group chat',
        write: 'Turn positive statements into negatives and correct missing no',
        real: 'Say three things you never do and one nobody knows about you',
      },
      {
        t: 'Me gusta el fin de semana | I like the weekend', topic: 'everyday',
        can: [
          'G: Follow one verb with an infinitive',
          'S: Talk about hobbies and weekend activities',
          'R: Read a programme of local activities',
        ],
        new: { 'verb-infinitive': ['G: Verb plus infinitive', { forms: 'gusta mí me te' }] },
        again: 'negation frequency dates',
        words: `deber=must, should; bailar=to dance; cantar=to sing; nadar=to swim; visitar=to visit;
          viajar=to travel; tocar=to touch, to play (an instrument); sacar=to take out;
          el deporte=sport; el fútbol=football; la guitarra=guitar; la fiesta=party`,
        sound: 'The infinitive’s final r: a light tap, never swallowed',
        listen: 'Mateo is invited to three things on the same Saturday',
        speak: 'Say what you like doing, need to do and should do this weekend',
        read: 'A cultural centre’s weekend programme',
        write: 'Complete a chat about weekend plans and write your ideal Saturday',
        real: 'Look up one Spanish-language song and learn its title',
      },
      {
        t: 'Repaso: un día normal | Checkpoint: an ordinary day', topic: 'routine',
        can: [
          'S: Describe your routine with order and frequency',
          'G: Use regular verbs and negatives accurately',
          'L: Follow someone describing a full day',
        ],
        again: 'present-all-persons word-order time-sequence negation verb-infinitive',
        sound: 'Linking and rhythm across a whole paragraph',
        listen: 'A radio feature on a day in the life of a nurse',
        speak: 'Two minutes on your typical day, including what you never do',
        read: 'An interview with a dancer about training',
        write: 'Compare your weekday with your weekend in ten sentences',
        real: 'Keep a three-line diary in Spanish tonight',
      },
    ],
  },
  {
    t: 'Mi gente | My people',
    cefr: 'A1',
    days: [
      {
        t: 'Mi familia | My family', topic: 'family',
        can: [
          'V: Name family members',
          'G: Use mi, tu, su and nuestro correctly',
          'S: Talk about your family',
        ],
        new: {
          possessives: ['G: My, your, his, her, our, their', {
            forms: 'mi mis tu tus su sus nuestro nuestra nuestros nuestras vuestro vuestra vuestros vuestras',
          }],
        },
        again: 'tener-possession de-possession ser-identity',
        words: `la familia=family; la madre=mother; el padre=father; los padres=parents;
          el abuelo, la abuela=grandfather, grandmother; el tío, la tía=uncle, aunt;
          el primo, la prima=cousin; el esposo, la esposa=husband, wife;
          el novio, la novia=boyfriend, girlfriend; el bebé=baby; casado=married:adj;
          soltero=single:adj`,
        sound: 'The vowels of tío and tía stay in two syllables',
        listen: 'Lucía names everyone in a wedding photo',
        speak: 'Present your family tree, real or invented',
        read: 'A family tree with a short text for each person',
        write: 'Replace de + name with possessives, then describe your family',
        real: 'Label a family photo in Spanish',
      },
      {
        t: '¿Cómo es? | What is he like?', topic: 'family',
        can: [
          'V: Describe appearance and character',
          'G: Use ser for lasting qualities',
          'R: Recognise a person from a written portrait',
        ],
        new: { 'ser-description': 'G: Ser for description' },
        again: 'adjective-agreement muy-mucho possessives',
        words: `amable=kind:adj; serio=serious:adj; tímido=shy:adj; trabajador=hard-working:adj;
          perezoso=lazy:adj; guapo=good-looking:adj; delgado=slim:adj; rubio=blond:adj;
          moreno=dark-haired:adj; largo=long:adj; corto=short:adj; el pelo=hair`,
        sound: 'The Latin American s and the Spanish z in perezoso',
        listen: 'Three grandparents describe their grandchildren',
        speak: 'Describe someone so well that a stranger could find them',
        read: 'Character sketches from a school yearbook',
        write: 'Write portraits of two contrasting people',
        real: 'Describe a film character for someone to guess',
      },
      {
        t: '¿Cómo estás de verdad? | How are you really?', topic: 'feelings',
        can: [
          'G: Use estar for moods and conditions',
          'S: Say how you feel and ask why',
          'L: Hear how someone feels, beyond bien',
        ],
        new: {
          'estar-state': ['G: Estar for states and moods', { forms: 'estoy estás está estamos están estáis', verbs: 'estar' }],
        },
        again: 'tu-usted basic-connectors question-words',
        words: `feliz=happy:adj; triste=sad:adj; enojado=angry:adj; contento=pleased:adj;
          preocupado=worried:adj; enfermo=ill:adj; nervioso=nervous:adj; tranquilo=calm:adj;
          aburrido=bored, boring:adj; solo=alone:adj; listo=ready, clever:adj; la cara=face`,
        sound: 'Stress on estás and está changes the meaning from estas and esta',
        listen: 'Mateo says he is fine; Lucía does not believe him',
        speak: 'Say how you feel in six situations and give a reason',
        read: 'Messages between two friends on a difficult day',
        write: 'Reply to a friend who is worried',
        real: 'Answer ¿cómo estás? honestly, with a reason, once today',
      },
      {
        t: '¿Ser o estar? | Which "to be"?', topic: 'city',
        can: [
          'G: Choose between ser and estar and explain why',
          'S: Say where things and people are',
          'R: Notice meaning changes such as es aburrido and está aburrido',
        ],
        new: {
          'ser-vs-estar': 'G: Ser or estar',
          'estar-location': 'G: Estar for location',
        },
        again: 'estar-state ser-description adjective-agreement',
        words: `cerca=near:adv; lejos=far:adv; dentro=inside:adv; fuera=outside:adv; arriba=up, upstairs:adv;
          abajo=down, downstairs:adv; el lugar=place; el edificio=building; la esquina=corner;
          el centro=centre; abierto=open:adj; cerrado=closed:adj`,
        sound: 'The soft b of arriba and abajo',
        listen: 'Two people try to find each other in a large building',
        speak: 'Describe your street: what it is like and where things are',
        read: 'A guide to a small town, with ser and estar on every line',
        write: 'Choose and justify ser or estar in twelve sentences',
        real: 'Describe where you are right now in four sentences',
      },
      {
        t: 'Repaso: la gente que quiero | Checkpoint: people I love', topic: 'family',
        can: [
          'S: Talk about someone important to you',
          'G: Control ser, estar and possessives',
          'R: Follow a text about a family',
        ],
        again: 'possessives ser-description estar-state ser-vs-estar estar-location',
        sound: 'Sentence melody in descriptions and lists',
        listen: 'A family lunch where five people talk at once',
        speak: 'Two minutes about one person: who, what they are like, how they are now',
        read: 'A magazine portrait of a three-generation household',
        write: 'A letter introducing your family to a host',
        real: 'Tell someone about a relative using at least five adjectives',
      },
    ],
  },
  {
    t: 'A la mesa | At the table',
    cefr: 'A2',
    days: [
      {
        t: '¿Qué quieres tomar? | What would you like to drink?', topic: 'food',
        can: [
          'G: Use verbs that change e to ie',
          'S: Say what you want and prefer',
          'L: Follow a waiter’s first questions',
        ],
        new: { 'stem-ie': 'G: Stem change e to ie' },
        again: 'present-all-persons verb-infinitive articles',
        words: `querer=to want, to love; preferir=to prefer; pensar=to think; empezar=to begin;
          cerrar=to close; entender=to understand; el menú=menu; el mesero, la mesera=waiter, waitress;
          la cuenta=bill; la bebida=drink; el jugo=juice; la cerveza=beer`,
        sound: 'The ie glide in quiero, prefiero, pienso',
        listen: 'Mateo and Carmen order drinks; one of them cannot decide',
        speak: 'Order for yourself and for a friend with different tastes',
        read: 'A drinks menu with short descriptions',
        write: 'Complete a stem-change table and write a drinks order',
        real: 'Decide your next order in Spanish before you say it in English',
      },
      {
        t: 'Tengo hambre | I’m hungry', topic: 'food',
        can: [
          'G: Use tener for hunger, thirst, cold and obligation',
          'S: Say what you have to do',
          'V: Name basic dishes',
        ],
        new: { 'tener-expressions': ['G: Expressions with tener', { forms: 'que' }] },
        again: 'tener-possession muy-mucho stem-ie',
        words: `tener=to have; tener hambre=to be hungry:phrase; tener sed=to be thirsty:phrase;
          tener sueño=to be sleepy:phrase; tener frío=to be cold:phrase; tener calor=to be hot:phrase;
          tener razón=to be right:phrase; tener prisa=to be in a hurry:phrase; la sopa=soup;
          el pollo=chicken; el arroz=rice; la sal=salt`,
        sound: 'The ñ of sueño and the r of frío, calor, razón',
        listen: 'A family car journey where everybody needs something',
        speak: 'React to eight situations with a tener expression',
        read: 'A comic strip about a very bad picnic',
        write: 'Explain what each person has and has to do',
        real: 'Use one tener expression every time it is true today',
      },
      {
        t: 'Hago, voy, digo | I do, I go, I say', topic: 'food',
        can: [
          'G: Use the most common irregular verbs in the present',
          'S: Talk about going out and what you bring',
          'R: Understand an invitation to dinner',
        ],
        new: { 'irregular-yo': 'G: Irregular verbs: hago, voy, salgo, digo, vengo' },
        again: 'tener-expressions stem-ie time-sequence',
        words: `ir=to go; hacer=to do, to make; salir=to go out, to leave; poner=to put; traer=to bring;
          decir=to say, to tell; venir=to come; la ensalada=salad; el pescado=fish; la carne=meat;
          el plato=dish, plate; el postre=dessert`,
        sound: 'Hard g in hago, salgo, digo, pongo, traigo, vengo',
        listen: 'Everyone says what they are bringing to a shared dinner',
        speak: 'Plan a dinner: who comes, what they bring, what you make',
        read: 'A group chat organising a birthday meal',
        write: 'Complete an invitation and reply with what you will bring',
        real: 'Describe in Spanish what you do to prepare one simple meal',
      },
      {
        t: '¿Me trae la cuenta? | Could you bring me the bill?', topic: 'food',
        can: [
          'S: Order a complete meal politely',
          'G: Form polite questions and use o-ue and e-i verbs',
          'L: Follow a full restaurant conversation',
        ],
        new: {
          'stem-ue-i': 'G: Stem changes o to ue and e to i',
          'polite-requests': ['C: Polite requests', { forms: 'quisiera podría trae le les' }],
          'question-formation': 'G: Building questions',
        },
        again: 'tu-usted question-words irregular-yo',
        words: `pedir=to ask for, to order; servir=to serve; probar=to try, to taste;
          almorzar=to have lunch; la reserva=booking; la propina=tip; rico=delicious, rich:adj;
          picante=spicy:adj; caliente=hot:adj; frío=cold:adj; quisiera=I would like:phrase;
          ¿me trae…?=could you bring me…?:phrase`,
        sound: 'Polite intonation: how a request rises and softens',
        listen: 'A complete lunch, from the door to the bill',
        speak: 'Order a three-course meal, ask about a dish and pay',
        read: 'A full menu with regional dishes explained',
        write: 'Write the missing half of a restaurant dialogue',
        real: 'Rehearse your order for a real restaurant, start to finish',
      },
      {
        t: 'Repaso: comer fuera | Checkpoint: eating out', topic: 'food',
        can: [
          'S: Handle a restaurant visit from booking to bill',
          'G: Use stem-changing and irregular verbs reliably',
          'L: Note an order and a problem with it',
        ],
        again: 'stem-ie stem-ue-i irregular-yo tener-expressions polite-requests question-formation',
        sound: 'Fast service questions: ¿algo más?, ¿para tomar?',
        listen: 'Three tables, three orders and one mistake',
        speak: 'Role-play a meal where the kitchen runs out of your first choice',
        read: 'Two restaurant reviews that disagree',
        write: 'Your own review of a place you know',
        real: 'Find a menu from a Spanish-speaking country online and choose a meal',
      },
    ],
  },
  {
    t: 'Por la ciudad | Around town',
    cefr: 'A2',
    days: [
      {
        t: '¿Cuánto cuesta? | How much is it?', topic: 'shopping',
        can: [
          'V: Use numbers up to a million',
          'S: Ask prices, pay and ask for a receipt',
          'L: Catch prices said quickly',
        ],
        new: {
          'numbers-big': ['G: Numbers from 21 to a million', {
            forms: 'veintiuno veintiún veintiuna veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho '
              + 'veintinueve treinta cuarenta cincuenta sesenta setenta ochenta noventa cien ciento doscientos doscientas '
              + 'trescientos trescientas cuatrocientos cuatrocientas quinientos quinientas seiscientos seiscientas '
              + 'setecientos setecientas ochocientos ochocientas novecientos novecientas mil miles millón millones',
          }],
        },
        again: 'numbers-20 question-formation demonstratives',
        words: `costar=to cost; pagar=to pay; gastar=to spend; el precio=price; barato=cheap:adj;
          caro=expensive:adj; la tarjeta=card; el efectivo=cash; el peso=peso, weight;
          el descuento=discount; el recibo=receipt; el cambio=change`,
        sound: 'sesenta against setenta',
        listen: 'Prices called out at a market in Mexico City',
        speak: 'Ask prices and react: too expensive, good price, I’ll take it',
        read: 'Labels, offers and small print in a shop window',
        write: 'Write prices in words and complete a till conversation',
        real: 'Say the price of everything you buy today in Spanish',
      },
      {
        t: '¿Puedo probármelo? | Can I try it on?', topic: 'shopping',
        can: [
          'S: Shop for clothes: size, colour and fit',
          'G: Use poder to ask permission and offer help',
          'V: Name common clothes',
        ],
        new: { 'poder-able': 'G: Poder: can and may' },
        again: 'stem-ue-i demonstratives numbers-big',
        words: `poder=can, to be able to; probarse=to try on; la talla=size; los pantalones=trousers;
          el vestido=dress; la falda=skirt; el abrigo=coat; la chaqueta=jacket;
          los calcetines=socks; el color=colour; amarillo=yellow:adj; cómodo=comfortable:adj`,
        sound: 'll in talla and its Argentine sh sound',
        listen: 'Carmen tries on three jackets and buys none',
        speak: 'Buy a coat: ask for another size and another colour',
        read: 'An online shop’s size guide and returns policy',
        write: 'Write a chat with a shop assistant',
        real: 'Describe an item of clothing you would like and what it should cost',
      },
      {
        t: '¿Cómo llego al museo? | How do I get to the museum?', topic: 'city',
        can: [
          'S: Ask for and give directions',
          'G: Say where things are in relation to each other',
          'L: Follow directions on a map',
        ],
        new: {
          'place-prepositions': ['G: Next to, behind, between', {
            forms: 'lado enfrente detrás delante entre sobre debajo encima hacia',
          }],
          directions: ['C: Asking for and giving directions', { forms: 'siga doble cruce vaya disculpe mire oiga derecho' }],
        },
        again: 'estar-location polite-requests numbers-big',
        words: `a la derecha=on the right:phrase; a la izquierda=on the left:phrase;
          todo recto=straight ahead:phrase; doblar=to turn; cruzar=to cross; seguir=to continue, to follow;
          la cuadra=block; el semáforo=traffic light; la estación=station; la plaza=square;
          la iglesia=church; el puente=bridge`,
        sound: 'Stress in está, siga, cruce, semáforo',
        listen: 'Three routes through the historic centre, one with a mistake',
        speak: 'Guide someone from the station to the café using a map',
        read: 'Written directions to a hostel',
        write: 'Write directions from your home to the nearest shop',
        real: 'Narrate your next walk as directions',
      },
      {
        t: '¿Sabes o conoces? | Do you know it?', topic: 'city',
        can: [
          'G: Choose between saber and conocer and use personal a',
          'S: Recommend places in your area',
          'R: Use a short city guide',
        ],
        new: {
          'saber-conocer': 'G: Saber or conocer',
          'personal-a': 'G: The personal a',
        },
        again: 'irregular-yo place-prepositions ser-vs-estar',
        words: `saber=to know (facts, how to); conocer=to know (people, places), to meet; encontrar=to find;
          el mapa=map; la dirección=address, direction; el barrio=neighbourhood;
          el vecino, la vecina=neighbour; el turista, la turista=tourist; perdido=lost:adj;
          seguro=safe, sure:adj; peligroso=dangerous:adj; famoso=famous:adj`,
        sound: 'c, qu and z in conozco, conoces, encuentro',
        listen: 'A tourist asks three locals; only one really knows',
        speak: 'Recommend three places and say who would like them',
        read: 'A neighbourhood guide written by residents',
        write: 'Write a guide to your area for a visitor',
        real: 'Tell someone about a place you know well',
      },
      {
        t: 'Examen de la fase 2 | Phase 2 final', topic: 'city',
        can: [
          'S: Manage everyday errands: food, shopping and directions',
          'L: Follow everyday service conversations',
          'R: Find information in practical texts',
          'W: Write a connected description of your life',
        ],
        again: `present-all-persons negation possessives ser-vs-estar stem-ie stem-ue-i irregular-yo
          tener-expressions poder-able place-prepositions directions saber-conocer personal-a numbers-big`,
        sound: 'Reading a dialogue aloud with natural questions and pauses',
        listen: 'One Saturday in the city: shop, restaurant and a wrong turn',
        speak: 'A chain of four errands, each with something unexpected',
        read: 'A visitor’s guide, a menu and a message from a friend',
        write: 'A weekend plan for a visiting friend, with directions and prices',
        real: 'Do one real errand while thinking only in Spanish',
      },
    ],
  },
];
