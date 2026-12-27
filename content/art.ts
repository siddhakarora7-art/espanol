/**
 * The picture for each concrete word, by its name in Microsoft's Fluent set, or "map:" and a country for its outline.
 * Words that can't honestly be drawn, such as "también" or "el problema", are missing on purpose: their cards are set in type.
 */
export const ART: Readonly<Record<string, string>> = {
  // Phase 1
  'hola': 'waving-hand', 'buenos días': 'sunrise', 'buenas tardes': 'sun', 'buenas noches': 'crescent-moon', 'gracias': 'folded-hands', 'bien': 'thumbs-up',
  'el nombre': 'name-badge', 'el señor': 'man', 'la señora': 'woman', 'mucho gusto': 'handshake', 'el amigo, la amiga': 'people-hugging',
  'el país': 'globe-showing-americas', 'la ciudad': 'cityscape', 'el idioma': 'speaking-head', 'la persona': 'bust-in-silhouette', 'mexicano': 'map:mexico', 'español': 'map:spain', 'colombiano': 'map:colombia', 'argentino': 'map:argentina',
  'la letra': 'input-latin-letters', 'la palabra': 'speech-balloon', 'la pregunta': 'red-question-mark', 'el correo electrónico': 'e-mail', 'el teléfono': 'telephone', 'más despacio': 'snail',
  'el número': 'input-numbers', 'uno': 'keycap-1', 'dos': 'keycap-2', 'tres': 'keycap-3', 'cuatro': 'keycap-4', 'cinco': 'keycap-5', 'seis': 'keycap-6', 'siete': 'keycap-7', 'ocho': 'keycap-8', 'nueve': 'keycap-9', 'diez': 'keycap-10', 'el año': 'calendar',
  'el libro': 'closed-book', 'la silla': 'chair', 'el cuaderno': 'notebook', 'el lápiz': 'pencil', 'la pluma': 'pen', 'la mochila': 'backpack', 'la puerta': 'door', 'la ventana': 'window', 'el papel': 'page-facing-up', 'la clase': 'teacher', 'el estudiante, la estudiante': 'student',
  'el café': 'hot-beverage', 'el agua': 'droplet', 'el pan': 'bread', 'la botella': 'bottle-with-popping-cork', 'el vaso': 'tumbler-glass', 'la taza': 'teacup-without-handle', 'la mujer': 'woman', 'el hombre': 'man', 'el niño, la niña': 'child', 'el perro, la perra': 'dog', 'el gato, la gata': 'cat',
  'la hora': 'alarm-clock', 'el minuto': 'stopwatch', 'el día': 'sun', 'la semana': 'spiral-calendar', 'el mes': 'tear-off-calendar', 'la mañana': 'sunrise-over-mountains', 'la tarde': 'sunset', 'la noche': 'night-with-stars',
  'grande': 'elephant', 'pequeño': 'mouse', 'nuevo': 'sparkles', 'viejo': 'old-man', 'bonito': 'cherry-blossom', 'bueno': 'smiling-face-with-halo', 'malo': 'angry-face-with-horns',
  'la casa': 'house', 'el apartamento': 'office-building', 'la cocina': 'cooking', 'el baño': 'bathtub', 'la sala': 'couch-and-lamp', 'el jardín': 'house-with-garden', 'la cama': 'bed', 'la lámpara': 'light-bulb', 'la llave': 'key',
  'el celular': 'mobile-phone', 'la computadora': 'laptop', 'la ropa': 't-shirt', 'la camisa': 'necktie', 'los zapatos': 'mans-shoe', 'el reloj': 'watch', 'la bolsa': 'shopping-bags', 'el carro': 'automobile', 'la bicicleta': 'bicycle', 'la foto': 'camera',
  'el dinero': 'money-with-wings', 'la idea': 'thought-balloon', 'el tiempo': 'hourglass-not-done', 'alto': 'giraffe', 'joven': 'boy', 'simpático': 'smiling-face-with-smiling-eyes', 'inteligente': 'brain', 'divertido': 'party-popper',
  'hablar': 'speaking-head', 'trabajar': 'office-worker', 'estudiar': 'books', 'escuchar': 'headphone', 'comprar': 'shopping-cart', 'caminar': 'person-walking', 'cocinar': 'cook', 'llegar': 'airplane-arrival', 'mirar': 'eyes', 'el trabajo': 'briefcase', 'la música': 'musical-notes',
  'comer': 'fork-and-knife', 'beber': 'cup-with-straw', 'leer': 'open-book', 'aprender': 'graduation-cap', 'correr': 'person-running', 'vender': 'label', 'vivir': 'houses', 'escribir': 'writing-hand', 'abrir': 'unlocked', 'recibir': 'inbox-tray', 'la comida': 'pot-of-food', 'el mensaje': 'incoming-envelope',
  'la escuela': 'school', 'la oficina': 'office-building', 'el parque': 'national-park', 'la tienda': 'convenience-store', 'el mercado': 'department-store', 'el restaurante': 'fork-and-knife-with-plate', 'el hospital': 'hospital', 'el banco': 'bank', 'la playa': 'beach-with-umbrella', 'el cine': 'cinema', 'la biblioteca': 'books', 'la gente': 'busts-in-silhouette',
  'el fin de semana': 'spiral-calendar', 'la televisión': 'television', 'la película': 'clapper-board', 'la canción': 'musical-note', 'la revista': 'open-book', 'la noticia': 'newspaper',
};
