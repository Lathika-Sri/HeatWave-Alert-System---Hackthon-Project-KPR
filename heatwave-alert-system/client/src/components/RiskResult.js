import React from 'react';

const cMap = {
  green: { score:'score-col-green', chip:'v-green', glow:'glow-c-green', border:'top-border-green' },
  yellow:{ score:'score-col-yellow', chip:'v-yellow', glow:'glow-c-yellow', border:'top-border-yellow' },
  orange:{ score:'score-col-orange', chip:'v-orange', glow:'glow-c-orange', border:'top-border-orange' },
  red:   { score:'score-col-red',   chip:'v-red',    glow:'glow-c-red',    border:'top-border-red'   },
};

const emj = { Low:'✅', Moderate:'⚠️', High:'🔶', Danger:'🚨' };
const meterFill = {
  green:'linear-gradient(90deg,#22c55e,#4ade80)',
  yellow:'linear-gradient(90deg,#eab308,#facc15)',
  orange:'linear-gradient(90deg,#f97316,#fb923c)',
  red:'linear-gradient(90deg,#ef4444,#f87171)',
};

const RiskResult = ({ result, onReset }) => {
  const { score, level, label, color, recommendations, inputs, aiPrediction, feelsLike, heatIndex } = result;
  const c = cMap[color] || cMap.green;

  return (
    <div className="result-wrap">
      {/* Score card */}
      <div className={`glass-card risk-main-card ${c.border}`}>
        <div className={`glow ${c.glow}`} />
        <span className="big-emoji">{emj[level]}</span>
        <div className={`big-score ${c.score}`}>{score}</div>
        <div className="score-sub">out of 100 · Heat Risk Score</div>
        <div className={`level-chip ${c.chip}`}><span>{level} Risk</span><span style={{opacity:.6}}>—</span><span>{label}</span></div>
        <div className="inputs-strip">
          <div className="strip-item"><span className="strip-label">Temperature</span><span className="strip-val">{inputs.temperature}°C</span></div>
          <div className="strip-item"><span className="strip-label">Feels Like</span><span className="strip-val">{feelsLike}°C</span></div>
          <div className="strip-item"><span className="strip-label">Humidity</span><span className="strip-val">{inputs.humidity}%</span></div>
          <div className="strip-item"><span className="strip-label">Age</span><span className="strip-val">{inputs.age} yrs</span></div>
          <div className="strip-item"><span className="strip-label">Activity</span><span className="strip-val" style={{textTransform:'capitalize'}}>{inputs.activity}</span></div>
        </div>
      </div>

      {level === 'Danger' && (
        <div className="crit-banner">
          <span className="crit-icon">🚨</span>
          <div className="crit-body">
            <strong>CRITICAL HEAT RISK DETECTED</strong>
            Move indoors immediately. Dizziness, nausea, confusion = call emergency services NOW.
          </div>
        </div>
      )}

      {/* AI Prediction card */}
      {aiPrediction && (
        <div className="glass-card info-card" style={{marginBottom:16}}>
          <p className="card-title">🧠 AI Prediction Cross-Check</p>
          <div style={{display:'flex', gap:20, flexWrap:'wrap'}}>
            <div>
              <span style={{fontSize:'0.72rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'1px', display:'block', marginBottom:4}}>AI Level</span>
              <span style={{fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.1rem',
                color: aiPrediction.predictedLevel===level ? '#4ade80' : 'var(--orange)'
              }}>{aiPrediction.predictedLevel}</span>
              {aiPrediction.predictedLevel !== level && <span style={{fontSize:'0.7rem', color:'var(--text-muted)', display:'block'}}>vs Rule: {level}</span>}
            </div>
            <div>
              <span style={{fontSize:'0.72rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'1px', display:'block', marginBottom:4}}>Confidence</span>
              <span style={{fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.1rem', color:'var(--amber)'}}>{aiPrediction.confidence}%</span>
            </div>
            <div>
              <span style={{fontSize:'0.72rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'1px', display:'block', marginBottom:4}}>WBGT</span>
              <span style={{fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.1rem', color:'var(--text-primary)'}}>{aiPrediction.wbgt}°C</span>
            </div>
            <div>
              <span style={{fontSize:'0.72rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'1px', display:'block', marginBottom:4}}>Heat Stress</span>
              <span style={{fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:'0.9rem', color:'var(--text-primary)'}}>{aiPrediction.heatStress}</span>
            </div>
          </div>
        </div>
      )}

      <div className="two-col">
        <div className="glass-card info-card">
          <p className="card-title">Risk Breakdown</p>
          <div className="meter">
            {[
              {label:'Temp',    val: inputs.temperature, max:60,  unit:'°'},
              {label:'Humidity',val: inputs.humidity,    max:100, unit:'%'},
              {label:'Score',   val: score,              max:100, unit:''},
              ...(heatIndex ? [{label:'Heat Idx', val:heatIndex, max:60, unit:'°'}] : []),
            ].map(m => (
              <div key={m.label} className="m-row">
                <span className="m-lbl">{m.label}</span>
                <div className="m-bg"><div className="m-fill" style={{width:`${Math.min((m.val/m.max)*100,100)}%`, background:meterFill[color]}} /></div>
                <span className="m-val">{Math.round(m.val)}{m.unit}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="glass-card info-card">
          <p className="card-title">Profile Summary</p>
          <div className="mini-stat">
            <div className="mini-row"><span className="mini-key">👤 Age Group</span><span className="mini-val">{inputs.age<18?'Child/Teen':inputs.age<45?'Young Adult':inputs.age<65?'Middle-aged':'Senior'}</span></div>
            <div className="mini-row"><span className="mini-key">🏃 Activity</span><span className="mini-val" style={{textTransform:'capitalize'}}>{inputs.activity}</span></div>
            <div className="mini-row"><span className="mini-key">🌡 Feels Like</span><span className="mini-val">{feelsLike}°C</span></div>
            <div className="mini-row"><span className="mini-key">🩺 Risk Class</span><span className={`mini-val ${c.score}`}>{label}</span></div>
          </div>
        </div>
      </div>

      <div className="glass-card rec-card">
        <p className="card-title">💡 Personalized Health Recommendations</p>
        {recommendations.map((rec, i) => (
          <div className="rec-item" key={i} style={{animationDelay:`${i*0.06}s`}}>
            <span className="rec-num">{i+1}</span>
            <span className="rec-text">{rec}</span>
          </div>
        ))}
      </div>

      <button className="btn-reset" onClick={onReset}>← Run Another Assessment</button>
    </div>
  );
};

export default RiskResult;
