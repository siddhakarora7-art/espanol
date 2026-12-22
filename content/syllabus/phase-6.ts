import type { PhaseSource } from '../../src/content/build-syllabus.ts';

/** Days 101–120. Real materials and real situations: media, essays, presentations, simulations. */
export const phase6: PhaseSource = [
  {
    t: 'El mundo en español | The world in Spanish',
    cefr: 'B1',
    days: [
      {
        t: 'Dijo que vendría | He said he would come', topic: 'media',
        can: [
          'L: Follow five minutes of continuous speech',
          'G: Report what others said, asked and requested',
          'S: Summarise what you have heard',
        ],
        new: { 'reported-speech': 'G: Reported speech' },
        again: 'imperfect conditional imperfect-subjunctive',
        words: `el podcast=podcast; el locutor, la locutora=presenter; la grabación=recording;
          el episodio=episode; el oyente, la oyente=listener; resumir=to summarise;
          mencionar=to mention; según=according to:prep; afirmar=to state; el fondo=background, bottom;
          el contexto=context; el significado=meaning`,
        sound: 'Listening for phrases, not words',
        listen: 'A podcast episode about a village that lives without the internet',
        speak: 'Report a conversation to someone who missed it',
        read: 'The transcript of an interview and the article based on it',
        write: 'Change direct speech into reported speech, then write a summary',
        real: 'Listen to ten minutes of a Spanish podcast and note three ideas',
      },
      {
        t: 'Se busca, se dice | Wanted, it is said', topic: 'media',
        can: [
          'R: Read a news story and find who, what, when and why',
          'G: Use se when nobody in particular does the action',
          'L: Follow a news bulletin',
        ],
        new: { 'passive-se': 'G: Impersonal and passive se' },
        again: 'reported-speech reflexives numbers-big',
        words: `el titular=headline; el periodista, la periodista=journalist; la prensa=press;
          el gobierno=government; la ley=law; votar=to vote; la crisis=crisis; la población=population;
          la encuesta=survey; el porcentaje=percentage; publicar=to publish; el acontecimiento=event`,
        sound: 'The newsreader’s rhythm',
        listen: 'A four-item news bulletin',
        speak: 'Present the news of your own week as a bulletin',
        read: 'The same event in two newspapers',
        write: 'Write a news story from a set of facts',
        real: 'Read three real headlines in Spanish and explain them',
      },
      {
        t: 'El planeta que dejamos | The planet we leave', topic: 'society',
        can: [
          'V: Discuss the environment',
          'G: Recognise the passive with ser in writing',
          'S: Present a problem and possible solutions',
        ],
        new: { 'passive-ser': 'G: The passive: fue construido por' },
        again: 'passive-se subjunctive-impersonal future-simple',
        words: `el medio ambiente=environment; la contaminación=pollution; reciclar=to recycle;
          la basura=rubbish; el calentamiento global=global warming; la sequía=drought;
          la inundación=flood; proteger=to protect; la especie=species; renovable=renewable:adj;
          el recurso=resource; reducir=to reduce`,
        sound: 'The endings -ción and -miento',
        listen: 'A documentary extract about water in Mexico City',
        speak: 'Explain a local problem and argue for one solution',
        read: 'An article on a river that was given legal rights',
        write: 'A letter to a local council',
        real: 'Describe one thing your household could change',
      },
      {
        t: 'Verdad, mentira y redes | Truth, lies and social media', topic: 'media',
        can: [
          'R: Judge how reliable a source is',
          'S: Discuss life online with nuance',
          'L: Separate fact from opinion in speech',
        ],
        new: { 'evaluating-sources': 'C: Questioning sources and claims' },
        again: 'subjunctive-doubt reported-speech debate-moves',
        words: `la red social=social network; el usuario, la usuaria=user; la privacidad=privacy;
          los datos=data; la contraseña=password; el contenido=content; la influencia=influence;
          adictivo=addictive:adj; verificar=to verify; engañoso=misleading:adj;
          el consumo=consumption; viral=viral:adj`,
        sound: 'English loanwords with Spanish sounds',
        listen: 'Three experts disagree about phones in schools',
        speak: 'Argue for a sensible rule on screen time',
        read: 'A misleading post, taken apart line by line',
        write: 'Write a checklist for spotting false news',
        real: 'Check one claim you have seen online, in Spanish if possible',
      },
      {
        t: 'Repaso: entender los medios | Checkpoint: understanding the media', topic: 'media',
        can: [
          'L: Follow longer audio and take useful notes',
          'R: Compare how different sources present a story',
          'S: Summarise and comment on the news',
        ],
        again: 'reported-speech passive-se passive-ser evaluating-sources',
        sound: 'Note-taking: catching key words at full speed',
        listen: 'An eight-minute report in three parts',
        speak: 'Summarise the report, then give your opinion',
        read: 'A report, a column and readers’ comments on one event',
        write: 'A 180-word summary with your own conclusion',
        real: 'Follow one news story in Spanish for a week',
      },
    ],
  },
  {
    t: 'Leer y escribir a fondo | Reading and writing in depth',
    cefr: 'B1',
    days: [
      {
        t: 'Anatomía de un artículo | Anatomy of an article', topic: 'writing',
        can: [
          'R: Map the structure of an article',
          'W: Plan and write paragraphs with a clear main idea',
          'V: Talk about texts and authors',
        ],
        new: { 'text-structure': 'C: Paragraphs, topic sentences and outlines' },
        again: 'relative-clauses explaining formal-connectors',
        words: `el párrafo=paragraph; el autor, la autora=author; la introducción=introduction;
          la conclusión=conclusion; la tesis=thesis; el enfoque=approach, focus;
          subrayar=to underline, to stress; destacar=to highlight, to stand out; el propósito=purpose;
          el lector, la lectora=reader; el esquema=outline; el borrador=draft`,
        sound: 'Reading a text aloud so that its structure is heard',
        listen: 'A journalist explains how she writes an opening line',
        speak: 'Present an article: thesis, evidence, conclusion',
        read: 'A feature article on why cities are planting trees',
        write: 'Outline and write three linked paragraphs',
        real: 'Find the main idea of one real article in Spanish',
      },
      {
        t: 'Que todo encaje | Making it all fit', topic: 'writing',
        can: [
          'W: Make a text cohesive with reference and connectors',
          'G: Use linking phrases of contrast, order and summary',
          'R: Track what words like dicho and este hecho refer to',
        ],
        new: { cohesion: 'G: Cohesion: reference and signpost phrases' },
        again: 'text-structure direct-objects demonstratives',
        words: `dicho=said, aforementioned:adj; a pesar de=despite:phrase; en primer lugar=firstly:phrase;
          en resumen=in short:phrase; por consiguiente=consequently:phrase;
          a diferencia de=unlike:phrase; cabe destacar=it is worth noting:phrase;
          respecto a=with regard to:phrase; en definitiva=ultimately:phrase; el hecho=fact;
          la mayoría=majority; el aspecto=aspect`,
        sound: 'Commas you can hear',
        listen: 'A lecture introduction with clear signposts',
        speak: 'Give a two-minute explanation using six signpost phrases',
        read: 'A dense paragraph, unpacked reference by reference',
        write: 'Repair an incoherent text, then write your own',
        real: 'Improve something you wrote earlier in this course',
      },
      {
        t: 'El ensayo | The essay', topic: 'writing',
        can: [
          'W: Write a short argumentative essay',
          'R: Assess the strength of an argument',
          'S: Defend the thesis of your essay',
        ],
        new: { 'argument-essay': 'C: Building an argued essay' },
        again: 'cohesion debate-moves subjunctive-impersonal',
        words: `el ensayo=essay; la desigualdad=inequality; la educación=education; el acceso=access;
          la sociedad=society; el beneficio=benefit; el desafío=challenge; contribuir=to contribute;
          fomentar=to encourage; la herramienta=tool; desempeñar un papel=to play a role:phrase;
          a largo plazo=in the long term:phrase`,
        sound: 'Abstract nouns: -dad, -ción, -eza',
        listen: 'Two students review each other’s essays',
        speak: 'Answer three objections to your thesis',
        read: 'A model essay on free university education',
        write: 'A 200-word essay with a counter-argument',
        real: 'Ask someone to challenge your argument, or challenge it yourself',
      },
      {
        t: 'El cuento | The short story', topic: 'writing',
        can: [
          'R: Read a literary short story for pleasure and meaning',
          'W: Write with atmosphere and voice',
          'S: Discuss a story and its symbols',
        ],
        new: { 'literary-style': 'C: Literary description and imagery' },
        again: 'past-narration imperfect-description past-progressive',
        words: `el cuento=short story; el narrador, la narradora=narrator; la trama=plot;
          el poema=poem; el verso=line of verse; la metáfora=metaphor; el símbolo=symbol;
          reflejar=to reflect; la soledad=loneliness; el olvido=forgetting, oblivion;
          la memoria=memory; susurrar=to whisper`,
        sound: 'Reading poetry: joining vowels across words',
        listen: 'An original short story read by its narrator',
        speak: 'Say what the story means to you and why',
        read: 'An original story about a lighthouse keeper',
        write: 'Continue the story or change its ending',
        real: 'Learn four lines of a Spanish poem by heart',
      },
      {
        t: 'Repaso: leer y escribir | Checkpoint: reading and writing', topic: 'writing',
        can: [
          'R: Read a demanding text and explain its argument',
          'W: Plan, draft and revise a text on your own',
          'G: Use cohesion devices accurately',
        ],
        again: 'text-structure cohesion argument-essay literary-style',
        sound: 'Reading your own writing aloud to find mistakes',
        listen: 'An author interview about drafts and doubts',
        speak: 'Present your essay in two minutes',
        read: 'An essay and a story that share a theme',
        write: 'A timed 220-word essay with a revision checklist',
        real: 'Publish or send one text you are proud of',
      },
    ],
  },
  {
    t: 'Con matices | With nuance',
    cefr: 'B1',
    days: [
      {
        t: 'Buenos días a todos | Good morning, everyone', topic: 'presenting',
        can: [
          'S: Give a structured five-minute presentation',
          'V: Describe charts and figures',
          'L: Follow a talk through its signposts',
        ],
        new: { signposting: 'C: Guiding an audience' },
        again: 'cohesion numbers-big formal-register',
        words: `la presentación=presentation; la diapositiva=slide; el público=audience, public;
          a continuación=next, below:phrase; para empezar=to begin with:phrase;
          en otras palabras=in other words:phrase; el gráfico=chart; la cifra=figure;
          resaltar=to highlight; captar la atención=to catch the attention:phrase;
          el discurso=speech; la voz=voice`,
        sound: 'Using your voice: pace, pause and emphasis',
        listen: 'A talk about sleep, with charts described aloud',
        speak: 'Prepare, record and improve a three-minute talk',
        read: 'Advice from a nervous public speaker',
        write: 'Write the opening and closing of your talk',
        real: 'Give your talk to someone, or to a camera',
      },
      {
        t: 'Hasta cierto punto | Up to a point', topic: 'opinions',
        can: [
          'S: Express a nuanced, qualified opinion',
          'G: Soften claims with hedging language',
          'R: Detect how sure a writer really is',
        ],
        new: { hedging: 'C: Hedging and nuance' },
        again: 'subjunctive-doubt conditional opinions',
        words: `hasta cierto punto=to a certain extent:phrase; en cierto modo=in a way:phrase;
          más bien=rather:phrase; aparentemente=apparently:adv; supuestamente=supposedly:adv;
          el matiz=nuance; matizar=to qualify; la tendencia=tendency; complejo=complex:adj;
          relativo=relative:adj; ambiguo=ambiguous:adj; a mi juicio=in my view:phrase`,
        sound: 'The hesitant, thoughtful tone of a careful answer',
        listen: 'A philosopher refuses to answer yes or no',
        speak: 'Give careful answers to ten blunt questions',
        read: 'An essay on whether travel really broadens the mind',
        write: 'Rewrite extreme claims as defensible ones',
        real: 'Qualify one strong opinion you hold',
      },
      {
        t: 'Con todo respeto | With all due respect', topic: 'debate',
        can: [
          'S: Disagree firmly without damaging the relationship',
          'G: Concede a point with aunque and por mucho que',
          'L: Follow a tense conversation to its resolution',
        ],
        new: { concession: 'G: Concession: aunque + subjunctive, por mucho que' },
        again: 'debate-moves subjunctive-emotion hedging',
        words: `el desacuerdo=disagreement; el malentendido=misunderstanding; ceder=to give way;
          el compromiso=commitment; llegar a un acuerdo=to reach an agreement:phrase;
          reconocer=to recognise, to admit; la crítica=criticism; ofender=to offend;
          con todo respeto=with all due respect:phrase; por mucho que=however much:phrase;
          la queja=complaint; razonable=reasonable:adj`,
        sound: 'Staying calm: lower pitch, slower pace',
        listen: 'Two business partners try to save their company',
        speak: 'Handle a complaint, a criticism and a misunderstanding',
        read: 'A mediator’s notes on a neighbours’ dispute',
        write: 'Write a message that repairs a misunderstanding',
        real: 'Think of a past argument and handle it better in Spanish',
      },
      {
        t: 'Lo que importa es… | What matters is…', topic: 'presenting',
        can: [
          'G: Emphasise with lo que… es, sí que and word order',
          'S: Persuade by stressing what matters',
          'R: Notice how speakers create emphasis',
        ],
        new: { emphasis: 'G: Emphasis and word order' },
        again: 'word-order signposting relative-clauses',
        words: `lo que pasa es que=the thing is that:phrase; sobre todo=above all:phrase;
          precisamente=precisely:adv; en absoluto=not at all:phrase; ni siquiera=not even:phrase;
          justamente=exactly:adv; de ninguna manera=no way:phrase; sin duda=without a doubt:phrase;
          realmente=really:adv; fundamental=fundamental:adj; clave=key, crucial:phrase;
          el énfasis=emphasis`,
        sound: 'Moving the main stress through a sentence',
        listen: 'Extracts from three persuasive speeches',
        speak: 'Give a one-minute speech that changes someone’s mind',
        read: 'A short speech, annotated for emphasis',
        write: 'Write a persuasive speech of 180 words',
        real: 'Persuade someone of something small, in Spanish',
      },
      {
        t: 'Repaso: decirlo bien | Checkpoint: saying it well', topic: 'presenting',
        can: [
          'S: Present, answer questions and handle disagreement',
          'L: Follow a panel discussion',
          'W: Write with precision and balance',
        ],
        again: 'signposting hedging concession emphasis',
        sound: 'Your own delivery, compared with your Day 111 recording',
        listen: 'A panel discussion on the future of work',
        speak: 'A three-minute talk followed by four hard questions',
        read: 'A balanced analysis of a divisive topic',
        write: 'A 200-word position statement',
        real: 'Show your talk to someone and ask for one criticism',
      },
    ],
  },
  {
    t: 'Vivir en español | Living in Spanish',
    cefr: 'B1',
    days: [
      {
        t: 'Tengo un problema | I have a problem', topic: 'simulation',
        can: [
          'S: Solve practical problems when things go wrong',
          'L: Cope when you do not understand everything',
          'R: Understand contracts, notices and forms',
        ],
        new: { 'repair-strategies': 'C: Clarifying, rephrasing and buying time' },
        again: 'formal-register emergencies double-pronouns',
        words: `la avería=breakdown, fault; el seguro=insurance; la multa=fine;
          reclamar=to complain, to claim; el reembolso=refund; el formulario=form;
          la denuncia=(police) report; la garantía=guarantee; el comprobante=proof of payment;
          quedarse sin=to run out of:phrase; la cola=queue; hacerse cargo=to take charge:phrase`,
        sound: 'Being understood when you are stressed',
        listen: 'A call centre, a wrong charge and three transfers',
        speak: 'Get a refund, report a fault and dispute a fine',
        read: 'An insurance policy in plain Spanish',
        write: 'A formal complaint that asks for a specific solution',
        real: 'Explain in Spanish a problem you solved recently',
      },
      {
        t: 'En urgencias | In the emergency room', topic: 'simulation',
        can: [
          'S: Describe symptoms and answer a doctor’s questions',
          'L: Follow medical advice',
          'V: Use the health vocabulary you would really need',
        ],
        new: { 'describing-symptoms': 'C: Describing symptoms and history' },
        again: 'gustar-verbs hace-ago commands',
        words: `el síntoma=symptom; la fiebre=fever; la tos=cough; la herida=wound; la alergia=allergy;
          el tratamiento=treatment; la pastilla=tablet, pill; mareado=dizzy:adj; la sangre=blood;
          empeorar=to get worse; las urgencias=emergency department; grave=serious:adj`,
        sound: 'Saying the important word first, clearly',
        listen: 'A consultation from waiting room to prescription',
        speak: 'Explain what is wrong to a nurse, a doctor and a pharmacist',
        read: 'A medicine leaflet',
        write: 'Write your medical history in simple, exact Spanish',
        real: 'Make a small card with your essential medical information in Spanish',
      },
      {
        t: 'Toda una vida | A whole life', topic: 'simulation',
        can: [
          'S: Tell your story at length, with past, present and future',
          'W: Write an autobiographical text',
          'L: Follow someone’s life story in detail',
        ],
        new: { 'extended-narration': 'C: Speaking at length' },
        again: 'past-narration pluperfect si-past emotional-change',
        words: `la trayectoria=path, career; el giro=turn, twist; superar=to overcome;
          fracasar=to fail; el fracaso=failure; la pasión=passion; inspirar=to inspire;
          valorar=to value; a lo largo de=throughout:phrase; hoy en día=nowadays:phrase;
          mirar atrás=to look back:phrase; el aprendizaje=learning`,
        sound: 'Keeping a listener with you for five minutes',
        listen: 'Lucía’s grandmother tells her whole story',
        speak: 'Five minutes about your life, without notes',
        read: 'An autobiographical essay about two languages',
        write: 'Your own story in 220 words',
        real: 'Interview someone about their life, in any language, and retell it in Spanish',
      },
      {
        t: 'Seguir aprendiendo | Keep learning', topic: 'simulation',
        can: [
          'S: Discuss your progress and set realistic goals',
          'W: Write a plan for the next six months',
          'G: Review the points your own results show as weakest',
        ],
        new: { 'learning-plan': 'C: Planning your own learning' },
        again: 'subjunctive-time extended-narration advice repair-strategies describing-symptoms',
        words: `perfeccionar=to perfect; la fluidez=fluency; el acento=accent;
          el hablante, la hablante=speaker; mantener=to maintain; el nivel=level; avanzar=to advance;
          la práctica=practice; la constancia=perseverance; soltarse=to loosen up, to let go;
          atreverse=to dare; por mi cuenta=on my own:phrase`,
        sound: 'Your Day 5, Day 60 and today’s recordings, side by side',
        listen: 'Four learners explain what worked after their course ended',
        speak: 'An honest conversation about what you can and cannot do yet',
        read: 'How people keep a language alive without living abroad',
        write: 'Your six-month plan, based on your own results',
        real: 'Choose your next book, podcast and conversation partner',
      },
      {
        t: 'Evaluación final | Final assessment', topic: 'simulation',
        can: [
          'L: Show what you understand at each level from A1 to B2',
          'R: Show what you can read at each level',
          'S: Record your speaking across familiar and abstract topics',
          'W: Write a practical text and an opinion text',
          'G: Show which structures you control',
        ],
        again: `present-all-persons ser-vs-estar preterite-vs-imperfect direct-objects double-pronouns por-para
          conditional subjunctive-wishes subjunctive-doubt subjunctive-time si-hypothetical reported-speech learning-plan`,
        sound: 'A read-aloud passage covering every sound in the course',
        listen: 'Eight recordings that rise from A1 to B2',
        speak: 'Four tasks: introduce, narrate, advise and argue',
        read: 'Eight texts that rise from A1 to B2',
        write: 'A formal email and a 200-word opinion text',
        real: 'Read your results, then choose one thing to do tomorrow',
      },
    ],
  },
];
