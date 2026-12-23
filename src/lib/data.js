// GridPulse data cleaning and operational analytics layer

export async function loadGridPulseData({ signal, onProgress } = {}) {
  const res = await fetch('/gridpulse-data.json', { signal })
  if (!res.ok) {
    throw new Error(`Failed to load network export (${res.status})`)
  }

  const reader = res.body?.getReader()
  let raw
  if (reader) {
    const chunks = []
    let receivedBytes = 0
    const contentLength = Number(res.headers.get('content-length'))
    const canTrackProgress =
      Number.isFinite(contentLength) &&
      contentLength > 0 &&
      !res.headers.get('content-encoding')
    let lastPercent = -1

    onProgress?.({ phase: 'download', percent: null })
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value)
        receivedBytes += value.byteLength

        if (canTrackProgress) {
          const percent = Math.min(100, Math.floor((receivedBytes / contentLength) * 100))
          if (percent !== lastPercent) {
            onProgress?.({ phase: 'download', percent })
            lastPercent = percent
          }
        }
      }
    } finally {
      reader.releaseLock()
    }

    onProgress?.({ phase: 'prepare', percent: null })
    const bytes = new Uint8Array(receivedBytes)
    let offset = 0
    for (const chunk of chunks) {
      bytes.set(chunk, offset)
      offset += chunk.byteLength
    }
    raw = JSON.parse(new TextDecoder().decode(bytes))
  } else {
    onProgress?.({ phase: 'download', percent: null })
    raw = await res.json()
    onProgress?.({ phase: 'prepare', percent: null })
  }

  return cleanDataset(raw)
}

export function cleanDataset(raw) {
  const stationIds = new Set(raw.stations.map((s) => s.station_id))
  const chargerIds = new Set(raw.chargers.map((c) => c.charger_id))

  const seenSessions = new Set()
  const anomalies = {
    duplicates: 0,
    negativeEnergy: 0,
    invalidDuration: 0,
    nullFields: 0,
    unknownRefs: 0,
    totalRawSessions: raw.sessions.length,
  }

  const cleanSessions = []
  for (const s of raw.sessions) {
    if (seenSessions.has(s.session_id)) {
      anomalies.duplicates++
      continue
    }
    if (s.energy_kwh == null || s.revenue_bdt == null || !s.start || !s.end) {
      anomalies.nullFields++
      continue
    }
    if (!stationIds.has(s.station_id) || !chargerIds.has(s.charger_id)) {
      anomalies.unknownRefs++
      continue
    }
    if (s.energy_kwh <= 0 || s.revenue_bdt < 0) {
      anomalies.negativeEnergy++
      continue
    }
    const startMs = new Date(s.start).getTime()
    const endMs = new Date(s.end).getTime()
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
      anomalies.invalidDuration++
      continue
    }
    seenSessions.add(s.session_id)
    const durationMin = Math.round((endMs - startMs) / 60000)
    const dateKey = s.start.slice(0, 10)
    const hour = Number(s.start.slice(11, 13))
    cleanSessions.push({
      ...s,
      startMs,
      endMs,
      durationMin,
      dateKey,
      hour,
    })
  }

  const ticketsByFault = new Map()
  for (const t of raw.tickets) {
    ticketsByFault.set(t.fault_id, t)
  }

  const areas = [...new Set(raw.stations.map((s) => s.area))].sort()

  return {
    meta: raw.meta,
    stations: raw.stations,
    chargers: raw.chargers,
    sessions: cleanSessions,
    faults: raw.faults.map((f) => ({
      ...f,
      ticket: ticketsByFault.get(f.fault_id) || null,
      isOpen: !f.resolved_at,
    })),
    tickets: raw.tickets,
    areas,
    anomalies: {
      ...anomalies,
      totalRemoved:
        anomalies.duplicates +
        anomalies.negativeEnergy +
        anomalies.invalidDuration +
        anomalies.nullFields +
        anomalies.unknownRefs,
      cleanCount: cleanSessions.length,
    },
  }
}

export function getDateBounds(rangeKey) {
  // Export spans 2026-11-20 to 2026-12-19 (30 days)
  const end = '2026-12-19'
  if (rangeKey === '7d') return { start: '2026-12-13', end, prevStart: '2026-12-06', prevEnd: '2026-12-12', days: 7 }
  if (rangeKey === '14d') return { start: '2026-12-06', end, prevStart: '2026-11-22', prevEnd: '2026-12-05', days: 14 }
  return { start: '2026-11-20', end, prevStart: null, prevEnd: null, days: 30 }
}

