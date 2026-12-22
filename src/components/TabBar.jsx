import Icon from './Icon'

const TABS = [
  { id: 'today',    label: 'Diario',    icon: 'diary' },
  { id: 'search',   label: 'Buscar',    icon: 'search' },
  { id: 'scan',     label: 'Escanear',  icon: 'scan', main: true },
  { id: 'calendar', label: 'Historial', icon: 'calendar' },
  { id: 'profile',  label: 'Perfil',    icon: 'user' },
]

export default function TabBar({ active, onSelect }) {
  return (
    <nav aria-label="Principal" className="absolute inset-x-0 bottom-0 z-20 bg-card/90 backdrop-blur-xl border-t border-line pb-[env(safe-area-inset-bottom)]">
      <div className="flex h-[58px]">
        {TABS.map(({ id, label, icon, main }) => (
          <button key={id} onClick={() => onSelect(id)} aria-label={label} aria-current={active === id ? 'page' : undefined}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform ${active === id ? 'text-brand' : 'text-muted'}`}>
            {main ? (
              <span className="w-[52px] h-[42px] rounded-2xl bg-brand text-onbrand flex items-center justify-center"><Icon name={icon} size={25} stroke={2.1} /></span>
            ) : (
              <>
                <Icon name={icon} size={25} stroke={active === id ? 2.3 : 1.8} />
                <span className="text-[11px] font-medium">{label}</span>
              </>
            )}
          </button>
        ))}
      </div>
    </nav>
  )
}
