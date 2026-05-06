/**
 * Core Risk Calculation Engine v2
 * Exports: calculateRisk, getRiskLevel, getRecommendations
 */

const getAgeFactor = (age) => {
  if (age < 5 || age >= 65) return 20;
  if (age < 18) return 10;
  if (age < 45) return 0;
  return 10;
};

const getActivityFactor = (activity) => ({
  resting: 0, light: 5, moderate: 15, intense: 25,
}[activity] || 0);

const getRiskLevel = (score) => {
  if (score < 30) return { level: 'Low',      label: 'Safe',     color: 'green'  };
  if (score < 50) return { level: 'Moderate', label: 'Caution',  color: 'yellow' };
  if (score < 70) return { level: 'High',     label: 'Warning',  color: 'orange' };
  return               { level: 'Danger',   label: 'Critical', color: 'red'    };
};

const getRecommendations = (level, data = {}) => {
  const base = [
    'Drink at least 8–10 glasses of water daily — even if not thirsty.',
    'Wear light-colored, loose-fitting, breathable clothing.',
    'Avoid direct sunlight between 11 AM – 4 PM.',
  ];

  const extra = {
    Low:      ['Stay hydrated before, during, and after outdoor activity.'],
    Moderate: [
      'Take 30-minute cool breaks in shaded or air-conditioned spaces.',
      'Avoid strenuous outdoor activity during peak heat hours.',
      'Apply sunscreen (SPF 30+) if going outdoors.',
    ],
    High: [
      '⚠️ Limit ALL outdoor activity immediately — seek shade or indoors.',
      'Apply wet cloth to neck, wrists, and forehead to cool down.',
      'Check on elderly family members, children, and pets.',
      'Use fans or air conditioning — keep windows closed during peak heat.',
    ],
    Danger: [
      '🚨 Move to an air-conditioned indoor space IMMEDIATELY.',
      'Drink cool water or electrolyte drinks — do NOT drink alcohol or caffeine.',
      'Apply ice packs to neck, armpits, and groin for rapid cooling.',
      'If feeling dizzy, nauseous, confused, or faint — call emergency services NOW.',
      'Do NOT exercise or do any physical work outdoors under any circumstances.',
    ],
  };

  return [...base, ...(extra[level] || [])];
};

// Heat Index calculation (Rothfusz equation)
const calcHeatIndex = (tempC, humidity) => {
  const T = tempC * 9 / 5 + 32; // convert to °F
  const H = humidity;
  if (T < 80) return tempC; // below threshold, no heat index effect
  const HI =
    -42.379 + 2.04901523 * T + 10.14333127 * H
    - 0.22475541 * T * H - 0.00683783 * T * T
    - 0.05481717 * H * H + 0.00122874 * T * T * H
    + 0.00085282 * T * H * H - 0.00000199 * T * T * H * H;
  return parseFloat(((HI - 32) * 5 / 9).toFixed(1)); // back to °C
};

const calculateRisk = ({ temperature, humidity, age, activity, windSpeed = 0, uvIndex = 0 }) => {
  const heatIndex = calcHeatIndex(temperature, humidity);
  const feelsLike = heatIndex - windSpeed * 0.5; // wind chill effect

  const tempScore      = temperature * 0.5;
  const humScore       = humidity * 0.2;
  const heatIdxBonus   = heatIndex > temperature ? (heatIndex - temperature) * 0.3 : 0;
  const uvBonus        = uvIndex > 6 ? (uvIndex - 6) * 1.5 : 0;
  const windBonus      = windSpeed > 20 ? -3 : 0; // strong wind = slight cooling
  const ageFactor      = getAgeFactor(age);
  const activityFactor = getActivityFactor(activity);

  const totalScore = tempScore + humScore + heatIdxBonus + uvBonus + windBonus + ageFactor + activityFactor;
  const risk = getRiskLevel(totalScore);
  const recommendations = getRecommendations(risk.level, { temperature, humidity });

  return {
    score: Math.min(Math.round(totalScore), 100),
    ...risk,
    recommendations,
    heatIndex,
    feelsLike: parseFloat(feelsLike.toFixed(1)),
    inputs: { temperature, humidity, age, activity },
  };
};

module.exports = { calculateRisk, getRiskLevel, getRecommendations, calcHeatIndex };
