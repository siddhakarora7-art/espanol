import { talk } from '../../src/world/talk.ts';

export const coffee = talk({
  id: 'coffee', title: 'Un café, por favor | Ordering coffee', day: 10, cast: { Rosa: 'mx-b' }, you: 'mx-a',
  setting: 'Café Luna, Mexico City, a little after nine. Rosa is behind the counter.',
  goal: 'Order something to drink, decide about breakfast, and check the bill before you pay.',
  ability: 'Ordered at a café and checked the bill',
  glosses: 'sin=without; para=for; todo=all, everything; muchas=many; su=your, formal; cambio=change; que le vaya bien=have a good day; va a tomar=are you going to have; té=tea; jugo=juice; leche=milk; azúcar=sugar; aquí=here; llevar=take away; algo=something; pan dulce=sweet bread, a Mexican breakfast pastry; pesos=pesos; peso=peso; billete=banknote; doscientos=two hundred; tiene=you have; primera=first; claro=of course; entonces=so, then; ay=oh; treinta=thirty; cincuenta=fifty; setenta=seventy; noventa=ninety; cien=a hundred; dulce=sweet; otro=another',
}, `
@start
¡Buenos días! ¿Qué va a tomar? | Good morning! What will you have?
> Buenos días. Un café, por favor. | Good morning. A coffee, please. => milk +p // Greeting first. In most of Latin America, ordering without a “buenos días” feels abrupt.
> Un café. | A coffee. => milk // She’ll bring it. “Por favor” costs nothing.
> Buenos días. ¿Qué hay? | Good morning. What is there? => menu +c // “Hay” means both “there is” and “there are”, so it covers the whole menu.
@menu
Hay café, té, jugo y agua. Y hay pan. | There’s coffee, tea, juice and water. And there’s bread.
> Un café, por favor. | A coffee, please. => milk +p // Simple and polite.
> Un té, por favor. | A tea, please. => sugar +p // Simple and polite.
> ¿Café o té? | Coffee or tea? => pick -c // That asks Rosa to choose for you. She will.
@pick
¡Café! Es el Café Luna. | Coffee! This is Café Luna.
~ milk
@sugar
Un té. ¿Con azúcar? | One tea. With sugar?
> Sin azúcar, gracias. | Without sugar, thank you. => where +p // “Con” is with, “sin” is without: two small words that answer half of all café questions.
> Con azúcar, por favor. | With sugar, please. => where +p // “Con” is with, “sin” is without.
@milk
Un café. ¿Con leche? | One coffee. With milk?
> Con leche, por favor. | With milk, please. => where +p // “Con” is with, “sin” is without.
> No, gracias. Sin leche. | No, thank you. Without milk. => where +p +c // Refused politely, and perfectly clear.
> No. | No. => where -p // “No, gracias” is only one word longer, and much kinder.
@where
¿Para aquí o para llevar? | For here or to take away?
> Para aquí, por favor. | For here, please. => food +p // You’ll get a real cup.
> Para llevar, por favor. | To take away, please. => food +p // “Para llevar” also works on restaurant signs.
> Perdón, no entiendo. | Sorry, I don’t understand. => explain +c // You’ll hear this question in every café, so it’s worth having it explained.
@explain
¿Aquí, en una taza? ¿O para llevar, en un vaso? | Here, in a cup? Or to take away, in a paper cup?
> En una taza, por favor. | In a cup, please. => food +c // You used her own words to answer. It’s the best trick there is.
> Para llevar, por favor. | To take away, please. => food +c // You used her own words to answer. It’s the best trick there is.
@food
Muy bien. Hoy hay pan dulce. ¿Algo más? | Very good. There’s sweet bread today. Anything else?
> Sí, un pan dulce, por favor. | Yes, one sweet bread, please. => two +p // A fine breakfast.
> No, gracias. Es todo. | No, thank you. That’s all. => fifty +p // “Es todo” tells her she can work out the bill.
> ¿Cuántos hay? | How many are there? => count +c // “Cuántos”, because “panes” is masculine and plural.
@count
Hay seis. ¿Cuántos, entonces? | There are six. So how many?
> Uno, por favor. | One, please. => two +p // “Uno” on its own, “un” before a noun: un pan.
> ¡Seis, por favor! | Six, please! => six +p // Everyone in class will thank you.
@six
¡Seis! Muy bien. Son doscientos pesos. | Six! Very good. That’s two hundred pesos.
> Aquí tiene. Muchas gracias. | Here you are. Thank you very much. => first +p // “Aquí tiene” goes with handing something over.
> ¿Doscientos? ¿Otra vez, por favor? | Two hundred? Once more, please? => again +c // Always repeat a number you aren’t sure of.
@again
Sí: seis panes y un café. Doscientos. | Yes: six breads and a coffee. Two hundred.
> Aquí tiene. Gracias. | Here you are. Thank you. => first +p // “Aquí tiene” goes with handing something over.
@fifty
Claro. Son cincuenta pesos. | Of course. That’s fifty pesos.
> Aquí tiene. Gracias. | Here you are. Thank you. => first +p // “Aquí tiene” goes with handing something over.
> Tengo un billete de cien. | I have a hundred-peso note. => change +c // Useful to say before you hand it over.
@two
Entonces, un café y dos panes. Son noventa pesos. | So, one coffee and two breads. That’s ninety pesos.
> Perdón, es un pan, no dos. | Sorry, it’s one bread, not two. => fixed +p +c // You listened to the number and put it right kindly. That’s real comprehension.
> ¡No, no, no! | No, no, no! => fixed -p // She sees that something’s wrong, but not what, and not from a friendly face.
> Aquí tiene. Gracias. | Here you are. Thank you. => first +p #paid // Very polite, but listen again: she said “dos panes”.
@fixed
¡Ay, perdón! Un pan. Son setenta pesos. | Oh, I’m sorry! One bread. That’s seventy pesos.
> Aquí tiene. Muchas gracias. | Here you are. Thank you very much. => first +p // All settled.
> Tengo un billete de cien. | I have a hundred-peso note. => change +c // Useful to say before you hand it over.
@change
Claro. Y su cambio. Gracias. | Of course. And your change. Thank you.
~ first
@first
¿Es su primera vez aquí? | Is it your first time here?
> Sí, señora. ¿Y usted es Rosa? | Yes, ma’am. And you’re Rosa? => rosa +p // She uses “usted” with customers, so you use it back.
> Sí. | Yes. => bye // It’s true. She’d have enjoyed a question in return.
> Perdón, ¿qué hora es? | Excuse me, what time is it? => time +c // “Perdón” is also how you get someone’s attention.
@rosa
Sí, soy Rosa. Mucho gusto. | Yes, I’m Rosa. Nice to meet you.
> Igualmente. ¡Hasta mañana! | Likewise. See you tomorrow! => bye +p // “Hasta mañana” promises you’ll be back.
> Adiós. | Goodbye. => bye // Fine, though “hasta luego” is what people usually say when they’ll meet again.
@time
Son las nueve y media. | It’s half past nine.
> ¡Tengo clase a las diez! Gracias, hasta luego. | I have a class at ten! Thank you, see you later. => bye +p // “Son las…” for now, “a las…” for when something starts.
> Gracias. | Thank you. => bye +p // Short and right.
@bye
¡Que le vaya bien! | Have a good day!
~ #paid:over; p<2:cold; p>=6:regular; done
=regular great: A regular already
Hasta mañana. ¡Aquí tiene su café! | See you tomorrow. Here’s your coffee!
// Rosa starts making your coffee tomorrow when she sees you at the door.
=done fine: Coffee in hand
Gracias. Hasta luego. | Thank you. See you later.
// You got what you wanted and paid the right amount. More of the small courtesies would have made it a chat.
=over fine: An expensive breakfast
Gracias. ¡Hasta luego! | Thank you. See you later!
// Rosa liked you, but you paid for two breads and ate one. Numbers and plurals are worth a second listen: “dos panes”.
=cold rough: Served, without a smile
Aquí tiene. | Here you are.
// The coffee is good. The answers were short enough to sound rude in Spanish, even though nothing was wrong with the words.
`);
