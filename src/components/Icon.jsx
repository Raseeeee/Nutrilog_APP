const PATHS = {
  diary:    <><rect x="4" y="3" width="16" height="18" rx="3" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  search:   <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  scan:     <><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" /><path d="M4 12h16" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="16" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  user:     <><circle cx="12" cy="8" r="4" /><path d="M4 21c.6-4.2 3.7-6.5 8-6.5s7.400 2.300 8 6.500" /></>,
  plus:     <path d="M12 5v14M5 12h14" />,
  minus:    <path d="M5 12h14" />,
  close:    <path d="M6 6l12 12M18 6 6 18" />,
  back:     <path d="m15 5-7 7 7 7" />,
  next:     <path d="m9 5 7 7-7 7" />,
  check:    <path d="m5 12.500 4.500 4.500L19 7" />,
  camera:   <><path d="M4 8h3l1.500-2.500h7L17 8h3a1 1 0 0 1 1 1v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13.500" r="3.500" /></>,
  image:    <><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.500" cy="9.500" r="1.500" /><path d="m4 18 5-5 3.500 3.500L16 13l5 5" /></>,
  barcode:  <path d="M4 6v12M7.500 6v12M11 6v12M13.500 6v12M17 6v12M20 6v12" />,
  torch:    <path d="M13 3 5 13.500h6L10 21l8-10.500h-6L13 3Z" />,
  drop:     <path d="M12 3.500c3.500 4 6 7 6 10.200A6 6 0 0 1 6 13.700C6 10.500 8.500 7.500 12 3.500Z" />,
  undo:     <path d="M8 5 4 9l4 4M4 9h9.500a5.500 5.500 0 0 1 0 11H9" />,
  trash:    <path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5" />,
  target:   <><circle cx="12" cy="12" r="8.500" /><circle cx="12" cy="12" r="4.500" /><circle cx="12" cy="12" r=".6" /></>,
  mail:     <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7.500 8 6 8-6" /></>,
  alert:    <><path d="M12 4 2.800 20h18.400L12 4Z" /><path d="M12 10v4.500M12 17.300v.1" /></>,
  export:   <path d="M12 15V4M8 7.500 12 3.500l4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />,
  import:   <path d="M12 4v11M8 11.500l4 4 4-4M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />,
  shield:   <path d="M12 3 5 6v5.500c0 4.500 2.900 7.700 7 9.500 4.100-1.800 7-5 7-9.500V6l-7-3Z" />,
  phone:    <><rect x="6.500" y="2.500" width="11" height="19" rx="3" /><path d="M11 18.500h2" /></>,
  logout:   <path d="M14 4H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7M17 8l4 4-4 4M21 12H10" />,
}

export default function Icon({ name, size = 24, className = '', stroke = 1.9 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      {PATHS[name]}
    </svg>
  )
}
