import { useState, useMemo, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const initialRules = {
  デフォルト: { players: 4, rate: 0.01, chipRate: 500, uma: [20, 10, -10, -20], oka: 20 },
  三麻A: { players: 3, rate: 0.02, chipRate: 1000, uma: [20, 0, -20], oka: 0 }
};

export default function App() {
  const [games, setGames] = useState(() => {
    const saved = localStorage.getItem("mahjong_games");
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedRule, setSelectedRule] = useState("デフォルト");
  const rule = initialRules[selectedRule];

  useEffect(() => {
    localStorage.setItem("mahjong_games", JSON.stringify(games));
  }, [games]);

  const [form, setForm] = useState({ date: "", rank: 1, point: 0, chip: 0 });

  const addGame = () => {
    if (!form.date) return;
    const uma = rule.uma[form.rank - 1] || 0;
    const score = (form.point + uma + rule.oka) * rule.rate + form.chip * rule.chipRate;
    setGames([...games, { ...form, score, players: rule.players }]);
  };

  const stats = useMemo(() => {
    if (!games.length) return null;
    const total = games.length;
    const tops = games.filter(g => g.rank === 1).length;
    const lasts = games.filter(g => g.rank === g.players).length;
    return {
      total,
      top: ((tops / total) * 100).toFixed(1),
      last: ((lasts / total) * 100).toFixed(1),
    };
  }, [games]);

  return (
    <div style={{ maxWidth: 500, margin: "0 auto", padding: 16 }}>
      <h2>麻雀成績管理</h2>
      <select value={selectedRule} onChange={e => setSelectedRule(e.target.value)}>
        {Object.keys(initialRules).map(r => <option key={r}>{r}</option>)}
      </select>
      <input type="date" onChange={e => setForm({ ...form, date: e.target.value })} />
      <input type="number" placeholder="着順" onChange={e => setForm({ ...form, rank: Number(e.target.value) })} />
      <input type="number" placeholder="素点" onChange={e => setForm({ ...form, point: Number(e.target.value) })} />
      <input type="number" placeholder="祝儀" onChange={e => setForm({ ...form, chip: Number(e.target.value) })} />
      <button onClick={addGame}>追加</button>

      {stats && (
        <p>対局数:{stats.total} トップ率:{stats.top}% ラス率:{stats.last}%</p>
      )}

      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={games.map((g, i) => ({ name: i + 1, 収支: g.score }))}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Line dataKey="収支" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}