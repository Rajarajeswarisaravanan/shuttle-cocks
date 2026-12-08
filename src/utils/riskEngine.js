// Rule-based AI Risk Analysis Engine for NemaGuard
// IMPORTANT: Uses prototype demonstration thresholds, not scientifically validated pest thresholds.
// Abnormal readings indicate environmental risk (suspected hotspot), not proof of pest infestation.

export const DEFAULT_THRESHOLDS = {
  moistureDryWarning: 25,       // Below 25%: Dry soil warning
  moistureModerateMax: 45,      // 25-45%: Moderate moisture
  moistureSuitableMax: 75,      // 45-75%: Suitable demonstration range; >75%: Excess moisture warning
  tempLowWarning: 15,           // Below 15°C: Low temperature warning
  tempNormalMax: 30,            // 15-30°C: Normal demonstration range; >30°C: High temperature warning
  irrigationTrigger: 35,        // Recommend irrigation below 35% moisture
  excessWaterBlock: 75,         // Prevent excessive watering above 75%
};

export const NEMATODE_SPECIES = [
  {
    id: 'steinernema-carpocapsae',
    genus: 'Steinernema',
    name: 'Steinernema carpocapsae',
    strategy: 'Ambush forager (upper 0–10 cm soil profile)',
    targetPests: ['Cutworms', 'Sod webworms', 'Surface-feeding root weevils'],
    optimalTemp: '15–28°C',
    optimalMoisture: '40–70%',
    dosageRange: '250–500 million IJs / hectare (demo rate)',
    notes: 'Effective near the soil surface where mobile larvae intersect ambushers. Requires moist soil film to prevent desiccation.',
  },
  {
    id: 'steinernema-feltiae',
    genus: 'Steinernema',
    name: 'Steinernema feltiae',
    strategy: 'Intermediate cruiser (cool-to-moderate soil)',
    targetPests: ['Fungus gnat larvae', 'Root maggots', 'Thrips pupae'],
    optimalTemp: '10–25°C',
    optimalMoisture: '45–75%',
    dosageRange: '250–400 million IJs / hectare (demo rate)',
    notes: 'Performs well in cooler soil conditions (down to 10–15°C) where other species slow down.',
  },
  {
    id: 'heterorhabditis-bacteriophora',
    genus: 'Heterorhabditis',
    name: 'Heterorhabditis bacteriophora',
    strategy: 'Active deep cruiser (5–20 cm root zone)',
    targetPests: ['White grubs (scarab larvae)', 'Black vine weevil', 'Wireworms'],
    optimalTemp: '18–30°C',
    optimalMoisture: '45–75%',
    dosageRange: '300–500 million IJs / hectare (demo rate)',
    notes: 'Actively seeks deeper root-damaging insect larvae using CO2 and root-damage cues. Sensitive to dry soil (<25%) and extreme heat (>32°C).',
  },
];

