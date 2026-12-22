// The version that loads dragging with the page. The usual one fetches it when a tile first appears, so an early drag did nothing.
import { motion } from 'motion/react-sync';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { shuffle } from '../content/hash.ts';
import type { Exercise } from '../content/schema.ts';
import { Icon } from '../design/Icon.tsx';
import { isSpanish } from '../engine/language.ts';

type Of<T extends Exercise['type']> = Extract<Exercise, { type: T }>;

const KEYS = ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'];

/** Letters an English keyboard hides. Typing without them still works: a missing accent counts as nearly right. */
export function AccentKeys({ target, onInsert }: { target: RefObject<HTMLInputElement | HTMLTextAreaElement | null>; onInsert: (text: string) => void }) {
  const caret = useRef<number>(undefined);
  useLayoutEffect(() => {
    if (caret.current === undefined) return;
    target.current?.setSelectionRange(caret.current, caret.current);
    caret.current = undefined;
  });
  const insert = (key: string) => {
    const field = target.current;
    if (!field) return;
    const from = field.selectionStart ?? field.value.length, to = field.selectionEnd ?? from;
    caret.current = from + 1;
    onInsert(field.value.slice(0, from) + key + field.value.slice(to));
    field.focus();
  };
  return (
    <div role="group" aria-label="Spanish letters" className="mt-3 flex flex-wrap gap-1.5">
      {KEYS.map((key) => (
        // Keeping focus in the field stops phone keyboards from closing.
        <button key={key} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => insert(key)} className="es grid size-10 place-items-center rounded-control bg-raised hover:bg-line" lang="es">{key}</button>
      ))}
    </div>
  );
}

const FIELD = 'es rounded-control border border-soft bg-ground px-3 py-2 text-ink disabled:opacity-100 read-only:border-line';

/** A line or two of typed text. Enter submits. */
export function TextAnswer({ value, onChange, onSubmit, locked, spanish, label, describedBy }: {
  value: string; onChange: (text: string) => void; onSubmit: () => void; locked: boolean; spanish: boolean; label: string; describedBy?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const enter = (e: KeyboardEvent) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); onSubmit(); } };
  return (
    <div>
      <textarea
        ref={ref} rows={2} value={value} readOnly={locked} autoFocus aria-label={label} aria-describedby={describedBy} lang={spanish ? 'es' : 'en'}
        autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false}
        onChange={(e) => onChange(e.target.value.replace(/\n/g, ' '))} onKeyDown={enter}
        className={`${FIELD} block w-full resize-none text-lead ${spanish ? '' : 'font-en! text-body!'}`}
      />
      {spanish && !locked && <AccentKeys target={ref} onInsert={onChange} />}
    </div>
  );
}

/** A sentence with one blank to type into. */
export function GapAnswer({ exercise, value, onChange, onSubmit, locked }: { exercise: Of<'gap'>; value: string; onChange: (text: string) => void; onSubmit: () => void; locked: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [before, after] = exercise.sentence.split('___');
  return (
    <div>
      <p lang="es" className="font-es text-[1.75rem] leading-[1.7]">
        {before}
        <input
          ref={ref} value={value} readOnly={locked} autoFocus size={9} aria-label="The missing word" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false}
          onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); onSubmit(); } }}
          className="mx-1 max-w-[60vw] rounded-control border border-soft bg-ground px-2 py-0.5 text-center font-es text-ink [field-sizing:content] min-w-24 read-only:border-line"
        />
        {after}
      </p>
      {!locked && <AccentKeys target={ref} onInsert={onChange} />}
    </div>
  );
}

