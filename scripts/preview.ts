/**
 * Writes lesson-preview.html: every written lesson on one plain page, with its recordings.
 * For reviewing content. The app itself does not use it.
 */
import { writeFile } from 'node:fs/promises';
import { syllabus } from '../content/syllabus/index.ts';
import { clip, clipsOf, MAIN, readingVoice, SECOND } from '../src/content/clips.ts';
import { loadLessons } from '../src/content/load-lessons.ts';
import type { Exercise } from '../src/content/schema.ts';

const esc = (s: unknown) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const all = await loadLessons();
let silent = 0;

const pages = all.map(({ lesson: l }) => {
  const plan = syllabus.days.find((d) => d.day === l.day)!;
  const ids = new Set(clipsOf(l).map((c) => c.id));
  const folder = `public/audio/p${Math.ceil(l.day / 20)}`;
  const play = (voice: Parameters<typeof clip>[0], text: string) => {
    const { id } = clip(voice, text);
    if (!ids.has(id)) { silent++; return ''; }
    return `<button data-src="${folder}/${id}.m4a" aria-label="Play">▶</button> `;
  };
  const line = (voice: Parameters<typeof clip>[0], p: { es: string; en: string }, extra = '') =>
    `<p>${play(voice, p.es)}<b lang="es">${esc(p.es)}</b> <i>${esc(p.en)}</i>${extra ? ` <small>${esc(extra)}</small>` : ''}</p>`;
  const list = (items: string[]) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

  const task = (e: Exercise) => {
    const x = e as Record<string, any>;
    const ask = [x.passage && `«${x.passage}»`, x.prompt ?? x.statement ?? x.sentence ?? x.given, x.en && `(${x.en})`, x.hint && `[${x.hint}]`].filter(Boolean).join(' ');
    const answer = x.options ? x.options[x.answer] : x.pairs ? x.pairs.map((p: any) => (Array.isArray(p) ? p : Object.values(p)).join(' = ')).join('; ')
      : x.accepted ? x.accepted.join(' / ') : x.answer !== undefined ? String(x.answer) : x.es ?? '';
    return `<li>${x.audio ? play(SECOND, x.audio) : ''}${esc(ask || (x.type === 'dictation' ? 'Write what you hear.' : 'Give the verb form.'))}`
      + `${x.options ? `<br><small>${x.options.map(esc).join(' · ')}</small>` : ''}<details><summary>Answer</summary>${esc(answer)}<br><small>${esc(x.why)}</small></details></li>`;
  };
  const tasks = (items: Exercise[]) => `<ol>${items.map(task).join('')}</ol>`;

  return `<details class="day"><summary>Day ${l.day}. ${esc(plan.title.es)} <i>${esc(plan.title.en)}</i></summary>
<p>${esc(l.welcome)}</p>
<h3>Vocabulary</h3>${l.vocabulary.items.map((v) => `<p>${play(MAIN, v.word)}<b lang="es">${esc(v.word)}</b> <small>${esc(v.say)} ${esc(v.note ?? '')}</small></p>${line(SECOND, v.example)}`).join('')}${tasks(l.vocabulary.practice)}
<h3>Grammar: ${esc(l.grammar.title)}</h3>${l.grammar.explanation.map((p) => `<p>${esc(p)}</p>`).join('')}${list(l.grammar.rules)}${l.grammar.examples.map((e) => line(SECOND, e)).join('')}${l.grammar.mistakes.map((m) => `<p><s>${esc(m.wrong)}</s> <b>${esc(m.right)}</b> <small>${esc(m.why)}</small></p>`).join('')}${tasks(l.grammar.practice)}
<h3>Listening: ${esc(l.listening.title)}</h3><p>${esc(l.listening.setting)}</p>${l.listening.lines.map((x) => `<small>${esc(x.who)}</small>${line(l.listening.cast[x.who]!, x)}`).join('')}${tasks(l.listening.questions)}
<h3>Speaking: ${esc(l.speaking.focus.title)}</h3>${l.speaking.focus.explanation.map((p) => `<p>${esc(p)}</p>`).join('')}${l.speaking.drills.map((d) => line(MAIN, d, d.tip)).join('')}${l.speaking.respond.map((r) => `<p>${esc(r.prompt)}</p>${line(SECOND, r.model)}`).join('')}
<h3>Reading: ${esc(l.reading.title)}</h3>${l.reading.paragraphs.map((p) => line(readingVoice(l.day), p)).join('')}${tasks(l.reading.questions)}
<h3>Writing</h3>${tasks(l.writing.practice)}<p>${esc(l.writing.task.prompt)}</p>${line(SECOND, l.writing.task.model)}
<h3>${l.vocabulary.items.length ? 'Quiz' : 'Assessment'}</h3>${tasks(l.quiz)}
<h3>In real life</h3><p>${esc(l.realLife.task)}</p>${l.realLife.phrases.map((p) => line(MAIN, p)).join('')}</details>`;
});

await writeFile('lesson-preview.html', `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Lesson preview</title><style>
body{font:17px/1.55 system-ui;max-width:46rem;margin:2rem auto;padding:0 1rem;background:#161616;color:#eee}
i{color:#b5b5b5;font-style:normal}small{color:#9a9a9a}s{color:#e58a7b}summary{cursor:pointer}.day{border-top:1px solid #3a3a3a;padding:.7rem 0}
.day>summary{font-size:1.2rem;font-weight:600}h3{margin:2rem 0 .5rem}p{margin:.35rem 0}li{margin:.6rem 0}
button{font:inherit;background:none;border:1px solid #777;border-radius:4px;color:inherit;cursor:pointer;padding:0 .45rem}button.on{background:#eee;color:#161616}
</style><h1>Lesson preview</h1><p>A plain page for checking the content. The real app will look nothing like this.</p>${pages.join('\n')}
<script>const a=new Audio();let on;addEventListener('click',(e)=>{const b=e.target.closest('button');if(!b)return;on?.classList.remove('on');on=b;b.classList.add('on');a.src=b.dataset.src;a.play()});a.onended=()=>on?.classList.remove('on')</script></html>`);
console.log(`Wrote lesson-preview.html: ${all.length} days, ${silent} lines without a recording`);
