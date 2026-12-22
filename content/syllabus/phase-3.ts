import type { PhaseSource } from '../../src/content/build-syllabus.ts';

/** Days 41–60. Daily life in detail, plans with friends, and a trip to Oaxaca that goes wrong. */
export const phase3: PhaseSource = [
  {
    t: 'La vida diaria | Daily life',
    cefr: 'A2',
    days: [
      {
        t: 'Me levanto a las seis | I get up at six', topic: 'routine',
        can: [
          'G: Use reflexive verbs with the right pronoun',
          'S: Describe your morning in detail',
          'L: Follow a fast account of a morning routine',
        ],
        new: { reflexives: ['G: Reflexive verbs', { forms: 'me te se nos os' }] },
        again: 'present-all-persons time-sequence stem-ie',
        words: `levantarse=to get up; despertarse=to wake up; ducharse=to have a shower;
          bañarse=to have a bath; vestirse=to get dressed; acostarse=to go to bed;
          peinarse=to comb your hair; afeitarse=to shave; maquillarse=to put on make-up;
          dormir=to sleep; el espejo=mirror; el jabón=soap`,
        sound: 'Unstressed me, te, se attached in speech to the verb: me‿levanto',
        listen: 'One bathroom, four flatmates, twenty minutes',
        speak: 'Describe your morning minute by minute',
        read: 'An article on the morning habits of three professions',
        write: 'Add the missing pronouns, then write your morning in eight sentences',
        real: 'Narrate your real morning routine tomorrow as it happens',
      },
      {
        t: 'Lavarse las manos | Washing your hands', topic: 'routine',
        can: [
          'G: Place reflexive pronouns with infinitives',
          'V: Name parts of the body in daily care',
          'S: Say what you have to do before leaving or sleeping',
        ],
        new: { 'reflexive-infinitive': 'G: Pronouns with infinitives: me voy a duchar, voy a ducharme' },
        again: 'reflexives tener-expressions articles',
        words: `sentarse=to sit down; quedarse=to stay; irse=to leave; ponerse=to put on;
          quitarse=to take off; lavarse=to wash (yourself); cepillarse=to brush (teeth, hair);
          la mano=hand; el diente=tooth; la cabeza=head; el cuerpo=body; pronto=soon:adv`,
        sound: 'Adding a pronoun without moving the stress: sentar, sentarse',
        listen: 'A parent tries to get two children to bed',
        speak: 'Give your evening routine twice, moving the pronoun each time',
        read: 'Advice for sleeping better',
        write: 'Rewrite sentences with the pronoun in its other position',
        real: 'Say what you have to do before bed, then do it',
      },
      {
        t: '¿Qué estás haciendo? | What are you doing?', topic: 'everyday',
        can: [
          'G: Form the present progressive and know when not to use it',
          'S: Say what is happening right now',
          'L: Work out what people are doing from sounds and speech',
        ],
        new: { 'present-progressive': ['G: Estar + gerund', { tenses: ['gerund'] }] },
        again: 'estar-state reflexives present-er-ir',
        words: `jugar=to play (a game); llover=to rain; nevar=to snow; cuidar=to look after;
          arreglar=to fix; charlar=to chat; la lluvia=rain; el sol=sun; la nube=cloud;
          el viento=wind; hace frío=it's cold (weather):phrase; en este momento=right now:phrase`,
        sound: 'The endings -ando and -iendo with a crisp nd',
        listen: 'A video call: what is going on behind each person?',
        speak: 'Describe a busy picture for ninety seconds',
        read: 'Live updates from a street festival',
        write: 'Choose between present and progressive, then caption six scenes',
        real: 'Three times today, stop and say what everyone around you is doing',
      },
      {
        t: '¿Qué tiempo hace? | What’s the weather like?', topic: 'everyday',
        can: [
          'S: Talk about the weather and the seasons',
          'G: Form adverbs with -mente',
          'R: Understand a simple forecast',
        ],
        new: {
          weather: ['G: Weather with hacer, haber and estar', { forms: 'hace' }],
          'adverbs-mente': 'G: Adverbs in -mente',
        },
        again: 'present-progressive hay muy-mucho',
        words: `el clima=climate, weather; la temperatura=temperature; el grado=degree;
          la primavera=spring; el verano=summer; el otoño=autumn; el invierno=winter;
          rápidamente=quickly:adv; normalmente=normally:adv; especialmente=especially:adv;
          seco=dry:adj; nublado=cloudy:adj`,
        sound: 'Two stresses in -mente words: RÁpidaMENte',
        listen: 'A radio forecast for four regions of Mexico',
        speak: 'Present tomorrow’s weather for your city',
        read: 'Climate notes from a travel guide: when to go and what to pack',
        write: 'Write a forecast and advice on what to wear',
        real: 'Check your weather app and explain it in Spanish',
      },
      {
        t: 'Repaso: ahora mismo | Checkpoint: right now', topic: 'routine',
        can: [
          'S: Contrast what you usually do with what you are doing',
          'G: Use reflexives and the progressive together',
          'R: Follow a text that mixes habits and current events',
        ],
        again: 'reflexives reflexive-infinitive present-progressive weather adverbs-mente',
        sound: 'Weak pronouns and gerunds in quick speech',
        listen: 'A travel vlogger’s morning in the rain',
        speak: 'Describe a normal Monday, then explain why today is different',
        read: 'A long message from a friend living abroad',
        write: 'An update to a friend: routine, weather and what is happening now',
        real: 'Send yourself a voice note describing the moment you are in',
      },
    ],
  },
  {
    t: 'Planes y opiniones | Plans and opinions',
    cefr: 'A2',
    days: [
      {
        t: 'Voy a viajar | I’m going to travel', topic: 'plans',
        can: [
          'G: Talk about the future with ir a',
          'S: Share your plans',
          'L: Note the details of someone’s plans',
        ],
        new: { 'going-to': 'G: Ir a + infinitive' },
        again: 'irregular-yo reflexive-infinitive dates',
        words: `el plan=plan; la próxima semana=next week:phrase;
          pasado mañana=the day after tomorrow:phrase; este año=this year:phrase; el viaje=trip;
          el boleto=ticket; el concierto=concert; la cita=appointment, date; planear=to plan;
          celebrar=to celebrate; el cumpleaños=birthday; el regalo=present, gift`,
        sound: 'Blending in voy‿a‿hacer, va‿a‿estudiar',
        listen: 'Lucía plans a surprise party while the guest of honour listens in',
        speak: 'Tell a friend about your week ahead',
        read: 'An itinerary for five days in Oaxaca',
        write: 'Turn a diary page into sentences and write your plans for next month',
        real: 'Say three things you are going to do tomorrow, then check them off',
      },
      {
        t: '¿Te gustaría venir? | Would you like to come?', topic: 'plans',
        can: [
          'S: Invite, accept and decline politely with a reason',
          'L: Tell a real yes from a polite no',
          'W: Write and answer an invitation',
        ],
        new: {
          invitations: ['C: Inviting, accepting and declining', { forms: 'gustaría contigo vamos' }],
        },
        again: 'going-to polite-requests poder-able',
        words: `invitar=to invite; llamar=to call; claro que sí=of course:phrase; lo siento=I'm sorry:phrase;
          no puedo=I can't:phrase; de acuerdo=agreed, OK:phrase; tal vez=maybe:phrase;
          junto=together:adj; la invitación=invitation; la entrada=ticket, entrance;
          el teatro=theatre; conmigo=with me:pron`,
        sound: 'Warm and hesitant intonation in yes, maybe and no',
        listen: 'Three invitations: one accepted, one declined, one left unclear',
        speak: 'Invite someone twice and decline an invitation without offending',
        read: 'A thread where friends try to agree on a date',
        write: 'Decline an invitation kindly and suggest another day',
        real: 'Prepare an invitation you could really send',
      },
      {
        t: 'Me encanta, me duele | I love it, it hurts', topic: 'opinions',
        can: [
          'G: Use gustar-type verbs with the right pronoun and ending',
          'S: Talk about tastes and what bothers or hurts you',
          'R: Compare people’s interests',
        ],
        new: {
          'gustar-verbs': ['G: Gustar, encantar, interesar, doler', { forms: 'me te le nos os les mí ti' }],
        },
        again: 'verb-infinitive plurals invitations',
        words: `gustar=to be pleasing (to like); encantar=to delight (to love); interesar=to interest;
          molestar=to bother; importar=to matter; doler=to hurt; el arte (m)=art;
          la naturaleza=nature; el animal=animal; la montaña=mountain; el pasatiempo=hobby;
          el baile=dance`,
        sound: 'The n that changes everything: me gusta, me gustan',
        listen: 'Two people on a first date find out what they share',
        speak: 'Compare your tastes with a partner’s in ten exchanges',
        read: 'Profiles on a hobby-group website',
        write: 'Write about what your family loves, dislikes and doesn’t care about',
        real: 'React to five things today with me gusta, me encanta or me molesta',
      },
      {
        t: 'Creo que tienes razón | I think you’re right', topic: 'opinions',
        can: [
          'S: Give an opinion with a reason, and agree or disagree',
          'G: Link an opinion to a sentence with que',
          'L: Identify who agrees with whom',
        ],
        new: { opinions: ['C: Giving and reacting to opinions', { forms: 'que lo' }] },
        again: 'gustar-verbs basic-connectors adverbs-mente',
        words: `creer=to believe, to think; opinar=to have an opinion; parecer=to seem;
          la opinión=opinion; la razón=reason; la verdad=truth; interesante=interesting:adj;
          importante=important:adj; necesario=necessary:adj; horrible=horrible:adj;
          increíble=incredible:adj; estar de acuerdo=to agree:phrase`,
        sound: 'Emphasis on the word that carries your opinion',
        listen: 'Four friends come out of the same film with four opinions',
        speak: 'Give your view on six everyday questions, with a reason each time',
        read: 'Readers’ letters: should the city centre be free of cars?',
        write: 'Write a balanced comment on a film or series',
        real: 'Give one honest opinion in Spanish today, with porque',
      },
      {
        t: 'Repaso: quedar con amigos | Checkpoint: making plans', topic: 'plans',
        can: [
          'S: Negotiate a plan that suits everyone',
          'G: Combine ir a, gustar and opinions',
          'L: Follow a group deciding together',
        ],
        again: 'going-to invitations gustar-verbs opinions reflexive-infinitive',
        sound: 'Agreeing and disagreeing without sounding abrupt',
        listen: 'Five friends choose a destination for a long weekend',
        speak: 'Plan a day with someone who likes nothing you like',
        read: 'Three weekend offers and what customers think of them',
        write: 'An email that proposes a plan and defends it',
        real: 'Plan something real for this week in Spanish',
      },
    ],
  },
  {
    t: 'De viaje | Travelling',
    cefr: 'A2',
    days: [
      {
        t: 'Ayer viajé | Yesterday I travelled', topic: 'travel',
        can: [
          'G: Use -ar verbs in the preterite, with spelling changes',
          'V: Get through an airport',
          'L: Follow airport announcements',
        ],
        new: { 'preterite-ar': ['G: Preterite: -ar verbs', { tenses: ['preterite'] }] },
        again: 'present-ar telling-time directions',
        words: `el aeropuerto=airport; el avión=plane; el vuelo=flight; el pasaporte=passport;
          la maleta=suitcase; la puerta de embarque=boarding gate; el asiento=seat; el retraso=delay;
          anoche=last night:adv; la semana pasada=last week:phrase; bajar=to go down, to get off;
          subir=to go up, to get on`,
        sound: 'hablo against habló: the accent changes the time and the person',
        listen: 'Announcements, a gate change and a missing passport',
        speak: 'Check in, answer questions and find your gate',
        read: 'A boarding pass, a delay notice and a traveller’s post',
        write: 'Tell yesterday’s journey using ten -ar verbs',
        real: 'Say five things you did yesterday',
      },
      {
        t: 'Comí, dormí, salí | I ate, I slept, I went out', topic: 'travel',
        can: [
          'G: Use -er and -ir verbs in the preterite',
          'S: Check in to a hotel and report a problem',
          'R: Judge a hotel from its reviews',
        ],
        new: { 'preterite-er-ir': 'G: Preterite: -er and -ir verbs' },
        again: 'preterite-ar polite-requests hay',
        words: `el hotel=hotel; la habitación=room; la recepción=reception;
          el huésped, la huésped=guest; el ascensor=lift; el equipaje=luggage; la piscina=swimming pool;
          la vista=view; reservar=to reserve; alquilar=to rent; perder=to lose, to miss;
          incluido=included:adj`,
        sound: 'The stressed endings -í and -ió',
        listen: 'Mateo arrives in Oaxaca and the hotel cannot find his booking',
        speak: 'Check in, ask what is included and report two problems',
        read: 'Hotel reviews, from delighted to furious',
        write: 'Write a review of a stay, good or bad',
        real: 'Tell someone what you ate and where you went last weekend',
      },
      {
        t: 'Fui, hice, tuve | I went, I did, I had', topic: 'travel',
        can: [
          'G: Use the main irregular preterites',
          'S: Buy tickets and use public transport',
          'L: Follow a story about a trip',
        ],
        new: { 'preterite-irregular': 'G: Irregular preterites: fui, hice, tuve, dije' },
        again: 'preterite-er-ir irregular-yo directions',
        words: `el autobús=bus; el tren=train; el taxi=taxi; el metro=underground; el barco=boat;
          la parada=stop; el horario=timetable; el conductor, la conductora=driver; manejar=to drive;
          volver=to return; ida y vuelta=return (trip):phrase; la frontera=border`,
        sound: 'No accent, stress on the stem: hice, tuve, dijo',
        listen: 'Carmen explains how a two-hour journey took eleven',
        speak: 'Tell a travel story from a set of pictures',
        read: 'A travel diary across three countries',
        write: 'Complete a travel story, then write one of your own',
        real: 'Tell the story of your best or worst journey',
      },
      {
        t: '¿Qué te pasó? | What happened to you?', topic: 'travel',
        can: [
          'S: Explain an accident or problem and get help',
          'G: Use stem-changing preterites and hace for ago',
          'L: Follow an emergency call',
        ],
        new: {
          'preterite-stem': 'G: Preterite stem changes: pidió, durmió',
          'hace-ago': 'G: Hace + time: ago',
          emergencies: ['C: Asking for help in an emergency', { forms: 'socorro auxilio ayuda' }],
        },
        again: 'preterite-irregular gustar-verbs reflexives',
        words: `pasar=to happen, to pass; romper=to break; caerse=to fall over; el accidente=accident;
          la policía=police; la farmacia=pharmacy; la medicina=medicine; el médico, la médica=doctor;
          el brazo=arm; la pierna=leg; el estómago=stomach; de repente=suddenly:phrase`,
        sound: 'Clear, calm delivery: stressing the facts in an emergency call',
        listen: 'A call to emergency services after a fall',
        speak: 'Report a theft, an injury and a lost bag',
        read: 'A police report and a pharmacist’s instructions',
        write: 'Write a statement: what happened, when and where',
        real: 'Find the emergency number of one country you want to visit',
      },
      {
        t: 'Repaso: un viaje completo | Checkpoint: a whole journey', topic: 'travel',
        can: [
          'S: Manage a trip from booking to getting home',
          'G: Tell past events with regular and irregular preterites',
          'R: Follow a travel story with several events',
        ],
        again: 'preterite-ar preterite-er-ir preterite-irregular preterite-stem hace-ago emergencies',
        sound: 'Telling a story with pace: short events, clear pauses',
        listen: 'A podcast guest tells the story of a trip that went wrong',
        speak: 'Three travel scenes in a row: airport, hotel, street',
        read: 'A long travel post with a twist at the end',
        write: 'Your own trip in 120 words, in the preterite',
        real: 'Tell someone about a trip while showing them photos',
      },
    ],
  },
  {
    t: 'Antes y ahora | Then and now',
    cefr: 'A2',
    days: [
      {
        t: 'Cuando era niño | When I was a child', topic: 'memories',
        can: [
          'G: Form and use the imperfect for past habits',
          'S: Talk about your childhood',
          'L: Recognise used to in someone’s memories',
        ],
        new: { imperfect: ['G: The imperfect', { tenses: ['imperfect'] }] },
        again: 'frequency present-all-persons ser-description',
        words: `la infancia=childhood; el juguete=toy; el juego=game; el maestro, la maestra=teacher;
          el recuerdo=memory, souvenir; recordar=to remember; crecer=to grow up;
          de niño=as a child:phrase; cada=each, every:phrase; la costumbre=custom, habit;
          el pueblo=village, people; el campo=countryside, field`,
        sound: 'The soft b of -aba and the two syllables of -ía',
        listen: 'Lucía’s grandmother remembers her village',
        speak: 'Compare your life at ten years old with your life now',
        read: 'Three childhoods in three decades',
        write: 'Write about a place from your childhood',
        real: 'Ask an older person, or imagine, how life used to be',
      },
      {
        t: 'Había mucha gente | There were a lot of people', topic: 'memories',
        can: [
          'G: Use the imperfect to set a scene',
          'V: Describe landscapes and atmosphere',
          'R: Picture a place from a description',
        ],
        new: { 'imperfect-description': 'G: The imperfect for description' },
        again: 'imperfect hay estar-location',
        words: `el cielo=sky; el mar=sea; el río=river; el árbol=tree; la flor=flower; el bosque=forest;
          el ambiente=atmosphere; oscuro=dark:adj; lleno=full:adj; vacío=empty:adj; el olor=smell;
          hermoso=beautiful:adj`,
        sound: 'Slow, even rhythm for description',
        listen: 'Four people describe the same square at different times of day',
        speak: 'Describe a place you loved so that others can see it',
        read: 'The opening page of a short story',
        write: 'Set a scene in eighty words using all five senses',
        real: 'Describe where you were this time last year',
      },
      {
        t: 'Vivía allí cuando… | I was living there when…', topic: 'memories',
        can: [
          'G: Contrast imperfect background with preterite events',
          'S: Tell the main events of your life',
          'L: Separate background from action in a story',
        ],
        new: { 'preterite-vs-imperfect': 'G: Preterite or imperfect' },
        again: 'imperfect-description preterite-irregular reflexives',
        words: `mientras=while:conj; cuando=when:conj; entonces=then, so:adv; nacer=to be born;
          casarse=to get married; mudarse=to move house; graduarse=to graduate; la boda=wedding;
          la universidad=university; la carrera=degree, career; el éxito=success; la etapa=stage, period`,
        sound: 'Pausing between background and event',
        listen: 'Carmen’s life in five turning points',
        speak: 'Tell your life story in two minutes',
        read: 'A short biography of an invented musician',
        write: 'Choose the tense in a story and explain five choices',
        real: 'Write the timeline of your life in ten Spanish sentences',
      },
      {
        t: '¿Alguna vez…? | Have you ever…?', topic: 'memories',
        can: [
          'S: Ask about and share experiences',
          'L: Follow a conversation about adventures',
          'R: Compare travellers’ experiences',
        ],
        new: { experiences: 'C: Talking about experiences' },
        again: 'preterite-vs-imperfect opinions negation',
        words: `alguna vez=ever:phrase; la experiencia=experience; la aventura=adventure; el miedo=fear;
          la cultura=culture; la tradición=tradition; el extranjero, la extranjera=foreigner;
          inolvidable=unforgettable:adj; el museo=museum; el paisaje=landscape; la isla=island;
          disfrutar=to enjoy`,
        sound: 'x in experiencia and extranjero',
        listen: 'Two travellers try to outdo each other',
        speak: 'Ask ten ¿alguna vez…? questions and follow up on the answers',
        read: 'Accounts of the Day of the Dead from three visitors',
        write: 'Write about an experience that changed how you see something',
        real: 'Tell someone about the most unusual thing you have eaten',
      },
      {
        t: 'Examen de la fase 3 | Phase 3 final', topic: 'memories',
        can: [
          'S: Talk about past, present and future in one conversation',
          'L: Follow everyday stories at a moderate speed',
          'R: Understand personal texts of a page',
          'W: Write a connected account of an experience',
        ],
        again: `reflexives present-progressive going-to gustar-verbs opinions preterite-ar preterite-er-ir
          preterite-irregular preterite-stem imperfect preterite-vs-imperfect experiences invitations`,
        sound: 'Reading a story aloud with expression',
        listen: 'The Oaxaca trip, told by Mateo, Lucía and Carmen',
        speak: 'An interview that moves from your childhood to next year',
        read: 'An interview with someone who moved to another country',
        write: 'A 130-word account of a day you will not forget',
        real: 'Listen to your Day 5 recording and record it again',
      },
    ],
  },
];
