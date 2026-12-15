/** Site alt klasorde yayimlanir; her ic baglanti ve varlik yolu buradan gecer. */
export function yol(goreli: string): string {
  const kok = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${kok}${goreli.replace(/^\//, '')}`;
}
