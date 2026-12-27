import { talk } from '../../src/world/talk.ts';

export const market = talk({
  id: 'market', title: 'En el mercado | Shopping at the market', day: 15, cast: { 'Don Julián': 'mx-a' }, you: 'mx-b',
  setting: 'A fruit and vegetable stall in a Mexico City market. Rosa is making guacamole for tonight, and has sent you with a list: four avocados and a kilo of tomatoes.',
  goal: 'Bring back what Rosa needs, ready to use tonight.',
  ability: 'Did the shopping at a market stall',
  glosses: 'para=for; mire=look, formal; suave=soft; ah=oh; pásele=come in, a stallholder’s call; va a llevar=are you going to take; aguacate=avocado; aguacates=avocados; mamey=a sweet orange-red fruit; fruta=fruit; mexicana=Mexican; jitomate=red tomato; jitomates=red tomatoes; tomate=tomato; kilo=kilo; algo=something; pesos=pesos; cien=a hundred; ciento=a hundred and; tiene=you have; cuántos=how many; cuáles=which ones; qué=how, what; entonces=then; suaves=soft; está bien=all right; ándele=go on, there you go; claro=of course; todo=everything; muchas=many',
}, `
@start
¡Pásele, pásele! ¿Qué va a llevar? | Come in, come in! What can I get you?
> Buenos días. ¿Tiene aguacates? | Good morning. Do you have avocados? => avocado +p // “¿Tiene…?” is the most useful question in any shop.
> Aguacates. | Avocados. => avocado // He understands. A greeting and “¿tiene…?” turn a word into a request.
> Hola. ¿Qué es eso? | Hello. What’s that? => that +c // “Eso” is for a thing you can’t name yet.
@that
¿Esto? Es un mamey, una fruta mexicana. Es muy bueno. | This? It’s a mamey, a Mexican fruit. It’s very good.
> ¡Un mamey, por favor! ¿Y tiene aguacates? | A mamey, please! And do you have avocados? => avocado +p // Curiosity is welcome in a market, and it’s delicious.
> Gracias. ¿Tiene aguacates? | Thank you. Do you have avocados? => avocado +p // Thanks, then back to your list.
@avocado
Sí, claro. Estos son pequeños y esos son grandes. | Yes, of course. These ones are small and those ones are big.
> Esos, los grandes, por favor. | Those, the big ones, please. => when +p +c // “Los grandes”: leave the noun out once you both know what you mean.
> Estos, los pequeños, por favor. | These, the small ones, please. => when +p +c // “Estos” for the ones near you both, “esos” for the ones by him.
> Sí. | Yes. => which -c // He’s waiting to hear which.
@which
¿Sí? ¿Estos o esos? | Yes? These or those?
> Esos, los grandes, por favor. | Those, the big ones, please. => when +c // Now he knows.
> Estos, los pequeños, por favor. | These, the small ones, please. => when +c // Now he knows.
@when
Muy bien. ¿Para hoy o para mañana? | Very good. For today or for tomorrow?
> Para hoy, por favor. | For today, please. => many +p #today // He’ll choose soft ones, ready to eat. Rosa needs them tonight.
> Para mañana. | For tomorrow. => many // He’ll choose hard ones. Rosa’s guacamole is for tonight.
> Perdón, no entiendo. ¿Para hoy? | Sorry, I don’t understand. For today? => explain +c // A question you’ll only hear about avocados, so it’s fair to ask.
@explain
Mire: este es negro y suave, es para hoy. Ese es verde, es para mañana. | Look: this one is black and soft, it’s for today. That one is green, it’s for tomorrow.
> Los negros, para hoy, por favor. | The black ones, for today, please. => many +p +c #today // Colour and day: he can’t get it wrong.
> Los verdes, por favor. | The green ones, please. => many +p // Politely asked for, but they won’t be soft by tonight.
@many
¿Cuántos? | How many?
> Cuatro, por favor. | Four, please. => tomato +p // Exactly what the list says.
> Dos. | Two. => tomato #few // The list says four. Two makes a small guacamole.
@tomato
Muy bien. ¿Algo más? Hoy hay jitomates muy buenos. | Very good. Anything else? The tomatoes are very good today.
> Sí, un kilo de jitomates, por favor. | Yes, a kilo of tomatoes, please. => price +p +c #red // “Un kilo de…” works for anything sold by weight.
> ¿Qué es un jitomate? | What’s a “jitomate”? => red +c // It’s the word for a red tomato in central Mexico. Almost everywhere else it’s “tomate”.
> No, gracias. Es todo. | No, thank you. That’s all. => price +p // Polite, but look at your list again.
@red
¡Esto! El tomate rojo. Aquí es un jitomate. | This! The red tomato. Here it’s a “jitomate”.
> ¡Ah! Un kilo, por favor. | Ah! A kilo, please. => price +p #red // A new word, and the last thing on the list.
> Gracias. Es todo. | Thank you. That’s all. => price +p // Polite, but look at your list again.
@price
Entonces, son ciento diez pesos. | So, that’s a hundred and ten pesos.
> ¿Ciento diez? ¿Y cien? | A hundred and ten? How about a hundred? => p>=3:yes; firm // At a market stall you can ask once, with a smile. It works better when you’ve been friendly.
> Aquí tiene, señor. | Here you are, sir. => bag +p // The price is fair, and you don’t have to bargain.
> ¡Es mucho dinero! | That’s a lot of money! => firm -p // Complaining about the price sounds like complaining about him.
@yes
¡Ándele! Cien pesos. | Go on, then! A hundred pesos.
> ¡Muchas gracias! Aquí tiene. | Thank you very much! Here you are. => bag +p // Ten pesos, and a stallholder who’ll remember you.
@firm
No, no. Son muy buenos. Ciento diez. | No, no. They’re very good. A hundred and ten.
> Está bien. Aquí tiene. | All right. Here you are. => bag +p // Gracious. One “no” is the end of the bargaining.
> Entonces no, gracias. Adiós. | Then no, thank you. Goodbye. => none // You leave with your money and no dinner.
@bag
Gracias. ¿Tiene bolsa? | Thank you. Do you have a bag?
> Sí, esta bolsa azul. Gracias. | Yes, this blue bag. Thank you. => sorted +p +c // “Esta”, because “bolsa” is feminine and it’s in your hand.
> No, no tengo. ¿Tiene una? | No, I don’t. Do you have one? => sorted +c // Two “no”s: one answers, one makes the verb negative.
> No. | No. => sorted // He’s left wondering whether you’d like one.
@sorted
¡Gracias! ¡Hasta luego! | Thank you! See you later!
~ #few#today:small; #today#red:feast; #today:nored; hard
=feast great: Guacamole for everyone
¡Aquí hay jitomates y aguacates todos los días! | There are tomatoes and avocados here every day!
// Four soft avocados and a kilo of red tomatoes. Rosa needs only the lime and the salt.
=nored fine: Green, but no red
¡Muchas gracias! | Thank you very much!
// The avocados are perfect. The tomatoes are still on the stall, and Rosa sends you back for them.
=small fine: A small guacamole
¡Muchas gracias! | Thank you very much!
// Two avocados feed two people. There are six of you tonight.
=hard rough: Hard as stones
¡Hasta mañana! | See you tomorrow!
// The avocados will be perfect tomorrow. Tonight they’re hard, and Rosa opens a tin of beans.
=none rough: Empty hands
Bueno. Adiós. | Well. Goodbye.
// Bargaining is fine once. After a “no”, you pay or you go, and tonight there’s no guacamole.
`);