/** Pick one. Number keys work too. `reveal` shows which was right once answered. */
export function OptionAnswer({ options, chosen, answer, reveal, onChoose, label }: {
  options: string[]; chosen: number | undefined; answer: number; reveal: boolean; onChoose: (index: number) => void; label: string;
}) {
  const spanish = useMemo(() => isSpanish(options), [options]);
  useEffect(() => {
    if (reveal) return;
    const press = (e: globalThis.KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target instanceof Element && e.target.closest('input, textarea, select'))) return;
      const index = Number(e.key) - 1;
      if (options[index] !== undefined) onChoose(index);
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  });
  return (
    <div role="group" aria-label={label} className="grid gap-2.5">
      {options.map((option, i) => {
        const right = reveal && i === answer, wrong = reveal && i === chosen && i !== answer;
        return (
          <button
            key={option} type="button" disabled={reveal} aria-pressed={i === chosen} onClick={() => onChoose(i)}
            className={`flex min-h-13 items-center gap-3 rounded-control border px-4 py-2.5 text-left transition-colors ${right ? 'border-good text-good' : wrong ? 'border-bad text-bad' : i === chosen ? 'border-accent bg-accent text-ground' : `border-soft ${reveal ? 'text-soft' : 'hover:bg-raised'}`}`}
          >
            <span lang={spanish ? 'es' : undefined} className={spanish ? 'es text-lead!' : ''}>{option}</span>
            {(right || wrong) && <span className="ml-auto shrink-0 text-small font-semibold">{right ? 'Right answer' : 'Your answer'}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Build a sentence from tiles. Tap a tile to move it, or drag it where you want it. */
export function OrderAnswer({ words, value, onChange, locked }: { words: string[]; value: number[]; onChange: (order: number[]) => void; locked: boolean }) {
  const line = useRef<HTMLDivElement>(null);
  const tiles = useRef(new Map<number, HTMLElement>());
  // Letting go of a dragged tile can also count as a tap, which would move it again. Reset by the press itself:
  // on a busy device the library's own "tap started" can arrive after "drag started".
  const dragged = useRef(false);
  const place = (tile: number, x: number, y: number) => {
    const box = line.current?.getBoundingClientRect();
    if (!box) return;
    const others = value.filter((t) => t !== tile);
    if (y < box.top - 24 || y > box.bottom + 24) { onChange(others); return; }
    // The gap whose neighbours are nearest: count the tiles that come before the point, row by row.
    const index = others.filter((t) => {
      const r = tiles.current.get(t)!.getBoundingClientRect();
      return y > r.bottom || (y >= r.top - 8 && x > r.left + r.width / 2);
    }).length;
    onChange([...others.slice(0, index), tile, ...others.slice(index)]);
  };
  const tile = (index: number, placed: boolean) => (
    <motion.button
      key={index} layout ref={(el) => { if (el) tiles.current.set(index, el); }} type="button" disabled={locked}
      drag={!locked} dragSnapToOrigin dragElastic={1} dragMomentum={false} whileDrag={{ zIndex: 5, scale: 1.05 }} transition={{ duration: 0.18 }}
      onPointerDown={() => { dragged.current = false; }} onKeyDown={() => { dragged.current = false; }} onDragStart={() => { dragged.current = true; }}
      onDragEnd={(e) => { const p = 'clientX' in e ? e : undefined; if (p) place(index, p.clientX, p.clientY); }}
      onTap={() => { if (!dragged.current) onChange(placed ? value.filter((t) => t !== index) : [...value, index]); }}
      aria-label={`${words[index]}, ${placed ? 'take out' : 'add'}`} lang="es"
      className="es relative min-h-11 touch-none rounded-control border border-soft bg-raised px-3.5 py-1.5 text-lead! select-none hover:border-ink disabled:border-line"
    >
      {words[index]}
    </motion.button>
  );
  return (
    <div>
      <div ref={line} role="group" aria-label="Your sentence" className="flex min-h-16 flex-wrap items-center gap-2 border-b-2 border-soft py-2.5">
        {value.length ? value.map((i) => tile(i, true)) : <p className="text-soft">Tap the words in order, or drag them here.</p>}
      </div>
      {!(locked && value.length === words.length) && (
        <div role="group" aria-label="Words to use" className="mt-5 flex min-h-12 flex-wrap gap-2">
          {words.map((_, i) => !value.includes(i) && tile(i, false))}
        </div>
      )}
    </div>
  );
}

/** Pair each Spanish item with its meaning. Reports how many wrong pairs were tried. */
export function MatchAnswer({ exercise, onDone, locked }: { exercise: Of<'match'>; onDone: (mistakes: number) => void; locked: boolean }) {
  const { pairs, id } = exercise;
  const right = useMemo(() => shuffle(pairs.map(([, b]) => b), id + pairs[0]![0]), [pairs, id]);
  const spanish = useMemo(() => [isSpanish(pairs.map(([a]) => a)), isSpanish(pairs.map(([, b]) => b))], [pairs]);
  const [picked, setPicked] = useState<{ side: 0 | 1; index: number }>();
  const [joined, setJoined] = useState<[number, number][]>([]);
  const [missed, setMissed] = useState<[number, number]>();
  const mistakes = useRef(0);
  const status = useId();

  const pick = (side: 0 | 1, index: number) => {
    setMissed(undefined);
    if (!picked || picked.side === side) { setPicked(picked?.side === side && picked.index === index ? undefined : { side, index }); return; }
    const [a, b] = side === 1 ? [picked.index, index] : [index, picked.index];
    setPicked(undefined);
    if (pairs.some(([x, y]) => x === pairs[a]![0] && y === right[b])) {
      const next: [number, number][] = [...joined, [a, b]];
      setJoined(next);
      if (next.length === pairs.length) onDone(mistakes.current);
    } else {
      mistakes.current++;
      setMissed([a, b]);
    }
  };
  const column = (side: 0 | 1, items: string[]) => (
    <div className="grid min-w-0 content-start gap-2" role="group" aria-label={side ? 'Second column' : 'First column'}>
      {items.map((text, i) => {
        const done = joined.some((j) => j[side] === i), chosen = picked?.side === side && picked.index === i, wrong = missed?.[side] === i;
        return (
          <button
            key={`${text}${i}`} type="button" disabled={done || locked} aria-pressed={chosen} onClick={() => pick(side, i)}
            className={`flex min-h-13 items-center justify-between gap-2 rounded-control border px-3 py-2 text-left leading-snug transition-colors ${done ? 'border-line text-soft' : wrong ? 'border-bad text-bad' : chosen ? 'border-accent bg-accent text-ground' : 'border-soft hover:bg-raised'}`}
          >
            <span lang={spanish[side] ? 'es' : undefined} className={`min-w-0 wrap-anywhere ${/\p{L}{12}/u.test(text) ? 'hyphens-auto' : ''} ${spanish[side] ? 'es' : ''}`}>{text}</span>
            {done && <Icon name="done" className="size-5 shrink-0 text-good" />}
          </button>
        );
      })}
    </div>
  );
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">{column(0, pairs.map(([a]) => a))}{column(1, right)}</div>
      <p id={status} role="status" className="mt-3 min-h-6 text-soft">{missed ? 'Those two don’t go together.' : joined.length ? `${joined.length} of ${pairs.length} matched` : ''}</p>
    </div>
  );
}
