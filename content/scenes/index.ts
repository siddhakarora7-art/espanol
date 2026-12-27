import { scene, type Scene } from '../../src/world/scene.ts';

const cafe = scene({
  id: 'cafe', title: 'El Café Luna | Café Luna', day: 10, deep: true, voice: 'mx-b', asks: 'mx-b', talk: 'coffee',
  setting: 'Rosa’s café in Mexico City, just after she opens at half past seven. The light comes in from the street and nobody has sat down yet.',
}, `
taza @ -1.05 1.02 1.25 = la taza | the cup :: La taza está en la mesa. | The cup is on the table.
silla @ 0.1 0.52 1.72 = la silla | the chair :: La silla es verde. | The chair is green.
mesa @ -0.72 0.8 1.5 = la mesa | the table :: Una mesa para dos, por favor. | A table for two, please.
cafetera @ 1.15 1.72 -1.75 = la cafetera | the coffee machine :: La cafetera hace mucho ruido. | The coffee machine is very noisy.
pan @ 2.45 1.45 -1.35 = el pan dulce | the sweet bread :: Hay pan dulce todos los días. | There’s sweet bread every day.
reloj @ -0.6 3.05 -2.35 = el reloj | the clock :: El reloj está en la pared. | The clock is on the wall.
ventana @ -2.95 1.95 0.3 = la ventana | the window :: Hay una mesa cerca de la ventana. | There’s a table near the window.
puerta @ -2.63 1.22 -1.35 = la puerta | the door :: La puerta está abierta. | The door is open.
lampara @ 0.55 2.75 -0.6 = la lámpara | the lamp :: Las lámparas son amarillas. | The lamps are yellow.
menu @ 2.35 2.75 -2.35 = el menú | the menu :: El menú está en la pared. | The menu is on the wall.
planta @ -1.5 0.98 -2.0 = la planta | the plant :: La planta necesita agua. | The plant needs water.
gato @ 1.65 0.35 1.35 = el gato | the cat :: El gato duerme en el café. | The cat sleeps in the café.
caja @ 0.15 1.45 -1.4 = la caja | the till :: Pagamos en la caja. | We pay at the till.
botella @ 1.85 2.12 -2.2 = la botella | the bottle :: La botella de leche está fría. | The bottle of milk is cold.
azucar @ -1.35 0.98 1.5 = el azúcar | the sugar :: El café, sin azúcar. | Coffee, without sugar.
? Rosa: ¿Qué hora es? No tengo mi celular. | What time is it? I don’t have my phone. => reloj // She needs to know the time: “el reloj”.
? Rosa: ¡Tiene sueño! Siempre duerme aquí. | He’s sleepy! He always sleeps here. => gato // Only one thing in the café sleeps.
? Rosa: Está seca. Necesita un poco de agua. | It’s dry. It needs a little water. => planta // “Seca” ends in a, so she means something feminine: la planta.
? Rosa: Hace calor. ¿La abrimos? | It’s hot. Shall we open it? => ventana // “La” stands for a feminine noun, and the door is already open.
? Rosa: Sin ella, no hay café. | Without it, there’s no coffee. => cafetera // “Ella” can be a thing: la cafetera.
? Rosa: ¿Tiene hambre? Es dulce. | Are you hungry? It’s sweet. => pan // Sweet, and you eat it when you’re hungry.
`);

