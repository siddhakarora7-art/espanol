import { talk } from '../../src/world/talk.ts';

export const airport = talk({
  id: 'airport', title: 'Un vuelo a Bogotá | At the airport', day: 55, cast: { Agente: 'mx-b', Altavoz: 'es-m' }, you: 'mx-a',
  setting: 'Mexico City airport, just after ten in the morning. You’re flying to Bogotá to visit Mateo’s family, with a suitcase full of presents.',
  goal: 'Check in, deal with the weight of your suitcase, and get on the right plane.',
  ability: 'Checked in for a flight and coped when it changed',
  glosses: 'adónde=where to; uy=oh dear; reglas=rules; perfecto=perfect; ver=to see; información=information; última=last; corra=run, formal; a bordo=on board; rápido=quickly; agente=agent; altavoz=loudspeaker; disculpe=excuse me; kilos=kilos; kilo=kilo; de más=too many, over; mostrador=counter; pasillo=aisle; ventanilla=window seat; tarjeta de embarque=boarding pass; embarque=boarding; mochila=backpack; sala=lounge, gate area; pasajeros=passengers; retrasado=delayed; tormenta=storm; salida=departure; destino=bound for; cambiar=to change; ponga=put, formal; pongo=I put; meter=to put in; compensación=compensation; vale=voucher; aerolínea=airline; adelante=go ahead; buen viaje=have a good trip; documento=document; documentar=to check in, in Mexico; báscula=scales; abrigos=coats; libros=books; anuncio=announcement; repetir=to repeat; mano=hand; entendido=understood; nueva=new; atención=attention; cancelado=cancelled; culpa=fault; quejarme=to complain; aún=still; último=last; llamada=call; puede=you can, can you; tiene que=you have to; límite=limit; veintitrés=twenty-three; veintiséis=twenty-six; lo=it; la=it; las=them; me la llevo=I’ll take it with me; llevo=I’m carrying; pesa=weighs',
}, `
@start
Buenos días. ¿Adónde viaja hoy? | Good morning. Where are you travelling today?
> Buenos días. Viajo a Bogotá, en el vuelo de la una. | Good morning. I’m travelling to Bogotá, on the one o’clock flight. => passport +p +c // Destination and time: everything she needs.
> A Bogotá. | To Bogotá. => passport // “A”, because “viajar” needs it: viajar a Bogotá.
@passport
Muy bien. Su pasaporte, por favor. ¿Tiene equipaje? | Very good. Your passport, please. Do you have any luggage?
> Aquí tiene. Sí, una maleta y una mochila. | Here you are. Yes, one suitcase and one backpack. => scales +p +c // You answered both questions in one go.
> Sí. | Yes. => bags -c // One piece or five? She has to ask again.
@bags
¿Cuántas maletas? | How many suitcases?
> Una maleta. Y una mochila para el avión. | One suitcase. And a backpack for the plane. => scales +c // Now she knows what goes in the hold and what goes with you.
@scales
Ponga la maleta aquí, por favor. Uy, pesa veintiséis kilos. El límite es veintitrés. | Put the suitcase here, please. Oh, it weighs twenty-six kilos. The limit is twenty-three.
> ¿Cuánto cuesta el equipaje de más? | How much does extra luggage cost? => cost +c // Ask the price before you decide.
> ¿Puedo sacar algunas cosas? | Can I take some things out? => open +p +c // “¿Puedo…?” asks for permission, and this is free.
> ¡Son solo tres kilos! | It’s only three kilos! => argue -p // She doesn’t make the rules, and there are twenty people behind you.
@argue
Lo siento, son las reglas de la aerolínea. | I’m sorry, those are the airline’s rules.
> Perdón. Claro. ¿Puedo sacar algunas cosas? | Sorry. Of course. Can I take some things out? => open +p +c // An apology and a solution. She smiles for the first time.
> Está bien. ¿Cuánto cuesta? | All right. How much is it? => cost // You moved on, which is what matters.
@cost
Son mil doscientos pesos. | It’s one thousand two hundred pesos.
> Es muy caro. Prefiero sacar unas cosas. | It’s very expensive. I’d rather take some things out. => open +c // “Preferir” makes it a choice, not a complaint.
> Está bien. Pago con tarjeta. | All right. I’ll pay by card. => seat +p // It’s quick, at the price of a good dinner.
@open
Claro. ¿Qué va a sacar? | Of course. What are you going to take out?
> Este abrigo me lo pongo, y los libros van en la mochila. | I’ll wear this coat, and the books go in the backpack. => light +c // The oldest trick in the airport. It works in Spanish too.
> No sé… los regalos. | I don’t know… the presents. => light #gifts // Mateo’s nieces were looking forward to those.
@light
Veintitrés kilos. ¡Perfecto! | Twenty-three kilos. Perfect!
~ seat
@seat
¿Prefiere ventanilla o pasillo? | Would you prefer a window or an aisle seat?
> Ventanilla, por favor. Quiero ver las montañas. | Window, please. I want to see the mountains. => gate +p +c // Bogotá sits among the Andes, so it’s worth it.
> Pasillo, por favor. | Aisle, please. => gate +p // “Pasillo” is any corridor, in a plane or a house.
> No me importa. | I don’t mind. => gate // Literally “it doesn’t matter to me”. The tone has to be friendly, or it sounds like “I don’t care”.
@gate
Muy bien. Puerta de embarque catorce. El embarque empieza a las doce y cuarto. | Very good. Gate fourteen. Boarding starts at a quarter past twelve.
> Puerta catorce, a las doce y cuarto. ¡Gracias! | Gate fourteen, at a quarter past twelve. Thank you! => news +p +c // The two numbers that matter, said back.
> Gracias. | Thank you. => news +p // Did you catch the gate?
> Perdón, ¿puede repetir la puerta? | Sorry, could you repeat the gate? => repeat +p +c // Never guess a gate.
@repeat
Claro: la catorce. Uno, cuatro. | Of course: fourteen. One, four.
> La catorce. Gracias. | Fourteen. Thank you. => news +p +c // Digit by digit is how the professionals do it.
@news Altavoz
Atención, pasajeros con destino a Bogotá: el vuelo de la una sale con retraso, a las tres, por la puerta veintidós. | Attention, passengers for Bogotá: the one o’clock flight is delayed and will leave at three, from gate twenty-two.
> Disculpe, ¿el vuelo a Bogotá sale por la puerta veintidós? | Excuse me, does the Bogotá flight leave from gate twenty-two? => yes +p +c #newgate // Announcements are the hardest listening there is. Checking is what everyone does.
> ¿Qué dijo? No entendí el anuncio. | What did they say? I didn’t understand the announcement. => told +c // “No entendí” is the past tense: you didn’t catch it just now.
> Hay tiempo para un café. | There’s time for a coffee. => coffee -c // There is. But did you hear both changes?
@yes
Sí. Sale a las tres, por la veintidós. | Yes. It leaves at three, from twenty-two.
> Muchas gracias. ¿Y por qué hay un retraso? | Thank you very much. And why is there a delay? => storm +p // It’s fair to ask, and you’ll need it for your message to Mateo.
> Gracias. | Thank you. => board +p // Short and right.
@told
Hay dos cambios: sale a las tres, y ahora es la puerta veintidós. | There are two changes: it leaves at three, and it’s now gate twenty-two.
> A las tres, por la veintidós. ¡Gracias! | At three, from twenty-two. Thank you! => board +p +c #newgate // Both changes, said back.
> ¡Dos horas! ¡No puede ser! | Two hours! It can’t be! => storm -p #newgate // “¡No puede ser!” is a very useful phrase, though she can’t change the weather.
@storm
Hay una tormenta en Bogotá. Lo siento mucho. | There’s a storm in Bogotá. I’m very sorry.
> Entiendo. Gracias por la información. | I understand. Thank you for the information. => board +p // “Gracias por…” takes a noun or a verb: gracias por venir.
> Nadie me ayuda aquí. | Nobody helps me here. => board -p // She just did.
@coffee Altavoz
Última llamada para el vuelo a Bogotá, puerta veintidós. | Last call for the flight to Bogotá, gate twenty-two.
> ¿La veintidós? ¡Pero yo tengo la catorce! | Twenty-two? But I’ve got fourteen! => run +c // Now you know, with ten minutes to go.
@run
¡Corra! Es por allí, a la izquierda. | Run! It’s that way, on the left.
~ close
@board
~ #gifts:nogifts; #newgate:calm; close
=calm great: On your way
Buen viaje. ¡Bienvenido a bordo! | Have a good trip. Welcome aboard!
// Right plane, right gate, and an hour to write to Mateo: “El vuelo sale a las tres”.
=nogifts fine: No presents
Buen viaje. | Have a good trip.
// You’re on the plane. The presents are in a bin beside the counter, and two little girls in Bogotá will ask about them.
=close rough: The last one on
¡Por aquí, rápido! | This way, quickly!
// You ran the length of the terminal. When an announcement changes a gate or a time, ask someone to confirm it.
`);
