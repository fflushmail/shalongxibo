import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { stopAllAudio } from '../utils/audioManager'

interface TracingLetter {
  id: string
  letter: string        // Block print
  cursiveChar: string   // Cursive char for DanaYad font
  name: string
  nameZh: string
  sound: string
  exampleWord: string
  exampleMeaning: string
}

const TRACING_LETTERS: TracingLetter[] = [
  { id: 'alef',   letter: 'א', cursiveChar: 'א', name: 'Alef',   nameZh: '阿列夫', sound: '喉塞音 / 静音', exampleWord: 'אַבָּא', exampleMeaning: '爸爸 (Aba)' },
  { id: 'bet',    letter: 'ב', cursiveChar: 'ב', name: 'Bet',    nameZh: '贝特',   sound: 'B / V', exampleWord: 'בַּיִת', exampleMeaning: '房子 (Bayit)' },
  { id: 'gimel',  letter: 'ג', cursiveChar: 'ג', name: 'Gimel',  nameZh: '吉梅尔', sound: 'G', exampleWord: 'גָּמָל', exampleMeaning: '骆驼 (Gamal)' },
  { id: 'dalet',  letter: 'ד', cursiveChar: 'ד', name: 'Dalet',  nameZh: '达列特', sound: 'D', exampleWord: 'דֶּלֶת', exampleMeaning: '门 (Delet)' },
  { id: 'he',     letter: 'ה', cursiveChar: 'ה', name: 'He',     nameZh: '黑',     sound: 'H', exampleWord: 'הוּא', exampleMeaning: '他 (Hu)' },
  { id: 'vav',    letter: 'ו', cursiveChar: 'ו', name: 'Vav',    nameZh: '瓦夫',   sound: 'V / U / O', exampleWord: 'וֶרֶד', exampleMeaning: '玫瑰 (Vered)' },
  { id: 'zayin',  letter: 'ז', cursiveChar: 'ז', name: 'Zayin',  nameZh: '扎因',   sound: 'Z', exampleWord: 'זֶה', exampleMeaning: '这个 (Zeh)' },
  { id: 'chet',   letter: 'ח', cursiveChar: 'ח', name: 'Chet',   nameZh: '黑特',   sound: 'Ch 喉音', exampleWord: 'חָבֵר', exampleMeaning: '朋友 (Chaver)' },
  { id: 'tet',    letter: 'ט', cursiveChar: 'ט', name: 'Tet',    nameZh: '泰特',   sound: 'T', exampleWord: 'טוֹב', exampleMeaning: '好 (Tov)' },
  { id: 'yod',    letter: 'י', cursiveChar: 'י', name: 'Yod',    nameZh: '尤德',   sound: 'Y / I', exampleWord: 'יָם', exampleMeaning: '大海 (Yam)' },
  { id: 'kaf',    letter: 'כ', cursiveChar: 'כ', name: 'Kaf',    nameZh: '卡夫',   sound: 'K / Ch', exampleWord: 'כֵּן', exampleMeaning: '是 (Ken)' },
  { id: 'lamed',  letter: 'ל', cursiveChar: 'ל', name: 'Lamed',  nameZh: '拉梅德', sound: 'L', exampleWord: 'לֶחֶם', exampleMeaning: '面包 (Lechem)' },
  { id: 'mem',    letter: 'מ', cursiveChar: 'מ', name: 'Mem',    nameZh: '梅姆',   sound: 'M', exampleWord: 'מַיִם', exampleMeaning: '水 (Mayim)' },
  { id: 'nun',    letter: 'נ', cursiveChar: 'נ', name: 'Nun',    nameZh: '农',     sound: 'N', exampleWord: 'נֵר', exampleMeaning: '蜡烛 (Ner)' },
  { id: 'samech', letter: 'ס', cursiveChar: 'ס', name: 'Samech', nameZh: '萨梅赫', sound: 'S', exampleWord: 'סֵפֶר', exampleMeaning: '书 (Sefer)' },
  { id: 'ayin',   letter: 'ע', cursiveChar: 'ע', name: 'Ayin',   nameZh: '阿因',   sound: '喉音', exampleWord: 'עִיר', exampleMeaning: '城市 (Ir)' },
  { id: 'pe',     letter: 'פ', cursiveChar: 'פ', name: 'Pe',     nameZh: '佩',     sound: 'P / F', exampleWord: 'פֹּה', exampleMeaning: '这里 (Po)' },
  { id: 'tsadi',  letter: 'צ', cursiveChar: 'צ', name: 'Tsadi',  nameZh: '扎迪',   sound: 'Ts', exampleWord: 'צָהֳרַיִם', exampleMeaning: '中午 (Tzohorayim)' },
  { id: 'kof',    letter: 'ק', cursiveChar: 'ק', name: 'Kof',    nameZh: '库夫',   sound: 'K', exampleWord: 'קָפֶה', exampleMeaning: '咖啡 (Kafe)' },
  { id: 'resh',   letter: 'ר', cursiveChar: 'ר', name: 'Resh',   nameZh: '雷什',   sound: 'R 颤音', exampleWord: 'רַע', exampleMeaning: '坏 (Ra)' },
  { id: 'shin',   letter: 'ש', cursiveChar: 'ש', name: 'Shin',   nameZh: '申/辛',  sound: 'Sh / S', exampleWord: 'שָׁלוֹם', exampleMeaning: '平安 (Shalom)' },
  { id: 'tav',    letter: 'ת', cursiveChar: 'ת', name: 'Tav',    nameZh: '塔夫',   sound: 'T', exampleWord: 'תּוֹדָה', exampleMeaning: '谢谢 (Toda)' },
  // 5 Final Forms (Sofit)
  { id: 'kaf_sofit',   letter: 'ך', cursiveChar: 'ך', name: 'Kaf Sofit',   nameZh: '卡夫末尾形', sound: 'Ch (长尾线)', exampleWord: 'מֶלֶךְ', exampleMeaning: '国王 (Melech)' },
  { id: 'mem_sofit',   letter: 'ם', cursiveChar: 'ם', name: 'Mem Sofit',   nameZh: '梅姆末尾形', sound: 'M (闭合圈)', exampleWord: 'יָם', exampleMeaning: '大海 (Yam)' },
  { id: 'nun_sofit',   letter: 'ן', cursiveChar: 'ן', name: 'Nun Sofit',   nameZh: '农末尾形',   sound: 'N (长直线)', exampleWord: 'כֵּן', exampleMeaning: '是 (Ken)' },
  { id: 'pe_sofit',    letter: 'ף', cursiveChar: 'ף', name: 'Pe Sofit',    nameZh: '佩末尾形',   sound: 'F (向下倾斜)', exampleWord: 'חוֹף', exampleMeaning: '海滩 (Chof)' },
  { id: 'tsadi_sofit', letter: 'ץ', cursiveChar: 'ץ', name: 'Tsadi Sofit', nameZh: '扎迪末尾形', sound: 'Ts (长垂线)', exampleWord: 'עֵץ', exampleMeaning: '树 (Etz)' },
]