const market = scene({
  id: 'mercado', title: 'El mercado | The market', day: 15, deep: true, voice: 'mx-b', asks: 'mx-a', talk: 'market',
  setting: 'A covered market in Mexico City on a Saturday morning. Paper flags hang over the stalls, and everyone is calling out their prices.',
}, `
aguacate @ -2.15 1.12 0.95 = el aguacate | the avocado :: El aguacate es para hoy. | The avocado is for today.
mango @ -1.3 1.12 0.95 = el mango | the mango :: El mango es amarillo y dulce. | The mango is yellow and sweet.
jitomate @ -0.45 1.12 0.95 = el jitomate | the red tomato :: Un kilo de jitomates, por favor. | A kilo of tomatoes, please.
limon @ 0.4 1.12 0.95 = el limón | the lime :: En México, el limón es verde. | In Mexico, the “limón” is green.
naranja @ 1.25 1.12 0.95 = la naranja | the orange :: Tres naranjas y dos limones. | Three oranges and two limes.
chile @ 2.1 1.12 0.95 = el chile | the chilli :: ¿Este chile es picante? | Is this chilli hot?
pina @ -1.75 1.85 -0.15 = la piña | the pineapple :: La piña es muy grande. | The pineapple is very big.
platano @ -0.4 1.62 0.06 = el plátano | the banana :: Los plátanos están verdes. | The bananas are green.
sandia @ 0.9 1.75 -0.15 = la sandía | the watermelon :: La sandía es roja por dentro. | The watermelon is red inside.
bascula @ 2.35 2.15 0.1 = la báscula | the scales :: La báscula marca un kilo. | The scales say one kilo.
flores @ 3.55 1.0 0.9 = las flores | the flowers :: Las flores son de Xochimilco. | The flowers are from Xochimilco.
canasta @ -3.35 0.6 1.35 = la canasta | the basket :: Tengo la canasta llena. | My basket is full.
pinata @ -2.6 3.0 0.2 = la piñata | the piñata :: La piñata es para el cumpleaños de Nico. | The piñata is for Nico’s birthday.
papel @ 0.6 3.55 0.5 = el papel picado | the cut-paper flags :: El papel picado es de muchos colores. | The paper flags are lots of colours.
toldo @ 1.9 2.85 0.75 = el toldo | the awning :: El toldo es rojo y blanco. | The awning is red and white.
? Don Julián: Es verde y pequeño, para los tacos. | It’s green and small, for the tacos. => limon // The avocado is green too, but nobody squeezes one over a taco.
? Don Julián: Es verde por fuera y roja por dentro. | It’s green outside and red inside. => sandia // “Roja”, so it’s feminine: la sandía.
? Don Julián: Son rojas y blancas, para la abuela. | They’re red and white, for my grandmother. => flores // “Rojas y blancas”: feminine and plural.
? Don Julián: ¡Cuidado! Es muy picante. | Careful! It’s very hot. => chile // “Picante” is hot from chilli. “Caliente” is hot from the fire.
? Don Julián: ¿Cuánto es? ¿Un kilo o dos? | How much is it? One kilo or two? => bascula // It gives the weight.
? Don Julián: Dentro hay dulces para los niños. | Inside there are sweets for the children. => pinata // You break it at a party, and the sweets fall out.
`);

