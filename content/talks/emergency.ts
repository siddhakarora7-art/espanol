import { talk } from '../../src/world/talk.ts';

export const emergency = talk({
  id: 'emergency', title: '¡Necesito ayuda! | Handling an emergency', day: 60, cast: { Operadora: 'mx-b' }, you: 'mx-a',
  setting: 'A park in Mexico City. A car has knocked Diego off his bicycle and he can’t stand up. You’re calling 911, the emergency number in Mexico. In Spain it’s 112.',
  goal: 'Get an ambulance to the right place as fast as you can.',
  ability: 'Got help in an emergency by phone',
  glosses: 'zona=area; parte=part; entendido=understood; tarda=takes, of time; doy=I give; dé=give, formal; última=last; operadora=operator; emergencias=emergency services; emergencia=emergency; ambulancia=ambulance; amigo=friend; bicicleta=bicycle; golpeó=hit; chocó=crashed; herido=hurt; sangre=blood; respira=he’s breathing; respirando=breathing; consciente=conscious; despierto=awake; mueva=move, formal; mover=to move; muevo=I move; moverlo=to move him; casco=helmet; cabeza=head; pierna=leg; entrada=entrance; avenida=avenue; frente=opposite, in front; calma=calm; cálmese=calm down, formal; quédese=stay, formal; cuelgue=hang up, formal; colgar=to hang up; ayuda=help; urgente=urgent; ubicación=location; dónde=where; camino=way; en camino=on the way; minutos=minutes; hágalo=do it, formal; cubra=cover him, formal; suéter=sweater; chaqueta=jacket; norte=north; puerta=gate; frío=cold; le=him; lo=him; número=number; edad=age; años=years; cuarenta=forty; alergia=allergy; alérgico=allergic; penicilina=penicillin; nada=nothing, anything; déle=give him, formal; darle=to give him; agua=water; ha=has; está sangrando=he’s bleeding; sangra=he’s bleeding; repita=say it again, formal; roto=broken; rota=broken; puede=he can, can you; venga=come, formal; vengan=come; mucho=a lot; hable=speak, formal; siga=keep, formal; hablando=talking; fuente=fountain; coche=car; señal=sign; avísele=tell them, formal; veo=I see',
}, `
@start
911, ¿cuál es su emergencia? | 911, what’s your emergency?
> Necesito una ambulancia. Un carro golpeó a mi amigo. | I need an ambulance. A car hit my friend. => where +c // First what you need, then what happened. It’s the best order there is.
> ¡Ayuda, por favor! ¡Es urgente! | Help, please! It’s urgent! => calm // She knows it’s urgent. She needs to know what to send.
> Buenas tardes. ¿Cómo está usted? | Good afternoon. How are you? => calm -c // Any other day, yes. Here every second counts.
@calm
Cálmese, por favor. ¿Qué pasó? | Stay calm, please. What happened?
> Un carro golpeó a mi amigo. Necesitamos una ambulancia. | A car hit my friend. We need an ambulance. => where +c // The preterite for what happened, the present for what you need.
> Mi amigo se cayó. | My friend fell. => car // Is that all she needs to know?
@car
¿Se cayó? ¿Cómo? | He fell? How?
> Iba en bicicleta y lo golpeó un carro. | He was cycling and a car hit him. => where +c // The scene in the imperfect, the accident in the preterite. That’s the whole of Day 58 in one line.
@where
Entiendo. ¿Dónde están? | I understand. Where are you?
> En el parque México, en la entrada de la avenida Sonora, cerca de la fuente. | In Parque México, at the Avenida Sonora entrance, near the fountain. => awake +c #place // From big to small: park, entrance, fountain. They’ll drive straight to you.
> En el parque. | In the park. => whichpark -c // There are hundreds of parks in Mexico City.
> No sé. No conozco esta zona. | I don’t know. I don’t know this area. => look // It happens. She’ll help you find out.
@whichpark
¿En qué parque? ¿Qué ve usted? | Which park? What can you see?
> El parque México, cerca de una fuente grande. | Parque México, near a big fountain. => awake +c #place // Say what you can see. It works even without an address.
> Es un parque grande, con árboles. | It’s a big park, with trees. => look -c // That describes nearly all of them.
@look
Está bien. ¿Ve una señal, o el nombre de una calle? | That’s all right. Can you see a sign, or the name of a street?
> Sí: avenida Sonora. Y hay una fuente. | Yes: Avenida Sonora. And there’s a fountain. => awake +c #place // A street name and a landmark. That’s enough.
> No veo nada. | I can’t see anything. => awake -c // Ask someone nearby: “¿Cómo se llama este parque?”
@awake
Bien. ¿Su amigo está despierto? ¿Respira? | Good. Is your friend awake? Is he breathing?
> Sí, está despierto y respira bien. | Yes, he’s awake and breathing well. => hurt +c // Two questions, two answers.
> Sí. | Yes. => hurt // Yes to both? Answer each part when it matters.
@hurt
¿Dónde le duele? | Where does it hurt?
> Le duele mucho la pierna. No puede levantarse. | His leg hurts a lot. He can’t get up. => blood +c // “Le duele la pierna”: the leg does the hurting, and “le” is Diego.
> Está mal. | He’s in a bad way. => part -c // Where, and how badly?
@part
¿Qué parte del cuerpo? ¿La cabeza, el brazo, la pierna? | Which part of the body? His head, his arm, his leg?
> La pierna. Y no puede levantarse. | His leg. And he can’t get up. => blood +c // Now she can tell the ambulance.
@blood
¿Se golpeó la cabeza? ¿Hay sangre? | Did he hit his head? Is there any blood?
> No se golpeó la cabeza. Hay un poco de sangre en la pierna. | He didn’t hit his head. There’s a little blood on his leg. => move +c // Clear about both, including how much.
> ¡Sí, hay sangre! ¡Mucha! | Yes, there’s blood! A lot! => move // Is there? Fear makes everything look bigger. Look again.
@move
La ambulancia va en camino. No lo mueva, por favor. | The ambulance is on its way. Don’t move him, please.
> Entendido. No lo muevo. ¿Cuánto tarda? | Understood. I won’t move him. How long will it take? => minutes +p +c #still // You said the instruction back. That’s what it’s for.
> Pero está en la calle. Lo ayudo a levantarse. | But he’s in the street. I’ll help him up. => stop // Listen: she said “no lo mueva”.
> Está bien. | OK. => minutes // Did you catch the “no”? In an instruction it’s the whole meaning.
@stop
¡No! No lo mueva. Puede ser peligroso. | No! Don’t move him. It could be dangerous.
> Perdón. No lo muevo. | Sorry. I won’t move him. => minutes +p +c #still // Understood in time.
@minutes
Cinco minutos. ¿Tiene frío su amigo? | Five minutes. Is your friend cold?
> Sí, un poco. Le pongo mi chaqueta. | Yes, a bit. I’ll put my jacket over him. => allergy +p +c // “Tener frío”: you have cold, you aren’t cold.
> ¿Le doy agua? | Shall I give him some water? => water +c // Always ask first.
> No sé. | I don’t know. => allergy // Ask him: “¿Tienes frío?”
@water
No, no le dé nada, ni agua ni comida. | No, don’t give him anything, no water and no food.
> De acuerdo. Nada. | All right. Nothing. => allergy +c // It matters if he needs an operation.
@allergy
Última pregunta: ¿es alérgico a alguna medicina? | Last question: is he allergic to any medicine?
> Un momento… Diego, ¿eres alérgico a algo? Sí, a la penicilina. | One moment… Diego, are you allergic to anything? Yes, to penicillin. => stay +c #allergy // You asked the one person who knows. That could save his life.
> No sé. | I don’t know. => stay // He’s awake. You could ask him.
@stay
Muy bien. Quédese con él y no cuelgue. | Very good. Stay with him and don’t hang up.
> Sí, me quedo con él. Gracias por su ayuda. | Yes, I’m staying with him. Thank you for your help. => siren +p +c // Calm, clear and kind. Diego can hear you.
> Tengo que colgar. | I have to hang up. => siren -c // She said “no cuelgue”: don’t.
@siren
~ #place#allergy#still:saved; #place:helped; late
=saved great: Five minutes later
Ya llegan. ¡Lo hizo muy bien! | They’re arriving now. You did very well!
// The ambulance drives straight to the fountain. The paramedics already know about his leg and the penicillin.
=helped fine: Help is here
Ya llegan. | They’re arriving now.
// They find you quickly and take over. They have to ask again about a few things you weren’t sure of.
=late rough: Twenty minutes later
La ambulancia los está buscando. | The ambulance is looking for you.
// The ambulance goes to the wrong side of the park first. In an emergency, the place comes before everything else.
`);
