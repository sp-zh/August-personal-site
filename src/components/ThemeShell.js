import { createContext, useContext, useEffect, useRef, useState } from 'react'

export const homeThemes = [
  { id: 'classic', label: 'Classic', inkLabel: '素笺', note: 'quiet archive' },
  { id: 'neon', label: 'Neon', inkLabel: '星网', note: 'future signal' },
  { id: 'ink', label: 'Ink', inkLabel: '水墨', note: 'brush garden' },
]

const themeStorageKey = 'august-home-theme'
const ThemeContext = createContext('classic')

export function useTheme() {
  return useContext(ThemeContext)
}

export default function ThemeShell({ children }) {
  const [theme, setTheme] = useState('classic')
  const [keyBursts, setKeyBursts] = useState([])
  const stageRef = useRef(null)
  const inkTrailRef = useRef(null)
  const pointerFrame = useRef(null)
  const lastInkPoint = useRef({ x: 0, y: 0, time: 0 })

  useEffect(() => {
    const storedTheme = window.localStorage.getItem(themeStorageKey)

    if (homeThemes.some((item) => item.id === storedTheme)) {
      setTheme(storedTheme)
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem(themeStorageKey, theme)
    document.documentElement.dataset.homeTheme = theme
    lastInkPoint.current = { x: 0, y: 0, time: 0 }

    return () => {
      delete document.documentElement.dataset.homeTheme
    }
  }, [theme])

  useEffect(
    () => () => {
      if (pointerFrame.current) {
        window.cancelAnimationFrame(pointerFrame.current)
      }
    },
    []
  )

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        theme === 'classic' ||
        event.repeat ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return
      }

      const key =
        event.key.length === 1 ? event.key.toUpperCase() : event.key.replace('Arrow', '')
      const burst = {
        id: `${Date.now()}-${Math.random()}`,
        key: theme === 'ink' ? inkKeyFor(key) : key,
        x: 12 + Math.random() * 76,
        y: 14 + Math.random() * 62,
      }

      setKeyBursts((items) => [...items.slice(-12), burst])
      window.setTimeout(() => {
        setKeyBursts((items) => items.filter((item) => item.id !== burst.id))
      }, 1300)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [theme])

  const handlePointerMove = (event) => {
    const { clientX, clientY } = event

    if (!pointerFrame.current) {
      pointerFrame.current = window.requestAnimationFrame(() => {
        const stage = stageRef.current

        if (stage) {
          const xPercent = (clientX / window.innerWidth) * 100
          const yPercent = (clientY / window.innerHeight) * 100

          stage.style.setProperty('--cursor-x', `${xPercent}%`)
          stage.style.setProperty('--cursor-y', `${yPercent}%`)
          stage.style.setProperty('--cursor-px', `${clientX}px`)
          stage.style.setProperty('--cursor-py', `${clientY}px`)
          stage.style.setProperty('--tilt-x', `${(yPercent - 50) * -0.035}deg`)
          stage.style.setProperty('--tilt-y', `${(xPercent - 50) * 0.035}deg`)
          stage.style.setProperty('--drift-x', `${(xPercent - 50) * 0.02}px`)
          stage.style.setProperty('--drift-y', `${(yPercent - 50) * 0.02}px`)
        }

        pointerFrame.current = null
      })
    }

    if (theme !== 'ink') {
      return
    }

    const now = performance.now()
    const previous = lastInkPoint.current

    if (!previous.time) {
      lastInkPoint.current = { x: clientX, y: clientY, time: now }
      return
    }

    const deltaX = clientX - previous.x
    const deltaY = clientY - previous.y
    const distance = Math.hypot(deltaX, deltaY)

    if (now - previous.time < 30 || distance < 8) {
      return
    }

    lastInkPoint.current = { x: clientX, y: clientY, time: now }

    const mark = document.createElement('span')
    const rotate = Math.atan2(deltaY, deltaX) * (180 / Math.PI)
    const scale = 0.72 + Math.random() * 0.42
    const stretch = Math.min(2.1, Math.max(0.75, distance / 13))

    mark.className = 'theme-ink-mark'
    mark.style.left = `${clientX}px`
    mark.style.top = `${clientY}px`
    mark.style.setProperty('--mark-rotate', `${rotate}deg`)
    mark.style.setProperty('--mark-scale', scale)
    mark.style.setProperty('--mark-stretch', stretch)
    const trail = inkTrailRef.current

    if (trail?.childElementCount > 42) {
      trail.firstElementChild?.remove()
    }

    trail?.appendChild(mark)

    window.setTimeout(() => {
      mark.remove()
    }, 1800)
  }

  return (
    <div
      ref={stageRef}
      className="theme-stage"
      data-home-theme={theme}
      onPointerMove={handlePointerMove}
    >
      <ThemeContext.Provider value={theme}>
        <div className="theme-backdrop" aria-hidden="true">
          <span className="theme-orb theme-orb-one" />
          <span className="theme-orb theme-orb-two" />
          <span className="theme-calligraphy">王天诚</span>
          <span className="theme-scanline" />
          <span className="theme-cyberline theme-cyberline-one">AUGUST // HKG // FLIGHT LOG</span>
          <span className="theme-cyberline theme-cyberline-two">SIGNAL: PERSONAL ARCHIVE</span>
          <span className="theme-cyber-kanji">未来</span>
          <span className="theme-cyber-rain">0101 1100  AIRFRAME  CITYLIGHT  VECTOR  HORIZON</span>
          <span className="theme-cyber-hud theme-cyber-hud-top">SYS.26 / VISUAL ARCHIVE</span>
          <span className="theme-cyber-hud theme-cyber-hud-side">HKG 22.3193° N · 114.1694° E</span>
          <span className="theme-pointer-reticle" />
          <span className="theme-ink-seal">诚</span>
        </div>

        <div className="theme-ink-trail" aria-hidden="true" ref={inkTrailRef} />

        <div className="theme-key-layer" aria-hidden="true">
          {keyBursts.map((burst) => (
            <span
              className="theme-key-burst"
              key={burst.id}
              style={{
                left: `${burst.x}%`,
                top: `${burst.y}%`,
              }}
            >
              {burst.key}
            </span>
          ))}
        </div>

        <section className="theme-console" aria-label="Theme selector">
          <div>
            <p className="eyebrow">{theme === 'ink' ? '风骨' : 'Visual mode'}</p>
            <strong>
              {theme === 'ink'
                ? homeThemes.find((item) => item.id === theme)?.inkLabel
                : homeThemes.find((item) => item.id === theme)?.label}
            </strong>
          </div>
          <div className="theme-switcher" role="group" aria-label="Choose theme">
            {homeThemes.map((item) => (
              <button
                type="button"
                key={item.id}
                className={theme === item.id ? 'theme-option is-active' : 'theme-option'}
                onClick={() => setTheme(item.id)}
                aria-pressed={theme === item.id}
                title={item.note}
              >
                <span>{theme === 'ink' ? item.inkLabel : item.label}</span>
              </button>
            ))}
          </div>
        </section>

        {children(theme)}
      </ThemeContext.Provider>
    </div>
  )
}

function inkKeyFor(key) {
  const inkKeys = {
    A: '山',
    B: '水',
    C: '云',
    D: '风',
    E: '月',
    F: '舟',
    G: '墨',
    H: '竹',
    I: '星',
    J: '江',
    K: '鹤',
    L: '兰',
    M: '松',
    N: '雪',
    O: '澜',
    P: '诗',
    Q: '青',
    R: '岚',
    S: '石',
    T: '天',
    U: '雨',
    V: '远',
    W: '王',
    X: '霄',
    Y: '雁',
    Z: '诚',
  }

  return inkKeys[key] || key
}