const restaurant = scene({
  id: 'restaurante', title: 'El restaurante | The restaurant', day: 20, deep: false, voice: 'mx-b', asks: 'mx-a', talk: 'friends',
  setting: 'The small restaurant where you meet Diego. The table is laid, and the waiter is on his way.',
}, `
menu @ 0.155 0.655 = el menú | the menu :: ¿Me trae el menú, por favor? | Could you bring me the menu, please?
mesero @ 0.795 0.36 = el mesero | the waiter :: El mesero es muy amable. | The waiter is very kind.
plato @ 0.42 0.795 = el plato | the plate :: El plato es azul. | The plate is blue.
tenedor @ 0.295 0.79 = el tenedor | the fork :: Me falta un tenedor. | I’m missing a fork.
cuchillo @ 0.535 0.79 = el cuchillo | the knife :: El cuchillo está a la derecha. | The knife is on the right.
cuchara @ 0.575 0.79 = la cuchara | the spoon :: Una cuchara para la sopa, por favor. | A spoon for the soup, please.
servilleta @ 0.245 0.83 = la servilleta | the napkin :: La servilleta está limpia. | The napkin is clean.
sopa @ 0.42 0.715 = la sopa | the soup :: La sopa está caliente. | The soup is hot.
vaso @ 0.625 0.69 = el vaso | the glass :: Un vaso de agua, por favor. | A glass of water, please.
jarra @ 0.705 0.64 = la jarra | the jug :: La jarra de agua es para todos. | The jug of water is for everyone.
sal @ 0.805 0.73 = la sal | the salt :: ¿Me pasas la sal? | Can you pass me the salt?
vela @ 0.325 0.6 = la vela | the candle :: Hay una vela en la mesa. | There’s a candle on the table.
silla @ 0.05 0.62 = la silla | the chair :: ¿Esta silla está libre? | Is this chair free?
cuadro @ 0.36 0.22 = el cuadro | the picture :: Me gusta el cuadro. | I like the picture.
cuenta @ 0.905 0.81 = la cuenta | the bill :: La cuenta, por favor. | The bill, please.
? Mesero: Es para la sopa. | It’s for the soup. => cuchara // You’d make a mess with the fork.
? Mesero: Aquí está. Son doscientos pesos. | Here it is. That’s two hundred pesos. => cuenta // You’re given the total when you’ve finished.
? Mesero: Para la boca y las manos. | For your mouth and hands. => servilleta // “La boca” is the mouth, “las manos” the hands.
? Mesero: Por la noche apagamos la luz y tenemos esto. | In the evening we turn off the lights and have this. => vela // It gives light: “la vela”.
? Mesero: Aquí está toda la comida que tenemos. | Here’s all the food we have. => menu // He’s offering you the list, not the kitchen.
? Mesero: ¿La sopa no tiene sabor? Un poco de esto. | The soup has no taste? A little of this. => sal // “Sabor” is taste, and salt brings it out.
`);

const street = scene({
  id: 'calle', title: 'Una calle de Madrid | A street in Madrid', day: 40, deep: false, voice: 'es-f', asks: 'es-f', talk: 'directions',
  setting: 'The centre of Madrid at half past ten in the morning. Carmen walks to work this way.',
}, `
semaforo @ 0.5 0.5 = el semáforo | the traffic light :: El semáforo está en rojo. | The light is red.
farola @ 0.302 0.4 = la farola | the street lamp :: Nos vemos al lado de la farola. | See you by the street lamp.
balcon @ 0.135 0.27 = el balcón | the balcony :: Hay flores en el balcón. | There are flowers on the balcony.
edificio @ 0.42 0.2 = el edificio | the building :: Es un edificio muy antiguo. | It’s a very old building.
autobus @ 0.72 0.62 = el autobús | the bus :: El autobús va al centro. | The bus goes to the centre.
parada @ 0.93 0.52 = la parada | the stop :: La parada está enfrente. | The stop is opposite.
paso @ 0.5 0.87 = el paso de cebra | the zebra crossing :: Cruza por el paso de cebra. | Cross at the zebra crossing.
acera @ 0.1 0.9 = la acera | the pavement :: En Madrid las aceras son anchas. | In Madrid the pavements are wide.
metro @ 0.375 0.66 = el metro | the underground :: ¿Vamos en metro? | Shall we take the underground?
farmacia @ 0.6 0.4 = la farmacia | the chemist’s :: La farmacia tiene una cruz verde. | The chemist’s has a green cross.
terraza @ 0.185 0.74 = la terraza | the outside tables :: ¿Nos sentamos en la terraza? | Shall we sit outside?
arbol @ 0.235 0.32 = el árbol | the tree :: El árbol da sombra. | The tree gives shade.
bicicleta @ 0.85 0.8 = la bicicleta | the bicycle :: Voy al trabajo en bicicleta. | I cycle to work.
buzon @ 0.445 0.7 = el buzón | the postbox :: En España los buzones son amarillos. | In Spain postboxes are yellow.
cafe @ 0.09 0.55 = la cafetería | the café :: La cafetería abre a las siete. | The café opens at seven.
? Carmen: Está en rojo. ¡Espera! | It’s red. Wait! => semaforo // Masculine and red: el semáforo.
? Carmen: Quiero mandar una carta. | I want to post a letter. => buzon // “Una carta” is a letter, so you need the yellow postbox.
? Carmen: Me duele la cabeza. Necesito algo. | I have a headache. I need something. => farmacia // Look for the green cross.
? Carmen: Hay que cruzar por aquí. | You have to cross here. => paso // “Cruzar” is to cross.
? Carmen: ¿Bajamos? Es la línea dos. | Shall we go down? It’s line two. => metro // You go down to it, and it has lines.
? Carmen: Hace sol. ¿Tomamos algo fuera? | It’s sunny. Shall we have a drink outside? => terraza // “Fuera” is outside, and that’s where the terrace is.
`);

