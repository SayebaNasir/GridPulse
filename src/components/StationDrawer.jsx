import React, { useEffect } from 'react'
import { X, Zap, AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import { formatBdt, formatNum } from '../lib/data'

export function StationDrawer({ station, data, bounds, onClose }) {
  useEffect(() => {
    if (!station) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [station, onClose])

  if (!station) return null

  const chargers = data.chargers.filter((c) => c.station_id === station.station_id)
  const sessions = data.sessions
    .filter(
      (s) =>
        s.station_id === station.station_id &&
        s.dateKey >= bounds.start &&
        s.dateKey <= bounds.end,
    )
    .sort((a, b) => b.startMs - a.startMs)
  const faults = data.faults
    .filter((f) => f.station_id === station.station_id)
    .sort((a, b) => (b.isOpen - a.isOpen) || b.reported_at.localeCompare(a.reported_at))

  const rangeStartMs = Date.parse(`${bounds.start}T00:00:00Z`)
  const rangeDays = Array.from({ length: bounds.days }, (_, index) =>
    new Date(rangeStartMs + index * 86400000).toISOString().slice(0, 10),
  )
  const dailyEnergy = rangeDays.map((dk) => {
    const daySessions = data.sessions.filter(
      (s) => s.station_id === station.station_id && s.dateKey === dk,
    )
    return {
      label: dk.slice(5),
      kwh: daySessions.reduce((a, s) => a + s.energy_kwh, 0),
    }
  })
  const maxKwh = Math.max(1, ...dailyEnergy.map((d) => d.kwh))
  const labelInterval = Math.ceil(dailyEnergy.length / 7)

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={`${station.name} detail view`}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
          <div>
            <p className="chapter-label">{station.station_id} · {station.area}</p>
            <h2 className="heading-small" style={{ fontSize: 28 }}>{station.name}</h2>
            <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--color-faint)' }}>
              Opened {station.opened_on} · ৳{station.price_per_kwh_bdt}/kWh · {station.chargerCount} chargers
            </p>
          </div>
          <button className="btn-light" onClick={onClose} aria-label="Close station details" style={{ width: 38, height: 38, padding: 0 }}>
            <X size={16} />
          </button>
        </div>

        {/* Summary KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 20 }}>
          <div className="inner-panel" style={{ padding: 14 }}>
            <div className="kpi-label">Revenue</div>
            <div className="pixel-num" style={{ fontSize: 22, marginTop: 4 }}>{formatBdt(station.revenueBdt)}</div>
          </div>
          <div className="inner-panel" style={{ padding: 14 }}>
            <div className="kpi-label">Energy</div>
            <div className="pixel-num" style={{ fontSize: 22, marginTop: 4 }}>{formatNum(station.energyKwh)} kWh</div>
          </div>
          <div className="inner-panel" style={{ padding: 14 }}>
            <div className="kpi-label" title="Session-based estimate; 8 sessions per charger per day corresponds to 100%">
              Utilization estimate
            </div>
            <div className="pixel-num" style={{ fontSize: 22, marginTop: 4 }}>{station.utilizationPct}%</div>
          </div>
        </div>

        {/* Energy trend for the selected date range */}
        <div className="inner-panel" style={{ marginTop: 16 }}>
          <div className="kpi-label" style={{ marginBottom: 12 }}>Energy Trend · {bounds.days} days (kWh)</div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${dailyEnergy.length}, minmax(0, 1fr))`, gap: 8, height: 110, alignItems: 'end' }}>
            {dailyEnergy.map((d, index) => (
              <div key={d.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                <div
                  title={`${d.label}: ${Math.round(d.kwh)} kWh`}
                  style={{
                    width: '100%',
                    maxWidth: 32,
                    height: `${Math.max(6, (d.kwh / maxKwh) * 80)}px`,
                    background: '#1a6fd1',
                    borderRadius: '4px 4px 0 0',
                  }}
                />
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    color: 'var(--color-faint)',
                    visibility: index % labelInterval === 0 || index === dailyEnergy.length - 1 ? 'visible' : 'hidden',
                  }}
                >
                  {d.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Chargers */}
        <div className="inner-panel" style={{ marginTop: 16 }}>
          <div className="kpi-label" style={{ marginBottom: 10 }}>Chargers ({chargers.length})</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 8 }}>
            {chargers.map((c) => {
              const hasOpenFault = faults.some((f) => f.charger_id === c.charger_id && f.isOpen)
              return (
                <div
                  key={c.charger_id}
                  className={`drawer-item-card ${hasOpenFault ? 'has-open-fault' : ''}`}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--color-edge)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 13,
                  }}
                >
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, color: 'var(--color-ink)' }}>{c.charger_id}</div>
                    <div style={{ color: 'var(--color-faint)', marginTop: 2 }}>{c.type}</div>
                  </div>
                  {hasOpenFault ? (
                    <AlertTriangle size={14} color="#d9433d" />
                  ) : (
                    <Zap size={14} color="#34a853" />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Faults & Tickets */}
        <div className="inner-panel" style={{ marginTop: 16 }}>
          <div className="kpi-label" style={{ marginBottom: 10 }}>Faults & Technician Tickets ({faults.length})</div>
          {faults.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#1f7a38' }}>
              <CheckCircle2 size={15} /> No faults recorded for this station.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {faults.slice(0, 6).map((f) => (
                <div
                  key={f.fault_id}
                  className={`drawer-item-card ${f.isOpen ? 'has-open-fault' : ''}`}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--color-edge)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    fontSize: 13,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 500, color: 'var(--color-ink)' }}>
                      {f.code} <span style={{ color: 'var(--color-faint)', fontFamily: 'var(--font-mono)' }}>({f.charger_id})</span>
                    </div>
                    <div style={{ color: 'var(--color-faint)', marginTop: 2 }}>
                      Reported {f.reported_at.replace('T', ' ').slice(0, 16)}
                      {f.ticket ? ` · Tech: ${f.ticket.technician} (${f.ticket.status})` : ' · Unassigned'}
                    </div>
                  </div>
                  <span className={`status-pill ${f.isOpen ? (f.severity === 'critical' ? 'critical' : 'attention') : 'healthy'}`}>
                    {f.isOpen
                      ? f.severity === 'critical'
                        ? <strong style={{ fontWeight: 800 }}>critical</strong>
                        : f.severity
                      : 'resolved'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Sessions */}
        <div className="inner-panel" style={{ marginTop: 16 }}>
          <div className="kpi-label" style={{ marginBottom: 10 }}>Recent Charging Sessions ({sessions.length} in range)</div>
          {sessions.length === 0 ? (
            <p style={{ fontSize: 15, color: 'var(--color-faint)', margin: 0 }}>No sessions in the selected date range.</p>
          ) : (
            <div className="table-wrap">
              <table className="ops-table">
                <thead>
                  <tr>
                    <th>Session</th>
                    <th>Charger</th>
                    <th>Energy</th>
                    <th>Revenue</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.slice(0, 8).map((s) => (
                    <tr key={s.session_id} style={{ cursor: 'default' }}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{s.session_id}</td>
                      <td>{s.charger_id}</td>
                      <td>{s.energy_kwh.toFixed(1)} kWh</td>
                      <td>৳{s.revenue_bdt.toFixed(0)}</td>
                      <td style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} /> {s.durationMin}m
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
