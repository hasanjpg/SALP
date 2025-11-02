import React, { useEffect, useMemo, useState } from "react";

// Points Tracker App
// - Add categories (e.g., Reading) with a unit label (pages) and points per unit (5)
// - Log inputs per category (e.g., 10 pages) and automatically earn points (10 * 5 = 50)
// - View running total and history; data persists to localStorage

// ---- Utilities ----
const STORAGE_KEY = "points-tracker-v1";
const uid = () => Math.random().toString(36).slice(2, 10);
const todayISO = () => new Date().toISOString();

// ---- Default Seed ----
const defaultData = {
  categories: [
    { id: uid(), name: "Reading", unitLabel: "pages", pointsPerUnit: 5 },
  ],
  entries: [], // { id, categoryId, amount, points, note, createdAt }
};

export default function PointsTrackerApp() {
  const [data, setData] = useState(defaultData);
  const [ready, setReady] = useState(false);

  // Form state: Add Category
  const [catName, setCatName] = useState("");
  const [catUnit, setCatUnit] = useState("");
  const [catPPU, setCatPPU] = useState(5);

  // Form state: Add Entry
  const [entryCategoryId, setEntryCategoryId] = useState("");
  const [entryAmount, setEntryAmount] = useState("");
  const [entryNote, setEntryNote] = useState("");

  // Load from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // basic validation
        if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.entries)) {
          setData(parsed);
        }
      }
    } catch (e) {
      console.error("Failed to load data", e);
    } finally {
      setReady(true);
    }
  }, []);

  // Persist
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error("Failed to save data", e);
    }
  }, [data, ready]);

  // Derived
  const totalPoints = useMemo(() => data.entries.reduce((s, e) => s + (Number(e.points) || 0), 0), [data.entries]);
  const categoryMap = useMemo(() => Object.fromEntries(data.categories.map(c => [c.id, c])), [data.categories]);

  // Actions
  const addCategory = (e) => {
    e.preventDefault();
    const name = catName.trim();
    const unit = catUnit.trim() || "units";
    const ppu = Number(catPPU);
    if (!name) return;
    if (!(ppu > 0)) return;
    const newCat = { id: uid(), name, unitLabel: unit, pointsPerUnit: ppu };
    setData(d => ({ ...d, categories: [...d.categories, newCat] }));
    setCatName("");
    setCatUnit("");
    setCatPPU(5);
  };

  const addEntry = (e) => {
    e.preventDefault();
    const cid = entryCategoryId || (data.categories[0]?.id || "");
    const amt = Number(entryAmount);
    if (!cid || !(amt > 0)) return;
    const cat = data.categories.find(c => c.id === cid);
    const points = amt * (cat?.pointsPerUnit ?? 0);
    const newEntry = {
      id: uid(),
      categoryId: cid,
      amount: amt,
      points,
      note: entryNote.trim(),
      createdAt: todayISO(),
    };
    setData(d => ({ ...d, entries: [newEntry, ...d.entries] }));
    setEntryAmount("");
    setEntryNote("");
  };

  const resetAll = () => {
    if (!confirm("Reset all data? This will clear categories and entries.")) return;
    setData(defaultData);
    setEntryCategoryId("");
    setEntryAmount("");
    setEntryNote("");
    setCatName("");
    setCatUnit("");
    setCatPPU(5);
  };

  useEffect(() => {
    // Default selected category for entry form
    if (!entryCategoryId && data.categories.length) {
      setEntryCategoryId(data.categories[0].id);
    }
  }, [data.categories, entryCategoryId]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Points Tracker</h1>
          <div className="flex items-center gap-3">
            <div className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-semibold">
              Total Points: <span className="font-bold">{totalPoints}</span>
            </div>
            <button onClick={resetAll} className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-sm">Reset</button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 grid gap-6 md:grid-cols-5">
        {/* Add Entry */}
        <section className="md:col-span-3">
          <div className="bg-white rounded-2xl shadow p-5">
            <h2 className="text-lg font-semibold mb-4">Add Entry</h2>
            <form onSubmit={addEntry} className="grid gap-4">
              <div className="grid md:grid-cols-3 gap-3">
                <label className="block">
                  <span className="text-sm text-gray-600">Category</span>
                  <select
                    className="mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={entryCategoryId}
                    onChange={(e) => setEntryCategoryId(e.target.value)}
                  >
                    {data.categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm text-gray-600">Amount</span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    placeholder="e.g., 10"
                    className="mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={entryAmount}
                    onChange={(e) => setEntryAmount(e.target.value)}
                    required
                  />
                </label>

                <label className="block">
                  <span className="text-sm text-gray-600">Note (optional)</span>
                  <input
                    type="text"
                    placeholder="e.g., bedtime reading"
                    className="mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={entryNote}
                    onChange={(e) => setEntryNote(e.target.value)}
                  />
                </label>
              </div>

              <button
                type="submit"
                className="justify-self-start rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 font-medium shadow"
              >
                Add Points
              </button>

              {/* Instant preview */}
              {entryAmount && entryCategoryId && (
                <PreviewPoints amount={Number(entryAmount)} cat={categoryMap[entryCategoryId]} />
              )}
            </form>
          </div>
        </section>

        {/* Categories */}
        <section className="md:col-span-2">
          <div className="bg-white rounded-2xl shadow p-5 mb-6">
            <h2 className="text-lg font-semibold mb-4">Categories</h2>
            <ul className="space-y-2">
              {data.categories.map((c) => (
                <li key={c.id} className="flex items-center justify-between rounded-xl border p-3">
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-sm text-gray-600">1 {c.unitLabel} = {c.pointsPerUnit} pts</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow p-5">
            <h3 className="text-base font-semibold mb-3">Add Category</h3>
            <form onSubmit={addCategory} className="grid gap-3">
              <label className="block">
                <span className="text-sm text-gray-600">Name</span>
                <input
                  type="text"
                  placeholder="e.g., Reading"
                  className="mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  required
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-sm text-gray-600">Unit label</span>
                  <input
                    type="text"
                    placeholder="e.g., pages, minutes"
                    className="mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={catUnit}
                    onChange={(e) => setCatUnit(e.target.value)}
                  />
                </label>
                <label className="block">
                  <span className="text-sm text-gray-600">Points per unit</span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    placeholder="e.g., 5"
                    className="mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={catPPU}
                    onChange={(e) => setCatPPU(Number(e.target.value))}
                    required
                  />
                </label>
              </div>

              <button type="submit" className="justify-self-start rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 font-medium shadow">Add Category</button>
            </form>
          </div>
        </section>

        {/* History */}
        <section className="md:col-span-5">
          <div className="bg-white rounded-2xl shadow p-5">
            <h2 className="text-lg font-semibold mb-4">History</h2>
            {data.entries.length === 0 ? (
              <p className="text-gray-600">No entries yet. Add your first one above! 🎉</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-600 border-b">
                      <th className="py-2 pr-4">Date</th>
                      <th className="py-2 pr-4">Category</th>
                      <th className="py-2 pr-4">Amount</th>
                      <th className="py-2 pr-4">Points</th>
                      <th className="py-2 pr-4">Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.entries.map((e) => (
                      <tr key={e.id} className="border-b last:border-0">
                        <td className="py-2 pr-4 whitespace-nowrap">{new Date(e.createdAt).toLocaleString()}</td>
                        <td className="py-2 pr-4">{categoryMap[e.categoryId]?.name || "—"}</td>
                        <td className="py-2 pr-4">{e.amount} {categoryMap[e.categoryId]?.unitLabel || "units"}</td>
                        <td className="py-2 pr-4 font-semibold">{e.points}</td>
                        <td className="py-2 pr-4">{e.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="py-10 text-center text-xs text-gray-500">
        Built for quick habit tracking with points. Data saves to your browser.
      </footer>
    </div>
  );
}

function PreviewPoints({ amount, cat }) {
  if (!cat) return null;
  const pts = amount * (cat.pointsPerUnit || 0);
  return (
    <div className="rounded-xl bg-indigo-50 text-indigo-800 px-3 py-2 text-sm">
      {amount} {cat.unitLabel || "units"} × {cat.pointsPerUnit} pts = <span className="font-bold">{pts} points</span>
    </div>
  );
}
