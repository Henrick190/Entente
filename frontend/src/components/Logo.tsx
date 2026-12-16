/** Le mot coupé en deux : « ent » et « ente », deux personnes qui disent la même chose. */
export function Logo() {
  return (
    <span
      role="img"
      aria-label="Entente"
      className="block text-[26px] leading-[0.78] font-semibold tracking-[-0.05em] text-ink"
    >
      <span className="block">ent</span>
      <span className="block text-primary">ente</span>
    </span>
  )
}
