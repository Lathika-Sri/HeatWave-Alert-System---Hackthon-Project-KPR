import React, { useState, useEffect } from 'react';
import { subscribeSMS, unsubscribeSMS, sendSMSAlert, getSubscriptions } from '../utils/api';
import useGPS from '../hooks/useGPS';

const LEVELS = ['Moderate','High','Danger'];
const ACTIVITIES = ['resting','light','moderate','intense'];

const SMSPanel = () => {
  const [tab, setTab]       = useState('subscribe'); // subscribe | test | list
  const [form, setForm]     = useState({ phone:'', name:'', age:30, activity:'moderate', alertLevel:'High', city:'' });
  const [subs, setSubs]     = useState([]);
  const [msg, setMsg]       = useState('');
  const [err, setErr]       = useState('');
  const [loading, setLoading] = useState(false);
  const { coords, loading: gpsLoading, getLocation } = useGPS();

  useEffect(() => {
    if (tab === 'list') loadSubs();
  }, [tab]);

  useEffect(() => {
    if (coords) setForm(f => ({...f, lat: coords.lat, lon: coords.lon}));
  }, [coords]);

  const loadSubs = async () => {
    try { const r = await getSubscriptions(); setSubs(r.data.data || []); } catch {}
  };

  const subscribe = async () => {
    if (!form.phone) { setErr('Phone number is required'); return; }
    setLoading(true); setMsg(''); setErr('');
    try {
      await subscribeSMS(form);
      setMsg('✅ Subscribed! You will receive SMS alerts when heat risk reaches ' + form.alertLevel + ' level.');
    } catch (e) {
      setErr(e.response?.data?.error || 'Subscription failed');
    } finally { setLoading(false); }
  };

  const unsubscribe = async () => {
    if (!form.phone) { setErr('Phone number required'); return; }
    setLoading(true); setMsg(''); setErr('');
    try {
      await unsubscribeSMS({ phone: form.phone });
      setMsg('✅ Unsubscribed from SMS alerts.');
    } catch (e) {
      setErr(e.response?.data?.error || 'Failed');
    } finally { setLoading(false); }
  };

  const testSMS = async () => {
    if (!form.phone) { setErr('Phone number required'); return; }
    setLoading(true); setMsg(''); setErr('');
    try {
      const res = await sendSMSAlert({ ...form, temperature:40, humidity:80, city: form.city || 'Test City' });
      if (res.data.data.mock) {
        setMsg('📋 SMS simulated (no Twilio key set). Message: ' + res.data.data.body);
      } else {
        setMsg('✅ SMS sent successfully! SID: ' + res.data.data.sid);
      }
    } catch (e) {
      setErr(e.response?.data?.error || 'SMS failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{animation:'up 0.5s ease both'}}>
      {/* Header banner */}
      <div className="glass-card" style={{padding:'20px 28px', marginBottom:16, display:'flex', alignItems:'center', gap:16}}>
        <div style={{fontSize:'2.5rem'}}>📱</div>
        <div>
          <div style={{fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1rem', color:'var(--text-primary)', marginBottom:3}}>SMS Alert System</div>
          <div style={{fontSize:'0.78rem', color:'var(--text-secondary)'}}>Powered by Twilio · Automatic alerts every 30 minutes · GPS-based monitoring</div>
        </div>
        <div style={{marginLeft:'auto'}}>
          <div style={{
            padding:'6px 14px', borderRadius:8,
            background:'rgba(34,197,94,0.1)', border:'1px solid rgba(34,197,94,0.2)',
            fontSize:'0.72rem', color:'#4ade80', fontWeight:700, fontFamily:'Syne,sans-serif'
          }}>CRON: Every 30 min</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="view-tabs" style={{marginBottom:20}}>
        {['subscribe','test','list'].map(t => (
          <button key={t} className={`vtab ${tab===t?'active':''}`} onClick={() => setTab(t)}>
            {t === 'subscribe' ? '📋 Subscribe' : t === 'test' ? '🧪 Test SMS' : '👥 Active Subs'}
          </button>
        ))}
      </div>

      {(tab === 'subscribe' || tab === 'test') && (
        <div className="two-col" style={{alignItems:'start'}}>
          <div className="glass-card info-card">
            <p className="card-title">{tab === 'subscribe' ? '📋 Subscribe to Alerts' : '🧪 Send Test SMS'}</p>

            <div className="fg" style={{marginBottom:14}}>
              <label className="flabel">📞 Phone Number (with country code)</label>
              <input className="finput" placeholder="+91XXXXXXXXXX or +1XXXXXXXXXX"
                value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>

            <div className="fg" style={{marginBottom:14}}>
              <label className="flabel">👤 Your Name</label>
              <input className="finput" placeholder="e.g. Priya" value={form.name}
                onChange={e => setForm({...form, name: e.target.value})} />
            </div>

            <div className="fg" style={{marginBottom:14}}>
              <label className="flabel">🏙 City (for weather monitoring)</label>
              <input className="finput" placeholder="e.g. Chennai" value={form.city}
                onChange={e => setForm({...form, city: e.target.value})} />
            </div>

            <div className="fg" style={{marginBottom:14}}>
              <div style={{display:'flex', justifyContent:'space-between'}}>
                <label className="flabel">👤 Age</label>
                <span style={{fontFamily:'Syne,sans-serif', fontWeight:800, color:'var(--amber)', fontSize:'0.9rem'}}>{form.age}</span>
              </div>
              <input type="range" min={1} max={100} value={form.age}
                onChange={e => setForm({...form, age: Number(e.target.value)})} />
            </div>

            {tab === 'subscribe' && (
              <>
                <div className="fg" style={{marginBottom:14}}>
                  <label className="flabel">⚠️ Alert me when risk reaches</label>
                  <div style={{display:'flex', gap:8}}>
                    {LEVELS.map(l => (
                      <button key={l} onClick={() => setForm({...form, alertLevel: l})} style={{
                        flex:1, padding:'8px 4px',
                        background: form.alertLevel===l ? 'var(--amber-glow)' : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${form.alertLevel===l ? 'var(--amber)' : 'rgba(255,255,255,0.07)'}`,
                        borderRadius:8, cursor:'pointer',
                        color: form.alertLevel===l ? 'var(--amber)' : 'var(--text-muted)',
                        fontSize:'0.7rem', fontWeight:700, fontFamily:'Syne,sans-serif',
                      }}>{l}</button>
                    ))}
                  </div>
                </div>

                <div className="fg" style={{marginBottom:14}}>
                  <label className="flabel">📍 GPS Location (optional)</label>
                  <button className="btn-gps" style={{alignSelf:'flex-start'}} onClick={getLocation} disabled={gpsLoading}>
                    {gpsLoading ? <><span className="spin"/>Detecting...</> : '📍 Use My GPS Location'}
                  </button>
                  {coords && <div className="gps-badge" style={{marginTop:8}}>📍 {coords.lat.toFixed(4)}, {coords.lon.toFixed(4)}</div>}
                </div>
              </>
            )}

            <div style={{display:'flex', gap:10}}>
              <button className="btn-calc" onClick={tab==='subscribe' ? subscribe : testSMS} disabled={loading} style={{flex:1}}>
                {loading ? <><span className="spin"/>Processing...</>
                  : tab==='subscribe' ? '📲 Subscribe to Alerts' : '📨 Send Test SMS'}
              </button>
              {tab==='subscribe' && (
                <button className="btn-reset" onClick={unsubscribe} disabled={loading} style={{width:'auto', padding:'14px 18px'}}>
                  🚫 Unsub
                </button>
              )}
            </div>

            {msg && <div style={{marginTop:12, padding:'12px 14px', background:'rgba(34,197,94,0.08)', border:'1px solid rgba(34,197,94,0.2)', borderRadius:10, fontSize:'0.82rem', color:'#4ade80'}}>{msg}</div>}
            {err && <div className="err" style={{marginTop:10}}>{err}</div>}
          </div>

          {/* Info panel */}
          <div>
            <div className="glass-card info-card" style={{marginBottom:14}}>
              <p className="card-title">ℹ️ How SMS Alerts Work</p>
              {[
                ['🔄 Auto Check', 'System checks weather every 30 min via CRON job'],
                ['📍 GPS Monitor', 'Uses your GPS or city name to fetch live weather'],
                ['⚡ Smart Alert', 'Only sends SMS when risk reaches your set level'],
                ['⏰ Cooldown', '3-hour cooldown between alerts (prevents spam)'],
                ['🌐 Twilio', 'Add Twilio keys in .env for real SMS delivery'],
              ].map(([title, desc]) => (
                <div key={title} className="mini-row" style={{flexDirection:'column', alignItems:'flex-start', gap:3}}>
                  <div style={{fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:'0.78rem', color:'var(--text-primary)'}}>{title}</div>
                  <div style={{fontSize:'0.75rem', color:'var(--text-secondary)'}}>{desc}</div>
                </div>
              ))}
            </div>

            <div className="glass-card info-card">
              <p className="card-title">🔑 Setup Twilio (Free)</p>
              <div style={{fontSize:'0.78rem', color:'var(--text-secondary)', lineHeight:1.7}}>
                1. Sign up at <span style={{color:'var(--amber)'}}>twilio.com</span><br />
                2. Get Account SID, Auth Token, Phone Number<br />
                3. Add to <span style={{fontFamily:'monospace', color:'var(--amber-light)'}}>server/.env</span><br />
                4. Free trial: send to verified numbers<br /><br />
                <span style={{color:'var(--text-muted)', fontSize:'0.72rem'}}>Without Twilio, SMS is simulated and logged to console.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'list' && (
        <div className="glass-card hist-card">
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18}}>
            <p className="card-title" style={{margin:0}}>👥 Active Subscriptions</p>
            <button className="btn-reset" style={{width:'auto', padding:'6px 14px', fontSize:'0.75rem'}} onClick={loadSubs}>🔄 Refresh</button>
          </div>
          {subs.length === 0 ? (
            <div className="empty-hist">No active subscriptions yet.</div>
          ) : (
            <table className="hist-table">
              <thead><tr><th>Name</th><th>Phone</th><th>City</th><th>Alert Level</th><th>Activity</th><th>Last Alert</th></tr></thead>
              <tbody>
                {subs.map(s => (
                  <tr key={s._id}>
                    <td style={{fontWeight:500}}>{s.name}</td>
                    <td style={{fontFamily:'monospace', fontSize:'0.8rem'}}>{s.phone}</td>
                    <td>{s.city || (s.lat ? '📍 GPS' : '—')}</td>
                    <td><span className={`ldot ldot-${s.alertLevel==='High'?'orange':s.alertLevel==='Danger'?'red':'yellow'}`} />{s.alertLevel}</td>
                    <td style={{textTransform:'capitalize'}}>{s.activity}</td>
                    <td style={{color:'var(--text-muted)'}}>{s.lastAlertSent ? new Date(s.lastAlertSent).toLocaleString() : 'Never'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default SMSPanel;
