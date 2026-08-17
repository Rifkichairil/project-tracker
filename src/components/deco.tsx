export function Deco() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-40 -top-40 size-[540px] rounded-full bg-accent-soft" />
      <div className="absolute -right-24 bottom-0 size-[330px] rounded-full bg-tone-slate" />
    </div>
  );
}
