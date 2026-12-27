import { talk } from '../../src/world/talk.ts';

export const hotel = talk({
  id: 'hotel', title: '¿Tiene una habitación libre? | Booking a hotel', day: 55, cast: { Recepcionista: 'mx-a' }, you: 'mx-b',
  setting: 'You’re phoning a small hotel in Oaxaca to book a room for next weekend. Later, you arrive.',
  goal: 'Book a quiet room with breakfast, then sort out whatever isn’t right when you get there.',
  ability: 'Booked a hotel room and solved a problem with it',
  glosses: 'ah=oh; duda=doubt; entonces=then; perfecto=perfect; posible=possible; error=mistake; al fondo=at the back; descanse=rest, formal; ducha=shower; recepcionista=receptionist; bueno=hello, on the phone in Mexico; doble=double; sencilla=single; noche=night; noches=nights; persona=person; personas=people; patio=courtyard; a nombre de=in the name of; nombre=name; con=with; vista=view; interior=facing inside; ruidosa=noisy; ruido=noise; silenciosa=quiet; tranquila=quiet; disculpe=excuse me; llegada=arrival; firmar=to sign; firme=sign, formal; toallas=towels; toalla=towel; funciona=works; aire acondicionado=air conditioning; aire=air; ducha=shower; regadera=shower, in Mexico; agua caliente=hot water; enseguida=right away; arreglar=to fix; cambiar=to change; cambio=change; cambiarme=to move me; dejar=to leave; mil=a thousand; quinientos=five hundred; ochocientos=eight hundred; ambas=both; puede=you can, can you; confirmo=I confirm; confirmar=to confirm; correo=email; ele=l; segundo=second; tercer=third; primer=first; piso=floor; lo=it; la=it; las=them; le=you, to you; inaceptable=unacceptable; gerente=manager; ha=has; he=I have; sido=been; nada=nothing; quedan=are left; queda=is left; da a=looks onto; reservado=reserved; reservada=reserved; confirmada=confirmed; suba=go up, formal; bajo=I’ll come down',
}, `
@start
¿Bueno? Hotel Las Flores, buenas tardes. | Hello? Hotel Las Flores, good afternoon.
> Buenas tardes. Quisiera reservar una habitación, por favor. | Good afternoon. I’d like to book a room, please. => dates +p +c // “Quisiera” is the softest way to say what you want.
> Quiero una habitación. | I want a room. => dates // Understood. On the phone, with no smile to help, “quisiera” is safer.
> ¿Bueno? ¿Qué es bueno? | “Good”? What’s good? => bueno // Mexicans answer the phone with “¿bueno?”. Now you know.
@bueno
¡Ah! En México decimos “bueno” por teléfono. ¿En qué le puedo ayudar? | Ah! In Mexico we say “bueno” on the phone. How can I help you?
> ¡Gracias! Quisiera reservar una habitación. | Thank you! I’d like to book a room. => dates +p +c // A question worth asking, and straight back to business.
@dates
Claro que sí. ¿Para qué días? | Of course. For which days?
> Para el viernes y el sábado, dos noches. | For Friday and Saturday, two nights. => people +c // Say the days and count the nights, and nobody can be wrong.
> Para el fin de semana. | For the weekend. => nights -c // Two nights or three? He has to check.
@nights
¿Dos noches: el viernes y el sábado? | Two nights: Friday and Saturday?
> Sí, dos noches. Salgo el domingo. | Yes, two nights. I’m leaving on Sunday. => people +c // The day you leave settles it.
@people
Muy bien. ¿Para cuántas personas? | Very good. For how many people?
> Para una persona. Prefiero una habitación tranquila. | For one. I’d prefer a quiet room. => options +p +c // Ask now, because it’s much harder at eleven at night.
> Para una persona. | For one. => options // Is there anything else that matters to you?
@options
Tenemos dos. Una da a la calle, con vista a la plaza, y cuesta mil quinientos. La otra da al patio y cuesta mil doscientos. | We have two. One looks onto the street, with a view of the square, and costs one thousand five hundred. The other looks onto the courtyard and costs one thousand two hundred.
> ¿Cuál es más tranquila? | Which one’s quieter? => which +c // The question that saves your weekend.
> La del patio, por favor. | The one on the courtyard, please. => breakfast +p // “La del patio”: the one that… No need to repeat “habitación”.
> La de la plaza, por favor. | The one on the square, please. => breakfast +p #street // A lovely view, and a square with music until two.
@which
La del patio, sin duda. En la plaza hay música hasta las dos. | The courtyard one, without a doubt. There’s music in the square until two.
> Entonces, la del patio, por favor. | Then the courtyard one, please. => breakfast +p +c // A good question and a good decision.
> ¡Me encanta la música! La de la plaza. | I love music! The one on the square. => breakfast +c #street // Then you know what you’re choosing.
@breakfast
Perfecto. ¿Alguna pregunta más? | Perfect. Any other questions?
> Sí. ¿Está incluido el desayuno? | Yes. Is breakfast included? => included +c // “Incluido” agrees with “el desayuno”.
> No, gracias. | No, thank you. => name +p // And breakfast? You’ll find out on Saturday.
@included
Sí, está incluido, de ocho a diez. | Yes, it’s included, from eight to ten.
> ¡Qué bien! Gracias. | Great! Thank you. => name +p // “¡Qué bien!” fits any good news.
@name
¿A nombre de quién? | Under what name?
> A nombre de Alex Lee. Se escribe ele, e, e. | Under Alex Lee. It’s spelled l, e, e. => arrive +c #booked // Spell a foreign surname before you’re asked.
> Alex Lee. | Alex Lee. => spelling // Foreign surnames are hard to hear on the phone.
@spelling
¿Li? ¿Cómo se escribe? | Li? How do you spell it?
> Ele, e, e. | L, e, e. => arrive +c #booked // You learned the alphabet on Day 4 for exactly this.
> No importa. | It doesn’t matter. => arrive -c // On Friday, it will.
@arrive
Listo, muchas gracias. ¡Hasta el viernes! | All done, thank you very much. See you on Friday!
~ #booked:desk; mess
@desk
Bienvenido al Hotel Las Flores. ¿Tiene una reserva? | Welcome to Hotel Las Flores. Do you have a booking?
> Sí, a nombre de Alex Lee, para dos noches. | Yes, under Alex Lee, for two nights. => room +p +c // Name and nights, and he finds it at once.
> Sí. | Yes. => who // Under what name, though?
@who
¿A nombre de quién? | Under what name?
> De Alex Lee. | Alex Lee. => room +c // That’s it.
@mess
Buenas tardes. No encuentro ninguna reserva de Lee. ¿Es posible “Li”? | Good afternoon. I can’t find any booking for Lee. Could it be “Li”?
> ¡Sí! Es un error. Se escribe ele, e, e. | Yes! It’s a mistake. It’s spelled l, e, e. => room +p +c // Better late than never.
> ¡Llamé el lunes! | I phoned on Monday! => room -p // He believes you. The spelling was the problem.
@room
Aquí está. La habitación cinco. El baño está al fondo. | Here it is. Room five. The bathroom is at the back.
~ problem
@problem
Buenas noches. ¿Todo bien con la habitación? | Good evening. Is everything all right with the room?
> Disculpe, no hay agua caliente. ¿Me puede ayudar? | Excuse me, there’s no hot water. Could you help me? => fix +p +c // The problem in five words, then a request. He can act on that.
> La ducha no funciona. | The shower doesn’t work. => what // It’s true. Say what’s wrong, and he’ll know what to bring.
> ¡Esto es inaceptable! | This is unacceptable! => angry -p -c // He doesn’t know yet what “this” is.
@what
Lo siento. ¿Qué pasa? ¿No hay agua? | I’m sorry. What’s happening? Is there no water?
> Hay agua, pero está fría. | There’s water, but it’s cold. => fix +c // “Está”, because it’s how the water is right now.
@angry
Perdón, ¿qué pasó? | I’m sorry, what happened?
> El agua está fría. Perdón, estoy muy cansado. | The water’s cold. I’m sorry, I’m very tired. => fix +p +c // You explained, and he’s on your side again.
> ¡Todo! | Everything! => refuse -p -c // There’s nothing he can fix.
@refuse
Lo siento. Mañana puede hablar con la gerente. | I’m sorry. You can talk to the manager tomorrow.
~ end
@fix
Lo siento mucho. Lo arreglo enseguida. O, si prefiere, le cambio de habitación. | I’m so sorry. I’ll fix it right away. Or, if you prefer, I’ll change your room.
> Prefiero cambiar de habitación, si es posible. | I’d rather change rooms, if possible. => end +p #moved // “Si es posible” makes a firm request gentle.
> Está bien, espero aquí. Gracias. | All right, I’ll wait here. Thank you. => end +p #fixed // Ten minutes later there’s hot water.
@end
~ #moved:sleep; #fixed#street:music; #fixed:sleep; cold
=sleep great: A good night
¡Que descanse! | Sleep well!
// A hot shower and a quiet room. You asked before you paid, and you explained instead of complaining.
=music fine: Music until two
¡Que descanse! | Sleep well!
// The water is hot and the view is beautiful. The band in the square has just started its second hour.
=cold rough: A cold shower
Buenas noches. | Good night.
// He’d have helped, but he never found out what was wrong. Say what isn’t working, then ask: “¿Me puede ayudar?”
`);