export function evaluateZoneRisk(zone, thresholds = DEFAULT_THRESHOLDS) {
  const { moisture, temperature, humidity, online } = zone;
  let score = 0;
  const reasons = [];
  const flags = [];

  // 1. Soil Moisture Rules
  if (moisture < thresholds.moistureDryWarning) {
    const deficit = thresholds.moistureDryWarning - moisture;
    const pts = Math.min(35, 24 + Math.round(deficit * 1.1));
    score += pts;
    flags.push('DRY_SOIL');
    reasons.push({
      metric: 'Soil Moisture',
      value: `${moisture}%`,
      rule: `Below ${thresholds.moistureDryWarning}% (Dry soil warning)`,
      points: `+${pts}`,
      severity: 'warning',
      detail: 'Low soil moisture stresses plant roots, increasing vulnerability to root-feeding pests and reducing natural microbial suppression.',
    });
  } else if (moisture < thresholds.moistureModerateMax) {
    const pts = 14;
    score += pts;
    flags.push('MODERATE_MOISTURE');
    reasons.push({
      metric: 'Soil Moisture',
      value: `${moisture}%`,
      rule: `${thresholds.moistureDryWarning}–${thresholds.moistureModerateMax}% (Moderate moisture)`,
      points: `+${pts}`,
      severity: 'caution',
      detail: 'Moisture is below optimal demonstration range (45–75%), which may indicate early root-zone drying.',
    });
  } else if (moisture <= thresholds.moistureSuitableMax) {
    reasons.push({
      metric: 'Soil Moisture',
      value: `${moisture}%`,
      rule: `${thresholds.moistureModerateMax}–${thresholds.moistureSuitableMax}% (Suitable range)`,
      points: '+0',
      severity: 'normal',
      detail: 'Moisture is within the suitable demonstration range for crop roots and beneficial nematode mobility.',
    });
  } else {
    const excess = moisture - thresholds.moistureSuitableMax;
    const pts = Math.min(35, 24 + Math.round(excess * 1.0));
    score += pts;
    flags.push('EXCESS_MOISTURE');
    reasons.push({
      metric: 'Soil Moisture',
      value: `${moisture}%`,
      rule: `Above ${thresholds.moistureSuitableMax}% (Excess moisture warning)`,
      points: `+${pts}`,
      severity: 'warning',
      detail: 'Waterlogged soil creates anaerobic pockets that stress roots and attract moisture-loving larvae like fungus gnats and root maggots.',
    });
  }

  // 2. Soil Temperature Rules
  if (temperature < thresholds.tempLowWarning) {
    const diff = thresholds.tempLowWarning - temperature;
    const pts = Math.min(30, 18 + Math.round(diff * 1.5));
    score += pts;
    flags.push('LOW_TEMP');
    reasons.push({
      metric: 'Soil Temperature',
      value: `${temperature}°C`,
      rule: `Below ${thresholds.tempLowWarning}°C (Low temperature warning)`,
      points: `+${pts}`,
      severity: 'warning',
      detail: 'Cool soil slows root growth and reduces activity of warm-adapted beneficial nematodes.',
    });
  } else if (temperature <= thresholds.tempNormalMax) {
    // Elevated within upper normal (27-30°C) adds minor monitoring note
    if (temperature >= 27) {
      const pts = 8;
      score += pts;
      reasons.push({
        metric: 'Soil Temperature',
        value: `${temperature}°C`,
        rule: `${thresholds.tempLowWarning}–${thresholds.tempNormalMax}°C (Upper-normal warmth)`,
        points: `+${pts}`,
        severity: 'caution',
        detail: 'Upper-normal warmth can accelerate underground larval feeding metabolism.',
      });
    } else {
      reasons.push({
        metric: 'Soil Temperature',
        value: `${temperature}°C`,
        rule: `${thresholds.tempLowWarning}–${thresholds.tempNormalMax}°C (Normal range)`,
        points: '+0',
        severity: 'normal',
        detail: 'Temperature falls within the normal demonstration range.',
      });
    }
  } else {
    const excess = temperature - thresholds.tempNormalMax;
    const pts = Math.min(38, 25 + Math.round(excess * 2.2));
    score += pts;
    flags.push('HIGH_TEMP');
    reasons.push({
      metric: 'Soil Temperature',
      value: `${temperature}°C`,
      rule: `Above ${thresholds.tempNormalMax}°C (High temperature warning)`,
      points: `+${pts}`,
      severity: 'warning',
      detail: 'Elevated soil temperature intensifies root thermal stress and accelerates insect pest development cycles.',
    });
  }

  // 3. Soil Humidity & Multi-factor Interaction Rules
  if (humidity > 85 || humidity < 35) {
    const pts = 12;
    score += pts;
    flags.push(humidity > 85 ? 'HIGH_HUMIDITY' : 'LOW_HUMIDITY');
    reasons.push({
      metric: 'Soil Pore Humidity',
      value: `${humidity}%`,
      rule: humidity > 85 ? 'Above 85% (Saturated pore space)' : 'Below 35% (Arid pore space)',
      points: `+${pts}`,
      severity: 'caution',
      detail: humidity > 85
        ? 'High pore humidity favors soft-bodied underground larvae and root-zone fungal vectors.'
        : 'Low pore humidity compounds root desiccation stress.',
    });
  } else {
    reasons.push({
      metric: 'Soil Pore Humidity',
      value: `${humidity}%`,
      rule: '35–85% (Balanced pore humidity)',
      points: '+0',
      severity: 'normal',
      detail: 'Soil pore humidity is within balanced demonstration limits.',
    });
  }

  // Compound stress bonus when multiple environmental anomalies occur together
  const abnormalMoisture = flags.includes('DRY_SOIL') || flags.includes('EXCESS_MOISTURE');
  const abnormalTemp = flags.includes('HIGH_TEMP') || flags.includes('LOW_TEMP');
  if (abnormalMoisture && abnormalTemp) {
    const compoundPts = 14;
    score += compoundPts;
    reasons.push({
      metric: 'Combined Stress Factor',
      value: 'Moisture + Temp Anomaly',
      rule: 'Multi-sensor compound environmental stress',
      points: `+${compoundPts}`,
      severity: 'critical',
      detail: 'Simultaneous moisture and temperature anomalies significantly elevate root vulnerability to pest pressure.',
    });
  }

  if (!online) {
    score = Math.max(score, 15);
    reasons.push({
      metric: 'Sensor Connectivity',
      value: 'Offline',
      rule: 'Telemetry stale / connectivity lost',
      points: 'Note',
      severity: 'caution',
      detail: 'Assessment uses last cached reading; inspect sensor node before field action.',
    });
  }

  score = Math.max(0, Math.min(100, score));

  let classification = 'Low Risk';
  let status = 'Normal';
  if (score >= 61) {
    classification = 'High Risk';
    status = 'High-Risk Hotspot';
  } else if (score >= 31) {
    classification = 'Moderate Risk';
    status = 'Potential Hotspot';
  }

  // Treatment suitability checks
  const suitabilityChecks = [
    {
      label: 'Soil Moisture Window for Nematodes',
      passed: moisture >= 25 && moisture <= 78,
      status: moisture < 25 ? 'Pre-irrigation Recommended' : moisture > 78 ? 'Too Wet (Risk of Runoff)' : 'Suitable',
      detail:
        moisture < 25
          ? 'Dry soil limits nematode movement; pre-wet or apply with carrier water.'
          : moisture > 78
          ? 'Excess moisture reduces oxygen; wait for drainage before spraying.'
          : 'Adequate moisture film for infective juvenile mobility.',
    },
    {
      label: 'Soil Temperature Survival Range',
      passed: temperature >= 12 && temperature <= 32,
      status: temperature < 12 ? 'Too Cold (Use S. feltiae)' : temperature > 32 ? 'Thermal Stress Risk' : 'Optimal',
      detail:
        temperature > 32
          ? 'Apply during cooler evening/early morning hours to protect nematodes.'
          : 'Within viable biological activity range.',
    },
    {
      label: 'Telemetry Verification',
      passed: online,
      status: online ? 'Live Telemetry Active' : 'Cached Data Only',
      detail: online ? 'Sensor node reporting normally.' : 'Verify zone manually before treatment.',
    },
    {
      label: 'Infestation Confirmation Gate',
      passed: zone.infestationConfirmed === true,
      status: zone.infestationConfirmed ? 'Scout Confirmed' : 'Suspected Only (Requires Approval)',
      detail:
        'Sensor anomalies indicate environmental risk, not proof of pest infestation. Farmer approval required.',
    },
  ];

  // Recommended biological species (advisory only)
  let recommendedSpecies = NEMATODE_SPECIES[2]; // Heterorhabditis bacteriophora default
  if (temperature < 18 || moisture > 70) {
    recommendedSpecies = NEMATODE_SPECIES[1]; // Steinernema feltiae
  } else if (score <= 55 && moisture < 40) {
    recommendedSpecies = NEMATODE_SPECIES[0]; // Steinernema carpocapsae
  }

  let recommendedAction = 'Continue routine IoT monitoring; no biological treatment required.';
  if (classification === 'High Risk') {
    recommendedAction =
      'High-risk suspected hotspot detected. Inspect root zone for larval feeding, pre-condition soil moisture if dry, and review for farmer-approved biological nematode application.';
  } else if (classification === 'Moderate Risk') {
    recommendedAction =
      'Potential hotspot flagged. Perform targeted root-zone scouting to confirm pest presence and consider preventive nematode treatment via Sprayer Control.';
  }

  return {
    zoneId: zone.id,
    score,
    classification,
    status,
    reasons,
    flags,
    suitabilityChecks,
    recommendedSpecies,
    recommendedAction,
    analyzedAt: new Date().toISOString(),
  };
}