export function computeAnalytics(data, rangeKey, areaFilter) {
  const bounds = getDateBounds(rangeKey)
  const filteredStations =
    areaFilter === 'All'
      ? data.stations
      : data.stations.filter((s) => s.area === areaFilter)
  const stationIdSet = new Set(filteredStations.map((s) => s.station_id))

  const chargers = data.chargers.filter((c) => stationIdSet.has(c.station_id))
  const faults = data.faults.filter((f) => stationIdSet.has(f.station_id))

  const sessionsInRange = []
  const sessionsPrevRange = []

  for (const s of data.sessions) {
    if (!stationIdSet.has(s.station_id)) continue
    if (s.dateKey >= bounds.start && s.dateKey <= bounds.end) {
      sessionsInRange.push(s)
    }
    if (bounds.prevStart && s.dateKey >= bounds.prevStart && s.dateKey <= bounds.prevEnd) {
      sessionsPrevRange.push(s)
    }
  }

  const totalRevenue = sessionsInRange.reduce((acc, s) => acc + s.revenue_bdt, 0)
  const totalEnergy = sessionsInRange.reduce((acc, s) => acc + s.energy_kwh, 0)
  const previousPeriodRevenue = sessionsPrevRange.reduce((acc, s) => acc + s.revenue_bdt, 0)
  const previousPeriodEnergy = sessionsPrevRange.reduce((acc, s) => acc + s.energy_kwh, 0)
  const rangeRevenueDeltaPct =
    previousPeriodRevenue > 0 ? ((totalRevenue - previousPeriodRevenue) / previousPeriodRevenue) * 100 : null
  const rangeEnergyDeltaPct =
    previousPeriodEnergy > 0 ? ((totalEnergy - previousPeriodEnergy) / previousPeriodEnergy) * 100 : null
  const rangeSessionsDeltaPct =
    sessionsPrevRange.length > 0
      ? ((sessionsInRange.length - sessionsPrevRange.length) / sessionsPrevRange.length) * 100
      : null

  // Open faults scoped to area
  const openFaults = faults.filter((f) => f.isOpen)
  const criticalOpenFaults = openFaults.filter((f) => f.severity === 'critical' || f.severity === 'high')

  // Per-station metrics & health status
  const stationStats = filteredStations.map((st) => {
    const stChargers = chargers.filter((c) => c.station_id === st.station_id)
    const stSessions = sessionsInRange.filter((s) => s.station_id === st.station_id)
    const stFaults = faults.filter((f) => f.station_id === st.station_id)
    const stOpen = stFaults.filter((f) => f.isOpen)
    const hasCritical = stOpen.some((f) => f.severity === 'critical')
    const hasHigh = stOpen.some((f) => f.severity === 'high')

    const energy = stSessions.reduce((a, s) => a + s.energy_kwh, 0)
    const revenue = stSessions.reduce((a, s) => a + s.revenue_bdt, 0)
    const avgSessionsPerChargerDay =
      stChargers.length > 0 ? stSessions.length / (stChargers.length * bounds.days) : 0
    // Session-based utilization estimate; 8 sessions/charger/day maps to 100%.
    const utilizationPct = Math.min(100, Math.round((avgSessionsPerChargerDay / 8) * 100))

    let status = 'healthy'
    let urgency = 0
    if (hasCritical) {
      status = 'critical'
      urgency = 3
    } else if (hasHigh || stOpen.length >= 2) {
      status = 'attention'
      urgency = 2
    } else if (stOpen.length === 1) {
      status = 'attention'
      urgency = 1
    }

    return {
      ...st,
      chargerCount: stChargers.length,
      sessionCount: stSessions.length,
      energyKwh: energy,
      revenueBdt: revenue,
      openFaultCount: stOpen.length,
      status,
      urgency,
      utilizationPct,
    }
  })

  // Sort for triage: critical first, then attention, then highest open faults
  stationStats.sort((a, b) => b.urgency - a.urgency || b.openFaultCount - a.openFaultCount || b.revenueBdt - a.revenueBdt)

  const healthyCount = stationStats.filter((s) => s.status === 'healthy').length
  const criticalCount = stationStats.filter((s) => s.status === 'critical').length
  const attentionCount = stationStats.filter((s) => s.status === 'attention').length

  // Compare matching dates in the selected and previous periods.
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const currentDates = Array.from({ length: bounds.days }, (_, i) =>
    new Date(Date.parse(`${bounds.start}T00:00:00Z`) + i * 86400000).toISOString().slice(0, 10),
  )
  const previousDates = bounds.prevStart
    ? Array.from({ length: bounds.days }, (_, i) =>
        new Date(Date.parse(`${bounds.prevStart}T00:00:00Z`) + i * 86400000).toISOString().slice(0, 10),
      )
    : []
  const revenueByDate = (sessions) => {
    const totals = new Map()
    for (const session of sessions) {
      totals.set(session.dateKey, (totals.get(session.dateKey) || 0) + session.revenue_bdt)
    }
    return totals
  }
  const currentRevenueByDate = revenueByDate(sessionsInRange)
  const previousRevenueByDate = revenueByDate(sessionsPrevRange)
  const revenueTrend = currentDates.map((date, index) => ({
    label: bounds.days === 7 ? dayLabels[new Date(`${date}T00:00:00Z`).getUTCDay()] : date.slice(5),
    curr: Math.round(currentRevenueByDate.get(date) || 0),
    prev: previousDates.length ? Math.round(previousRevenueByDate.get(previousDates[index]) || 0) : null,
  }))

  // Demand heatmap: count sessions active in each local clock hour.
  const heatRangeStartMs = Date.parse(`${bounds.start}T00:00:00`)
  const heatRangeEnd = new Date(`${bounds.end}T00:00:00`)
  heatRangeEnd.setDate(heatRangeEnd.getDate() + 1)
  const heatRangeEndMs = heatRangeEnd.getTime()
  const heatmapSessions = data.sessions.filter(
    (s) =>
      stationIdSet.has(s.station_id) &&
      s.startMs < heatRangeEndMs &&
      s.endMs > heatRangeStartMs,
  )
  const areaByStationId = new Map(filteredStations.map((station) => [station.station_id, station.area]))
  const heatAreas = areaFilter === 'All' ? data.areas : [areaFilter]
  const areaHourMatrix = heatAreas.map((area) => {
    const counts = Array(24).fill(0)
    for (const session of heatmapSessions) {
      if (areaByStationId.get(session.station_id) !== area) continue

      const hourStart = new Date(Math.max(session.startMs, heatRangeStartMs))
      hourStart.setMinutes(0, 0, 0)
      while (hourStart.getTime() < session.endMs && hourStart.getTime() < heatRangeEndMs) {
        counts[hourStart.getHours()]++
        hourStart.setHours(hourStart.getHours() + 1)
      }
    }
    return { area, counts }
  })
  const maxHeat = Math.max(1, ...areaHourMatrix.flatMap((r) => r.counts))

  // Peak hour is based on the total active-session count across areas.
  const hourTotals = Array(24).fill(0)
  for (const row of areaHourMatrix) {
    row.counts.forEach((count, hour) => {
      hourTotals[hour] += count
    })
  }
  const peakHour = hourTotals.indexOf(Math.max(...hourTotals))

  // Lowest session-based utilization estimates
  const underutilized = [...stationStats].sort((a, b) => a.utilizationPct - b.utilizationPct).slice(0, 6)

  return {
    bounds,
    totalStations: filteredStations.length,
    totalChargers: chargers.length,
    healthyCount,
    criticalCount,
    attentionCount,
    openFaultCount: openFaults.length,
    criticalOpenCount: criticalOpenFaults.length,
    totalSessions: sessionsInRange.length,
    totalRevenue,
    totalEnergy,
    previousPeriodRevenue,
    previousPeriodEnergy,
    hasPreviousPeriod: Boolean(bounds.prevStart),
    rangeRevenueDeltaPct,
    rangeEnergyDeltaPct,
    rangeSessionsDeltaPct,
    stationStats,
    revenueTrend,
    areaHourMatrix,
    maxHeat,
    peakHour,
    underutilized,
  }
}

export function formatBdt(amount) {
  if (amount >= 1000000) return `৳${(amount / 1000000).toFixed(2)}M`
  if (amount >= 1000) return `৳${(amount / 1000).toFixed(1)}K`
  return `৳${Math.round(amount).toLocaleString()}`
}

export function formatNum(n) {
  return Math.round(n).toLocaleString()
}
