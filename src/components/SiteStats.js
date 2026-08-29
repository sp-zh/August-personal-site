import { useEffect, useState } from 'react'
import { useTheme } from './ThemeShell'

const launchDate = new Date('2026-05-31T00:00:00+08:00')
const localHosts = new Set(['localhost', '127.0.0.1', '::1'])
const counterEndpoint = 'https://bsz.saop.cc/api'

const statLabels = {
  neon: {
    Posts: 'LOGS',
    Photos: 'FRAMES',
    Since: 'ORIGIN',
    Status: 'STATE',
    Visitors: 'VISITORS',
    'Page Views': 'PAGE HITS',
    Online: 'UPTIME',
  },
  ink: {
    Posts: '篇',
    Photos: '帧',
    Since: '始于',
    Status: '卷况',
    Visitors: '访客',
    'Page Views': '阅页',
    Online: '挂卷',
  },
}

function formatOnlineTime(now, theme) {
  const totalSeconds = Math.max(0, Math.floor((now - launchDate) / 1000))
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (theme === 'ink') {
    return `${days}日 ${String(hours).padStart(2, '0')}时 ${String(minutes).padStart(
      2,
      '0'
    )}分 ${String(seconds).padStart(2, '0')}秒`
  }

  return `${days}d ${String(hours).padStart(2, '0')}h ${String(
    minutes
  ).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`
}

function formatStatNumber(value) {
  return typeof value === 'number' ? value.toLocaleString('en-US') : '--'
}

export default function SiteStats({ staticStats }) {
  const theme = useTheme()
  const [onlineTime, setOnlineTime] = useState('--')
  const [counterStats, setCounterStats] = useState({
    pageViews: '...',
    visitors: '...',
  })

  useEffect(() => {
    const isLocalHost = localHosts.has(window.location.hostname)

    if (isLocalHost) {
      setCounterStats({
        pageViews: '--',
        visitors: '--',
      })
    } else {
      fetch(counterEndpoint, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'x-bsz-referer': window.location.href,
        },
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error('Counter request failed')
          }

          return response.json()
        })
        .then((result) => {
          setCounterStats({
            pageViews: formatStatNumber(result?.data?.site_pv),
            visitors: formatStatNumber(result?.data?.site_uv),
          })
        })
        .catch(() => {
          setCounterStats({
            pageViews: '--',
            visitors: '--',
          })
        })
    }
  }, [])

  useEffect(() => {
    setOnlineTime(formatOnlineTime(new Date(), theme))

    const timer = window.setInterval(() => {
      setOnlineTime(formatOnlineTime(new Date(), theme))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [theme])

  const labelFor = (label) => statLabels[theme]?.[label] || label
  const valueFor = (item) => {
    if (item.label !== 'Status' || item.value !== 'Archive') {
      return item.value
    }

    if (theme === 'neon') {
      return 'ONLINE'
    }

    if (theme === 'ink') {
      return '在卷'
    }

    return item.value
  }

  return (
    <div className="footer-stats" aria-label="Site statistics">
      {staticStats.map((item) => (
        <div className="footer-stat" key={item.label}>
          <strong>{valueFor(item)}</strong>
          <span>{labelFor(item.label)}</span>
        </div>
      ))}
      <div className="footer-stat footer-stat-live">
        <strong suppressHydrationWarning>{counterStats.visitors}</strong>
        <span>{labelFor('Visitors')}</span>
      </div>
      <div className="footer-stat footer-stat-live">
        <strong suppressHydrationWarning>{counterStats.pageViews}</strong>
        <span>{labelFor('Page Views')}</span>
      </div>
      <div className="footer-stat footer-stat-online">
        <strong suppressHydrationWarning>{onlineTime}</strong>
        <span>{labelFor('Online')}</span>
      </div>
    </div>
  )
}
