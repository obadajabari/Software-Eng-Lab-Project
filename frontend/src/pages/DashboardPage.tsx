// The administrator dashboard.
import { api } from '../api'
import { Notice } from '../components/Notice'
import { usePolling } from '../usePolling'

export function DashboardPage() {
  const { data, error } = usePolling(api.dashboard)

  if (!data) return error ? <Notice kind="error" text="Could not load the dashboard, retrying" /> : <p>Loading…</p>

  const totals = [
    ['Occupancy', `${data.occupancyPct}%`],
    ['Total slots', data.total],
    ['Available', data.available],
    ['Occupied', data.occupied],
  ]

  return (
    <>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      {error && <Notice kind="error" text="Could not refresh, retrying" />}
      {data.total === 0 && <p className="card">No parking slots added</p>}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {totals.map(([label, value]) => (
          <div key={label} className="card">
            <dt className="text-sm text-slate-600">{label}</dt>
            <dd className="text-3xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-600">
            <tr>
              <th className="py-2 pr-4 font-medium">Parking area</th>
              <th className="py-2 pr-4 font-medium">Available</th>
              <th className="py-2 pr-4 font-medium">Occupied</th>
              <th className="py-2 pr-4 font-medium">Total</th>
              <th className="w-1/3 py-2 font-medium">How full</th>
            </tr>
          </thead>
          <tbody>
            {data.areas.map((area) => {
              const percent = area.total === 0 ? 0 : Math.round((area.occupied / area.total) * 100)
              return (
                <tr key={area.id} className="border-t border-slate-200">
                  <td className="py-3 pr-4 font-medium">{area.name}</td>
                  <td className="py-3 pr-4">{area.available}</td>
                  <td className="py-3 pr-4">{area.occupied}</td>
                  <td className="py-3 pr-4">{area.total}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 rounded bg-slate-200">
                        <div className="h-2 rounded bg-blue-700" style={{ width: `${percent}%` }} />
                      </div>
                      <span className="w-10 text-right">{percent}%</span>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
