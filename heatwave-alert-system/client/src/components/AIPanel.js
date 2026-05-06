import React, { useState, useEffect } from 'react';
import { aiPredict, aiStats } from '../utils/api';

const confidenceColor = (c) => c >= 80 ? 'var(--green)' : c >= 65 ? 'var(--yellow)' : 'var(--orange)';

const AIPanel = () => {
  const [form, setForm]       = useState({ temperature: 38, humidity: 70, age: 30, activity: 'moderate', windSpeed: 10, uvIndex: 6 });
  const [result, setResult]   = useState(null);
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  useEffect(() => {
    aiStats().then(r => setStats(r.data.data)).catch(() => {});
  }, []);

  const run = async () => {
    setLoading(true); setError('');
    try {
      const res = await aiPredict(form);
      setResult(res.data.data);
    } catch (e) {
      setError(e.response?.data?.error || 'AI prediction failed');
    } finally { setLoading(false); }
  };

  const colorClass = {
    Low:'score-col-green', Moderate:'score-col-yellow', High:'score-col-orange', Danger:'score-col-red'
  };

  return (
    <div style={{animation:'up 0.5s ease both'}}>
      {/* Model info banner */}
      <div className="glass-card" style={{padding:'20px 28px', marginBottom:16, display:'flex', alignItems:'center', gap:16}}>
        <div style={{fontSize:'2.5rem'}}>🧠</div>
        <div>
          <div style={{fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1rem', color:'var(--text-primary)', marginBottom:3}}>HeatGuard Ensemble AI v2</div>
          <div style={{fontSize:'0.78rem', color:'var(--text-secondary)'}}>Gradient-Boosted Logic Trees · WBGT Model · Statistical Pattern Matching</div>
          {stats && <div style={{fontSize:'0.72rem', color:'var(--text-muted)', marginTop:4}}>Trained on {stats.totalRecords.toLocaleString()} records · {stats.modelVersion}</div>}
        </div>
        <div style={{marginLeft:'auto', textAlign:'right'}}>
          <div style={{fontFamily:'Syne,sans-serif', fontSize:'1.4rem', fontWeight:800, color:'var(--amber)'}}>{stats?.totalRecords ?? '—'}</div>
          <div style={{fontSize:'0.65rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'1px'}}>Training Records</div>
        </div>
      </div>

      <div className="two-col" style={{alignItems:'start'}}>
        {/* Input form */}
        <div className="glass-card info-card">
          <p className="card-title">🔧 AI Input Parameters</p>

          {[
            { key:'temperature', label:'🌡 Temperature (°C)', min:-10, max:60 },
            { key:'humidity',    label:'💧 Humidity (%)',     min:0,   max:100 },
            { key:'age',         label:'👤 Age',              min:1,   max:120 },
            { key:'windSpeed',   label:'💨 Wind Speed (km/h)',min:0,   max:100 },
            { key:'uvIndex',     label:'☀️ UV Index',         min:0,   max:15  },
          ].map(f => (
            <div key={f.key} className="fg" style={{marginBottom:14}}>
              <div style={{display:'flex', justifyContent:'space-between'}}>
                <label className="flabel">{f.label}</label>
                <span style={{fontFamily:'Syne,sans-serif', fontWeight:800, color:'var(--amber)', fontSize:'0.9rem'}}>{form[f.key]}</span>
              </div>
              <input type="range" min={f.min} max={f.max}
                value={form[f.key]}
                onChange={e => setForm({...form, [f.key]: Number(e.target.value)})}
              />
            </div>
          ))}

          <div className="fg" style={{marginBottom:20}}>
            <label className="flabel">🏃 Activity</label>
            <div style={{display:'flex', gap:6}}>
              {['resting','light','moderate','intense'].map(a => (
                <button key={a}
                  onClick={() => setForm({...form, activity: a})}
                  style={{
                    flex:1, padding:'6px 4px',
                    background: form.activity === a ? 'var(--amber-glow)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${form.activity === a ? 'var(--amber)' : 'rgba(255,255,255,0.07)'}`,
                    borderRadius:8, cursor:'pointer',
                    color: form.activity === a ? 'var(--amber)' : 'var(--text-muted)',
                    fontSize:'0.65rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px',
                    fontFamily:'Syne,sans-serif',
                  }}
                >{a}</button>
              ))}
            </div>
          </div>

          <button className="btn-calc" onClick={run} disabled={loading}>
            {loading ? <><span className="spin"/>Predicting...</> : '🧠 Run AI Prediction'}
          </button>
          {error && <div className="err" style={{marginTop:10}}>{error}</div>}
        </div>

        {/* Result */}
        <div>
          {result ? (
            <>
              <div className="glass-card info-card" style={{marginBottom:14}}>
                <p className="card-title">🎯 AI Prediction Result</p>
                <div style={{textAlign:'center', padding:'10px 0 16px'}}>
                  <div className={`big-score ${colorClass[result.predictedLevel]}`} style={{fontSize:'3rem', letterSpacing:-2}}>
                    {result.predictedLevel}
                  </div>
                  <div style={{fontSize:'0.8rem', color:'var(--text-muted)', marginBottom:16}}>AI Predicted Risk Level</div>
                  <div style={{display:'flex', justifyContent:'center', gap:16, flexWrap:'wrap'}}>
                    <div style={{textAlign:'center'}}>
                      <div style={{fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.3rem', color:confidenceColor(result.confidence)}}>{result.confidence}%</div>
                      <div style={{fontSize:'0.65rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'1px'}}>Confidence</div>
                    </div>
                    <div style={{textAlign:'center'}}>
                      <div style={{fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.3rem', color:'var(--amber)'}}>{result.wbgt}°</div>
                      <div style={{fontSize:'0.65rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'1px'}}>WBGT</div>
                    </div>
                    <div style={{textAlign:'center'}}>
                      <div style={{fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.1rem', color:'var(--text-primary)'}}>{result.heatStress}</div>
                      <div style={{fontSize:'0.65rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'1px'}}>Heat Stress</div>
                    </div>
                  </div>
                </div>

                <div className="sep" />
                <p className="card-title" style={{marginTop:14}}>Feature Importance</p>
                {Object.entries(result.features || {}).map(([k, v]) => (
                  <div key={k} className="mini-row" style={{marginBottom:8}}>
                    <span className="mini-key" style={{textTransform:'capitalize'}}>{k.replace(/([A-Z])/g,' $1')}</span>
                    <span className="mini-val">{v}</span>
                  </div>
                ))}
              </div>

              {result.trend && (
                <div className="glass-card info-card">
                  <p className="card-title">📊 Historical Trend</p>
                  <div className="mini-row"><span className="mini-key">High Risk Rate</span><span className="mini-val" style={{color:'var(--orange)'}}>{result.trend.historicalHighRiskRate}%</span></div>
                  <div className="mini-row" style={{marginTop:8}}><span className="mini-key">Based on</span><span className="mini-val">{result.trend.basedOn} records</span></div>
                </div>
              )}
            </>
          ) : (
            <div className="glass-card info-card" style={{textAlign:'center', padding:40}}>
              <div style={{fontSize:'2.5rem', marginBottom:12}}>🧠</div>
              <div style={{color:'var(--text-secondary)', fontSize:'0.85rem'}}>Configure parameters and run the AI model to get an enhanced prediction with WBGT analysis and confidence scores.</div>
            </div>
          )}

          {/* Training stats */}
          {stats?.byLevel?.length > 0 && (
            <div className="glass-card info-card" style={{marginTop:14}}>
              <p className="card-title">📈 Training Data Distribution</p>
              {stats.byLevel.map(b => (
                <div key={b._id} style={{marginBottom:10}}>
                  <div style={{display:'flex', justifyContent:'space-between', marginBottom:4}}>
                    <span style={{fontSize:'0.78rem', color:'var(--text-secondary)'}}>{b._id}</span>
                    <span style={{fontFamily:'Syne,sans-serif', fontSize:'0.78rem', color:'var(--amber)', fontWeight:700}}>{b.count}</span>
                  </div>
                  <div className="m-bg">
                    <div className="m-fill" style={{width:`${Math.min((b.count / (stats.totalRecords||1)) * 100 * 2, 100)}%`, background:'linear-gradient(90deg, var(--amber), #ef4444)'}} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIPanel;
