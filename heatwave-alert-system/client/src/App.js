import React, { useState } from 'react';
import Navbar      from './components/Navbar';
import RiskForm    from './components/RiskForm';
import RiskResult  from './components/RiskResult';
import WeatherPanel from './components/WeatherPanel';
import AIPanel     from './components/AIPanel';
import SMSPanel    from './components/SMSPanel';
import History     from './components/History';
import About       from './components/About';
import { calculateRisk } from './utils/api';

const HERO = {
  form:    { title: <>Know Your<br/><span className="grad">Heatwave Risk</span><br/>Instantly</>, sub: 'Enter your environment and personal details. Our risk engine calculates your heat-health score and provides life-saving recommendations.' },
  weather: { title: <>Live<br/><span className="grad">Weather Data</span></>, sub: 'Search any city or use GPS to get real-time temperature, humidity, UV index, wind speed, and a 5-day forecast.' },
  ai:      { title: <>AI-Powered<br/><span className="grad">Risk Prediction</span></>, sub: 'Our ensemble AI model uses WBGT physiology + gradient-boosted trees to predict heat risk with confidence scores.' },
  sms:     { title: <>SMS<br/><span className="grad">Alert System</span></>, sub: 'Subscribe to automated heat alerts via Twilio SMS. Our CRON job checks weather every 30 minutes and alerts you when risk is high.' },
  history: { title: <>Assessment<br/><span className="grad">History</span></>, sub: 'Browse past risk assessments stored in MongoDB — including AI predictions and data source.' },
  about:   { title: <>How<br/><span className="grad">It Works</span></>, sub: 'Full feature overview, risk formula breakdown, and API reference for all endpoints.' },
};

function App() {
  const [view, setView]       = useState('form');
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleCalculate = async (formData) => {
    setLoading(true); setError('');
    try {
      const res = await calculateRisk(formData);
      setResult(res.data.data);
      setView('result');
    } catch (e) {
      setError(e.response?.data?.error || 'Server error. Is the backend running on port 5000?');
    } finally { setLoading(false); }
  };

  const handleAutoRisk = (data) => {
    setResult(data);
    setView('result');
  };

  const handleNav = (v) => {
    setView(v);
    if (v !== 'result') { setResult(null); setError(''); }
  };

  const heroView = view === 'result' ? 'form' : view;
  const hero = HERO[heroView] || HERO.form;

  return (
    <div>
      <Navbar currentView={heroView} onViewChange={handleNav} />

      <div className="hero">
        <div className="eyebrow"><span>🌍</span> HealthTech · ClimateTech · AI</div>
        <h1 className="hero-h1">{hero.title}</h1>
        <p className="hero-sub">{hero.sub}</p>

        {(view === 'form' || view === 'result') && (
          <div className="stats-row">
            <div className="stat"><span className="stat-n">5</span><span className="stat-l">AI Features</span></div>
            <div className="stat"><span className="stat-n">GPS</span><span className="stat-l">Auto-Detect</span></div>
            <div className="stat"><span className="stat-n">SMS</span><span className="stat-l">Alerts</span></div>
            <div className="stat"><span className="stat-n">∞</span><span className="stat-l">Assessments</span></div>
          </div>
        )}
      </div>

      <div className="container">
        {error && <div className="err" style={{marginBottom:16}}>⚠️ {error}</div>}

        {view === 'form'    && <RiskForm onCalculate={handleCalculate} loading={loading} />}
        {view === 'result'  && result && <RiskResult result={result} onReset={() => handleNav('form')} />}
        {view === 'weather' && <WeatherPanel onAutoRisk={handleAutoRisk} />}
        {view === 'ai'      && <AIPanel />}
        {view === 'sms'     && <SMSPanel />}
        {view === 'history' && <History />}
        {view === 'about'   && <About />}
      </div>
    </div>
  );
}

export default App;
