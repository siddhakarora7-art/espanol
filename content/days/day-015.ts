import type { DayLesson } from '../../src/content/schema.ts';
import { as, b, choice, fix, gap, hear, match, order, say, tf, toEn, toEs } from '../author.ts';

export const lesson: DayLesson = {
  day: 15,
  welcome:
    'Third checkpoint, and three quarters of the way through Phase 1. You can now describe people, places and things. Today you use all of it to solve two small puzzles, then check how well it has settled.',
  vocabulary: {
    items: [],
    practice: [
      match('v1', 'Match each word with its meaning.', [['la cocina', 'kitchen'], ['la llave', 'key'], ['la ropa', 'clothes'], ['el dinero', 'money'], ['la hermana', 'sister'], ['la calle', 'street']], 'All from Days 11 to 14.'),
      match('v2', 'Match each word to its opposite.', [['grande', 'pequeño'], ['alto', 'bajo'], ['nuevo', 'viejo'], ['aquí', 'allí'], ['mucho', 'poco']], 'Opposites come back fastest as pairs.'),
      choice('v3', 'Which one would you find in un cuarto?', 'una cama', ['una calle', 'un carro', 'un jardín'], 'cuarto is a bedroom here.'),
      choice('v4', 'What do you hear?', 'the watch', ['the phone', 'the bag', 'the shirt'], 'reloj ends in a breathy j.', { audio: 'el reloj negro' }),
      toEs('v5', 'a friendly man and an intelligent woman', ['un hombre simpático y una mujer inteligente'], 'simpático matches hombre. inteligente does not change for gender.', { concepts: ['adjective-agreement'] }),
    ],
  },
  grammar: {
    title: 'Building a full description',
    explanation: [
      'A good description in Spanish follows a steady order: which one, how many, what, what like, whose. Estas dos camisas blancas de Carmen: "these two white shirts of Carmen’s". Every word that can match the noun does.',
      'Use hay to put things into the scene, ser to say what they are like, and tener to say what someone or something has. A room can have things as well: La sala tiene dos ventanas.',
      'When you check your own writing, find each noun and look at the words around it. Do they share its gender and number? This one habit removes most beginner mistakes.',
    ],
    rules: [
      'Pointing word, number, noun, description, owner.',
      'hay introduces, ser describes, tener lists what belongs.',
      'muy before descriptions. mucho before things.',
      'de + el = del.',
      'este is here, ese is there, aquel is far away.',
    ],
    tables: [{
      caption: 'One noun, five words that agree with it',
      head: ['English', 'Spanish'],
      rows: [['this white shirt', 'esta camisa blanca'], ['these white shirts', 'estas camisas blancas'], ['that old car', 'ese carro viejo'], ['those old cars', 'esos carros viejos'], ['many good ideas', 'muchas buenas ideas']],
    }],
    examples: [
      b('Esta casa tiene muchas ventanas pequeñas. | This house has many small windows.'),
      b('Aquel hombre alto es el hermano de Diego. | That tall man over there is Diego’s brother.'),
      b('Hay una bolsa negra en la cama del cuarto. | There is a black bag on the bed in the bedroom.'),
      b('Tenemos poco dinero, pero muy buenos amigos. | We have little money, but very good friends.'),
    ],
    mistakes: [
      { wrong: 'Las hermanas de Ana son muy alta.', right: 'Las hermanas de Ana son muy altas.', why: 'The description must reach all the way back to hermanas.' },
      { wrong: 'Hay muy sillas en la sala.', right: 'Hay muchas sillas en la sala.', why: 'sillas is a thing, so use muchas.' },
    ],
    practice: [
      gap('g1', '___ zapatos negros son de Pablo.', 'Those black shoes are Pablo’s.', 'Esos', 'Masculine plural, near the listener.', { concepts: ['demonstratives'], hint: 'ese' }),
      gap('g2', 'La lámpara ___ cuarto es nueva.', 'The bedroom lamp is new.', 'del', 'de + el = del.', { concepts: ['de-possession'] }),
      gap('g3', 'Nosotras ___ una casa con jardín.', 'We have a house with a garden.', 'tenemos', 'nosotras goes with tenemos.', { concepts: ['tener-possession'], verb: { inf: 'tener', tense: 'present', person: 'nosotros' } }),
      fix('g4', 'Hay una azul bicicleta en la calle.', 'There is a blue bicycle in the street.', ['Hay una bicicleta azul en la calle.', 'En la calle hay una bicicleta azul.'], 'Colours follow the noun.', { concepts: ['adjective-position', 'hay'] }),
      gap('g5', 'Los niños son ___ divertidos.', 'The children are very funny.', 'muy', 'A description takes muy.', { concepts: ['muy-mucho'] }),
      order('g6', 'These small keys are Rosa’s.', 'Estas llaves pequeñas son de Rosa.', 'Pointing word, noun, description, verb, owner.', { concepts: ['demonstratives', 'adjective-position', 'de-possession'] }),
    ],
  },
  listening: {
    title: 'Carmen moves house',
    setting: 'Carmen needs an apartment and someone to share it with. First Lucía describes two apartments. Then Mateo describes two people. Work out what Carmen chooses.',
    cast: { Lucía: 'mx-b', Carmen: 'es-f', Mateo: 'mx-a' },
    lines: [
      say('Lucía: Carmen, tengo dos apartamentos para ti. Este, en la calle Colima, es grande. | Carmen, I have two apartments for you. This one, on Colima Street, is big.'),
      say('Carmen: ¿Cuántos cuartos tiene? | How many bedrooms does it have?'),
      say('Lucía: Tres. Pero la cocina es muy vieja y no hay ventanas en el baño. | Three. But the kitchen is very old and there are no windows in the bathroom.'),
      say('Carmen: ¿Y el otro? | And the other one?'),
      say('Lucía: El otro es pequeño. Tiene dos cuartos, una cocina nueva y mucha luz. | The other one is small. It has two bedrooms, a new kitchen and a lot of light.'),
      say('Carmen: ¡Ese! Tengo pocas cosas. | That one! I have few things.'),
      say('Mateo: Carmen, para el otro cuarto hay dos personas: Ana y Valeria. | Carmen, for the other bedroom there are two people: Ana and Valeria.'),
      say('Carmen: ¿Cómo es Ana? | What is Ana like?'),
      say('Mateo: Es joven y muy simpática. Tiene tres perros. | She is young and very friendly. She has three dogs.'),
      say('Carmen: ¿Tres perros en un apartamento pequeño? No, gracias. ¿Y Valeria? | Three dogs in a small apartment? No, thank you. And Valeria?'),
      say('Mateo: Valeria es argentina. Es inteligente y divertida, y tiene un gato viejo. | Valeria is Argentinian. She is intelligent and fun, and she has an old cat.'),
      say('Carmen: ¡Un gato, muy bien! Gracias, Mateo. | One cat, very good! Thank you, Mateo.'),
    ],
    glosses: { para: 'for', ti: 'you', pero: 'but', luz: 'light' },
    questions: [
      choice('l1', 'Which apartment does Carmen choose?', 'the small one with two bedrooms', ['the big one with three bedrooms', 'neither'], '¡Ese! Tengo pocas cosas.', { concepts: ['demonstratives'] }),
      choice('l2', 'What is wrong with the big apartment?', 'The kitchen is old.', ['It is too expensive.', 'It has no bathroom.'], 'la cocina es muy vieja.', { concepts: ['adjective-agreement'] }),
      choice('l3', 'Why does Carmen not choose Ana?', 'She has three dogs.', ['She is not friendly.', 'She is too young.'], '¿Tres perros en un apartamento pequeño?', { concepts: ['tener-possession'] }),
      choice('l4', 'What pet will live with Carmen?', 'an old cat', ['a young cat', 'an old dog'], 'tiene un gato viejo.', { concepts: ['adjective-position'] }),
      hear('l5', 'Tiene muchas ventanas pequeñas.', 'It has many small windows.', 'Three words in a row end in -as.', { concepts: ['muy-mucho', 'adjective-agreement'] }),
    ],
  },
  speaking: {
    focus: {
      title: 'Putting the sounds together',
      explanation: [
        'Each sentence below mixes sounds you have practised one at a time: soft b, hard and soft g, c in both its forms, and qu. Say each sentence slowly, then again at normal speed.',
        'Aim for steady rhythm. Spanish gives each syllable about the same length, unlike English, which stretches some and squashes others.',
      ],
    },
    drills: [
      { es: 'Aquí hay cinco botellas blancas.', en: 'There are five white bottles here.', tip: 'qu, c, soft b, firm b.' },
      { es: 'El vaso de agua es de Gabriela.', en: 'The glass of water is Gabriela’s.', tip: 'Soft g, then a firm one.' },
      { es: 'La cocina de Carmen es pequeña.', en: 'Carmen’s kitchen is small.' },
      { es: 'Este joven tiene un gato negro.', en: 'This young man has a black cat.' },
      { es: 'Los niños de Diego son muy divertidos.', en: 'Diego’s children are very funny.', tip: 'Count the soft d sounds.' },
      { es: 'Aquella casa vieja tiene un jardín bonito.', en: 'That old house has a pretty garden.' },
    ],
    respond: [
      { prompt: 'Look at any photo or out of a window and describe it for one minute. Do not stop. If you run out, say Hay… and name something new.', model: b('Hay una calle grande. Hay muchos carros y dos bicicletas. Aquel carro rojo es muy viejo. Hay una mujer alta con un perro pequeño. La casa blanca tiene muchas ventanas. | There is a big street. There are many cars and two bicycles. That red car over there is very old. There is a tall woman with a small dog. The white house has many windows.') },
      { prompt: 'Describe the person you live with, or a neighbour, in four sentences.', model: b('Se llama Tom. Es alto y muy simpático. Tiene muchos libros y una bicicleta roja. Es un buen amigo. | His name is Tom. He is tall and very friendly. He has many books and a red bicycle. He is a good friend.') },
    ],
    selfCheck: ['I spoke for a full minute, even if some sentences were simple.', 'My endings matched their nouns most of the time.', 'I gave each syllable its own beat.'],
  },
  reading: {
    title: 'The house on Lake Street',
    kind: 'A description',
    paragraphs: [
      b('La casa de los Castillo es muy grande y un poco vieja. Es blanca, con una puerta verde y muchas ventanas. En el jardín hay una mesa larga y ocho sillas. | The Castillo family’s house is very big and a little old. It is white, with a green door and many windows. In the garden there is a long table and eight chairs.'),
      b('Ramón Castillo y Beatriz tienen tres hijos. Marta, la hija, es alta y muy inteligente. Tiene diecinueve años y muchos libros en el cuarto. | Ramón Castillo and Beatriz have three children. Marta, the daughter, is tall and very intelligent. She is nineteen and has many books in her bedroom.'),
      b('Los otros dos son Hugo y Pedro. Tienen once años y son muy divertidos. Tienen un cuarto pequeño con dos camas y mucha ropa en el piso. | The other two are Hugo and Pedro. They are eleven and very funny. They have a small bedroom with two beds and a lot of clothes on the floor.'),
      b('También hay un perro. Este perro no es de los niños ni de Marta: es de la casa, y es muy viejo. | There is also a dog. This dog does not belong to the boys or to Marta: he belongs to the house, and he is very old.'),
    ],
    glosses: { larga: 'long', ni: 'nor' },
    questions: [
      choice('r1', 'What colour is the door?', 'green', ['white', 'black', 'red'], 'una puerta verde.', { concepts: ['adjective-position'] }),
      choice('r2', 'What can you guess about Hugo and Pedro?', 'They are twins.', ['They are adults.', 'They live in different rooms.'], 'They are both eleven: Tienen once años.', { concepts: ['tener-age'] }),
      choice('r3', 'What is on the floor of the boys’ room?', 'clothes', ['books', 'beds', 'chairs'], 'mucha ropa en el piso.', { concepts: ['muy-mucho'] }),
      tf('r4', 'The dog is Marta’s.', false, 'no es de los niños ni de Marta.', { concepts: ['de-possession', 'demonstratives'] }),
    ],
  },
  writing: {
    practice: [
      fix('w1', 'Los hijos de el señor son simpático.', 'The man’s children are friendly.', 'Los hijos del señor son simpáticos.', 'Two repairs: del, and the plural description.', { concepts: ['de-possession', 'adjective-agreement'] }),
      toEs('w2', 'This apartment has a lot of windows.', ['Este apartamento tiene muchas ventanas.'], 'este for apartamento, muchas for ventanas.', { concepts: ['demonstratives', 'muy-mucho', 'tener-possession'] }),
      gap('w3', 'Es una mesa ___.', 'It is a small table.', 'pequeña', 'mesa is feminine.', { concepts: ['adjective-agreement', 'adjective-position'], hint: 'pequeño' }),
      order('w4', 'There are many red cars in the street.', ['Hay muchos carros rojos en la calle.', 'En la calle hay muchos carros rojos.'], 'Amount before the noun, colour after it.', { concepts: ['hay', 'muy-mucho', 'adjective-position'] }),
    ],
    task: {
      prompt: 'Write eight sentences about your home and who lives there. Describe two rooms, one object and at least one person or pet.',
      minWords: 40,
      checklist: ['Eight sentences.', 'At least one hay, one tiene and one es.', 'One este, ese or aquel.', 'I checked the words around every noun.', 'Descriptions come after their nouns.'],
      model: b('La casa es pequeña y bonita. Tiene dos cuartos y una sala. La cocina es verde y muy vieja. En la sala hay una lámpara blanca. Esta lámpara es de una amiga. Aquí somos dos personas: Emma y yo. Emma es alta y muy divertida. También tenemos un gato negro. | The house is small and pretty. It has two bedrooms and a living room. The kitchen is green and very old. In the living room there is a white lamp. This lamp is a friend’s. There are two of us here: Emma and I. Emma is tall and a lot of fun. We also have a black cat.'),
    },
  },
  quiz: [
    ...as('vocabulary', [
      match('q1', 'Match each word with its meaning.', [['el piso', 'floor'], ['la bolsa', 'bag'], ['el hijo', 'son'], ['la cama', 'bed'], ['el cuarto', 'bedroom']], 'piso means "apartment" in Spain.', { concepts: ['gender'] }),
      choice('q2', 'Which word describes someone you enjoy being with?', 'simpático', ['viejo', 'bajo', 'malo'], 'simpático means friendly, likeable.', { concepts: ['adjective-agreement'] }),
      choice('q3', 'What is "el celular" in Spain?', 'el móvil', ['el ordenador', 'el reloj', 'el coche'], 'Latin America says celular, and Spain says móvil.', { concepts: ['gender'] }),
      toEn('q4', '¡Qué buena idea!', ['What a good idea!', 'What a great idea!', 'Good idea!', 'Great idea!'], 'qué plus a noun makes an exclamation.', { concepts: ['adjective-position'] }),
    ]),
    ...as('grammar', [
      gap('q5', 'Las camisas son ___.', 'The shirts are red.', 'rojas', 'Feminine plural.', { concepts: ['adjective-agreement'], hint: 'rojo' }),
      choice('q6', 'Which one is right?', 'un perro negro', ['un negro perro', 'un perro negra', 'uno perro negro'], 'Noun first, and both words masculine.', { concepts: ['adjective-position'] }),
      gap('q7', '___ computadora de aquí es nueva.', 'This computer here is new.', 'Esta', 'Near and feminine.', { concepts: ['demonstratives'] }),
      gap('q8', 'Ramón y Beatriz ___ tres hijos.', 'Ramón and Beatriz have three children.', 'tienen', 'Two people: tienen.', { concepts: ['tener-possession'], verb: { inf: 'tener', tense: 'present', person: 'ellos' } }),
      choice('q9', 'Tengo ___ tiempo hoy.', 'mucho', ['muy', 'mucha', 'muchos'], 'tiempo is a thing: masculine, and one.', { concepts: ['muy-mucho'] }),
      gap('q10', 'Las ventanas ___ baño son pequeñas.', 'The bathroom windows are small.', 'del', 'de + el baño.', { concepts: ['de-possession'] }),
      fix('q11', 'Hay la llave en la mesa.', 'There is a key on the table.', ['Hay una llave en la mesa.', 'En la mesa hay una llave.'], 'hay takes una.', { concepts: ['hay'] }),
    ]),
    ...as('listening', [
      choice('q12', 'What is the speaker looking for?', 'a small black bag', ['a big black bag', 'a small white bag'], 'pequeña, negra.', { audio: 'Perdón, ¿hay una bolsa negra aquí? Es pequeña.', concepts: ['adjective-agreement'] }),
      choice('q13', 'Who is tall?', 'Hugo’s sister', ['Hugo', 'Hugo’s brother'], 'La hermana de Hugo es alta.', { audio: 'La hermana de Hugo es alta. Hugo es bajo.', concepts: ['de-possession'] }),
      choice('q14', 'What does the apartment have?', 'two bathrooms and a garden', ['two bedrooms and a garden', 'two bathrooms and no garden'], 'dos baños y un jardín.', { audio: 'Este apartamento tiene dos baños y un jardín.', concepts: ['tener-possession'] }),
      choice('q15', 'Where is the car?', 'far away', ['right here', 'It is lost.'], 'aquel is for things far from both people.', { audio: 'Aquel carro verde es de Rosa.', concepts: ['demonstratives'] }),
      hear('q16', 'Tenemos muy pocas sillas.', 'We have very few chairs.', 'muy can also strengthen poco.', { concepts: ['muy-mucho'] }),
    ]),
    ...as('reading', [
      choice('q17', 'Why does the writer want a different home?', 'It is too small for them.', ['It is too old.', 'It has no kitchen.'], 'Four people and one bedroom.', { passage: 'El apartamento es nuevo y bonito. Somos cuatro personas y hay un cuarto.', concepts: ['hay'] }),
      choice('q18', 'Which person is Julia?', 'the short woman with the red bag', ['the tall woman with the red bag', 'the short woman with the blue bag'], 'baja, bolsa roja.', { passage: 'Julia es baja y joven. Tiene una bolsa roja. La mujer alta es Marta.', concepts: ['adjective-agreement'] }),
      tf('q19', 'The writer has free time.', false, 'poco tiempo.', { passage: 'Tengo dos hijos, tres perros y una casa grande. ¡Tengo muy poco tiempo!', concepts: ['muy-mucho'] }),
    ]),
    ...as('writing', [
      toEs('q20', 'That man has a new car.', ['Ese hombre tiene un carro nuevo.', 'Aquel hombre tiene un carro nuevo.', 'Ese hombre tiene un coche nuevo.', 'Aquel hombre tiene un coche nuevo.'], 'carro first, then nuevo.', { concepts: ['demonstratives', 'adjective-position'] }),
      toEs('q21', 'Lucía’s friends are very friendly.', ['Los amigos de Lucía son muy simpáticos.', 'Las amigas de Lucía son muy simpáticas.'], 'The friends of Lucía. simpáticos matches amigos.', { concepts: ['de-possession', 'adjective-agreement', 'muy-mucho'] }),
      toEs('q22', 'There are many books in the living room.', ['Hay muchos libros en la sala.', 'En la sala hay muchos libros.'], 'muchos matches libros.', { concepts: ['hay', 'muy-mucho'] }),
      order('q23', 'We have a white house with a big garden.', 'Tenemos una casa blanca con un jardín grande.', 'Each description follows its own noun.', { concepts: ['tener-possession', 'adjective-position'] }),
    ]),
  ],
  realLife: {
    task: 'Describe your favourite room to someone. If nobody is around, record it on your phone and send it to yourself.',
    phrases: [b('Es un cuarto muy bonito. | It is a very nice room.'), b('Tiene mucha luz. | It has a lot of light.'), b('En la mesa hay… | On the table there is…')],
  },
};
