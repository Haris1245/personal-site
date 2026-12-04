// Real ink is never even. A typewriter ribbon leaves some letters fainter than others, and a rubber
// stamp prints patchy. These filters knock a little noise out of the text's alpha so it reads as printed
// into the paper rather than laid over it.
export default function InkFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <filter id="ink-typed" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="noise" />
        <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.3 0 0 0 1.3" result="mask" />
        <feComposite in="SourceGraphic" in2="mask" operator="in" result="patchy" />
        <feGaussianBlur in="patchy" stdDeviation="0.2" />
      </filter>
      <filter id="ink-stamp" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.45" numOctaves="3" seed="9" result="noise" />
        <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.4 0 0 0 1.85" result="mask" />
        <feComposite in="SourceGraphic" in2="mask" operator="in" result="patchy" />
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="1" seed="2" result="wobble" />
        <feDisplacementMap in="patchy" in2="wobble" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
