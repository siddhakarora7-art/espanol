import { talk } from '../../src/world/talk.ts';

export const meeting = talk({
  id: 'meeting', title: 'Mucho gusto | Meeting someone', day: 5, cast: { 'Sofía': 'mx-b', 'Señor Vidal': 'es-a' }, you: 'mx-a',
  setting: 'The first morning of a course in Mexico City. The seat next to Sofía is free. In this conversation your name is Alex.',
  goal: 'Introduce yourself to Sofía, and be ready when someone more important walks in.',
  ability: 'Introduced yourself to a classmate and to a director',
  glosses: 'cuál=which, what; tu=your; ah=oh; estudiante=student; escuela=school; mira=look; director=head of the school; después=then, after; está bien=that’s fine; com=com; India=India; clase=class; acento=accent',
}, `
@start
¡Hola! ¿Cómo estás? | Hi! How are you?
> Muy bien, gracias. ¿Y tú? | Very well, thank you. And you? => name +p // Asking back is what keeps a conversation going.
> Bien. | Fine. => name // Correct, but it stops there. Add “¿Y tú?” and Sofía has something to answer.
> Buenas noches. | Good evening. => morning -c // It’s nine in the morning. “Buenas noches” is for after dark.
@morning
¿Buenas noches? ¡Buenos días! | Good evening? Good morning!
> ¡Perdón! Buenos días. | Sorry! Good morning. => name +p // A quick “perdón” and another try. Nobody minds a slip you put right.
> Buenos días, buenas tardes, buenas noches. | Good morning, good afternoon, good evening. => name // Sofía laughs. When you’re unsure of the hour, “hola” always works.
@name
Bien, gracias. Me llamo Sofía. ¿Y tú, cómo te llamas? | Fine, thanks. My name’s Sofía. And what’s your name?
> Me llamo Alex. Mucho gusto. | My name’s Alex. Nice to meet you. => glad +p +c // Your name, then “mucho gusto”: the complete introduction.
> Alex. | Alex. => glad // People do answer with just a name. “Mucho gusto” after it is warmer.
> ¿Sofía? ¿Cómo se escribe? | Sofía? How do you spell it? => spell +c // Worth asking. It also buys you time to think.
@spell
Ese, o, efe, i, a. Sofía. ¿Y tú? | S, o, f, i, a. Sofía. And you?
> Me llamo Alex. Mucho gusto. | My name’s Alex. Nice to meet you. => glad +p // Name first, then “mucho gusto”.
> Alex, con equis. | Alex, with an x. => glad +c // Saying the tricky letter helps her write it down.
@glad
Igualmente. ¿De dónde eres? | Likewise. Where are you from?
> Soy de Canadá. ¿Y tú? | I’m from Canada. And you? => oaxaca +p // “Soy de…” works for a country or a city.
> Soy de la India. ¿Y tú? | I’m from India. And you? => oaxaca +p // A few countries take an article: la India, el Perú.
> Soy de Inglaterra. ¿Y tú? | I’m from England. And you? => oaxaca +p // “Soy de…” works for a country or a city.
> No entiendo. Otra vez, por favor. | I don’t understand. Once more, please. => again +c // Far better than guessing. People will always say it again.
@again
¿De dónde eres? ¿De qué país? | Where are you from? Which country?
> Soy de Canadá. ¿Y tú? | I’m from Canada. And you? => oaxaca +p // You asked, you understood, you answered.
> Soy de la India. ¿Y tú? | I’m from India. And you? => oaxaca +p // You asked, you understood, you answered.
> Soy de Inglaterra. ¿Y tú? | I’m from England. And you? => oaxaca +p // You asked, you understood, you answered.
@oaxaca
Soy mexicana, de Oaxaca. ¿Tú también eres estudiante? | I’m Mexican, from Oaxaca. Are you a student too?
> Sí, también soy estudiante. | Yes, I’m a student too. => look +c // “También” sits just before what you share.
> Sí. | Yes. => look // True, and rather short. Repeating the verb gives you practice and sounds friendlier.
> ¿Oaxaca? ¿Cómo se escribe? | Oaxaca? How do you spell it? => hard +c // A good one to ask about: the x sounds like the h in “ham”.
@hard
O, a, equis, a, ce, a. Oaxaca. ¿Eres estudiante? | O, a, x, a, c, a. Oaxaca. Are you a student?
> Gracias. Sí, soy estudiante. | Thank you. Yes, I’m a student. => look +p // Thanks first, then the answer.
> Sí. | Yes. => look // True, and rather short.
@look
¡Mira! El señor Vidal, el director de la escuela. | Look! Mr Vidal, the head of the school.
~ vidal
@vidal Señor Vidal
Buenos días. ¿Cómo se llama usted? | Good morning. What’s your name?
> Buenos días, señor. Me llamo Alex. ¿Cómo está usted? | Good morning, sir. My name’s Alex. How are you? => warm +p // He said “usted”, so you do too.
> Me llamo Alex. | My name’s Alex. => cool // Correct. A “buenos días, señor” first would suit the moment.
> Hola. ¿Y tú, cómo te llamas? | Hi. And what’s your name? => tu -p // “Tú” is for friends and people your age. He said “usted”, which is your cue to say it back.
@tu Señor Vidal
Soy el director. Vidal, con uve. | I’m the head of the school. Vidal, with a v.
> Perdón, señor Vidal. Mucho gusto. | I’m sorry, Mr Vidal. Nice to meet you. => warm +p // Neatly rescued: “perdón”, the title and the surname.
> Gracias. Adiós. | Thank you. Goodbye. => cool -p // A little abrupt, and it ends the conversation for him.
@warm Señor Vidal
Muy bien, gracias. Mucho gusto, Alex. | Very well, thank you. Nice to meet you, Alex.
~ mail
@cool Señor Vidal
Bien. Hasta luego. | Good. See you later.
~ mail
@mail
Alex, ¿cuál es tu correo electrónico? | Alex, what’s your email address?
> Es alex, arroba, correo, punto, com. | It’s alex, at, correo, dot, com. => last +c // “Arroba” is @ and “punto” is the dot.
> Más despacio, por favor. | More slowly, please. => slow +c // Three words that rescue any conversation.
> No. | No. => no -p // A bare “no” sounds hard. “Hoy no, perdón” would soften it.
@slow
Tu correo. Alex, arroba… ¿y después? | Your email. Alex, at… and then?
> Correo, punto, com. | Correo, dot, com. => last +c // You heard where she’d stopped, and carried on from there.
> No entiendo. Perdón. | I don’t understand. Sorry. => last +p // Honest and polite. She’ll ask again tomorrow.
@no
Ah. Está bien. | Oh. That’s fine.
> Perdón, Sofía. Es alex, arroba, correo, punto, com. | Sorry, Sofía. It’s alex, at, correo, dot, com. => last +p +c // It’s never too late to be friendlier.
> Adiós. | Goodbye. => last -p // That closes the door on a possible friend.
@last
Gracias, Alex. | Thank you, Alex.
~ p>=4:friend; p<1:cold; known
=friend great: Someone to sit with
¡Mucho gusto, Alex! ¡Hasta luego! | So nice to meet you, Alex! See you later!
// Sofía keeps the seat beside her for you tomorrow, and Mr Vidal remembers your name.
=known fine: A good start
Hasta luego, Alex. | See you later, Alex.
// You both know each other’s names. Asking her more questions would have made it a friendship sooner.
=cold rough: Names, and not much else
Bien. Adiós. | Right. Goodbye.
// Everyone understood you, but the short answers felt cold. “Gracias”, “perdón” and “¿y tú?” change everything.
`);
