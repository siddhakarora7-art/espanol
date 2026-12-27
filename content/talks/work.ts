import { talk } from '../../src/world/talk.ts';

export const work = talk({
  id: 'work', title: 'El proyecto | Discussing work', day: 70, cast: { Jorge: 'es-a' }, you: 'mx-b',
  setting: 'A video call. You’re designing posters for a theatre in Madrid. Jorge, your contact there, expected them yesterday, and one of the three isn’t finished.',
  goal: 'Be honest about the delay, agree on a new date you can keep, and still get the next job.',
  ability: 'Explained a delay at work and agreed a new date',
  glosses: 'perdona=sorry; falta=is missing; medio=half; avisé=I let you know; mandé=I sent; enseñar=to show; enseñas=you show; enseñártelos=to show them to you; ahora mismo=right now; mejor=better; protagonista=lead; verse=to be seen; estrenamos=we’re opening; cobras=you charge; rondas=rounds; ofreces=you offer; ya=already; duda=doubt; cartel=poster; carteles=posters; vale=OK, in Spain; oye=listen; proyecto=project; diseño=design; diseños=designs; diseñar=to design; entrega=delivery; entregar=to deliver; entregado=delivered; entrego=I’ll deliver; plazo=deadline; fecha=date; imprenta=printer’s; imprimir=to print; retraso=delay; cliente=client; tercero=third; tercer=third; versión=version; versiones=versions; archivo=file; archivos=files; enviar=to send; envío=I’ll send; enviado=sent; mandar=to send; mando=I’ll send; mandado=sent; listos=ready; listo=ready; actriz=actress; actor=actor; foto=photo; fotos=photos; cambio=change; cambios=changes; presupuesto=budget; presupuestos=quotes; cobrar=to charge; cobro=I charge; euros=euros; trescientos=three hundred; cuatrocientos=four hundred; mil=a thousand; culpa=fault; sinceramente=honestly; sincero=honest; te=you, to you; le=him; lo=it; los=them; las=them; me=me; se=himself; nos=us; mediodía=midday; martes=Tuesday; lunes=Monday; miércoles=Wednesday; jueves=Thursday; estreno=opening night; obra=play; contrato=contract; avisar=to let someone know; avisarte=to let you know; avisado=let you know; aviso=I’ll let you know; puntual=on time; proponer=to suggest; propongo=I suggest; propuesta=proposal; tipografía=typeface; letra=lettering; color=colour; fondo=background; rojo=red; temporada=season; octubre=October; seis=six; cuenta conmigo=count on me; cuenta=count; explicación=explanation; explicar=to explain; ayer=yesterday; razón=reason; probado=tried; hecho=done; dicho=said; visto=seen; puesto=put; sido=been; siento=I’m sorry; dos=two; perfecto=perfect; exacto=exactly; duro=tough',
}, `
@start
¡Hola, Alex! ¿Qué tal? Oye, ¿has terminado los carteles? | Hi, Alex! How are things? Listen, have you finished the posters?
> He terminado dos. El tercero no está listo, y lo siento. | I’ve finished two. The third one isn’t ready, and I’m sorry. => why +p +c #honest // The good news, the bad news and an apology, in one breath.
> Sí, casi. | Yes, nearly. => nearly -c // “Casi” is doing a lot of work there. Jorge has heard it before.
> Hola, Jorge. ¿Cómo está el tiempo en Madrid? | Hi, Jorge. How’s the weather in Madrid? => weather // He’ll answer. Then he’ll ask again.
@weather
Hace sol. ¿Y los carteles? | It’s sunny. And the posters?
> Tienes razón, perdona. Hay dos listos, y falta uno. | You’re right, sorry. Two are ready and there’s one to go. => why +p +c #honest // “Falta uno” is the natural way to say one is still missing.
> Casi están. | They’re nearly there. => nearly -c // He asked twice. He knows what that means.
@nearly
¿Casi? ¿Cuántos has terminado? | Nearly? How many have you finished?
> Dos. El tercero todavía no. Perdona, debí decírtelo antes. | Two. Not the third yet. Sorry, I should have told you sooner. => why +p +c #honest // Late, but honest, and you named the real mistake.
> Bueno… dos y medio. | Well… two and a half. => why // Jorge laughs, but he’s writing something down.
@why
Vaya. La imprenta los esperaba ayer. ¿Qué ha pasado? | Oh dear. The printer’s expected them yesterday. What happened?
> Recibí las fotos tarde, y no te avisé a tiempo. | I got the photos late, and I didn’t let you know in time. => show +p +c #honest // The reason, and your own part in it. That’s how you keep someone’s trust.
> Las fotos llegaron tarde. Es culpa del teatro. | The photos came late. It’s the theatre’s fault. => blame -p // Jorge works for the theatre.
> He tenido muchos problemas. | I’ve had a lot of problems. => blame -c // What kind? He can’t help with “problems”.
@blame
Las fotos las mandé yo, Alex. ¿Por qué no me lo has dicho antes? | I sent those photos, Alex. Why didn’t you tell me sooner?
> Es verdad. Debí avisarte. Lo siento mucho. | That’s true. I should have let you know. I’m very sorry. => show +p +c #honest // No excuses. It’s quicker, and it works.
> Estaba ocupado con otras cosas. | I was busy with other things. => show -p // Your client has just heard that he comes second.
@show
Bueno. ¿Me enseñas los dos que tienes? | All right. Will you show me the two you have?
> Claro. Te los mando ahora mismo. | Of course. I’ll send them to you right now. => look +p +c // “Te los”: to you, them. The person comes before the thing.
> Prefiero enseñártelos el lunes. | I’d rather show you on Monday. => proof -c // He wants to be sure they exist.
@proof
Alex, los necesito hoy. La imprenta empieza con esos dos. | Alex, I need them today. The printer’s starts with those two.
> Entiendo. Te los mando ahora. | I understand. I’ll send them to you now. => look +p +c // That’s the answer he was hoping for.
@look
¡Me gustan! Pero el nombre de la actriz es muy pequeño. ¿Lo puedes cambiar? | I like them! But the actress’s name is very small. Can you change it?
> Sí, lo hago más grande. ¿Algo más? | Yes, I’ll make it bigger. Anything else? => when +p +c // You accepted it, and asked for everything at once so there’s no third round.
> Creo que así se ve mejor, pero lo cambio si quieres. | I think it looks better like this, but I’ll change it if you like. => when +c // You gave a professional opinion and left the choice to him.
> No. Está bien así. | No. It’s fine like that. => actress -p // It may be. Say why, or he’ll only hear the “no”.
@actress
Ella es la protagonista, Alex. Su nombre tiene que verse. | She’s the lead, Alex. Her name has to be visible.
> Tienes razón. Lo cambio hoy. | You’re right. I’ll change it today. => when +p +c // “Tienes razón” costs nothing, and it’s true.
@when
Perfecto. ¿Y para cuándo tienes el tercero? | Perfect. And when will you have the third one?
> Para el martes a mediodía. Si pasa algo, te aviso antes. | By Tuesday midday. If anything comes up, I’ll let you know beforehand. => ok +p +c #date // “Para” sets a deadline. A day, an hour and a promise he can trust.
> Mañana por la mañana. | Tomorrow morning. => rush // Can you, honestly? One more broken date would be the last.
> Pronto. | Soon. => soon -c // “Pronto” isn’t a date.
@soon
“Pronto” no me ayuda. Necesito una fecha. | “Soon” doesn’t help me. I need a date.
> Tienes razón: el martes a mediodía. | You’re right: Tuesday at midday. => ok +p +c #date // Now the printer’s can plan.
> No sé. Es difícil decirlo. | I don’t know. It’s hard to say. => ok -c // He has to phone the printer’s without an answer.
@rush
¿Mañana? ¿Estás seguro? Prefiero una fecha de verdad. | Tomorrow? Are you sure? I’d rather have a real date.
> Tienes razón. El martes a mediodía es más seguro. | You’re right. Tuesday at midday is safer. => ok +p +c #date // Better a later date you keep than an early one you miss.
> Sí, sí, mañana. | Yes, yes, tomorrow. => ok -c // He heard two “sí”s, and doesn’t believe either.
@ok
Vale, se lo digo a la imprenta. Otra cosa: en octubre estrenamos otra obra. ¿Te interesa? | OK, I’ll tell the printer’s. Another thing: we’re opening another play in October. Are you interested?
> Sí, me interesa mucho. ¿Para cuándo lo necesitas? | Yes, I’m very interested. When do you need it by? => price +p +c // Interest first, then the date. You’ve learned something today.
> ¿Cuánto pagas? | How much do you pay? => price -p // You’ll get there. Show some interest in the work first.
> No sé, tengo mucho trabajo. | I don’t know, I’ve got a lot of work. => end // Honest, and the offer goes to someone else.
@price
Para el quince de septiembre. ¿Cuánto cobras por un cartel? | For the fifteenth of September. How much do you charge for a poster?
> Cuatrocientos euros, con dos rondas de cambios. | Four hundred euros, with two rounds of changes. => end +c #price // The price, and exactly what it includes.
> No sé, ¿cuánto me ofreces? | I don’t know, how much are you offering? => end // He’ll name the lowest figure he can.
> Lo pienso y te mando un presupuesto mañana. | I’ll think about it and send you a quote tomorrow. => end +p +c #price // Perfectly professional. Just remember to send it.
@end
Muy bien. Gracias por ser claro conmigo. | Very good. Thanks for being straight with me.
~ #honest#date#price:hired; #date:kept; doubt
=hired great: The October job is yours
¡Hablamos el martes! | We’ll talk on Tuesday!
// The posters were a day late and Jorge trusts you more than before, because you told him the truth and gave him a date.
=kept fine: The date is saved
Hasta el martes, entonces. | Until Tuesday, then.
// The printer’s can plan again. Jorge will see how Tuesday goes before he talks about October.
=doubt rough: Jorge calls someone else
Bueno, ya te llamo yo. | Right, I’ll call you.
// He likes your work, but he can’t plan with “pronto”. A clear date, even a late one, would have kept the job.
`);
