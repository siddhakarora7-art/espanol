import { talk } from '../../src/world/talk.ts';

export const friends = talk({
  id: 'friends', title: '¿Tienes tiempo el sábado? | Meeting friends', day: 20, cast: { Diego: 'mx-a' }, you: 'mx-b',
  setting: 'A small restaurant in Mexico City, on a Thursday. You arranged to meet Diego at three. It’s a quarter past.',
  goal: 'Have lunch with Diego, and leave with a plan for the weekend that will really happen.',
  ability: 'Had lunch with a friend and made a plan',
  glosses: 'mí=me; queso=cheese; tu=your; esquina=corner; ah=oh; venir=to come; tengo hambre=I’m hungry; hambre=hunger; metro=underground; está bien=it’s all right; sopa=soup; pollo=chicken; carne=meat; jugo=juice; qué tal=how’s, how about; plaza=square; después=afterwards; entonces=so, then; concierto=concert; idea=idea; pago=I pay, I’ll pay; caldo=broth, clear soup; claro=of course; cuenta=bill; naranja=orange; tacos=tacos; rica=delicious; invito=I’m inviting, it’s on me; nosotros=we; juntos=together',
}, `
@start
¡Hola, Alex! Perdón. Son las tres y cuarto. | Hi, Alex! Sorry. It’s a quarter past three.
> ¡Hola, Diego! Está bien. ¿Cómo estás? | Hi, Diego! It’s all right. How are you? => fine +p // A quarter of an hour is hardly late among friends in Mexico. You let it go nicely.
> Hola. ¿Por qué llegas tarde? | Hello. Why are you late? => late // A fair question between friends, if you say it with a smile.
> Siempre llegas tarde. | You always arrive late. => late -p // “Siempre” turns one afternoon into a complaint about who he is.
@late
El metro, Alex. Hoy hay mucha gente. ¿Y tú, cómo estás? | The underground, Alex. There are a lot of people today. And you, how are you?
> Bien, bien. Tengo hambre. ¿Comemos? | Fine, fine. I’m hungry. Shall we eat? => food +p // Spanish asks “shall we?” with the plain present tense.
> Tengo hambre. | I’m hungry. => food // Spanish has hunger, it isn’t hungry: “tengo hambre”.
@fine
Bien, gracias. Trabajo mucho, pero hoy no. | Fine, thanks. I’m working a lot, but not today.
> ¿Y Nico? ¿Cómo está? | And Nico? How is he? => nico +p // Asking after someone’s family is half of any Mexican greeting.
> Tengo hambre. ¿Qué comemos? | I’m hungry. What shall we eat? => food +c // Straight to the menu, which is allowed among friends.
@nico
Muy bien. Hoy come en la escuela. Y yo, ¡aquí! | Very well. He’s having lunch at school today. And here I am!
~ food
@food
Aquí la sopa es muy buena. Y también hay pollo y tacos. ¿Qué comes? | The soup’s very good here. And there’s also chicken and tacos. What are you having?
> La sopa, entonces. ¿Y tú, qué comes? | The soup, then. And what are you having? => drink +p // You took his advice and asked back.
> No como carne. ¿Qué hay para mí? | I don’t eat meat. What is there for me? => veg +c // Say it early. “No como…” covers every diet and allergy.
> Todo. | Everything. => all // Diego will take you at your word.
@veg
¿No comes carne? Entonces la sopa no: es de pollo. Hay tacos de queso. | You don’t eat meat? Not the soup, then: it’s chicken. There are cheese tacos.
> ¡Muy bien! Tacos de queso, por favor. | Great! Cheese tacos, please. => drink +p +c // You asked one question and saved yourself a bowl of chicken.
@all
¿Todo? ¡Muy bien! Dos sopas, pollo y seis tacos. | Everything? All right! Two soups, chicken and six tacos.
> ¡No, no! Una sopa, por favor. | No, no! One soup, please. => drink +c // Clear, and in time.
> Muy bien. | Fine. => drink // It’s going to be a long lunch.
@drink
Muy bien. ¿Y qué bebes? | Good. And what are you drinking?
> Agua, por favor. | Water, please. => week +p // “El agua”, though it’s feminine: el agua fría.
> Un jugo de naranja. | An orange juice. => week // In Spain, juice is “zumo”.
> ¿Qué bebes tú? | What are you drinking? => same +p // Handing the question back is a fine way to get ideas.
@same
Yo bebo agua. Trabajo a las cinco. | I’m having water. I work at five.
> Entonces, dos aguas. | Then two waters. => week +c // Quick and clear.
@week
¿Y qué tal tu semana? ¿Trabajas mucho? | And how’s your week? Are you working a lot?
> Sí, mucho. Estudio por la mañana y trabajo por la tarde. | Yes, a lot. I study in the morning and work in the afternoon. => plan +c // Two short facts tell him far more than “sí”.
> Un poco. ¿Y tú? ¿Siempre trabajas los jueves? | A bit. And you? Do you always work on Thursdays? => plan +p // A question about him keeps the talk moving.
> Sí. | Yes. => plan // The conversation stops, and Diego has to start it again.
@plan
El sábado hay música en la plaza. Nico y yo llegamos a las once. ¿Tienes tiempo? | On Saturday there’s music in the square. Nico and I are getting there at eleven. Do you have time?
> ¡Sí! ¿Dónde, en qué plaza? | Yes! Where, which square? => where +p +c // Mexico City has dozens. It’s the right question.
> El sábado trabajo. ¿Y el domingo? | I work on Saturday. How about Sunday? => sunday +p +c // A “no” with another day attached doesn’t sound like a “no”.
> Sí, sí. | Yes, yes. => vague -c // Which square? What time? Diego isn’t sure you were listening.
> No. | No. => no -p // Give a reason or another day, or it sounds as if you don’t want to.
@where
En la plaza de la escuela de Nico. Es grande, con un café en la esquina. | The square by Nico’s school. It’s big, with a café on the corner.
> El sábado a las once, en la plaza de la escuela. ¡Muy bien! | Saturday at eleven, in the square by the school. Great! => bill +c #plan // Saying the day, the hour and the place back is how plans survive.
> Muy bien. ¿A qué hora? | Great. What time? => hour // He did say, but it’s better to ask than to guess.
@hour
A las once. ¡El sábado! | At eleven. On Saturday!
> A las once, el sábado, en la plaza. ¡Gracias! | At eleven, on Saturday, in the square. Thanks! => bill +p +c #plan // Now it’s fixed.
@sunday
¿El domingo? Nico y yo comemos en casa a las dos. ¡Tú también! | Sunday? Nico and I are having lunch at home at two. You too!
> ¡Gracias! El domingo a las dos, en tu casa. | Thank you! Sunday at two, at your place. => bill +p +c #plan // You said yes, and said it back.
> Muy bien. ¿Dónde vives? | Great. Where do you live? => home +c // Good question. “Vivir” is to live somewhere.
@home
Vivo en la calle Luna, en el número doce. Es una casa verde. | I live on Luna Street, at number twelve. It’s a green house.
> Número doce, la casa verde. A las dos. ¡Gracias! | Number twelve, the green house. At two. Thank you! => bill +p +c #plan // Address, colour and time: you won’t get lost.
@vague
Alex… ¿a qué hora? ¿Y dónde? | Alex… what time? And where?
> Perdón. A las once, en la plaza. | Sorry. At eleven, in the square. => bill +p +c #plan // You were listening after all.
> El domingo, en el cine. | On Sunday, at the cinema. => muddle -c // Wrong day and wrong place.
@muddle
¿El cine? ¡No! El sábado, a las once, en la plaza. | The cinema? No! Saturday, at eleven, in the square.
> Sí, claro. | Yes, of course. => bill // You could still be thinking of the cinema.
> ¡Ah, sí! El sábado a las once. Gracias. | Ah, yes! Saturday at eleven. Thank you. => bill +p +c #plan // Said back, so you both know.
@no
¿No? Bueno… está bien. | No? Well… all right.
> Perdón, Diego. Trabajo todo el fin de semana. | Sorry, Diego. I’m working all weekend. => bill +p // A reason makes all the difference.
> ¿Qué tal el domingo? | How about Sunday? => sunday +p +c // “¿Qué tal…?” is the easiest way to suggest something.
@bill
Son las cuatro y media. La cuenta… ¡yo pago! | It’s half past four. The bill… I’m paying!
> Gracias, Diego. Yo pago los cafés. | Thank you, Diego. I’ll pay for the coffees. => bye +p // Accept, then offer something back. That’s how it works among friends.
> No, no. ¡Yo pago! | No, no. I’m paying! => bye +p // One round of arguing over the bill is almost expected.
> Muy bien. | Fine. => bye // Say “gracias” at least.
@bye
¡Hasta luego, Alex! | See you later, Alex!
~ #plan:set; p<1:cool; loose
=set great: It’s a date
¡Muy bien! ¡Gracias por venir! | Great! Thanks for coming!
// Day, time and place, all agreed. Nico is already practising how to say your name.
=loose fine: Lunch, but no plan
Bueno, hablamos mañana. | Well, we’ll talk tomorrow.
// You had a good lunch. To make the next one happen, say the day, the time and the place back.
=cool rough: A short lunch
Bueno. Adiós. | Well. Goodbye.
// Diego leaves wondering whether you’re cross with him. Try asking about him, or giving a reason with a “no”.
`);
