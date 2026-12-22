import type { PhaseSource } from '../../src/content/build-syllabus.ts';

/** Days 81–100. Mateo weighs up a move to Madrid: wishes, doubts, interviews and arguments. */
export const phase5: PhaseSource = [
  {
    t: 'Quiero que… | I want you to…',
    cefr: 'B1',
    days: [
      {
        t: 'Que tengas un buen día | Have a good day', topic: 'wishes',
        can: [
          'G: Form the present subjunctive',
          'S: Wish people well on different occasions',
          'L: Recognise the subjunctive in everyday phrases',
        ],
        new: { 'subjunctive-forms': ['G: The present subjunctive: forms', { tenses: ['subjPresent'] }] },
        again: 'irregular-yo stem-ie greetings',
        words: `ojalá=hopefully, if only:interj; el deseo=wish; la suerte=luck; la felicidad=happiness;
          la salud=health; mejorarse=to get better; que te vaya bien=all the best:phrase;
          buen provecho=enjoy your meal:phrase; felicidades=congratulations:interj;
          la graduación=graduation; el matrimonio=marriage; desear=to wish`,
        sound: 'habla against hable: one vowel carries the meaning',
        listen: 'Toasts and good wishes at Lucía’s cousin’s wedding',
        speak: 'React with a good wish to ten situations',
        read: 'Greeting cards for every occasion',
        write: 'Build the forms from yo, then write three cards',
        real: 'Say que tengas un buen día, or que descanses, to someone',
      },
      {
        t: 'Quiero que vengas | I want you to come', topic: 'wishes',
        can: [
          'G: Use the subjunctive after wishes and influence',
          'S: Say what you want others to do',
          'R: Identify who wants what from whom',
        ],
        new: { 'subjunctive-wishes': 'G: Subjunctive after querer que, pedir que' },
        again: 'subjunctive-forms indirect-objects verb-infinitive',
        words: `permitir=to allow; prohibir=to forbid; insistir=to insist; exigir=to demand;
          rogar=to beg; dejar=to let, to leave; obedecer=to obey; el permiso=permission; la regla=rule;
          la obligación=obligation; el límite=limit; la libertad=freedom`,
        sound: 'The weak que that joins two halves of a sentence',
        listen: 'Parents, a teenager and a party on Saturday',
        speak: 'Negotiate house rules with a flatmate',
        read: 'An exchange of letters between a father and a daughter',
        write: 'Choose infinitive or subjunctive, then write your house rules',
        real: 'Say three things you want other people to do this week',
      },
      {
        t: 'Es importante que… | It’s important that…', topic: 'society',
        can: [
          'G: Use the subjunctive after impersonal judgements',
          'S: Express values and obligations',
          'W: Argue for a rule or a change',
        ],
        new: { 'subjunctive-impersonal': 'G: Subjunctive after es importante que' },
        again: 'subjunctive-wishes opinions adverbs-mente',
        words: `imprescindible=essential:adj; conveniente=advisable:adj; justo=fair:adj;
          injusto=unfair:adj; lógico=logical:adj; recomendable=recommended:adj;
          el derecho=right, law; el deber=duty; la responsabilidad=responsibility;
          respetar=to respect; cumplir=to fulfil, to turn (an age); la norma=rule, standard`,
        sound: 'Long words with one clear stress: imprescindible, responsabilidad',
        listen: 'A residents’ meeting about noise',
        speak: 'Propose five rules for a shared space and justify them',
        read: 'A charter of rights and duties for a public library',
        write: 'Write a proposal for your building, workplace or school',
        real: 'Finish this sentence three ways: Es importante que yo…',
      },
      {
        t: 'Mezcle, corte, no añada | Mix, cut, don’t add', topic: 'food',
        can: [
          'G: Give commands with tú and usted, positive and negative',
          'S: Give instructions step by step',
          'R: Follow a recipe',
        ],
        new: {
          commands: ['G: Commands: haz, haga, no hagas', { tenses: ['imperative', 'negativeImperative'] }],
        },
        again: 'subjunctive-forms double-pronouns directions',
        words: `tener cuidado=to be careful:phrase; la instrucción=instruction; la receta=recipe, prescription;
          mezclar=to mix; añadir=to add; cortar=to cut; batir=to beat; el horno=oven;
          la cucharada=tablespoon; el ingrediente=ingredient; la olla=pot;
          a fuego lento=over a low heat:phrase`,
        sound: 'Stress in commands with pronouns: córtalo, no lo cortes',
        listen: 'A cookery programme where the presenter forgets a step',
        speak: 'Talk someone through your best dish',
        read: 'A recipe for chilaquiles, with the cook’s notes',
        write: 'Write a recipe in tú and convert it to usted',
        real: 'Cook something while giving yourself the instructions aloud',
      },
      {
        t: 'Repaso: influir en los demás | Checkpoint: influencing others', topic: 'wishes',
        can: [
          'S: Ask, insist, persuade and forbid, with the right tone',
          'G: Decide between infinitive, subjunctive and command',
          'L: Judge how strongly someone wants something',
        ],
        again: 'subjunctive-forms subjunctive-wishes subjunctive-impersonal commands',
        sound: 'The same request from polite to urgent',
        listen: 'A manager, a doctor and a grandmother each want something',
        speak: 'Get four people to do something, each in a suitable way',
        read: 'A public health campaign',
        write: 'A formal request and an informal one for the same thing',
        real: 'Notice one que + verb in something you read or hear',
      },
    ],
  },
  {
    t: 'Dudas y reacciones | Doubts and reactions',
    cefr: 'B1',
    days: [
      {
        t: 'No creo que sea verdad | I don’t think it’s true', topic: 'reactions',
        can: [
          'G: Use the subjunctive to doubt and deny',
          'S: Express degrees of certainty',
          'R: Question the claims in a text',
        ],
        new: { 'subjunctive-doubt': 'G: Creo que es, no creo que sea' },
        again: 'opinions future-probability subjunctive-impersonal',
        words: `dudar=to doubt; negar=to deny; la certeza=certainty; dudoso=doubtful:adj;
          cierto=true, certain:adj; falso=false:adj; la prueba=proof, test; el rumor=rumour;
          exagerar=to exaggerate; sospechar=to suspect; confirmar=to confirm; la fuente=source, fountain`,
        sound: 'Sceptical intonation',
        listen: 'A rumour spreads through an office',
        speak: 'Rate ten claims from certain to impossible, with reasons',
        read: 'A viral story and the article that checks it',
        write: 'Reply to a rumour with facts and doubts',
        real: 'Doubt one headline today, in Spanish',
      },
      {
        t: 'Me alegra que estés aquí | I’m glad you’re here', topic: 'reactions',
        can: [
          'G: Use the subjunctive after emotions',
          'S: React to good and bad news with feeling',
          'L: Hear the difference between sincere and polite reactions',
        ],
        new: { 'subjunctive-emotion': 'G: Subjunctive after me alegra que, qué pena que' },
        again: 'emotional-change gustar-verbs subjunctive-doubt',
        words: `sorprender=to surprise; lamentar=to regret, to be sorry; temer=to fear;
          dar pena=to make (someone) sad:phrase; dar miedo=to frighten:phrase;
          dar rabia=to make (someone) angry:phrase; la vergüenza=shame, embarrassment; el orgullo=pride;
          la lástima=pity, shame; el alivio=relief; agradable=pleasant:adj; molesto=annoying:adj`,
        sound: 'Exclamations: ¡qué bien que…!, ¡qué lástima que…!',
        listen: 'Mateo tells his family he may move to Madrid',
        speak: 'React to eight pieces of news and ask a follow-up question',
        read: 'Comments under a farewell post',
        write: 'Write to a friend whose news is both good and sad',
        real: 'React aloud to three things in today’s news',
      },
      {
        t: 'Busco a alguien que sepa… | I’m looking for someone who knows…', topic: 'professional',
        can: [
          'G: Use the subjunctive for people and things not yet found',
          'S: Describe the ideal person, job or home',
          'R: Compare requirements with candidates',
        ],
        new: { 'subjunctive-relative': 'G: Subjunctive in relative clauses' },
        again: 'relative-clauses personal-a subjunctive-emotion',
        words: `el requisito=requirement; la habilidad=skill; capaz=capable:adj;
          el candidato, la candidata=candidate; adecuado=suitable:adj; disponible=available:adj;
          el apoyo=support; compartir=to share; la convivencia=living together; la renta=rent;
          la característica=characteristic; exigente=demanding:adj`,
        sound: 'd at the end of a word: habilidad, calidad, ciudad',
        listen: 'Flatmates interview three applicants for a room',
        speak: 'Describe your ideal colleague, home and holiday',
        read: 'Adverts from people looking for people',
        write: 'Write an advert for a flatmate or a team member',
        real: 'Describe something you are looking for but have not found',
      },
      {
        t: 'Cuando llegue a Madrid | When I get to Madrid', topic: 'plans',
        can: [
          'G: Use the subjunctive for future time and purpose',
          'S: Explain plans that depend on other things',
          'W: Write a detailed plan with conditions',
        ],
        new: { 'subjunctive-time': 'G: Subjunctive after cuando, para que, antes de que' },
        again: 'si-real future-simple time-sequence',
        words: `en cuanto=as soon as:phrase; hasta que=until:phrase; para que=so that:phrase;
          antes de que=before:phrase; con tal de que=provided that:phrase; a menos que=unless:phrase;
          mientras tanto=meanwhile:phrase; jubilarse=to retire; ahorrar=to save (money);
          el trámite=paperwork, procedure; la mudanza=house move; el presupuesto=budget`,
        sound: 'Long sentences: where to breathe',
        listen: 'Mateo and Lucía go through everything that has to happen before he leaves',
        speak: 'Present a plan with at least five conditions',
        read: 'A checklist for moving abroad',
        write: 'Write your own plan for a big change',
        real: 'Finish aloud: Cuando hable bien español…',
      },
      {
        t: 'Repaso: entre la duda y la certeza | Checkpoint: between doubt and certainty', topic: 'reactions',
        can: [
          'S: Discuss an uncertain future with feeling and precision',
          'G: Choose indicative or subjunctive across contexts',
          'R: Follow an opinion piece with mixed certainty',
        ],
        again: 'subjunctive-doubt subjunctive-emotion subjunctive-relative subjunctive-time subjunctive-wishes',
        sound: 'Certainty, doubt and emotion in one paragraph',
        listen: 'A family discusses whether to sell the café',
        speak: 'Defend an option you are not sure about',
        read: 'A column on living far from home',
        write: 'A 150-word letter to your future self',
        real: 'Talk for three minutes about something you have not decided',
      },
    ],
  },
  {
    t: 'Si pudiera… | If I could…',
    cefr: 'B1',
    days: [
      {
        t: 'Si tuviera más tiempo | If I had more time', topic: 'reactions',
        can: [
          'G: Form the imperfect subjunctive and unreal si sentences',
          'S: Talk about imaginary situations',
          'L: Follow a playful hypothetical conversation',
        ],
        new: {
          'imperfect-subjunctive': ['G: The imperfect subjunctive', { tenses: ['subjImperfect'] }],
          'si-hypothetical': 'G: Si + imperfect subjunctive, conditional',
        },
        again: 'conditional preterite-irregular si-real',
        words: `la lotería=lottery; el poder=power; el presidente, la presidenta=president; la vida=life;
          donar=to donate; la pobreza=poverty; la riqueza=wealth; invertir=to invest; el negocio=business;
          volar=to fly; invisible=invisible:adj; como si=as if:phrase`,
        sound: 'tuviera, hiciera, fuera: stress before the ending',
        listen: 'What would you do with a million? Six answers from the street',
        speak: 'Answer ten impossible questions',
        read: 'A thought experiment about a town without money',
        write: 'Write a chain of consequences from one unreal idea',
        real: 'Ask someone ¿Qué harías si…?',
      },
      {
        t: 'Si lo hubiera sabido | If I had known', topic: 'reactions',
        can: [
          'G: Talk about unreal past situations',
          'S: Express regret and relief',
          'R: Follow a story of decisions and consequences',
        ],
        new: {
          'si-past': ['G: Si hubiera hecho, habría hecho', { tenses: ['subjPluperfect', 'conditionalPerfect'] }],
        },
        again: 'pluperfect si-hypothetical irregular-participles',
        words: `arrepentirse=to regret; la culpa=fault, blame; equivocarse=to be wrong;
          el pasado=past; el destino=fate, destination; la casualidad=coincidence;
          perderse=to get lost, to miss out on; elegir=to choose; la elección=choice, election;
          la alternativa=alternative; la lección=lesson; en vez de=instead of:phrase`,
        sound: 'Unstressed hubiera and habría in fluent speech',
        listen: 'Carmen describes the train she missed and the life it gave her',
        speak: 'Retell a turning point and what could have been different',
        read: 'Two versions of one life',
        write: 'Write about a decision you are glad, or sorry, you made',
        real: 'Think of one regret and turn it into a lesson, in Spanish',
      },
      {
        t: 'Estimada señora | Dear Madam', topic: 'professional',
        can: [
          'W: Write a formal email with the right structure and tone',
          'G: Use formal connectors',
          'R: Recognise levels of formality',
        ],
        new: {
          'formal-register': 'C: Formal and informal Spanish',
          'formal-connectors': 'G: Advanced connectors: no obstante, por lo tanto',
        },
        again: 'tu-usted narrative-connectors conditional',
        words: `estimado=dear (formal):adj; atentamente=yours faithfully:adv; adjuntar=to attach;
          solicitar=to request, to apply for; la solicitud=application, request;
          dirigirse a=to address:phrase; el asunto=subject, matter;
          a la brevedad=as soon as possible (formal):phrase; no obstante=nevertheless:phrase;
          por lo tanto=therefore:phrase; asimismo=likewise:adv; en cuanto a=regarding:phrase`,
        sound: 'A formal voice: slower, complete and even',
        listen: 'The same request made to a friend, a colleague and a director',
        speak: 'Leave a formal voicemail',
        read: 'Three emails to put in order of formality',
        write: 'Write a covering letter',
        real: 'Rewrite one of your real emails in formal Spanish',
      },
      {
        t: 'Hábleme de usted | Tell me about yourself', topic: 'professional',
        can: [
          'S: Answer common interview questions with examples',
          'L: Understand a full job interview',
          'V: Talk about strengths, results and conditions',
        ],
        new: { 'professional-speech': 'C: Interviews and negotiation' },
        again: 'formal-register present-perfect si-hypothetical',
        words: `la fortaleza=strength; la debilidad=weakness; el liderazgo=leadership;
          la capacitación=training; negociar=to negotiate; la propuesta=proposal; el acuerdo=agreement;
          el plazo=time limit, term; la inversión=investment; los ingresos=income;
          el rendimiento=performance; colaborar=to collaborate`,
        sound: 'Sounding confident: steady pace, firm endings',
        listen: 'Mateo’s interview for the Madrid job',
        speak: 'A mock interview with six questions and a salary discussion',
        read: 'Advice from a recruiter',
        write: 'Write answers to three hard questions and a thank-you email',
        real: 'Prepare a one-minute professional introduction',
      },
      {
        t: 'Repaso: mundos posibles | Checkpoint: possible worlds', topic: 'professional',
        can: [
          'S: Handle hypothetical and formal conversations',
          'G: Use the three types of si sentence',
          'W: Adjust your register to the reader',
        ],
        again: 'si-hypothetical si-past si-real formal-register formal-connectors professional-speech imperfect-subjunctive',
        sound: 'Moving between formal and informal voices',
        listen: 'A negotiation that nearly fails',
        speak: 'Negotiate a contract, then tell a friend how it went',
        read: 'An opinion piece: what if we worked four days?',
        write: 'One message in two registers, plus a hypothetical paragraph',
        real: 'Explain what you would change about your job or studies',
      },
    ],
  },
  {
    t: 'Como se habla de verdad | How people really speak',
    cefr: 'B1',
    days: [
      {
        t: 'Es pan comido | It’s a piece of cake', topic: 'opinions',
        can: [
          'V: Understand and use twelve common idioms',
          'L: Work out an idiom from its context',
          'S: Make a story livelier with idioms',
        ],
        new: { idioms: 'C: Idiomatic expressions' },
        again: 'past-narration comparatives por-para',
        words: `meter la pata=to put your foot in it:phrase; tomar el pelo=to pull someone's leg:phrase;
          costar un ojo de la cara=to cost an arm and a leg:phrase;
          estar en las nubes=to have your head in the clouds:phrase; echar de menos=to miss (someone):phrase;
          no tener pelos en la lengua=to speak your mind:phrase; ser pan comido=to be a piece of cake:phrase;
          dar en el clavo=to hit the nail on the head:phrase; ponerse las pilas=to get your act together:phrase;
          quedarse de piedra=to be stunned:phrase; hacer la vista gorda=to turn a blind eye:phrase;
          de vez en cuando=from time to time:phrase`,
        sound: 'Saying an idiom as a single block',
        listen: 'A conversation where every sentence hides an idiom',
        speak: 'Tell a story using five idioms naturally',
        read: 'Where six Spanish idioms come from',
        write: 'Replace plain phrases with idioms, then write a dialogue',
        real: 'Choose one idiom and use it today',
      },
      {
        t: 'Tú, vos y usted | Three ways to say "you"', topic: 'society',
        can: [
          'G: Recognise vos and its verb forms',
          'V: Know everyday words that change by country',
          'L: Guess where a speaker is from',
        ],
        new: {
          voseo: ['G: Vos and regional ways to say you', { forms: 'vos' }],
          'regional-words': 'C: Regional vocabulary',
        },
        again: 'tu-usted perfect-regional commands',
        words: `la plata=money (informal), silver; el coche=car (Spain, Mexico); el ordenador=computer (Spain);
          chido=cool (Mexico):adj; bacano=cool (Colombia):adj; che=hey (Argentina):interj;
          vale=OK (Spain):interj; la guagua=bus (Caribbean, Canary Islands);
          el pana=mate (Venezuela, Ecuador); la palta=avocado (Peru, Chile, Argentina);
          el aguacate=avocado; ahorita=right now, in a bit:adv`,
        sound: 'Argentine sh, Spanish th, Caribbean dropped s',
        listen: 'The same story told in Mexico City, Madrid, Buenos Aires and Bogotá',
        speak: 'Say the same request as you would in four countries',
        read: 'A traveller’s guide to embarrassing word mix-ups',
        write: 'Translate a chat from Argentine to Mexican Spanish',
        real: 'Pick the accent you want to focus on and note why',
      },
      {
        t: '¿Qué onda? | What’s up?', topic: 'everyday',
        can: [
          'L: Follow fast, informal conversation',
          'S: Use fillers and reactions to sound natural',
          'R: Understand casual messages with abbreviations',
        ],
        new: { 'natural-speech': 'P: Reductions and fillers in natural speech' },
        again: 'idioms invitations voseo',
        words: `pues=well, then:adv; a ver=let's see:phrase; ¿qué onda?=what's up? (Mexico):phrase;
          ¿en serio?=seriously?:phrase; ¡no me digas!=you don't say!:phrase; ni idea=no idea:phrase;
          dale=go ahead, OK:interj; ándale=come on, that's it (Mexico):interj;
          es que=the thing is:phrase; la verdad es que=to be honest:phrase;
          más o menos=more or less:phrase; ni modo=oh well (Mexico):phrase`,
        sound: 'pa’, ’tá, pos: what disappears in quick speech',
        listen: 'Friends talking over each other at a party',
        speak: 'React, hesitate and hold your turn for three minutes',
        read: 'A group chat full of abbreviations',
        write: 'Turn a stiff dialogue into a natural one',
        real: 'Watch one minute of unscripted Spanish and note every filler',
      },
      {
        t: 'El debate | The debate', topic: 'debate',
        can: [
          'S: Defend a position and answer objections',
          'L: Identify arguments, evidence and weak points',
          'W: Write a structured argument',
        ],
        new: { 'debate-moves': 'C: Conceding, countering and concluding' },
        again: 'formal-connectors subjunctive-doubt opinions',
        words: `argumentar=to argue; el argumento=argument, plot; defender=to defend; atacar=to attack;
          convencer=to convince; estar en contra=to be against:phrase; estar a favor=to be in favour:phrase;
          el punto de vista=point of view; la postura=stance; la evidencia=evidence;
          el tema=topic; polémico=controversial:adj`,
        sound: 'Stressing contrast: yo sí, tú no',
        listen: 'A radio debate on banning cars from city centres',
        speak: 'Argue both sides of the same question',
        read: 'Two opposing columns on homework',
        write: 'An opening statement, a rebuttal and a conclusion',
        real: 'Argue, in your head, for something you disagree with',
      },
      {
        t: 'Examen de la fase 5 | Phase 5 final', topic: 'debate',
        can: [
          'S: Discuss abstract topics and defend your view',
          'L: Follow natural conversation with regional features',
          'R: Understand opinion texts',
          'W: Write in formal and informal registers',
        ],
        again: `subjunctive-forms subjunctive-wishes subjunctive-doubt subjunctive-emotion subjunctive-time
          commands si-hypothetical si-past formal-register formal-connectors idioms regional-words natural-speech debate-moves`,
        sound: 'Performing a speech and a chat with the right voice for each',
        listen: 'A farewell party: five accents, several conversations',
        speak: 'A debate, an interview answer and a chat with a friend',
        read: 'A column, a formal letter and a set of messages on one topic',
        write: 'A formal letter and an informal message about the same problem',
        real: 'Talk with a Spanish speaker, or respond aloud to a podcast',
      },
    ],
  },
];
