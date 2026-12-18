/** Dots and dashes of a code, with an optional "currently sounding" symbol. */
export function Pattern({
  code,
  activeIndex = -1,
  large = false,
  label = true,
}: {
  code: string;
  activeIndex?: number;
  large?: boolean;
  label?: boolean;
}) {
  const spoken = [...code].map((s) => (s === '.' ? 'punto' : 'raya')).join(', ');
  return (
    <div
      class={`pattern ${large ? 'large' : ''}`}
      role={label ? 'img' : undefined}
      aria-label={label ? spoken : undefined}
      aria-hidden={label ? undefined : true}
    >
      {[...code].map((s, i) => (
        <span key={i} class={`${s === '.' ? 'dot' : 'dash'} ${i === activeIndex ? 'on' : ''}`} />
      ))}
    </div>
  );
}
