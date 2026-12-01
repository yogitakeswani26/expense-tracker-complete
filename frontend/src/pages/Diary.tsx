import { useEffect, useState } from 'react'
import { diaryAPI } from '../api/challenges'

export default function Diary() {
  const [entries, setEntries] = useState<any[]>([])
  const [form, setForm] = useState({ entry: '', mood: 'happy' })

  useEffect(() => {
    loadEntries()
  }, [])

  const loadEntries = async () => {
    try {
      const res = await diaryAPI.getEntries(30)
      setEntries(res.entries || [])
    } catch (err) {
      console.error(err)
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await diaryAPI.addEntry(form.entry, form.mood)
      setForm({ entry: '', mood: 'happy' })
      await loadEntries()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="card animate-fadeIn">
      <h2 className="text-2xl font-bold mb-6">📔 Money Diary</h2>

      <form onSubmit={handleAdd} className="card mb-6 space-y-4">
        <textarea placeholder="Today's money thoughts..." value={form.entry} onChange={(e) => setForm({ ...form, entry: e.target.value })} required rows={4}></textarea>
        <select value={form.mood} onChange={(e) => setForm({ ...form, mood: e.target.value })}>
          <option value="happy">Happy</option>
          <option value="calm">Calm</option>
          <option value="stressed">Stressed</option>
          <option value="bored">Bored</option>
        </select>
        <button type="submit" className="btn btn-primary w-full">Save Entry</button>
      </form>

      <div className="space-y-3">
        {entries.map((entry, i) => (
          <div key={i} className="card">
            <p className="font-semibold">{entry.mood}</p>
            <p className="text-sm mt-2">{entry.entry}</p>
            <p className="text-xs text-gray-400 mt-2">{new Date(entry.date).toLocaleDateString()}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
