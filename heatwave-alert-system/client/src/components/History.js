import React, { useEffect, useState } from 'react';
import { getHistory } from '../utils/api';

const dotC = { green:'ldot-green', yellow:'ldot-yellow', orange:'ldot-orange', red:'ldot-red' };

const History = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr]         = useState('');

  useEffect(() => {
    getHistory()
      .then(r => setRecords(r.data.data || []))
      .catch(() => setErr('Could not load history. Is MongoDB connected?'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="glass-card hist-card" style={{animation:'up 0.5s ease both'}}>
      <p className="card-title">📜 Assessment History (last 50)</p>
      {loading && <div className="empty-hist">Loading records...</div>}
      {err    && <div className="empty-hist" style={{color:'#fca5a5'}}>{err}</div>}
      {!loading && !err && records.length===0 && <div className="empty-hist">No records yet. Run your first assessment!</div>}
      {!loading && records.length>0 && (
        <table className="hist-table">
          <thead><tr><th>#</th><th>Temp</th><th>Humidity</th><th>Age</th><th>Activity</th><th>Score</th><th>AI Level</th><th>Risk</th><th>Source</th><th>Date</th></tr></thead>
          <tbody>
            {records.map((r, i) => (
              <tr key={r._id}>
                <td style={{color:'var(--text-muted)'}}>{i+1}</td>
                <td>{r.inputs?.temperature}°C</td>
                <td>{r.inputs?.humidity}%</td>
                <td>{r.inputs?.age}</td>
                <td style={{textTransform:'capitalize'}}>{r.inputs?.activity}</td>
                <td style={{fontFamily:'Syne,sans-serif',fontWeight:700}}>{r.score}</td>
                <td style={{fontSize:'0.78rem', color:'var(--text-muted)'}}>{r.aiPrediction?.predictedLevel || '—'}</td>
                <td><span className={`ldot ${dotC[r.color]}`}/>{r.level}</td>
                <td style={{textTransform:'capitalize',color:'var(--text-muted)',fontSize:'0.78rem'}}>{r.source||'manual'}</td>
                <td style={{color:'var(--text-muted)'}}>{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default History;
