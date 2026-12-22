import type { PhaseSource } from '../../src/content/build-syllabus.ts';

/** Days 61–80. Stories, a new job for Mateo, a friendship under strain, and decisions ahead. */
export const phase4: PhaseSource = [
  {
    t: 'Contar historias | Telling stories',
    cefr: 'A2',
    days: [
      {
        t: 'Escena y acción | Scene and action', topic: 'stories',
        can: [
          'G: Move between background and events in a story',
          'S: Tell an anecdote with a beginning, middle and end',
          'L: Retell the main events of a story',
        ],
        new: { 'past-narration': 'G: Weaving past tenses together' },
        again: 'preterite-vs-imperfect imperfect-description time-sequence',
        words: `la historia=story, history; el personaje=character; el principio=beginning;
          el final=ending; el detalle=detail; contar=to tell, to count; suceder=to happen;
          darse cuenta=to realise:phrase; había una vez=once upon a time:phrase;
          el ladrón, la ladrona=thief; escapar=to escape; el susto=fright`,
        sound: 'Building tension with pauses and volume',
        listen: 'The night someone broke into the café',
        speak: 'Tell a story from six pictures, then a true one',
        read: 'A short crime story in three scenes',
        write: 'Expand a bare list of events into a story with background',
        real: 'Tell someone a small thing that happened to you this week',
      },
      {
        t: 'Sin embargo… | However…', topic: 'stories',
        can: [
          'G: Link sentences by cause, contrast and result',
          'W: Turn separate sentences into flowing paragraphs',
          'R: Follow the logic of a text through its connectors',
        ],
        new: { 'narrative-connectors': 'G: Connectors of contrast, cause and result' },
        again: 'basic-connectors past-narration opinions',
        words: `sin embargo=however:phrase; además=besides, also:adv; por eso=that's why:phrase;
          así que=so:phrase; aunque=although:conj; al final=in the end:phrase;
          de hecho=in fact:phrase; por un lado=on the one hand:phrase;
          por otro lado=on the other hand:phrase; el resultado=result; la causa=cause;
          la consecuencia=consequence`,
        sound: 'The small pause after a connector',
        listen: 'A business partnership falls apart, step by step',
        speak: 'Argue both sides of moving to the country',
        read: 'How a small invention changed a town',
        write: 'Rewrite a choppy text using eight connectors',
        real: 'Explain a recent decision using por un lado and por otro lado',
      },
      {
        t: 'Estaba durmiendo cuando… | I was sleeping when…', topic: 'stories',
        can: [
          'G: Use the imperfect progressive for interrupted actions',
          'S: Describe exactly what was going on at one moment',
          'L: Reconstruct a scene from several witnesses',
        ],
        new: { 'past-progressive': 'G: Estaba + gerund' },
        again: 'present-progressive preterite-vs-imperfect hace-ago',
        words: `sonar=to ring, to sound; gritar=to shout; despertar=to wake (someone) up;
          mover=to move; observar=to observe; el silencio=silence; la sombra=shadow; el fuego=fire;
          el humo=smoke; la luz=light; raro=strange:adj; el cuidado=care`,
        sound: 'The long estaba durmiendo against a short, sudden sonó',
        listen: 'Four neighbours tell the police what they were doing at midnight',
        speak: 'Give your alibi, then question someone else’s',
        read: 'A mystery told through messages and notes',
        write: 'Write a witness statement',
        real: 'Say what you were doing at three moments yesterday',
      },
      {
        t: 'La leyenda que me contaron | The legend they told me', topic: 'stories',
        can: [
          'G: Join sentences with que, quien and donde',
          'R: Enjoy a full legend',
          'S: Retell a traditional story',
        ],
        new: { 'relative-clauses': ['G: Relative clauses', { forms: 'quien quienes donde cual' }] },
        again: 'past-narration narrative-connectors personal-a',
        words: `la leyenda=legend; el rey, la reina=king, queen; el dios, la diosa=god, goddess;
          el pájaro=bird; el caballo=horse; la serpiente=snake; la estrella=star; la luna=moon;
          la tierra=earth, land; la guerra=war; la paz=peace; el oro=gold`,
        sound: 'rr and r in guerra, tierra, oro',
        listen: 'A storyteller’s version of why there is a rabbit in the moon',
        speak: 'Retell a legend from your own culture',
        read: 'The founding of Tenochtitlan as a legend',
        write: 'Combine pairs of sentences, then write a short legend',
        real: 'Find the name of one legend from a Spanish-speaking country',
      },
      {
        t: 'Repaso: una buena historia | Checkpoint: a good story', topic: 'stories',
        can: [
          'S: Hold a listener’s attention for three minutes',
          'G: Control tense choice, connectors and relative clauses',
          'L: Follow a story with a surprise',
        ],
        again: 'past-narration narrative-connectors past-progressive relative-clauses',
        sound: 'Voices, pauses and emphasis in storytelling',
        listen: 'A listener’s story from a late-night radio programme',
        speak: 'Tell your best story, record it and improve it once',
        read: 'A two-page short story',
        write: 'A story of 150 words that begins with a sentence you are given',
        real: 'Tell your story to a real listener',
      },
    ],
  },
  {
    t: 'Lo que he hecho | What I have done',
    cefr: 'B1',
    days: [
      {
        t: 'He cambiado mucho | I’ve changed a lot', topic: 'work',
        can: [
          'G: Form the present perfect',
          'S: Talk about recent work and achievements',
          'L: Follow colleagues catching up',
        ],
        new: { 'present-perfect': ['G: The present perfect', { tenses: ['presentPerfect', 'participle'] }] },
        again: 'experiences frequency reflexives',
        words: `últimamente=lately:adv; recientemente=recently:adv; hasta ahora=so far:phrase;
          la empresa=company; el jefe, la jefa=boss; el compañero, la compañera=colleague, companion;
          la reunión=meeting; el proyecto=project; el sueldo=salary; cambiar=to change;
          lograr=to achieve, to manage; el logro=achievement`,
        sound: 'Silent h: he, has, ha, han joined to the word before',
        listen: 'Mateo’s first weeks at a design company',
        speak: 'Give a short report on what you have done this month',
        read: 'A company newsletter',
        write: 'Write an update to a manager',
        real: 'List what you have already done today',
      },
      {
        t: '¿Lo he hecho o lo hice? | I’ve done it or I did it?', topic: 'work',
        can: [
          'G: Use irregular participles and the pluperfect',
          'L: Notice how Spain and Latin America differ in the recent past',
          'R: Order events that happened before other events',
        ],
        new: {
          'irregular-participles': 'G: Irregular participles: hecho, visto, escrito',
          'perfect-regional': 'G: Present perfect in Spain and Latin America',
          pluperfect: ['G: The pluperfect: había hecho', { tenses: ['pluperfect'] }],
        },
        again: 'present-perfect preterite-irregular past-narration',
        words: `descubrir=to discover; resolver=to solve; devolver=to give back; el anuncio=announcement, advert;
          la solución=solution; el error=mistake; el descubrimiento=discovery;
          ya no=no longer:phrase; todavía=still, yet:adv; por primera vez=for the first time:phrase;
          el intento=attempt; intentar=to try`,
        sound: 'Hoy he comido (Madrid) against hoy comí (Mexico)',
        listen: 'Carmen in Madrid and Lucía in Mexico tell the same news',
        speak: 'Explain how you solved a problem and what you had tried before',
        read: 'The accidental discovery behind an everyday object',
        write: 'Tell a story backwards using the pluperfect',
        real: 'Explain one mistake you have learned from',
      },
      {
        t: '¿Lo tienes? Lo tengo | Do you have it? I have it', topic: 'work',
        can: [
          'G: Replace direct objects with lo, la, los, las',
          'S: Deal with everyday office requests',
          'L: Work out what lo and la refer to',
        ],
        new: { 'direct-objects': ['G: Direct object pronouns', { forms: 'lo la los las' }] },
        again: 'personal-a present-perfect gender',
        words: `prestar=to lend; guardar=to keep, to save; entregar=to hand in, to deliver;
          recoger=to pick up; tirar=to throw (away); el paquete=package; la caja=box;
          el documento=document; la copia=copy; el archivo=file; la pantalla=screen; el cargador=charger`,
        sound: 'Weak pronouns before the verb: lo‿he‿visto',
        listen: 'Who has the charger? A search around the office',
        speak: 'Answer fifteen quick questions using a pronoun each time',
        read: 'Instructions for sending and returning a parcel',
        write: 'Remove the repetition from a text with pronouns',
        real: 'Look at objects around you and say when you bought them: lo compré…',
      },
      {
        t: 'Por trabajo, para ti | For work, for you', topic: 'work',
        can: [
          'G: Choose between por and para',
          'S: Talk about your job and your goals',
          'R: Understand a job advert',
        ],
        new: { 'por-para': 'G: Por or para' },
        again: 'direct-objects going-to basic-connectors',
        words: `contratar=to hire; firmar=to sign; el contrato=contract; la entrevista=interview;
          el puesto=position, job; el cliente, la clienta=client; el informe=report;
          la fecha límite=deadline; el equipo=team, equipment; la meta=goal; el esfuerzo=effort;
          desarrollar=to develop`,
        sound: 'Unstressed por and para, often pa’ in casual speech',
        listen: 'A team meeting with a deadline that keeps moving',
        speak: 'Explain what you do, who for, why, and what for',
        read: 'Three job adverts and one suitable candidate',
        write: 'Choose por or para in context, then describe your ideal job',
        real: 'Explain in Spanish why you are learning Spanish, using por and para',
      },
      {
        t: 'Repaso: la vida laboral | Checkpoint: working life', topic: 'work',
        can: [
          'S: Describe your work history and current projects',
          'G: Use perfect tenses and object pronouns together',
          'W: Write a clear work email',
        ],
        again: 'present-perfect irregular-participles pluperfect direct-objects por-para perfect-regional',
        sound: 'Clear delivery in a work call',
        listen: 'A handover between two colleagues',
        speak: 'Report on a project: done, not done, and why',
        read: 'An email chain about a missed delivery',
        write: 'An email that explains a delay and offers a solution',
        real: 'Describe your current project to someone outside your field',
      },
    ],
  },
  {
    t: 'Sentimientos y comparaciones | Feelings and comparisons',
    cefr: 'B1',
    days: [
      {
        t: 'Le di un regalo | I gave her a present', topic: 'feelings',
        can: [
          'G: Use le and les for the person who receives',
          'S: Talk about giving, telling and helping',
          'L: Track who gives what to whom',
        ],
        new: { 'indirect-objects': ['G: Indirect object pronouns', { forms: 'le les' }] },
        again: 'gustar-verbs direct-objects preterite-irregular',
        words: `dar=to give; regalar=to give as a present; enseñar=to teach, to show;
          mostrar=to show; explicar=to explain; ofrecer=to offer; enviar=to send;
          agradecer=to thank; el consejo=piece of advice; el secreto=secret; la sorpresa=surprise;
          el favor=favour`,
        sound: 'Hearing le, lo and la apart at speed',
        listen: 'A birthday, five presents and one misunderstanding',
        speak: 'Say what you gave people and how they reacted',
        read: 'An advice column about difficult presents',
        write: 'Add the missing le and les, then write a thank-you note',
        real: 'Thank someone properly, saying exactly what for',
      },
      {
        t: 'Te lo prometo | I promise you', topic: 'feelings',
        can: [
          'G: Use two pronouns together, including se lo',
          'S: Apologise, promise and forgive',
          'R: Follow an argument between friends in writing',
        ],
        new: { 'double-pronouns': 'G: Two pronouns: me lo, te la, se los' },
        again: 'indirect-objects direct-objects reflexive-infinitive',
        words: `pedir prestado=to borrow:phrase; el abrazo=hug; el beso=kiss; la promesa=promise;
          prometer=to promise; mentir=to lie; la mentira=lie; la confianza=trust; confiar=to trust;
          perdonar=to forgive; la disculpa=apology; el cariño=affection`,
        sound: 'Attaching two pronouns and keeping the stress: dar, dármelo',
        listen: 'Mateo borrowed something and never gave it back',
        speak: 'Apologise for three things, from small to serious',
        read: 'A chain of messages that repairs a friendship',
        write: 'Replace nouns with two pronouns, then write an apology',
        real: 'Make one small promise in Spanish and keep it',
      },
      {
        t: 'Mejor que nunca | Better than ever', topic: 'opinions',
        can: [
          'G: Compare with más, menos, tan and the superlative',
          'S: Recommend one option over another',
          'R: Use a comparison review to choose',
        ],
        new: {
          comparatives: ['G: Comparisons', { forms: 'tan tanto tanta tantos tantas mismo misma mismos mismas' }],
          superlatives: 'G: The best, the worst and -ísimo',
        },
        again: 'adjective-agreement opinions muy-mucho',
        words: `mejor=better, best:adj; peor=worse, worst:adj; mayor=older, larger:adj;
          menor=younger, smaller:adj; igual=equal, the same:adj; diferente=different:adj;
          parecido=similar:adj; la ventaja=advantage; la desventaja=disadvantage;
          la diferencia=difference; comparar=to compare; la calidad=quality`,
        sound: 'Stretching a vowel for effect: buenííísimo',
        listen: 'Two sisters choose a flat and disagree about everything',
        speak: 'Compare two cities, two jobs and two phones',
        read: 'A consumer test of four backpacks',
        write: 'Write a comparison that ends in a clear recommendation',
        real: 'Compare two products aloud before you choose one',
      },
      {
        t: 'Me puse nervioso | I got nervous', topic: 'feelings',
        can: [
          'G: Express changes of mood with ponerse and reflexive verbs',
          'S: Talk about emotions and what causes them',
          'L: Recognise emotion from tone and words',
        ],
        new: { 'emotional-change': 'G: Ponerse, sentirse, enojarse' },
        again: 'reflexives estar-state por-para',
        words: `sentirse=to feel; alegrarse=to be glad; enojarse=to get angry; preocuparse=to worry;
          emocionado=excited, moved:adj; orgulloso=proud:adj; celoso=jealous:adj;
          avergonzado=embarrassed:adj; asustado=scared:adj; decepcionado=disappointed:adj;
          la alegría=joy; la tristeza=sadness`,
        sound: 'The same sentence said angrily, sadly and happily',
        listen: 'Five voice messages, five moods',
        speak: 'Describe a moment you felt proud and one you felt embarrassed',
        read: 'A personal essay about stage fright',
        write: 'Write about a strong emotion: what happened and how you reacted',
        real: 'Name your mood three times today, with its cause',
      },
      {
        t: 'Repaso: lo que siento | Checkpoint: what I feel', topic: 'feelings',
        can: [
          'S: Discuss feelings and relationships with some depth',
          'G: Use pronouns fluently in connected speech',
          'R: Follow a text about a relationship',
        ],
        again: 'indirect-objects double-pronouns comparatives superlatives emotional-change',
        sound: 'Tone: sincere, ironic, polite',
        listen: 'A long phone call between two old friends',
        speak: 'Comfort a friend, then ask for advice yourself',
        read: 'Two versions of the same quarrel',
        write: 'A letter to a friend you have not seen for years',
        real: 'Tell someone something kind in Spanish',
      },
    ],
  },
  {
    t: 'Mañana y quizás | Tomorrow and maybe',
    cefr: 'B1',
    days: [
      {
        t: 'Viajaré, cambiará | I will travel, it will change', topic: 'future',
        can: [
          'G: Form the future tense, including irregulars',
          'S: Make predictions and give your reasons',
          'R: Follow an article about the future',
        ],
        new: { 'future-simple': ['G: The future tense', { tenses: ['future'] }] },
        again: 'going-to opinions time-sequence',
        words: `el futuro=future; la tecnología=technology; el planeta=planet; desaparecer=to disappear;
          mejorar=to improve; aumentar=to increase; la energía=energy; la esperanza=hope;
          dentro de poco=before long:phrase; algún día=some day:phrase; la predicción=prediction;
          el avance=advance, progress`,
        sound: 'Final stress in viajaré, tendrás, habrá',
        listen: 'Experts and children predict life in fifty years',
        speak: 'Make five predictions and defend one of them',
        read: 'Past predictions about today: which came true?',
        write: 'Describe your life ten years from now',
        real: 'Write one prediction and a date to check it',
      },
      {
        t: '¿Dónde estará? | Where can he be?', topic: 'future',
        can: [
          'G: Use the future to guess, and si with real conditions',
          'S: Speculate about people and situations',
          'L: Tell certainty from guesswork',
        ],
        new: {
          'future-probability': 'G: The future for guessing',
          'si-real': 'G: Si + present: real conditions',
        },
        again: 'future-simple estar-location opinions',
        words: `probablemente=probably:adv; seguramente=most likely:adv; quizás=perhaps:adv;
          suponer=to suppose; imaginarse=to imagine; la duda=doubt; posible=possible:adj;
          imposible=impossible:adj; depender=to depend; la condición=condition;
          la oportunidad=opportunity; el riesgo=risk`,
        sound: 'The rising, open melody of a guess',
        listen: 'Mateo is two hours late and nobody can reach him',
        speak: 'Speculate about six strange photographs',
        read: 'A puzzle story with three possible explanations',
        write: 'Write consequences: if you do this, that will happen',
        real: 'Guess what three strangers do for a living',
      },
      {
        t: 'Yo que tú… | If I were you…', topic: 'advice',
        can: [
          'G: Form the conditional',
          'S: Give advice tactfully',
          'L: Weigh up different pieces of advice',
        ],
        new: {
          conditional: ['G: The conditional', { tenses: ['conditional'] }],
          advice: 'C: Giving advice',
        },
        again: 'future-simple verb-infinitive polite-requests',
        words: `aconsejar=to advise; recomendar=to recommend; sugerir=to suggest; evitar=to avoid;
          el estrés=stress; la dieta=diet; saludable=healthy:adj; el hábito=habit;
          dejar de=to stop (doing):phrase; la decisión=decision; decidir=to decide;
          yo que tú=if I were you:phrase`,
        sound: 'Softening advice with intonation',
        listen: 'Three friends give Lucía three different answers',
        speak: 'Give advice on work, health and love',
        read: 'An online advice page: problems and replies',
        write: 'Reply to someone who cannot decide whether to move abroad',
        real: 'Give yourself one piece of advice in the conditional',
      },
      {
        t: 'Es decir… | That is to say…', topic: 'advice',
        can: [
          'S: Explain how something works, and rephrase when needed',
          'G: Express cause with ya que, debido a and gracias a',
          'W: Write clear instructions with reasons',
        ],
        new: { explaining: 'C: Explaining and rephrasing' },
        again: 'narrative-connectors por-para relative-clauses',
        words: `ya que=since, because:phrase; debido a=due to:phrase; gracias a=thanks to:phrase;
          es decir=that is:phrase; por ejemplo=for example:phrase; o sea=I mean, so:phrase;
          funcionar=to work, to function; el paso=step; la manera=way; el objetivo=aim;
          evidente=obvious:adj; la explicación=explanation`,
        sound: 'Signalling an explanation with a short pause',
        listen: 'Someone explains a board game to a complete beginner',
        speak: 'Explain something from your work to a ten-year-old',
        read: 'How a coffee bean becomes a cup of coffee',
        write: 'Explain a process in six steps, with reasons',
        real: 'Explain one thing you know well, in Spanish, without notes',
      },
      {
        t: 'Examen de la fase 4 | Phase 4 final', topic: 'advice',
        can: [
          'S: Tell stories, explain and advise in longer turns',
          'L: Follow extended conversations between native speakers on familiar topics',
          'R: Understand articles and personal essays on known subjects',
          'W: Write clear, connected texts of 150 words',
        ],
        again: `past-narration narrative-connectors relative-clauses present-perfect pluperfect direct-objects
          double-pronouns por-para comparatives emotional-change future-simple si-real future-probability conditional advice explaining`,
        sound: 'Speaking for two minutes with natural phrasing',
        listen: 'Mateo is offered a job in Madrid: four conversations',
        speak: 'Help a friend decide: listen, compare, advise and predict',
        read: 'Two essays on leaving home',
        write: 'A 150-word letter of advice that refers to your own experience',
        real: 'Have a ten-minute conversation in Spanish, with a person or with yourself',
      },
    ],
  },
];
