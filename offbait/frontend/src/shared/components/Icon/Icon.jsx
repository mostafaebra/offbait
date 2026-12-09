// 1.6px stroke, 24px grid (see design foundations).
const PATHS = {
  menu: 'M4 7h16M4 12h16M4 17h10',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm5-2 4 4',
  account: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8c1-4 4-5 7-5s6 1 7 5',
  bag: 'M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2M8.500 14.500h7M10 13v3M12 13v3M14 13v3',
  close: 'M6 6l12 12M18 6 6 18',
  filter: 'M4 8h10m4 0h2M4 16h2m4 0h10M16 6v4M8 14v4',
  ruler: 'M3 8h18v8H3zM7 8v3m4-3v4m4-4v3',
  truck: 'M3 6h11v10H3zm11 4h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  fish: 'M3 9v6l4-3zm4 3h12m-9-3v6m3-6v6m3-6v6m1-3 4-3v6z',
  bubbles: 'M8 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8-6a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zm1 6a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3z',
  lock: 'M6 11h12v9H6zm3 0V8a3 3 0 0 1 6 0v3',
  check: 'M5 12.500 10 17l9-10',
  alert: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v5m0 3v.01',
  arrowRight: 'M4 12h16m-5-5 5 5-5 5',
  arrowLeft: 'M20 12H4m5-5-5 5 5 5',
  chevronDown: 'm6 9 6 6 6-6',
  chevronUp: 'm6 15 6-6 6 6',
  chevronLeft: 'm14 6-6 6 6 6',
  chevronRight: 'm10 6 6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  trash: 'M5 7h14M9 7V4h6v3m-8 0 1 13h8l1-13',
  mail: 'M3 6h18v12H3zm0 1 9 7 9-7',
  box: 'm12 3 8 4.500v9L12 21l-8-4.500v-9zm-8 4.500 8 4.500 8-4.500M12 12v9',
  returns: 'm9 7-5 5 5 5M4 12h11a5 5 0 0 1 5 5',
  star: 'm12 4 2.4 5 5.4.7-4 3.800 1 5.500-4.800-2.700L7.200 19l1-5.500-4-3.800 5.400-.7z',
}

export default function Icon({ name, size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