const airport = scene({
  id: 'aeropuerto', title: 'El aeropuerto | The airport', day: 55, deep: false, voice: 'mx-b', asks: 'mx-b', talk: 'airport',
  setting: 'The departures hall in Mexico City. Through the glass you can see your plane.',
}, `
mostrador @ 0.2 0.64 = el mostrador | the check-in desk :: El mostrador está a la izquierda. | The check-in desk is on the left.
maleta @ 0.385 0.8 = la maleta | the suitcase :: La maleta pesa mucho. | The suitcase is very heavy.
mochila @ 0.475 0.83 = la mochila | the backpack :: La mochila va conmigo. | The backpack is coming with me.
bascula @ 0.075 0.8 = la báscula | the scales :: Ponga la maleta en la báscula. | Put the suitcase on the scales.
pantalla @ 0.56 0.21 = la pantalla | the screen :: La puerta está en la pantalla. | The gate is on the screen.
avion @ 0.79 0.37 = el avión | the plane :: El avión sale a la una. | The plane leaves at one.
torre @ 0.955 0.3 = la torre de control | the control tower :: Hablan con la torre de control. | They’re talking to the control tower.
puerta @ 0.735 0.62 = la puerta de embarque | the boarding gate :: La puerta de embarque es la catorce. | The boarding gate is number fourteen.
asiento @ 0.9 0.77 = el asiento | the seat :: Hay asientos libres. | There are free seats.
pasaporte @ 0.285 0.555 = el pasaporte | the passport :: El pasaporte, por favor. | Your passport, please.
boleto @ 0.135 0.545 = el boleto | the ticket :: Tengo el boleto en el celular. | I have the ticket on my phone.
carrito @ 0.6 0.79 = el carrito | the trolley :: Necesito un carrito para las maletas. | I need a trolley for the suitcases.
reloj @ 0.4 0.13 = el reloj | the clock :: El reloj marca las doce. | The clock says twelve.
agente @ 0.205 0.45 = la agente | the agent :: La agente me da el pasaporte. | The agent gives me my passport.
salida @ 0.735 0.47 = la salida | the exit, the departure :: La salida es por aquí. | The exit is this way.
? Agente: ¿Cuánto pesa? Póngala aquí. | How much does it weigh? Put it here. => bascula // “Aquí” is where things are weighed.
? Agente: ¿Me lo enseña? Quiero ver la foto. | Will you show it to me? I want to see the photo. => pasaporte // “Lo”, and it has your photo in it.
? Agente: Mírela: el vuelo sale con retraso. | Look at it: the flight is delayed. => pantalla // “La” again: la pantalla, where the times are.
? Agente: ¿Muchas maletas? Tome uno. | Lots of suitcases? Take one. => carrito // “Uno” is masculine, and it has wheels.
? Agente: ¿Está cansado? Hay muchos libres. | Are you tired? There are plenty free. => asiento // Something to sit on while you wait.
? Agente: Embarcamos por ahí. | We board through there. => puerta // “Embarcar” gives you “la puerta de embarque”.
`);

/** In the order the course opens them. */
export const scenes: readonly Scene[] = [cafe, market, restaurant, street, airport];
