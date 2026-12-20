// Isometric illustration built from left, right and top projections of each carton.
function Parcel({
  x,
  y,
  width: w,
  depth: d,
  height: h,
}: {
  x: number
  y: number
  width: number
  depth: number
  height: number
}) {
  return (
    <g
      transform={'translate(' + x + ',' + y + ')'}
      stroke="#6491eb"
      strokeWidth=".85"
      strokeLinejoin="round"
    >
      <g transform="matrix(1 .5 -1 .5 0 0)">
        <rect width={w} height={d} fill="#f2f8ff" />
        <rect width={w * 0.23} x={w * 0.385} height={d} fill="#c2dafe" stroke="none" />
        <path d={'M' + w / 2 + ' 0v' + d} strokeWidth=".7" />
      </g>
      <g transform={'matrix(1 .5 0 1 ' + -d + ' ' + d / 2 + ')'}>
        <rect width={w} height={h} fill="url(#front)" />
        <rect width={w * 0.23} x={w * 0.385} height={h * 0.3} fill="#9cbeff" stroke="none" />
        <g transform={'translate(6 ' + (h - 16) + ')'} strokeWidth="1.5">
          <path d="M0 0h16M0 4h11" />
          <path d="M0 8h13" strokeWidth="1" />
        </g>
      </g>
      <g transform={'matrix(1 -.5 0 1 ' + (w - d) + ' ' + (d + w) / 2 + ')'}>
        <rect width={d} height={h} fill="url(#side)" />
        <rect x="6" y="9" width={d * 0.53} height={h * 0.4} rx="1.5" fill="#fafdff" />
        <path d="M10 14h12M10 17h7" />
        <path
          d={
            'M10 21v' +
            h * 0.12 +
            'm3 0v-' +
            h * 0.12 +
            'm2 0v' +
            h * 0.12 +
            'm4 0v-' +
            h * 0.12 +
            'm2 0v' +
            h * 0.12
          }
          strokeWidth="1.4"
        />
        {h > 48 && (
          <path
            d={'M' + (d - 18) + ' ' + (h - 19) + 'l-2 3h4z m0 1v9m6-10 -2 3h4z m0 1v9m-10 2h14'}
            strokeWidth="1.2"
          />
        )}
      </g>
    </g>
  )
}

export function Parcels() {
  return (
    <svg className="parcels" aria-hidden="true" viewBox="0 0 270 162" fill="none">
      <defs>
        <linearGradient id="front" x1="0" y1="0" x2=".9" y2="1">
          <stop stopColor="#f6fbff" />
          <stop offset="1" stopColor="#cde0ff" />
        </linearGradient>
        <linearGradient id="side" x1="0" y1="1" x2=".8" y2="0">
          <stop stopColor="#96b9fa" />
          <stop offset="1" stopColor="#c2dafe" />
        </linearGradient>
      </defs>
      <g stroke="#99befa" strokeWidth=".85">
        <path d="M6 111 181 24m-95 126L262 62M4 74l162 81M63 49l177 88" strokeDasharray="4 4" />
        <path d="m16 123 86-43m59 57 86-43M60 29l184 92M4 89l123 62" opacity=".6" />
      </g>
      <path d="m23 114 133-63 72 37-123 63Z" fill="#4a83ee" fillOpacity=".12" />
      <Parcel x={142} y={9} width={62} depth={67} height={58} />
      <Parcel x={80} y={60} width={43} depth={46} height={41} />
      <g stroke="#6b9cf6" strokeWidth="1.5" strokeLinecap="round">
        <path d="M41 38h10m-5-5v10m183 54h8m-4-4v8M89 13h5m-2.5-2.5v5" />
        <circle cx="21" cy="91" r="2" fill="white" />
        <circle cx="207" cy="39" r="2" fill="white" />
      </g>
    </svg>
  )
}
