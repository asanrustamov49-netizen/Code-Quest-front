/** Русское склонение: ruPlural(5, ["день", "дня", "дней"]) → «дней». */
export function ruPlural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

export function enPlural(n: number, one: string, other: string): string {
  return n === 1 ? one : other;
}
