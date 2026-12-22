"""Writes the manifest for the voice comparison: the same lines in every voice."""
import json
import sys

LINES = {
    "word-hola": "Hola.",
    "word-pero": "Pero. Perro.",
    "word-jueves": "Jueves.",
    "word-ciudad": "Ciudad.",
    "word-cerveza": "Cerveza.",
    "intro": "Buenos días. Me llamo Lucía y soy de México.",
    "question": "¿A qué hora sale el próximo autobús para el centro?",
    "story": "Cuando era niño, vivía cerca del mar y pasaba los veranos con mis abuelos.",
    "exclaim": "¡Qué rico! Me encantan los tacos de este mercado.",
}
VOICES = ["mx-a", "mx-b", "es-a", "es-m", "es-f"]
DIALOGUE = [
    ("mx-a", "Buenas tardes. ¿Qué le puedo ofrecer?"),
    ("mx-b", "Un café con leche, por favor. ¿Tiene algo de comer?"),
    ("mx-a", "Sí, claro. Tenemos pan dulce y tostadas."),
    ("mx-b", "Entonces, un pan dulce también. ¿Cuánto es?"),
    ("mx-a", "Son sesenta y cinco pesos."),
]
clips = [{"id": f"{v}/{k}", "text": t, "voice": v} for v in VOICES for k, t in LINES.items()]
clips += [{"id": f"{v}/intro-slow", "text": LINES["intro"], "voice": v, "speed": 0.75} for v in VOICES]
clips += [{"id": f"dialogue/{i}", "text": t, "voice": v} for i, (v, t) in enumerate(DIALOGUE)]
json.dump(clips, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(clips), "clips")
