import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useLanguage } from '../contexts/LanguageContext'

interface BannerConfig {
  enabled: boolean
  title: string
  subtitle: string
  badgeText: string
  linkUrl: string
  gradient?: string
  icon?: string
}

const DEFAULT_BANNER: BannerConfig = {
  enabled: true,
  title: '希伯来语学习社群',
  subtitle: '与在以华人同胞一起练习交流，希伯来语母语者在线答疑 💬',
  badgeText: '🔥 官方社群推荐',
  linkUrl: 'https://chat.whatsapp.com/CzP0TemXmRuGybBstuhmZg',
  gradient: 'from-[#059669] to-[#10B981]',
  icon: '💬',
}

export default function PromoBanner() {
  const { t, isChineseMode, uiFont } = useLanguage()
  const [banner, setBanner] = useState<BannerConfig>(DEFAULT_BANNER)

  useEffect(() => {
    let isMounted = true
    const fetchBannerConfig = async () => {
      try {
        const ref = doc(db, 'app_config', 'promo_banner')
        const snap = await getDoc(ref)
        if (snap.exists() && isMounted) {
          const data = snap.data() as Partial<BannerConfig>
          const legacyName = String.fromCharCode(32769, 22969, 20799)
          const cleanText = (v?: string) => v?.split(legacyName).join('').trim()
          const remoteTitle = data.title?.includes(legacyName) ? DEFAULT_BANNER.title : cleanText(data.title)
          setBanner({
            enabled: data.enabled ?? true,
            title: remoteTitle || DEFAULT_BANNER.title,
            subtitle: cleanText(data.subtitle) || DEFAULT_BANNER.subtitle,
            badgeText: cleanText(data.badgeText) || DEFAULT_BANNER.badgeText,
            linkUrl: data.linkUrl || DEFAULT_BANNER.linkUrl,
            gradient: data.gradient || DEFAULT_BANNER.gradient,
            icon: data.icon || DEFAULT_BANNER.icon,
          })
        }
      } catch (err) {
        console.info('[PromoBanner] Using offline fallback banner:', err)
      }
    }
    fetchBannerConfig()
    return () => {
      isMounted = false
    }
  }, [])

  if (!banner.enabled) return null

  const badgeText = isChineseMode ? t('promoDefaultBadge') : banner.badgeText
  const title = isChineseMode ? t('promoDefaultTitle') : banner.title
  const subtitle = isChineseMode ? t('promoDefaultSubtitle') : banner.subtitle

  const handleBannerClick = () => {
    if (banner.linkUrl) {
      window.open(banner.linkUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div
      onClick={handleBannerClick}
      className={`relative w-full rounded-2xl bg-gradient-to-r ${banner.gradient || 'from-[#059669] to-[#10B981]'} p-4 shadow-md text-white cursor-pointer active:scale-[0.98] transition-all hover:shadow-lg overflow-hidden group`}
    >
      {/* Background decorative elements */}
      <div className="absolute -end-4 -bottom-4 text-7xl opacity-15 pointer-events-none group-hover:scale-110 transition-transform">
        {banner.icon || '💬'}
      </div>

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <span className={`inline-block bg-white/20 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full mb-1.5 ${uiFont}`}>
            {badgeText}
          </span>
          <h4 className={`${uiFont} font-black text-base text-white leading-tight mb-1 truncate`}>
            {title}
          </h4>
          <p className={`${uiFont} text-white/90 text-xs leading-normal line-clamp-2`}>
            {subtitle}
          </p>
        </div>

        <div className={`flex items-center gap-1 text-white bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-full text-xs font-bold ${uiFont} flex-shrink-0 self-center`}>
          <span>{t('promoJoin')}</span>
          <span>{isChineseMode ? '←' : '→'}</span>
        </div>
      </div>
    </div>
  )
}
