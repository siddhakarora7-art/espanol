import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/** Spanish text. Sets the typeface and tells screen readers which language to speak. */
export const Es = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <span lang="es" className={`es ${className}`}>{children}</span>
);

let firstPage = true;

/** The page's main heading. Names the browser tab, and takes focus when you arrive from another page. */
export function PageHeading({ title, className = '', style, lang, children }: {
  title: string; className?: string; style?: CSSProperties; lang?: string; children: ReactNode;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = title === 'ESPAÑOL' ? title : `${title} | ESPAÑOL`;
    if (firstPage) firstPage = false;
    else ref.current?.focus({ preventScroll: true });
  }, [title]);
  return <h1 ref={ref} tabIndex={-1} lang={lang} className={className} style={style}>{children}</h1>;
}

/** Tells the headline style how long a title is. */
export const fit = (text: string) =>
  ({ '--fit': Math.max(3.4, ...text.split(/\s+/).map((word) => word.length), text.length / 1.6) }) as CSSProperties;
