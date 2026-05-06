import React from 'react';

const features = [
  { icon:'🌡', title:'Risk Engine', desc:'Weighted formula using temperature, humidity, age, activity, UV, and wind. Outputs score 0–100 with 4 risk levels.' },
  { icon:'🌤', title:'Live Weather API', desc:'OpenWeatherMap integration — real-time temperature, humidity, UV index, wind, forecast. Free API key required.' },
  { icon:'📍', title:'GPS Auto-Detection', desc:'Browser geolocation API fetches your exact coordinates → live weather → instant risk calculation. One tap.' },
  { icon:'🧠', title:'AI Prediction', desc:'3-tree gradient-boosted ensemble + WBGT physiological model + statistical pattern matching. No external ML library.' },
  { icon:'📱', title:'SMS Alerts', desc:'Twilio-powered SMS alerts. Cron job runs every 30 min. Sends alert when risk reaches your threshold. 3-hour cooldown.' },
  { icon:'📊', title:'MongoDB Storage', desc:'All assessments, AI training data, and SMS subscriptions stored in MongoDB. History and analytics dashboard.' },
];

const About = () => (
  <div style={{animation:'up 0.5s ease both'}}>
    <div className="glass-card" style={{padding:36, marginBottom:16}}>
      <p className="card-title">🚀 Feature Overview</p>
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:14}}>
        {features.map(f => (
          <div key={f.title} style={{
            background:'rgba(255,255,255,0.025)', border:'1px solid var(--glass-border)',
            borderRadius:12, padding:16, display:'flex', gap:12
          }}>
            <span style={{fontSize:'1.6rem', flexShrink:0}}>{f.icon}</span>
            <div>
              <div style={{fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'0.85rem', color:'var(--text-primary)', marginBottom:4}}>{f.title}</div>
              <div style={{fontSize:'0.76rem', color:'var(--text-secondary)', lineHeight:1.6}}>{f.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="glass-card" style={{padding:36, marginBottom:16}}>
      <p className="card-title">⚙️ Risk Formula</p>
      <div style={{fontFamily:'monospace', fontSize:'0.88rem', color:'var(--amber-light)', background:'rgba(245,158,11,0.05)', border:'1px solid rgba(245,158,11,0.12)', borderRadius:10, padding:'14px 18px', lineHeight:2.2, marginBottom:18}}>
        Score = <span style={{color:'var(--orange)'}}>Temp × 0.5</span>{' + '}
        <span style={{color:'var(--amber)'}}>Humidity × 0.2</span>{' + '}
        <span style={{color:'var(--yellow)'}}>AgeFactor</span>{' + '}
        <span style={{color:'var(--green)'}}>ActivityFactor</span>{' + '}
        <span style={{color:'#a78bfa'}}>HeatIndexBonus + UVBonus − WindBonus</span>
      </div>
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:10}}>
        {[
          ['Age < 5 or ≥ 65','+ 20','var(--red)'],
          ['Age 5–17 or 45–64','+ 10','var(--orange)'],
          ['Age 18–44','+ 0','var(--green)'],
          ['Resting Activity','+ 0','var(--green)'],
          ['Light Activity','+ 5','var(--yellow)'],
          ['Moderate Activity','+ 15','var(--orange)'],
          ['Intense Activity','+ 25','var(--red)'],
          ['UV Index > 6','+ 1.5 per point','var(--amber)'],
        ].map(([label, val, col]) => (
          <div key={label} style={{display:'flex', justifyContent:'space-between', padding:'9px 12px', background:'rgba(255,255,255,0.025)', border:'1px solid var(--glass-border)', borderRadius:8}}>
            <span style={{fontSize:'0.75rem', color:'var(--text-secondary)'}}>{label}</span>
            <span style={{fontFamily:'Syne,sans-serif', fontWeight:700, color:col, fontSize:'0.8rem'}}>{val}</span>
          </div>
        ))}
      </div>
    </div>

    <div className="glass-card" style={{padding:36}}>
      <p className="card-title">🔌 API Reference</p>
      {[
        ['POST','/api/calculate-risk','Risk score + AI prediction + DB save'],
        ['GET', '/api/weather?city=X','Live weather by city name'],
        ['POST','/api/weather/coords','Weather by GPS coordinates'],
        ['POST','/api/weather/auto-risk','GPS → weather → risk (one call)'],
        ['POST','/api/ai/predict','AI prediction (WBGT + ensemble)'],
        ['GET', '/api/ai/stats','AI training data stats'],
        ['POST','/api/sms/subscribe','Subscribe to SMS alerts'],
        ['POST','/api/sms/send','Send one-time SMS alert'],
        ['GET', '/api/sms/subscriptions','List active subscriptions'],
        ['GET', '/api/history','Last 50 risk records'],
      ].map(([method, path, desc]) => (
        <div key={path} style={{display:'flex', gap:12, alignItems:'flex-start', padding:'9px 0', borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
          <span style={{
            padding:'2px 8px', borderRadius:5, fontSize:'0.65rem', fontWeight:800,
            fontFamily:'Syne,sans-serif', letterSpacing:'0.5px', flexShrink:0,
            background: method==='POST' ? 'rgba(245,158,11,0.12)' : 'rgba(34,197,94,0.12)',
            color: method==='POST' ? 'var(--amber)' : 'var(--green)',
            border: `1px solid ${method==='POST' ? 'rgba(245,158,11,0.2)' : 'rgba(34,197,94,0.2)'}`,
          }}>{method}</span>
          <code style={{color:'var(--amber-light)', fontSize:'0.78rem', flex:1}}>{path}</code>
          <span style={{fontSize:'0.75rem', color:'var(--text-muted)', textAlign:'right'}}>{desc}</span>
        </div>
      ))}
    </div>
  </div>
);

export default About;
