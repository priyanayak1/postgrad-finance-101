import { useProgress } from '../storage/progress'

export function SaveProgressToggle() {
  const { saving, setSaving, erase, scores } = useProgress()
  const count = Object.keys(scores).length
  return (
    <div className="save-toggle">
      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <input type="checkbox" checked={saving} onChange={(e) => setSaving(e.target.checked)} />
        <span>
          Save my quiz progress on this device <span className="muted">(off by default · stored only in this browser · simulator inputs are never saved)</span>
        </span>
      </label>
      {(saving || count > 0) && (
        <button type="button" className="btn-quiet small" onClick={erase}>
          Erase my progress
        </button>
      )}
    </div>
  )
}
