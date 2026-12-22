"""Builds one self-contained page for comparing voices: python samples-page.py CLIPS_DIR OUT.html"""
import base64
import html
import json
import sys
from pathlib import Path

clips, out = Path(sys.argv[1]), Path(sys.argv[2])
VOICES = [
    ("mx-a", "A", "Mexico", "Deeper. Planned main voice"),
    ("mx-b", "B", "Mexico", "Higher. Planned second voice"),
    ("es-a", "C", "Spain", "Deeper, noticeably faster"),
    ("es-m", "D", "Spain", "Deeper"),
    ("es-f", "E", "Spain", "Higher"),
]
LINES = [
    ("Single words", "word-hola", "Hola.", "Hello."),
    ("Single words", "word-pero", "Pero. Perro.", "But. Dog. Is the r different?"),
    ("Single words", "word-jueves", "Jueves.", "Thursday. A throaty j?"),
    ("Single words", "word-ciudad", "Ciudad.", "City."),
    ("Single words", "word-cerveza", "Cerveza.", "Beer. Spain should say th for c and z."),
    ("Sentences", "intro", "Buenos días. Me llamo Lucía y soy de México.", "Good morning. My name is Lucía and I’m from Mexico."),
    ("Sentences", "intro-slow", "The same sentence, slowed to 75%", "This is how slow playback will sound."),
    ("Sentences", "question", "¿A qué hora sale el próximo autobús para el centro?", "What time does the next bus to the centre leave?"),
    ("Sentences", "exclaim", "¡Qué rico! Me encantan los tacos de este mercado.", "Delicious! I love this market’s tacos."),
    ("Sentences", "story", "Cuando era niño, vivía cerca del mar y pasaba los veranos con mis abuelos.", "When I was a child, I lived near the sea and spent summers with my grandparents."),
]
DIALOGUE = [
    ("A", "Buenas tardes. ¿Qué le puedo ofrecer?"),
    ("B", "Un café con leche, por favor. ¿Tiene algo de comer?"),
    ("A", "Sí, claro. Tenemos pan dulce y tostadas."),
    ("B", "Entonces, un pan dulce también. ¿Cuánto es?"),
    ("A", "Son sesenta y cinco pesos."),
]
data = {
    str(p.relative_to(clips).with_suffix("")): base64.b64encode(p.read_bytes()).decode()
    for p in sorted(clips.rglob("*.m4a"))
}
e = html.escape
rows, group = [], None
for section, key, es, en in LINES:
    if section != group:
        rows.append(f'<h2>{e(section)}</h2>')
        group = section
    lang = ' lang="es"' if key != "intro-slow" else ""
    buttons = "".join(
        f'<button data-play="{v}/{key}" aria-label="Voice {n}, {e(place)}: {e(es)}">{n}</button>'
        for v, n, place, _ in VOICES
    )
    rows.append(f'<div class="row"><p{lang} class="es">{e(es)}</p><p class="en">{e(en)}</p><div class="keys">{buttons}</div></div>')
key = "".join(f"<li><b>{n}</b><span>{e(place)}</span><small>{e(note)}</small></li>" for _, n, place, note in VOICES)
talk = "".join(f'<p class="es" lang="es" data-line="{i}"><b>{who}</b> {e(t)}</p>' for i, (who, t) in enumerate(DIALOGUE))
out.write_text(f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ESPAÑOL voice samples</title><style>
:root{{color-scheme:dark;--ink:#ece9e2;--dim:#a09c93;--line:#34363b;--on:#f0a63a}}
*{{box-sizing:border-box}}body{{margin:0;background:#16181b;color:var(--ink);font:16px/1.5 system-ui,sans-serif}}
main{{max-width:760px;margin:auto;padding:40px 20px 80px}}h1{{font-size:28px;line-height:1.2;margin:0 0 8px}}
h2{{font-size:18px;margin:40px 0 4px}}.lead{{color:var(--dim);max-width:60ch;margin:0 0 24px}}
ul{{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}}li{{display:grid;grid-template-columns:32px 80px 1fr;padding:10px 0;border-bottom:1px solid var(--line);align-items:baseline}}
small{{color:var(--dim);font-size:15px}}.row{{padding:16px 0;border-bottom:1px solid var(--line)}}
.es{{font:20px/1.4 Georgia,serif;margin:0}}.en{{color:var(--dim);margin:2px 0 10px}}.keys{{display:flex;gap:8px}}
button{{font:600 16px system-ui;color:var(--ink);background:#24272c;border:1px solid var(--line);border-radius:6px;min-width:48px;height:44px;cursor:pointer}}
button:hover{{border-color:var(--dim)}}button:focus-visible{{outline:2px solid var(--on);outline-offset:2px}}
button.on{{background:var(--on);border-color:var(--on);color:#16181b}}#talk{{padding:0 18px;margin-bottom:14px}}
[data-line]{{padding:4px 0}}[data-line] b{{font:600 14px system-ui;color:var(--dim);margin-right:8px}}[data-line].on{{color:var(--on)}}
</style></head><body><main>
<h1>Choose the voices for your course</h1>
<p class="lead">Press a letter to hear that voice say the line. Listen for words that sound wrong, robotic or unclear, because you will hear these voices every day.</p>
<ul>{key}</ul>
<h2>A short conversation</h2><button id="talk">Play voices A and B together</button>{talk}
{''.join(rows)}
</main><script>
const clips={json.dumps(data)};const audio=new Audio();let token=0;
const clear=()=>document.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));
function play(id,mark){{const mine=++token;clear();mark.classList.add('on');audio.src='data:audio/mp4;base64,'+clips[id];
return new Promise(done=>{{audio.onended=()=>{{if(mine===token){{clear();done(true)}}}};audio.onerror=()=>done(false);audio.play().catch(()=>done(false))}})}}
document.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>play(b.dataset.play,b));
document.getElementById('talk').onclick=async()=>{{for(const line of document.querySelectorAll('[data-line]'))if(!await play('dialogue/'+line.dataset.line,line))break}};
</script></body></html>""", encoding="utf-8")
print(f"{len(data)} clips, {out.stat().st_size / 1e6:.1f} MB")
