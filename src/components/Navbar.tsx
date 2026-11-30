import { NavLink } from 'react-router-dom'
import { useLanguage, type TranslationKey } from '../contexts/LanguageContext'

const TABS: { to: string; icon: string; label: TranslationKey }[] = [
  { to: '/',          icon: '🏠', label: 'navHome'  },
  { to: '/cards',     icon: '🃏', label: 'navCards' },
  { to: '/games',     icon: '🎮', label: 'navGames' },
  { to: '/quiz',      icon: '🧠', label: 'navQuiz'  },
  { to: '/more',      icon: '☰',  label: 'navMore'  },
]

export default function Navbar() {
  const { t, uiFont } = useLanguage()
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-50 safe-bottom">
      <div className="bg-white/95 backdrop-blur-xl border-t border-gray-100 shadow-2xl shadow-deep-blue/10">
        <div className="flex justify-around items-center px-1 pt-1.5 pb-1">
          {TABS.map(tab => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/'}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 min-w-0 flex-1 ${
                  isActive
                    ? 'text-deep-blue bg-sky-blue/10'
                    : 'text-gray-400 hover:text-gray-600'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`text-xl transition-transform duration-200 ${isActive ? 'scale-110' : ''}`}>
                    {tab.icon}
                  </span>
                  <span className={`text-[10px] font-medium ${uiFont} leading-none ${isActive ? 'text-deep-blue' : ''}`}>
                    {t(tab.label)}
                  </span>
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-gold rounded-full" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )
}
