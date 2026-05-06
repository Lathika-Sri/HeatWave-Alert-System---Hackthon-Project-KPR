import React, { useState } from 'react';

const activities = [
  { id:'resting',  icon:'🛋️', label:'Resting'  },
  { id:'light',    icon:'🚶', label:'Light'    },
  { id:'moderate', icon:'🚴', label:'Moderate' },
  { id:'intense',  icon:'🏋️', label:'Intense'  },
];

const RiskForm = ({ onCalculate, loading }) => {
  const [temp, setTemp]         = useState(35);
  const [humidity, setHumidity] = useState(60);
  const [age, setAge]           = useState('');
  const [activity, setActivity] = useState('resting');
  const [err, setErr]           = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!age || age < 1 || age > 120) { setErr('Enter a valid age (1–120).'); return; }
    setErr('');
    onCalculate({ temperature: temp, humidity, age: parseInt(age), activity });
  };

  return (
    <div className="glass-card form-card">
      <p className="section-label">📋 Input Parameters</p>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="fg">
            <div className="flabel"><span>🌡️</span> Temperature</div>
            <div className="slider-head">
              <span className="slider-v">{temp}°</span>
              <span className="slider-u">Celsius · −10 to 60</span>
            </div>
            <input type="range" min="-10" max="60" value={temp} onChange={e => setTemp(Number(e.target.value))} />
            <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.65rem',color:'var(--text-muted)',marginTop:2}}>
              <span>−10°C</span><span>60°C</span>
            </div>
          </div>

          <div className="fg">
            <div className="flabel"><span>💧</span> Humidity</div>
            <div className="slider-head">
              <span className="slider-v">{humidity}%</span>
              <span className="slider-u">Relative · 0 to 100</span>
            </div>
            <input type="range" min="0" max="100" value={humidity} onChange={e => setHumidity(Number(e.target.value))} />
            <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.65rem',color:'var(--text-muted)',marginTop:2}}>
              <span>0%</span><span>100%</span>
            </div>
          </div>

          <div className="fg">
            <label className="flabel" htmlFor="age"><span>👤</span> Your Age</label>
            <input id="age" className="finput" type="number" placeholder="e.g. 28"
              value={age} onChange={e => setAge(e.target.value)} min="1" max="120" required />
          </div>

          <div className="fg" style={{justifyContent:'flex-end'}}>
            <label className="flabel"><span>📊</span> Live Preview</label>
            <div style={{
              background:'rgba(255,255,255,0.025)', border:'1px solid var(--glass-border)',
              borderRadius:10, padding:'10px 14px', fontSize:'0.78rem',
              color:'var(--text-secondary)', lineHeight:1.7, flex:1
            }}>
              <div>🌡 <strong style={{color:'var(--amber)'}}>{temp}°C</strong> &nbsp;·&nbsp; 💧 <strong style={{color:'var(--amber)'}}>{humidity}%</strong></div>
              <div>🏃 <strong style={{color:'var(--text-primary)',textTransform:'capitalize'}}>{activity}</strong></div>
              <div style={{marginTop:4, fontSize:'0.7rem', color:'var(--text-muted)'}}>Est. ≈ <strong style={{color:'var(--amber-light)'}}>{Math.round(temp*0.5+humidity*0.2)}</strong> + age & activity</div>
            </div>
          </div>
        </div>

        <div className="fg" style={{marginTop:4}}>
          <div className="flabel"><span>🏃</span> Activity Level</div>
          <div className="pills">
            {activities.map(a => (
              <div key={a.id} className={`pill ${activity===a.id?'on':''}`} onClick={() => setActivity(a.id)}>
                <span className="p-icon">{a.icon}</span>
                <span className="p-name">{a.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="sep" />

        <button type="submit" className="btn-calc" disabled={loading}>
          {loading ? <><span className="spin"/>Analyzing...</> : '🔍 Calculate My Risk Level'}
        </button>
        {err && <div className="err">{err}</div>}
      </form>
    </div>
  );
};

export default RiskForm;
