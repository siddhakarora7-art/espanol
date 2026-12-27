import { talk } from '../../src/world/talk.ts';

export const directions = talk({
  id: 'directions', title: '¿Cómo llego al museo? | Asking directions', day: 40, cast: { Carmen: 'es-f', 'Señor mayor': 'es-a' }, you: 'mx-a',
  setting: 'The centre of Madrid. Your ticket for the Prado is for eleven o’clock, it’s half past ten, and your phone is out of battery. A woman is waiting at the traffic lights.',
  goal: 'Get to the museum by eleven.',
  ability: 'Asked the way in a city and got there on time',
  glosses: 've=do you see, formal; veo=I see; me encanta=I love it; me pierdo=I get lost; mejor=better; claro=of course; final=end; perfecto=perfect; cuidado=care; lo=it; ah=oh; vuelva=go back, formal; corra=run, formal; al lado=next door; suelo=ground; de verdad=really; desde=from; vengo=I come; siempre=always; disfrute=enjoy, formal; tarda=takes, of time; suerte=good luck; disculpe=excuse me; vale=OK, in Spain; mire=look; museo=museum; metro=underground; calle=street; señor mayor=elderly gentleman; mayor=older; gire=turn, formal; tome=take, formal; siga=carry on, formal; cruce=cross, formal; doble=turn, formal; baje=go down, formal; andando=on foot, in Spain; pie=foot; batería=battery; móvil=mobile phone, in Spain; fuente=fountain; Neptuno=Neptune; segunda=second; primera=first; hasta=as far as, until; minutos=minutes; línea=line; dos=two; allí=there; lado=side; otro=other; prisa=hurry; entonces=then; tarde=late; repito=I’ll repeat; repite=repeat; repetir=to repeat; tranquilo=don’t worry; tranquila=don’t worry; grande=big; enfrente=opposite; hombre=goodness; por aquí=this way, around here; atrás=back; equivocado=wrong; taxi=taxi; paseo=avenue, boulevard; mapa=map; puede=can you, formal; oiga=excuse me, a little blunt',
}, `
@start
¿Sí? | Yes?
> Disculpe, ¿cómo llego al Museo del Prado? | Excuse me, how do I get to the Prado Museum? => first +p +c // “Disculpe” and the usted form: the safe way to stop a stranger.
> ¿El Prado? | The Prado? => prado // She’ll guess the rest, but it sounds like a test.
> Oiga, ¿dónde está el museo? | Hey, where’s the museum? => which -p -c // “Oiga” is blunt, and Madrid has over a hundred museums.
@which
¿El museo? ¿Qué museo? Hay muchos. | The museum? Which museum? There are lots.
> Perdón. El Museo del Prado, por favor. | Sorry. The Prado Museum, please. => first +p +c // Now she can help.
@prado
¿El Museo del Prado? ¿Quiere saber cómo llegar? | The Prado Museum? Do you want to know how to get there?
> Sí, por favor. No conozco Madrid. | Yes, please. I don’t know Madrid. => first +p +c // “Conocer” for places and people, “saber” for facts.
> Sí. | Yes. => first // It works, but a “por favor” helps.
@first
Muy bien. ¿Es su primera vez en Madrid? | Very good. Is it your first time in Madrid?
> Sí, y me encanta. | Yes, and I love it. => far +p // A little warmth. People from Madrid enjoy hearing it.
> No, vengo todos los años y siempre me pierdo. | No, I come every year and I always get lost. => far +p // A joke at your own expense works in every language.
> Sí. Tengo prisa. | Yes. I’m in a hurry. => far // True, though it’s she who’s doing you the favour.
@far
Está cerca. ¿Quiere ir andando o en metro? | It’s close. Do you want to walk or take the underground?
> Andando. ¿Cuánto tiempo es? | On foot. How long is it? => walk +c // “Andando” is the word in Spain. In Latin America, “caminando” or “a pie”.
> En metro. | By underground. => metro // Is that really quicker? You could have asked.
> Solo tengo media hora. ¿Qué es mejor? | I’ve only got half an hour. Which is better? => hurry +c // Tell people your problem and they’ll solve it for you.
@hurry
Entonces andando. El metro tarda más ahora. | On foot, then. The underground takes longer right now.
~ walk
@metro
Vale. Es la línea dos, hasta Banco de España. Pero hay que esperar mucho hoy. | OK. It’s line two, as far as Banco de España. But there’s a long wait today.
> Entonces prefiero ir andando. ¿Por dónde es? | Then I’d rather walk. Which way is it? => walk +c // You listened to the “pero” and changed your mind.
> Vale, gracias. ¿Dónde está la estación? | OK, thank you. Where’s the station? => station +p // You didn’t catch her warning about the wait.
@station
Allí enfrente. ¿Ve la puerta roja? | Over there, opposite. Do you see the red door?
> Sí, la veo. Muchas gracias. | Yes, I see it. Thank you very much. => underground +p // “La”, because “puerta” is feminine.
@underground
¡Suerte! | Good luck!
~ platform
@platform Señor mayor
Hoy el metro tarda quince minutos. ¿Va lejos? | The underground’s taking fifteen minutes today. Are you going far?
> Al Museo del Prado. ¿Puedo ir andando desde aquí? | To the Prado Museum. Can I walk from here? => back +p +c // You changed the plan as soon as you had better information.
> No, al Prado. Espero, gracias. | No, to the Prado. I’ll wait, thanks. => waiting +p // It’s half past ten, and your entrance is at eleven.
@waiting Señor mayor
¿Al Prado? ¡Está aquí al lado! Yo voy andando siempre. | To the Prado? It’s just round the corner! I always walk.
> ¿De verdad? ¿Por dónde es? | Really? Which way is it? => back +c // “¿Por dónde?” asks which way, not just where.
> Gracias, pero prefiero el metro. | Thanks, but I’d rather take the underground. => late +p // He tried.
@walk
Mire: siga todo recto dos calles y luego gire a la derecha. | Look: go straight on for two streets and then turn right.
> Dos calles todo recto y luego a la derecha. | Straight on two streets and then right. => fountain +c #sure // Repeating directions aloud is the best way to remember them.
> Vale. | OK. => fountain // Are you sure? Left and right are the first things we forget.
> Perdón, ¿puede hablar más despacio, por favor? | Sorry, could you speak more slowly, please? => slow +p +c // She will, happily.
@slow
Claro. Todo recto… dos calles… y a la derecha. | Of course. Straight on… two streets… and right.
> Dos calles y a la derecha. Entiendo. | Two streets and right. I understand. => fountain +c #sure // Understood and checked.
@fountain
Al final hay una plaza grande con una fuente: Neptuno. El museo está al otro lado. | At the end there’s a big square with a fountain: Neptune. The museum is on the other side.
> ¿Tengo que cruzar la plaza? | Do I have to cross the square? => cross +c #sure // A quick check of the one thing she didn’t say.
> Perfecto. ¡Muchas gracias por su ayuda! | Perfect. Thank you so much for your help! => leave +p // Very kind.
> Vale, vale. | OK, OK. => leave // Said twice, it sounds impatient.
@cross
Sí, con cuidado. Cruce por el semáforo. | Yes, carefully. Cross at the traffic lights.
> Por el semáforo. Muchas gracias, señora. | At the lights. Thank you very much, ma’am. => leave +p +c // Warm, and one last check.
@leave
De nada. ¡Disfrute del museo! | You’re welcome. Enjoy the museum!
> ¡Gracias! Hasta luego. | Thank you! Goodbye. => gone +p // “Hasta luego” is what people in Spain say to everyone, even someone they’ll never see again.
> Adiós. | Goodbye. => gone // Correct. In Spain “hasta luego” is more usual, even with strangers.
@gone
~ #sure:early; lost
@lost Señor mayor
¿Busca algo? ¿Necesita ayuda? | Are you looking for something? Do you need help?
> Sí. Busco el Museo del Prado. ¿Está por aquí? | Yes. I’m looking for the Prado Museum. Is it around here? => back +c // “Busco” already means “look for”. It needs no extra word.
> No, no. Estoy bien. | No, no. I’m fine. => wander -c // You aren’t, and he was offering help.
@wander Señor mayor
Bueno… El Prado está al otro lado, si es lo que busca. | Well… The Prado’s on the other side, if that’s what you’re looking for.
> ¡Ah! Sí. Muchas gracias. ¿Me ayuda, por favor? | Oh! Yes. Thank you very much. Would you help me, please? => back +p // Changing your mind is fine in any language.
@back Señor mayor
El Prado está cerca. Vuelva atrás una calle y gire a la izquierda. Son cinco minutos. | The Prado’s nearby. Go back one street and turn left. It’s five minutes.
> Una calle atrás y a la izquierda. ¡Muchas gracias, señor! | Back one street and left. Thank you very much, sir! => second +p +c // This time you said it back.
> Gracias. | Thank you. => late // Off you go, and you turn right.
@second Señor mayor
Eso es. ¡Corra, que son las once menos diez! | That’s it. Run, it’s ten to eleven!
~ close
=early great: Ten minutes to spare
// Two streets, right, across the square at the lights. You’re in front of Velázquez’s statue at ten to eleven.
=close fine: Just in time
// You took a wrong turning, asked again and checked the answer. They were about to close the eleven o’clock door.
=late rough: The next entrance is at one
// You were polite all the way, but you didn’t check what you’d heard. Next time, say the directions back before you walk off.
`);