/** Play success chime via Web Audio API */
function playSuccessChime() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    const now = ctx.currentTime
    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const gain = ctx.createGain()

    osc1.type = 'sine'
    osc2.type = 'triangle'

    osc1.frequency.setValueAtTime(523.25, now) // C5
    osc1.frequency.exponentialRampToValueAtTime(659.25, now + 0.15) // E5
    osc1.frequency.exponentialRampToValueAtTime(783.99, now + 0.3) // G5

    osc2.frequency.setValueAtTime(1046.50, now) // C6

    gain.gain.setValueAtTime(0.3, now)
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45)

    osc1.connect(gain)
    osc2.connect(gain)
    gain.connect(ctx.destination)

    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + 0.45)
    osc2.stop(now + 0.45)
  } catch {
    /* ignore audio errors */
  }
}

export default function CursiveTracingPage() {
  const navigate = useNavigate()
  const [index, setIndex] = useState(0)
  const [mode, setMode] = useState<'guided' | 'blind'>('guided')
  const [showHint, setShowHint] = useState(false)
  const [accuracy, setAccuracy] = useState<number | null>(null)
  const [isPassed, setIsPassed] = useState(false)
  const [showGrid, setShowGrid] = useState(false)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const templateCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const isDrawing = useRef(false)
  const lastPos = useRef<{ x: number; y: number } | null>(null)
  const drawnStrokeCount = useRef(0)

  const currentItem = TRACING_LETTERS[index]

  // Setup template canvas offscreen mask
  const renderTemplate = useCallback(() => {
    const canvas = templateCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const w = canvas.width
    const h = canvas.height

    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = '#1E293B'
    ctx.font = 'bold 190px DanaYad, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(currentItem.cursiveChar, w / 2, h / 2 + 10)
  }, [currentItem])

  // Clear user canvas
  const clearUserCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setAccuracy(null)
    setIsPassed(false)
    drawnStrokeCount.current = 0
  }, [])

  // Re-render when letter changes or mode changes
  useEffect(() => {
    stopAllAudio()
    renderTemplate()
    clearUserCanvas()
    setShowHint(false)
  }, [index, mode, renderTemplate, clearUserCanvas])

  // Calculate drawing accuracy matching template
  const checkAccuracy = useCallback(() => {
    const userCanvas = canvasRef.current
    const templateCanvas = templateCanvasRef.current
    if (!userCanvas || !templateCanvas) return

    const uCtx = userCanvas.getContext('2d')
    const tCtx = templateCanvas.getContext('2d')
    if (!uCtx || !tCtx) return

    const w = userCanvas.width
    const h = userCanvas.height

    const uData = uCtx.getImageData(0, 0, w, h).data
    const tData = tCtx.getImageData(0, 0, w, h).data

    let templatePixels = 0
    let overlapPixels = 0

    // Sample pixels in steps of 4 for speed
    for (let i = 0; i < tData.length; i += 16) {
      const tAlpha = tData[i + 3]
      const uAlpha = uData[i + 3]

      if (tAlpha > 50) {
        templatePixels++
        if (uAlpha > 50) {
          overlapPixels++
        }
      }
    }

    if (templatePixels === 0) return

    const ratio = Math.round((overlapPixels / templatePixels) * 100)
    setAccuracy(ratio)

    // Threshold ~65% coverage considered passed
    if (ratio >= 65 && !isPassed) {
      setIsPassed(true)
      playSuccessChime()
    }
  }, [isPassed])

  // Get pointer coordinates relative to canvas
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY

    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    }
  }

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    isDrawing.current = true
    const pos = getCoordinates(e)
    lastPos.current = pos

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.beginPath()
    ctx.arc(pos.x, pos.y, 7, 0, Math.PI * 2)
    ctx.fillStyle = '#2563EB'
    ctx.fill()
    drawnStrokeCount.current++
  }

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current || !lastPos.current) return
    const pos = getCoordinates(e)

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.beginPath()
    ctx.moveTo(lastPos.current.x, lastPos.current.y)
    ctx.lineTo(pos.x, pos.y)
    ctx.strokeStyle = '#2563EB'
    ctx.lineWidth = 14
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke()

    lastPos.current = pos
  }

  const stopDrawing = () => {
    if (isDrawing.current) {
      isDrawing.current = false
      lastPos.current = null
      checkAccuracy()
    }
  }

  const triggerPeekHint = () => {
    setShowHint(true)
    setTimeout(() => {
      setShowHint(false)
    }, 1600)
  }

  const nextLetter = () => {
    if (index + 1 < TRACING_LETTERS.length) {
      setIndex(index + 1)
    } else {
      setIndex(0)
    }
  }

  const prevLetter = () => {
    if (index > 0) {
      setIndex(index - 1)
    } else {
      setIndex(TRACING_LETTERS.length - 1)
    }
  }

  return (
    <div className="min-h-full flex flex-col bg-sand select-none">
      {/* ── Top Header ── */}
      <div className="bg-gradient-to-r from-deep-blue to-sky-blue px-5 page-header safe-top">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => navigate(-1)}
            className="text-white/80 text-2xl w-8 active:scale-90 transition-transform"
          >
            ‹
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="chinese text-white font-bold text-lg leading-tight truncate">
              ✍️ 希伯来语手写体临摹
            </h1>
            <p className="text-white/70 text-xs">Duolingo-style Cursive Tracing ({index + 1} / {TRACING_LETTERS.length})</p>
          </div>
          <button
            onClick={() => setShowGrid(!showGrid)}
            className="text-xs px-3 py-1.5 rounded-full chinese bg-white/20 text-white hover:bg-white/30 transition-all flex-shrink-0"
          >
            📋 字母选框
          </button>
        </div>

        {/* Mode switcher tabs */}
        <div className="bg-white/10 p-1 rounded-2xl flex gap-1">
          <button
            onClick={() => setMode('guided')}
            className={`flex-1 py-1.5 rounded-xl text-xs chinese font-bold transition-all ${
              mode === 'guided' ? 'bg-white text-deep-blue shadow-sm' : 'text-white/70 hover:text-white'
            }`}
          >
            ✨ 临摹模式 (带描摹线)
          </button>
          <button
            onClick={() => setMode('blind')}
            className={`flex-1 py-1.5 rounded-xl text-xs chinese font-bold transition-all ${
              mode === 'blind' ? 'bg-gold text-white shadow-sm' : 'text-white/70 hover:text-white'
            }`}
          >
            🙈 默写模式 (无描摹线)
          </button>
        </div>
      </div>

      {/* ── Main Canvas Tracing Area ── */}
      <div className="flex-1 flex flex-col items-center justify-between px-5 py-4 overflow-y-auto">

        {/* Target Letter Info Header */}
        <div className="w-full glass-card p-3.5 flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-deep-blue to-sky-blue flex items-center justify-center flex-shrink-0 shadow-sm">
              <span className="hebrew text-3xl text-white font-black">{currentItem.letter}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-800 text-base">{currentItem.name}</span>
                <span className="chinese text-sky-blue font-bold text-xs">({currentItem.nameZh})</span>
              </div>
              <p className="chinese text-xs text-gray-500">发音：{currentItem.sound}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="chinese text-[11px] text-gray-400 block">例词 Example</span>
            <span className="hebrew font-bold text-gray-700 text-sm">{currentItem.exampleWord}</span>
            <span className="chinese text-[11px] text-gray-500 block">{currentItem.exampleMeaning}</span>
          </div>
        </div>

        {/* ── Interactive Drawing Canvas Container ── */}
        <div className="relative w-[280px] h-[280px] my-auto rounded-3xl border-4 border-dashed border-sky-blue/30 bg-white shadow-xl flex items-center justify-center overflow-hidden touch-none">

          {/* Offscreen Canvas for calculating template pixels mask */}
          <canvas
            ref={templateCanvasRef}
            width={280}
            height={280}
            className="hidden"
          />

          {/* Background Reference Template (Guided Mode or Hint Flash) */}
          <div
            className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-300 ${
              mode === 'guided' || showHint ? 'opacity-30' : 'opacity-0'
            }`}
          >
            <span
              className="hebrew-handwriting text-[#1E293B] select-none"
              style={{ fontSize: '12.5rem', lineHeight: 1 }}
            >
              {currentItem.cursiveChar}
            </span>
          </div>

          {/* Grid reference guide lines */}
          <div className="absolute inset-0 pointer-events-none opacity-20 flex flex-col justify-between p-4">
            <div className="border-b border-dashed border-sky-blue w-full" />
            <div className="border-b border-sky-blue w-full" />
            <div className="border-b border-dashed border-sky-blue w-full" />
          </div>

          {/* Finger / Mouse Drawing Canvas Layer */}
          <canvas
            ref={canvasRef}
            width={280}
            height={280}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="absolute inset-0 cursor-crosshair touch-none"
          />

          {/* Success Overlay Banner */}
          {isPassed && (
            <div className="absolute inset-0 bg-emerald-500/90 backdrop-blur-xs flex flex-col items-center justify-center text-white animate-fade-in p-4 text-center z-20">
              <span className="text-5xl mb-2 animate-bounce">🎉</span>
              <p className="chinese font-black text-xl mb-1">太棒了！书写极佳！</p>
              <p className="chinese text-xs opacity-90 mb-4">掌握率 {accuracy}% · 笔画标准</p>
              <button
                onClick={nextLetter}
                className="bg-white text-emerald-700 font-bold chinese text-sm px-6 py-2.5 rounded-full shadow-lg active:scale-95 transition-transform"
              >
                下一个字母 ➔
              </button>
            </div>
          )}
        </div>

        {/* ── Canvas Action Bar & Feedback ── */}
        <div className="w-full flex items-center justify-between gap-3 mt-3">
          <button
            onClick={clearUserCanvas}
            className="flex-1 py-2.5 rounded-2xl bg-white border border-gray-200 text-gray-600 font-semibold chinese text-xs active:scale-95 transition-all shadow-xs"
          >
            🔄 清空画板
          </button>

          {mode === 'blind' && (
            <button
              onClick={triggerPeekHint}
              className="flex-1 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 font-semibold chinese text-xs active:scale-95 transition-all shadow-xs"
            >
              💡 闪烁提示 (Peek)
            </button>
          )}

          {accuracy !== null && !isPassed && (
            <div className="px-4 py-2 rounded-2xl bg-sky-50 border border-sky-100 text-sky-700 font-semibold chinese text-xs">
              覆盖率: {accuracy}%
            </div>
          )}
        </div>

        {/* ── Navigation Footer Controls ── */}
        <div className="w-full flex items-center justify-between gap-3 mt-4">
          <button
            onClick={prevLetter}
            className="flex-1 py-3 rounded-2xl bg-white border border-gray-200 text-gray-700 font-bold chinese text-sm active:scale-95 transition-all shadow-sm"
          >
            ‹ 上一个字母
          </button>
          <button
            onClick={nextLetter}
            className="flex-1 py-3 rounded-2xl bg-deep-blue text-white font-bold chinese text-sm active:scale-95 transition-all shadow-md hover:bg-sky-blue"
          >
            下一个字母 ›
          </button>
        </div>

      </div>

      {/* ── Letter Quick Selection Drawer Modal ── */}
      {showGrid && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-5 animate-slide-up max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
              <h3 className="chinese font-bold text-gray-800 text-base">选择临摹字母 (22 字母 + 5 词尾)</h3>
              <button
                onClick={() => setShowGrid(false)}
                className="text-gray-400 text-lg w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2.5 overflow-y-auto p-1 flex-1">
              {TRACING_LETTERS.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setIndex(idx)
                    setShowGrid(false)
                  }}
                  className={`p-2.5 rounded-2xl flex flex-col items-center gap-1 border transition-all active:scale-95 ${
                    index === idx
                      ? 'bg-deep-blue text-white border-deep-blue shadow-md'
                      : 'bg-sand/60 border-gray-200 text-gray-800 hover:border-sky-blue'
                  }`}
                >
                  <span className="hebrew-handwriting text-3xl font-bold leading-none">{item.cursiveChar}</span>
                  <span className="chinese text-[10px] opacity-80">{item.nameZh}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
