import { talk } from '../../src/world/talk.ts';

export const hobbies = talk({
  id: 'hobbies', title: '¿Qué te gusta hacer? | Talking about hobbies', day: 25, cast: { Pablo: 'es-m' }, you: 'mx-a',
  setting: 'The kitchen of the apartment on Durango Street. Pablo, who is from Valencia, has just come back from a run.',
  goal: 'Tell Pablo what you really enjoy, find something you both like, and don’t agree to anything you’ll regret.',
  ability: 'Talked about free time and found something in common',
  glosses: 'no sé=I don’t know; tu=your; ah=oh; solo=only, alone; ducha=shower; principio=beginning; chorizo=a spicy sausage; de verdad=real; juego=I play; claro=of course; contigo=with you; café con leche=white coffee; yo también=me too; yo tampoco=me neither; tampoco=neither; correr=to run; corro=I run; vale=OK, in Spain; equipo=team; partido=match; concierto=concert; genial=great; qué tal=how about; os=you, to more than one person in Spain; mejor=better; tienes=you have; seis=six; paella=a rice dish from Valencia; arroz=rice; guay=cool, in Spain; toco=I play; perfecto=perfect; juntos=together; aprendo=I learn; ensayo=rehearsal; grupo=group, band; rápido=fast; caminar=to walk; qué te gusta=what do you like; hacer=to do; juegas=you play; entonces=then; enseño=I teach',
}, `
@start
¡Buenos días! Corro todos los días a las seis y media. ¿Te gusta correr? | Good morning! I run every day at half past six. Do you like running?
> No mucho, pero me gusta caminar. | Not much, but I like walking. => walk +p +c // A gentle “no” with something you do like. It gives him somewhere to go.
> Sí, me gusta mucho. | Yes, I like it a lot. => run #run // Careful: he’s about to invite you.
> No. | No. => morning -p // “No mucho” says the same and keeps the door open.
@walk
¡A mí también! ¿Y dónde caminas? | Me too! And where do you walk?
> Camino por el parque los fines de semana. | I walk in the park at weekends. => free +c // Place and time, in one easy sentence.
> No sé. | I don’t know. => free // It sounds as if you’d rather not talk.
@run
¡Genial! Mañana a las seis y media, ¿vale? | Great! Tomorrow at half past six, OK?
> ¿A las seis y media? Es muy temprano. ¿Y por la tarde? | Half past six? That’s very early. How about the afternoon? => evening +p +c // You turned down the hour, not Pablo.
> Vale. | OK. => sixthirty // “Vale” is how all of Spain says OK. You have also just agreed to get up at six.
@evening
Por la tarde no, trabajo. ¡El sábado, entonces! | Not in the afternoon, I work. Saturday, then!
~ free
@sixthirty
¡Perfecto! | Perfect!
~ free
@morning
¿No? Vale, vale. Primero un café, ¿no? | No? OK, OK. Coffee first, right?
> Sí, por favor. Perdón, todavía no hablo por la mañana. | Yes, please. Sorry, I don’t talk yet in the mornings. => free +p // An honest joke puts everything right.
> Sí. | Yes. => free // Pablo makes the coffee in silence.
@free
¿Y qué te gusta hacer en tu tiempo libre? | And what do you like doing in your free time?
> Me gusta leer y escuchar música. | I like reading and listening to music. => music +c // After “me gusta”, the second verb stays as it is: leer, escuchar.
> Me gusta cocinar. | I like cooking. => cook +c // After “me gusta”, the second verb stays as it is.
> Nada. | Nothing. => nothing -p // It can’t be true, and it leaves Pablo with nothing to say.
@nothing
¿Nada? ¿No te gusta la música? ¿O el cine? | Nothing? Don’t you like music? Or films?
> ¡Ah, sí! Me gusta mucho la música. | Oh, yes! I like music a lot. => music +p +c // He gave you a way back, and you took it.
> Me gusta cocinar. | I like cooking. => cook +c // Now there’s something to talk about.
@music
¡A mí también me gusta la música! Toco la guitarra. ¿Tú tocas algo? | I like music too! I play the guitar. Do you play anything?
> No, pero me gusta cantar. | No, but I like singing. => band +p +c // “No, pero…” is the friendliest way to say no.
> Todavía no. ¿Es difícil? | Not yet. Is it difficult? => lesson +p // “Todavía no” leaves room for later, and the question is about him.
> No. | No. => sport // The subject ends there.
@band
¿Cantas? ¡Tengo un grupo! El ensayo es el viernes a las ocho. | You sing? I’m in a band! Rehearsal is on Friday at eight.
> ¡Sí! Me gusta la idea. El viernes a las ocho. | Yes! I like the idea. Friday at eight. => team +p +c #band // Said back, so it’s settled.
> Gracias, pero canto solo en la ducha. | Thanks, but I only sing in the shower. => team +p // A graceful way out, and he laughs.
@lesson
Un poco, al principio. ¡Yo te enseño! ¿El domingo? | A little, at first. I’ll teach you! On Sunday?
> ¡Sí, gracias! El domingo por la tarde. | Yes, thank you! Sunday afternoon. => team +p +c #guitar // Day and time, and a thank-you.
> El domingo no, gracias. | Not on Sunday, thanks. => team +p // Polite. He’ll ask again.
@cook
¿Cocinas? ¡Yo cocino mucha paella! Soy de Valencia. ¿Qué cocinas tú? | You cook? I cook a lot of paella! I’m from Valencia. What do you cook?
> Cocino arroz, pero no paella. ¿Es difícil? | I cook rice, but not paella. Is it difficult? => paella +p +c // Never tell someone from Valencia that your rice dish is a paella.
> También cocino paella. Con chorizo. | I cook paella too. With chorizo. => chorizo -p // In Valencia this is close to a crime.
@chorizo
¿Con chorizo? ¡No, no, no! Eso es arroz con cosas. | With chorizo? No, no, no! That’s rice with things in it.
> ¡Perdón! ¿Me ayudas a cocinar una paella de verdad? | Sorry! Will you help me cook a real paella? => paella +p // “De verdad” is “real”. You’re forgiven.
> A mí me gusta. | I like it. => sport // You’re allowed to. Pablo needs a moment.
@paella
No, no es difícil. ¿Cocinamos una el domingo? | No, it isn’t difficult. Shall we cook one on Sunday?
> ¡Sí! Yo compro el arroz. | Yes! I’ll buy the rice. => team +p +c #paella // You accepted and offered something: a perfect answer.
> El domingo no, gracias. ¿Otro día? | Not Sunday, thanks. Another day? => team +p // “¿Otro día?” shows you mean it.
@sport
Vale. ¿Y te gusta el deporte? | OK. And do you like sport?
> Sí, me gusta el fútbol. | Yes, I like football. => team +c // “Me gusta el fútbol”: sports keep their article.
> No, pero me gusta el cine. | No, but I like films. => film +p +c // Another “no, pero…”, and it works again.
@film
¡A mí también! El sábado hay una película de Almodóvar. | Me too! There’s an Almodóvar film on Saturday.
> ¡Me gusta mucho! ¿A qué hora? | I like him a lot! What time? => team +p +c #film // Interest first, then the practical question.
> No, gracias. | No, thanks. => team // Pablo has run out of ideas.
@team
Una cosa más: los jueves hay partido de fútbol y necesitamos a una persona. ¿Juegas? | One more thing: there’s a football match on Thursdays and we need one more person. Do you play?
> Me gusta mirar el fútbol, pero no juego. | I like watching football, but I don’t play. => bye +p +c // Honest and friendly. Nobody expects you on the pitch.
> ¡Sí, claro! | Yes, of course! => bye #football // They play for ninety minutes, and they’re very serious about it.
> No me gusta nada. | I don’t like it at all. => bye -p // “No me gusta nada” is strong. “No mucho” would do.
@bye
Vale. ¡Me gusta hablar contigo! | OK. I like talking with you!
~ #run#football:trapped; #band:friends; #guitar:friends; #paella:friends; #film:friends; p<1:silence; polite
=friends great: Something in common
¡Genial! ¡Hasta luego! | Great! See you later!
// You found something you both enjoy and agreed on a time for it. That’s how flatmates become friends.
=polite fine: A pleasant coffee
Bueno, trabajo a las nueve. ¡Hasta luego! | Well, I work at nine. See you later!
// Pablo knows a little more about you. Say yes to something next time, or suggest it yourself.
=trapped fine: A very full week
¡Genial! ¡Todos los días a las seis y media! | Great! Every day at half past six!
// You said yes to everything. You’re now running at dawn and playing football on Thursdays.
=silence rough: Coffee in silence
Bueno… hasta luego. | Well… see you later.
// “No” on its own closed every door Pablo opened. “No, pero me gusta…” opens another.
`);
