import React, { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Plus, RefreshCw, AlertTriangle, CheckCircle2, Zap, Sun, Moon } from 'lucide-react'
import { loadGridPulseData, computeAnalytics, formatBdt, formatNum } from './lib/data'
import {
  GridPulseLoadingScreen,
  HeroPixelLandscape,
  BlueBandFringe,
  FooterGreenFringe,
  ClosingNatureCardArt,
} from './components/PixelArt'
import { StationDrawer } from './components/StationDrawer'

const MIN_LOADING_DURATION_MS = 500

export default function App() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadProgress, setLoadProgress] = useState({ phase: 'download', percent: null })
  const [error, setError] = useState(null)

  const [rangeKey, setRangeKey] = useState('7d')
  const [areaFilter, setAreaFilter] = useState('All')
  const [triageFilter, setTriageFilter] = useState('all')
  const [showAllStations, setShowAllStations] = useState(false)
  const [selectedStationId, setSelectedStationId] = useState(null)
  const [navOnPaper, setNavOnPaper] = useState(false)
  const [showHygiene, setShowHygiene] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [weekSeries, setWeekSeries] = useState('both')

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode)
  }, [darkMode])

  useEffect(() => {
    let active = true
    let completionTimer
    const loadingStartedAt = Date.now()
    const controller = new AbortController()
    setLoading(true)
    setLoadProgress({ phase: 'download', percent: null })
    setError(null)
    loadGridPulseData({
      signal: controller.signal,
      onProgress: (progress) => {
        if (active) setLoadProgress(progress)
      },
    })
      .then((cleaned) => {
        if (active) {
          const remainingDuration = Math.max(
            0,
            MIN_LOADING_DURATION_MS - (Date.now() - loadingStartedAt),
          )
          const finishLoading = () => {
            if (active) {
              setData(cleaned)
              setLoading(false)
            }
          }

          if (remainingDuration > 0) {
            setLoadProgress({ phase: 'ready', percent: 100 })
            completionTimer = window.setTimeout(finishLoading, remainingDuration)
          } else {
            finishLoading()
          }
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Could not load GridPulse data.')
          setLoading(false)
        }
      })
    return () => {
      active = false
      window.clearTimeout(completionTimer)
      controller.abort()
    }
  }, [])

  useEffect(() => {
    const onScroll = () => setNavOnPaper(window.scrollY > 420)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const analytics = useMemo(() => {
    if (!data) return null
    return computeAnalytics(data, rangeKey, areaFilter)
  }, [data, rangeKey, areaFilter])

  const filteredTriage = useMemo(() => {
    if (!analytics) return []
    if (triageFilter === 'critical') return analytics.stationStats.filter((s) => s.status === 'critical')
    if (triageFilter === 'attention') return analytics.stationStats.filter((s) => s.status === 'attention')
    if (triageFilter === 'healthy') return analytics.stationStats.filter((s) => s.status === 'healthy')
    return analytics.stationStats
  }, [analytics, triageFilter])

  const selectedStation = useMemo(() => {
    if (!analytics || !selectedStationId) return null
    return analytics.stationStats.find((s) => s.station_id === selectedStationId) || null
  }, [analytics, selectedStationId])

  const currentPeriodLabel =
    rangeKey === '7d'
      ? 'Latest 7 days'
      : rangeKey === '14d'
      ? 'Latest 14 days'
      : 'Full 30-day export'
  const previousPeriodLabel = rangeKey === '7d' ? 'Previous 7 days' : 'Previous 14 days'

  if (loading) {
    return <GridPulseLoadingScreen progress={loadProgress} />
  }

  if (error) {
    return (
      <div className="state-card machined-frame">
        <div className="inner-panel">
          <AlertTriangle size={28} color="#d9433d" style={{ marginBottom: 12 }} />
          <p className="eyebrow">Export Error</p>
          <h1 className="heading-small">Could not load network data</h1>
          <p style={{ marginTop: 10, color: 'var(--color-faint)' }}>{error}</p>
          <button className="btn-dark" style={{ marginTop: 20 }} onClick={() => window.location.reload()}>
            <RefreshCw size={14} /> Retry export
          </button>
        </div>
      </div>
    )
  }

  if (data.stations.length === 0) {
    return (
      <div className="state-card machined-frame">
        <div className="inner-panel">
          <p className="eyebrow">Empty Export</p>
          <h1 className="heading-small">No network stations found</h1>
          <p style={{ marginTop: 10, color: 'var(--color-faint)' }}>
            The network export loaded, but it does not contain any stations to display.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Fixed Navigation */}
      <header className={`top-nav ${navOnPaper ? 'on-paper' : 'over-art'}`}>
        <div className="nav-inner">
          <a href="#top" className="brand-mark">
            <img className="brand-logo" src="/gridpulse-logo.svg" alt="" />
            <span>GridPulse</span>
          </a>
          <nav className="nav-links" aria-label="Primary sections">
            <a href="#overview" className="nav-pill">Overview</a>
            <a href="#health" className="nav-pill">Station Health</a>
            <a href="#performance" className="nav-pill">Performance</a>
            <a href="#demand" className="nav-pill">Demand Map</a>
          </nav>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              className={navOnPaper ? 'btn-light' : 'btn-ghost-hero'}
              aria-label={darkMode ? 'Switch to day mode' : 'Switch to night mode'}
              title={darkMode ? 'Switch to day mode' : 'Switch to night mode'}
              style={{ width: 36, height: 36, padding: 0 }}
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <a href="#health" className={navOnPaper ? 'btn-dark' : 'btn-light'} style={{ height: 36, fontSize: 13 }}>
              Dispatch queue <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </header>

      {/* First Screen: Pixel Pastoral EV Charging World */}
      <section id="top" className="hero-stage">
        <HeroPixelLandscape />
        <div className="hero-content">
          <h1 className="hero-headline">
            GridPulse keeps Dhaka’s EV charging network healthy
          </h1>
          <p className="hero-support">
            40 stations across 8 areas in one calm operations view. Spot urgent faults, compare weekly revenue, and see where demand peaks before dispatching technicians.
          </p>
          <div className="hero-actions">
            <a href="#overview" className="btn-light">
              Open operations view <ArrowRight size={15} />
            </a>
            <a href="#demand" className="btn-ghost-hero">
              Jump to demand map
            </a>
          </div>
        </div>

        {/* Floating green-glass status notices */}
        <div className="hero-notices" aria-hidden="true">
          <div className="hero-notice" style={{ animationDelay: '0.2s' }}>
            <span className="notice-dot green" />
            <span>{analytics.healthyCount} of {analytics.totalStations} stations operating normally</span>
          </div>
          <div className="hero-notice" style={{ animationDelay: '0.35s' }}>
            <span className="notice-dot coral" />
            <span>{analytics.criticalOpenCount} urgent open faults need dispatch</span>
          </div>
          <div className="hero-notice" style={{ animationDelay: '0.5s' }}>
            <span className="notice-dot amber" />
            <span>Peak charging load at {String(analytics.peakHour).padStart(2, '0')}:00 across Dhaka</span>
          </div>
        </div>
      </section>

      {/* Section: Two-tone Thesis + Machined-Frame Overview & Global Filters */}
      <section id="overview" className="section-block overview-section">
        <div className="marketing-container">
          <p className="eyebrow" style={{ textAlign: 'center' }}>Operations Overview · {data.meta.period}</p>
          <h2 className="heading-two-tone overview-heading" style={{ textAlign: 'center', maxWidth: 760 }}>
            Start with what needs attention.<br /><span className="muted">See how the network performed across the available export period.</span>
          </h2>

          <div className="machined-frame">
            {/* Global Filters */}
            <div className="filter-strip">
              <div className="filter-group">
                <span className="chapter-label" style={{ margin: 0, marginRight: 6 }}>Date Range</span>
                <div className="seg-control" role="tablist" aria-label="Date range filter">
                  {[
                    { key: '7d', label: 'Latest 7 days' },
                    { key: '14d', label: 'Latest 14 days' },
                    { key: '30d', label: 'Full 30 days' },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      className={`seg-btn ${rangeKey === opt.key ? 'active' : ''}`}
                      onClick={() => setRangeKey(opt.key)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <label htmlFor="area-filter" className="chapter-label" style={{ margin: 0 }}>Area</label>
                <select
                  id="area-filter"
                  className="area-select"
                  value={areaFilter}
                  onChange={(e) => setAreaFilter(e.target.value)}
                >
                  <option value="All">All Dhaka areas ({data.stations.length})</option>
                  {data.areas.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 4 Key Metrics */}
            <div className="kpi-grid">
              <div className="kpi-card">
                <span className="kpi-label">Healthy Stations</span>
                <span className="kpi-value">{analytics.healthyCount}/{analytics.totalStations}</span>
                <span className="kpi-meta">
                  <span style={{ color: '#b8322d' }}>
                    {analytics.criticalCount} <strong style={{ fontWeight: 800 }}>critical</strong>
                  </span>
                  <span>· {analytics.attentionCount} attention</span>
                </span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Revenue ({rangeKey})</span>
                <span className="kpi-value">{formatBdt(analytics.totalRevenue)}</span>
                <span className="kpi-meta">
                  {analytics.rangeRevenueDeltaPct === null ? (
                    <span>No previous period</span>
                  ) : (
                    <>
                      <span className={analytics.rangeRevenueDeltaPct >= 0 ? 'delta-up' : 'delta-down'}>
                        {analytics.rangeRevenueDeltaPct >= 0 ? '+' : ''}{analytics.rangeRevenueDeltaPct.toFixed(1)}%
                      </span>
                      <span>vs previous {rangeKey === '7d' ? '7 days' : 'period'}</span>
                    </>
                  )}
                </span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Energy Delivered</span>
                <span className="kpi-value">{formatNum(analytics.totalEnergy)}</span>
                <span className="kpi-meta">
                  {analytics.rangeEnergyDeltaPct === null ? (
                    <>
                      <span>kWh</span>
                      <span>No previous period</span>
                    </>
                  ) : (
                    <>
                      <span>
                        kWh ·{' '}
                        <span className={analytics.rangeEnergyDeltaPct >= 0 ? 'delta-up' : 'delta-down'}>
                          {analytics.rangeEnergyDeltaPct >= 0 ? '+' : ''}{analytics.rangeEnergyDeltaPct.toFixed(1)}%
                        </span>
                      </span>
                      <span>vs previous {rangeKey === '7d' ? '7 days' : 'period'}</span>
                    </>
                  )}
                </span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Open Faults</span>
                <span className="kpi-value">{analytics.openFaultCount}</span>
                <span className="kpi-meta">
                  <span>
                    {analytics.criticalOpenCount} high/<strong style={{ fontWeight: 800 }}>critical</strong>
                  </span>
                  <span>priority</span>
                </span>
              </div>
            </div>

            {/* Compact Data Hygiene Disclosure */}
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
              <button
                type="button"
                onClick={() => setShowHygiene((v) => !v)}
                style={{
                  background: 'transparent',
                  border: 0,
                  padding: '4px 6px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 14,
                  color: 'var(--color-faint)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>{formatNum(data.anomalies.cleanCount)} valid sessions</span>
                <span>·</span>
                <span style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>
                  {data.anomalies.totalRemoved} excluded {showHygiene ? '▴' : '▾'}
                </span>
              </button>

              {showHygiene && (
                <div className="hygiene-details">
                  <span><strong>{data.anomalies.duplicates}</strong> duplicate session IDs</span>
                  <span><strong>{data.anomalies.negativeEnergy}</strong> negative energy rows</span>
                  <span><strong>{data.anomalies.invalidDuration}</strong> invalid durations (end &le; start)</span>
                  <span><strong>{data.anomalies.nullFields}</strong> missing required fields</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section: Question 1 -- Station Health & Technician Triage */}
      <section id="health" className="section-block" style={{ paddingTop: 24 }}>
        <div className="marketing-container">
          <div className="capability-pair">
            <div>
              <p className="chapter-label">Network Health</p>
              <h2 className="heading-capability">
                Which stations need attention. <span className="muted">And how urgently to dispatch.</span>
              </h2>
              <p style={{ marginTop: 16 }}>
                Stations are ranked by unresolved <strong style={{ fontWeight: 800 }}>critical</strong> and high-severity faults first. Select any row to inspect chargers, tickets, and recent charging sessions.
              </p>

              <div className="capability-stack">
                {[
                  { key: 'all', idx: '01', label: `All stations (${analytics.totalStations})` },
                  { key: 'critical', idx: '02', label: `Critical faults (${analytics.criticalCount})` },
                  { key: 'attention', idx: '03', label: `Needs attention (${analytics.attentionCount})` },
                  { key: 'healthy', idx: '04', label: `Healthy (${analytics.healthyCount})` },
                ].map((row) => (
                  <button
                    key={row.key}
                    className={`capability-row ${row.key} ${triageFilter === row.key ? 'active' : ''}`}
                    onClick={() => setTriageFilter(row.key)}
                  >
                    <span className="cap-idx">{row.idx}</span>
                    <span className="cap-label">
                      {row.key === 'critical'
                        ? <><strong style={{ fontWeight: 800 }}>Critical</strong> faults ({analytics.criticalCount})</>
                        : row.label}
                    </span>
                    <Plus size={15} color="#8e8c8b" />
                  </button>
                ))}
              </div>
            </div>

            <div className="machined-frame">
              <div className="inner-panel" style={{ padding: 14 }}>
                {filteredTriage.length === 0 ? (
                  <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--color-faint)' }}>
                    <CheckCircle2 size={24} color="#34a853" style={{ marginBottom: 8 }} />
                    <div>No stations match this status filter in {areaFilter === 'All' ? 'Dhaka' : areaFilter}.</div>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table className="ops-table">
                      <thead>
                        <tr>
                          <th>Station</th>
                          <th>Area</th>
                          <th>Status</th>
                          <th>Open Faults</th>
                          <th>Revenue</th>
                          <th title="Session-based estimate; 8 sessions per charger per day corresponds to 100%">Util. est.</th>
                        </tr>
                      </thead>
                      <tbody id="station-triage-rows">
                        {filteredTriage.slice(0, showAllStations ? filteredTriage.length : 15).map((st) => (
                          <tr
                            key={st.station_id}
                            tabIndex={0}
                            onClick={() => setSelectedStationId(st.station_id)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault()
                                setSelectedStationId(st.station_id)
                              }
                            }}
                          >
                            <td>
                              <div style={{ fontWeight: 500, color: 'var(--color-ink)' }}>{st.name}</div>
                              <div className="station-submeta">
                                <span>{st.station_id}</span>
                                <span>{st.chargerCount} chargers</span>
                              </div>
                            </td>
                            <td>{st.area}</td>
                            <td>
                              <span className={`status-pill ${st.status}`}>
                                {st.status}
                              </span>
                            </td>
                            <td style={{ fontFamily: 'var(--font-mono)' }}>{st.openFaultCount}</td>
                            <td style={{ fontFamily: 'var(--font-mono)' }}>{formatBdt(st.revenueBdt)}</td>
                            <td style={{ fontFamily: 'var(--font-mono)' }}>{st.utilizationPct}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="station-list-footer">
                      <p>
                        Showing {showAllStations ? filteredTriage.length : Math.min(15, filteredTriage.length)} of {filteredTriage.length} stations, sorted by urgency.
                      </p>
                      {filteredTriage.length > 15 && (
                        <button
                          type="button"
                          className="station-list-toggle"
                          aria-controls="station-triage-rows"
                          aria-expanded={showAllStations}
                          onClick={() => setShowAllStations((current) => !current)}
                        >
                          {showAllStations ? 'Show top 15' : `Show all ${filteredTriage.length} stations`}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Question 2 -- Weekly Business Performance */}
      <section id="performance" className="section-block">
        <div className="marketing-container">
          <div className="capability-pair reverse">
            <div className="machined-frame">
              <div className="inner-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div className="kpi-label">Revenue Comparison (BDT)</div>
                    <div style={{ fontSize: 15, color: 'var(--color-faint)', marginTop: 2 }}>
                      {currentPeriodLabel} ({analytics.bounds.start.slice(5)}–{analytics.bounds.end.slice(5)})
                      {analytics.hasPreviousPeriod
                        ? ` vs ${previousPeriodLabel} (${analytics.bounds.prevStart.slice(5)}–${analytics.bounds.prevEnd.slice(5)})`
                        : ' · no previous period in export'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, fontSize: 14, color: 'var(--color-body)' }}>
                    <button
                      type="button"
                      className={`legend-chip ${!analytics.hasPreviousPeriod || weekSeries !== 'prev' ? 'is-on' : ''}`}
                      aria-pressed={!analytics.hasPreviousPeriod || weekSeries !== 'prev'}
                      onClick={() => setWeekSeries(analytics.hasPreviousPeriod ? (weekSeries === 'current' ? 'both' : 'current') : 'current')}
                    >
                      <span style={{ width: 10, height: 10, borderRadius: 2, background: '#1a6fd1', display: 'inline-block' }} />
                      {currentPeriodLabel}
                    </button>
                    {analytics.hasPreviousPeriod && (
                      <>
                        <button
                          type="button"
                          className={`legend-chip ${weekSeries !== 'current' ? 'is-on' : ''}`}
                          aria-pressed={weekSeries !== 'current'}
                          onClick={() => setWeekSeries((current) => current === 'prev' ? 'both' : 'prev')}
                        >
                          <span style={{ width: 10, height: 10, borderRadius: 2, background: '#c8c8c0', display: 'inline-block' }} />
                          {previousPeriodLabel}
                        </button>
                        <button
                          type="button"
                          className={`legend-chip ${weekSeries === 'both' ? 'is-on' : ''}`}
                          aria-pressed={weekSeries === 'both'}
                          onClick={() => setWeekSeries('both')}
                        >
                          <span style={{ display: 'inline-flex', gap: 2 }} aria-hidden="true">
                            <span style={{ width: 5, height: 10, borderRadius: 2, background: '#1a6fd1', display: 'inline-block' }} />
                            <span style={{ width: 5, height: 10, borderRadius: 2, background: '#c8c8c0', display: 'inline-block' }} />
                          </span>
                          Overall
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div style={{ marginTop: 8 }}>
                  {(() => {
                    const W = 560
                    const H = 228
                    const padL = 28
                    const padR = 28
                    const padT = 28
                    const padB = 32
                    const plotW = W - padL - padR
                    const plotH = H - padT - padB
                    const trend = analytics.revenueTrend
                    const stepX = plotW / Math.max(1, trend.length - 1)
                    const getX = (i) => padL + i * stepX
                    const showCurrentPeriod = !analytics.hasPreviousPeriod || weekSeries !== 'prev'
                    const showPreviousPeriod = analytics.hasPreviousPeriod && weekSeries !== 'current'
                    const labelInterval = Math.max(1, Math.ceil(trend.length / 7))
                    const series = trend.flatMap((b) => [
                      ...(showCurrentPeriod ? [b.curr] : []),
                      ...(showPreviousPeriod ? [b.prev] : []),
                    ])
                    const minV = Math.min(...series)
                    const maxV = Math.max(...series)
                    const span = Math.max(1, maxV - minV)
                    const yMin = minV - span * 0.45
                    const yMax = maxV + span * 0.7
                    const getY = (val) => padT + plotH - ((val - yMin) / (yMax - yMin)) * plotH
                    const currPts = trend.map((b, i) => `${getX(i)},${getY(b.curr)}`).join(' ')
                    const prevPts = trend.map((b, i) => `${getX(i)},${getY(b.prev)}`).join(' ')
                    return (
                      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} aria-label={`Revenue line graph for the selected ${analytics.bounds.days}-day period`}>
                        {[0.2, 0.55].map((t) => {
                          const y = padT + plotH * (1 - t)
                          return (
                            <line
                              key={t}
                              x1={padL}
                              y1={y}
                              x2={W - padR}
                              y2={y}
                              stroke="var(--color-edge)"
                              strokeWidth="1"
                              strokeDasharray="3 4"
                            />
                          )
                        })}
                        <line
                          x1={padL}
                          y1={padT + plotH}
                          x2={W - padR}
                          y2={padT + plotH}
                          stroke="var(--color-edge)"
                          strokeWidth="1"
                        />
                        {showPreviousPeriod && (
                          <polyline
                            fill="none"
                            stroke="#c5c5bc"
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            points={prevPts}
                          />
                        )}
                        {showCurrentPeriod && (
                          <polyline
                            fill="none"
                            stroke="#1a6fd1"
                            strokeWidth="3"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            points={currPts}
                          />
                        )}
                        {trend.map((b, i) => {
                          const x = getX(i)
                          const yc = getY(b.curr)
                          const yp = showPreviousPeriod ? getY(b.prev) : null
                          const labelsTooClose = yp !== null && Math.abs(yc - yp) < 44
                          const currentLabelY = labelsTooClose ? Math.min(yc, yp) - 12 : yc - 10
                          const previousLabelY = labelsTooClose ? Math.max(yc, yp) + 20 : yp + 16
                          const showValueLabels = i % labelInterval === 0 || i === trend.length - 1
                          return (
                            <g key={b.label}>
                              {showPreviousPeriod && (
                                <>
                                  <circle cx={x} cy={yp} r="4" fill="#c5c5bc" />
                                  {showValueLabels && (
                                    <text
                                      x={x}
                                      y={previousLabelY}
                                      textAnchor="middle"
                                      fontSize="12"
                                      fontFamily="IBM Plex Mono, monospace"
                                      fill="var(--color-body)"
                                    >
                                      {formatBdt(b.prev)}
                                    </text>
                                  )}
                                </>
                              )}
                              {showCurrentPeriod && (
                                <>
                                  <circle cx={x} cy={yc} r="4.5" fill="#1a6fd1" stroke="#ffffff" strokeWidth="1.5" />
                                  {showValueLabels && (
                                    <text
                                      x={x}
                                      y={currentLabelY}
                                      textAnchor="middle"
                                      fontSize="13"
                                      fontFamily="IBM Plex Mono, monospace"
                                      fill="var(--color-ink)"
                                      fontWeight="500"
                                    >
                                      {formatBdt(b.curr)}
                                    </text>
                                  )}
                                </>
                              )}
                              {showValueLabels && (
                                <text
                                  x={x}
                                  y={H - 8}
                                  textAnchor="middle"
                                  fontSize="14"
                                  fontFamily="IBM Plex Mono, monospace"
                                  fill="var(--color-faint)"
                                >
                                  {b.label}
                                </text>
                              )}
                            </g>
                          )
                        })}
                      </svg>
                    )
                  })()}
                </div>
              </div>
            </div>

            <div>
              <p className="chapter-label">Business Performance</p>
              <h2 className="heading-capability">
                {analytics.hasPreviousPeriod
                  ? `${currentPeriodLabel} versus ${previousPeriodLabel}.`
                  : 'Full 30-day export.'}{' '}
                <span className="muted">Compare revenue, energy, and sessions.</span>
              </h2>
              <p style={{ marginTop: 16 }}>
                {analytics.hasPreviousPeriod ? (
                  <>
                    Revenue changed{' '}
                    <strong style={{ color: 'var(--color-ink)' }}>
                      {analytics.rangeRevenueDeltaPct >= 0 ? '+' : ''}{analytics.rangeRevenueDeltaPct.toFixed(1)}%
                    </strong>{' '}
                    ({formatBdt(analytics.totalRevenue)} vs {formatBdt(analytics.previousPeriodRevenue)}), energy changed by{' '}
                    <strong style={{ color: 'var(--color-ink)' }}>
                      {analytics.rangeEnergyDeltaPct >= 0 ? '+' : ''}{analytics.rangeEnergyDeltaPct.toFixed(1)}%
                    </strong>
                    {analytics.rangeSessionsDeltaPct === null ? '.' : (
                      <>
                        , and sessions changed by{' '}
                        <strong style={{ color: 'var(--color-ink)' }}>
                          {analytics.rangeSessionsDeltaPct >= 0 ? '+' : ''}{analytics.rangeSessionsDeltaPct.toFixed(1)}%
                        </strong>.
                      </>
                    )}
                  </>
                ) : (
                  `The export has no earlier 30-day period for comparison. This view shows ${formatBdt(analytics.totalRevenue)} in revenue and ${formatNum(analytics.totalEnergy)} kWh across the selected period.`
                )}
              </p>
              <div className="inner-panel" style={{ marginTop: 20, padding: 16 }}>
                <div className="kpi-label">Quick Takeaway</div>
                <p style={{ margin: '6px 0 0', fontSize: 15 }}>
                  {analytics.hasPreviousPeriod
                    ? 'Select either period to focus on its revenue; Overall shows both. The date range and area filters update this chart.'
                    : 'Only the selected period is available because the export contains no earlier 30-day data.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Question 3 -- Demand Heatmap & Charger Activity (Blue Illustrated Band) */}
      <div id="demand" className="blue-band">
        <div className="marketing-container">
          <p className="eyebrow" style={{ textAlign: 'center' }}>Demand & Capacity</p>
          <h2 className="heading-two-tone" style={{ textAlign: 'center', maxWidth: 740, margin: '0 auto 32px' }}>
            Where demand peaks across Dhaka. <span className="muted">And where session activity is lowest.</span>
          </h2>

          <div className="machined-frame" style={{ color: 'var(--color-body)' }}>
            <div className="inner-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                <div className="kpi-label">Active Sessions by Area & Hour of Day (00:00 – 23:00)</div>
                <div style={{ fontSize: 13, color: '#34463a', fontWeight: 500 }}>
                  Peak hour:{' '}
                  <strong
                    style={{
                      display: 'inline-block',
                      padding: '3px 7px',
                      borderRadius: 6,
                      background: '#d8f3dc',
                      color: '#155d2d',
                      fontWeight: 700,
                    }}
                  >
                    {String(analytics.peakHour).padStart(2, '0')}:00
                  </strong>
                </div>
              </div>

              <div className="heatmap-legend" role="group" aria-label="Heatmap legend">
                <span>Share of peak active-session count (peak: {analytics.maxHeat}):</span>
                <span className="heatmap-legend-item">
                  <span className="heatmap-legend-swatch none" aria-hidden="true" />
                  0 sessions
                </span>
                <span className="heatmap-legend-item">
                  <span className="heatmap-legend-swatch very-low" aria-hidden="true" />
                  &lt;25%
                </span>
                <span className="heatmap-legend-item">
                  <span className="heatmap-legend-swatch low" aria-hidden="true" />
                  25–&lt;50%
                </span>
                <span className="heatmap-legend-item">
                  <span className="heatmap-legend-swatch medium" aria-hidden="true" />
                  50–&lt;100%
                </span>
                <span className="heatmap-legend-item">
                  <span className="heatmap-legend-swatch peak" aria-hidden="true" />
                  Peak (100%)
                </span>
              </div>

              <div className="table-wrap">
                <div className="heatmap-grid">
                  <span />
                  {Array.from({ length: 24 }, (_, h) => (
                    <span
                      key={h}
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 12,
                        color: h === analytics.peakHour ? '#21834a' : 'var(--color-faint)',
                        fontWeight: h === analytics.peakHour ? 700 : 400,
                        textAlign: 'center',
                      }}
                    >
                      {h % 3 === 0 ? String(h).padStart(2, '0') : ''}
                    </span>
                  ))}

                  {analytics.areaHourMatrix.map((row) => (
                    <React.Fragment key={row.area}>
                      <span className="heatmap-area-label">
                        {row.area}
                      </span>
                      {row.counts.map((cnt, h) => {
                        const intensity = cnt / analytics.maxHeat
                        const bg =
                          intensity === 0
                            ? '#f1f1ee'
                            : intensity < 0.25
                            ? '#d6e9ff'
                            : intensity < 0.5
                            ? '#8dc2ff'
                            : intensity < 1
                            ? '#3d92eb'
                            : '#5cbd6c'
                        return (
                          <div
                            key={h}
                            className="heatmap-cell"
                            style={{ background: bg }}
                            title={`${row.area} @ ${String(h).padStart(2, '0')}:00 -- ${cnt} active sessions (${(intensity * 100).toFixed(1)}% of peak ${analytics.maxHeat})`}
                          />
                        )
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Underutilized Capacity */}
              <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--color-edge)' }}>
                <div className="kpi-label" style={{ marginBottom: 6 }}>Lowest Session Activity (Utilization Estimate)</div>
                <p className="utilization-note">
                  Estimated from sessions per charger per day; 8 sessions/day maps to 100%. This does not measure charger availability.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 10 }}>
                  {analytics.underutilized.map((st) => (
                    <button
                      key={st.station_id}
                      onClick={() => setSelectedStationId(st.station_id)}
                      className="underutilized-card"
                    >
                      <div className="underutilized-name">{st.name}</div>
                      <div className="underutilized-meta">
                        <span className="underutilized-area">{st.area}</span>
                        <span>{st.utilizationPct}% est.</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <BlueBandFringe />

      {/* Section: Closing Illustrated Destination */}
      <footer className="closing-section">
        <div className="marketing-container">
          <div className="closing-card-wide">
            <div className="closing-card-wide-inner">
              <ClosingNatureCardArt />
              <div className="frosted-caption-wide">
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.82 }}>
                    Next Action
                  </div>
                  <div style={{ fontFamily: '"Bree Serif", serif', fontSize: 28, lineHeight: 1.15, fontWeight: 400, marginTop: 4 }}>
                    Inspect the next urgent station
                  </div>
                </div>
                <button
                  className="btn-light"
                  onClick={() => {
                    const firstUrgent = analytics.stationStats[0]
                    if (firstUrgent) setSelectedStationId(firstUrgent.station_id)
                  }}
                >
                  <Zap size={14} /> Open top priority
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <FooterGreenFringe />
      <div className="footer-credit">
        GRIDPULSE OPERATIONS
      </div>

      {/* Station Detail Drill-Down Drawer */}
      <StationDrawer
        station={selectedStation}
        data={data}
        bounds={analytics.bounds}
        onClose={() => setSelectedStationId(null)}
      />
    </div>
  )
}
