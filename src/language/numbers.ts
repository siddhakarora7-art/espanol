const SMALL = ('cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte '
  + 'veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve').split(' ');
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];

/** 34 is "treinta y cuatro". Up to 99; anything higher is left as digits. */
export function numberWord(n: number): string {
  if (n < 30) return SMALL[n] ?? String(n);
  if (n > 99) return String(n);
  return TENS[Math.floor(n / 10)]! + (n % 10 ? ` y ${SMALL[n % 10]}` : '');
}
