// Small illustrative silhouettes. The source data contains no product photography.
export function ArtDefinitions() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="pipe" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#bb4517" />
          <stop offset=".14" stopColor="#f37b3c" />
          <stop offset=".29" stopColor="#ffad73" />
          <stop offset=".47" stopColor="#ed7133" />
          <stop offset=".7" stopColor="#ce511a" />
          <stop offset=".94" stopColor="#983714" />
          <stop offset="1" stopColor="#ce521f" />
        </linearGradient>
        <linearGradient id="socket">
          <stop stopColor="#3a180e" />
          <stop offset=".45" stopColor="#692109" />
          <stop offset="1" stopColor="#bb4b19" />
        </linearGradient>
        <linearGradient id="elbow" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#b33f14" />
          <stop offset=".3" stopColor="#ff9d5f" />
          <stop offset=".6" stopColor="#e76125" />
          <stop offset=".85" stopColor="#923511" />
        </linearGradient>
        <g id="mouth">
          <path d="M0-18h15l5 3v30l-5 3H0Q12 0 0-18" fill="url(#pipe)" />
          <path
            d="M3-18c12 0 12 36 0 36m10-36c10 0 10 36 0 36"
            fill="none"
            stroke="#a83a11"
            opacity=".65"
          />
          <path d="M0-20h4c12 0 12 40 0 40H0Z" fill="url(#pipe)" />
          <ellipse rx="9.4" ry="20" fill="#f88442" />
          <ellipse rx="8.3" ry="18" fill="#57200d" />
          <ellipse cx="-.65" rx="7.5" ry="16.8" fill="url(#socket)" />
          <path d="M-6 12C-10 1-6-17 1-17" stroke="#f69059" strokeWidth=".7" fill="none" />
        </g>
        <g id="tube">
          <path d="M1-15H68c11 0 11 30 0 30H1Z" fill="url(#pipe)" />
          <use href="#mouth" />
        </g>
        <g id="tee">
          <use href="#tube" transform="translate(13 60)" />
          <use href="#tube" transform="translate(70 16) rotate(127) scale(.73 .9)" />
        </g>
      </defs>
    </svg>
  )
}

export function ProductArt({ id }: { id: number }) {
  return (
    <svg className="product-art" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="49" cy="80" rx="32" ry="5" opacity=".075" fill="#28385d" />
      {id === 1 && <use href="#tube" transform="translate(19 68) rotate(-31) scale(1.03 .83)" />}
      {id === 2 && <use href="#tube" transform="translate(23 66) rotate(-31) scale(.9 .91)" />}
      {id === 8 && <use href="#tube" transform="translate(22 67) rotate(-31) scale(.96 1.12)" />}
      {(id === 3 || id === 4) && (
        <g transform="translate(0 -3)">
          <path
            d={
              id === 3
                ? 'M25 73V53q0-13 13-19l32-14c9-4 22 22 15 27L56 61v15c-5 11-26 10-31-3Z'
                : 'M25 75V52q0-24 28-24h28c10 0 10 30 0 30H56v18c-6 10-26 10-31-1Z'
            }
            fill="url(#elbow)"
          />
          <use href="#mouth" transform="translate(40 79) rotate(-90)" />
          <use
            href="#mouth"
            transform={id === 3 ? 'translate(78 33) rotate(155)' : 'translate(80 43) rotate(180)'}
          />
        </g>
      )}
      {(id === 5 || id === 10) && <use href="#tee" transform="translate(-3 9) rotate(-11 50 50)" />}
      {id === 6 && (
        <g transform="translate(24 65) rotate(-30) scale(.87 1.13)">
          <use href="#tube" />
          <use href="#mouth" transform="translate(66 0) scale(-1 1)" />
        </g>
      )}
      {id === 7 && (
        <g transform="translate(36 57) rotate(-27) scale(1.42)">
          <path fill="url(#pipe)" d="M0-20h21c15 0 15 40 0 40H0Z" />
          <ellipse rx="12" ry="22" fill="#ff9555" />
          <ellipse rx="10" ry="20" fill="#d45720" />
          <ellipse rx="9" ry="18" fill="url(#elbow)" />
        </g>
      )}
      {id === 9 && (
        <g transform="translate(0 4) rotate(-16 50 50)">
          <use href="#tube" transform="translate(10 55) scale(1.08 .7)" />
          <rect x="28" y="29" width="42" height="48" rx="10" fill="url(#elbow)" />
          <path d="M27 26h44v11H27z" fill="#162438" />
          <ellipse cx="49" cy="27" rx="23" ry="6" fill="#394459" />
          <rect x="37" y="21" width="17" height="8" rx="3" fill="#d93921" />
        </g>
      )}
    </svg>
  )
}
