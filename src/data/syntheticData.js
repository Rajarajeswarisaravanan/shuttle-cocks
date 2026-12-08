import { DEFAULT_THRESHOLDS, evaluateZoneRisk } from '../utils/riskEngine.js';

const CROP_BLOCKS = [
  'Potato Root Block A1',
  'Potato Root Block A2',
  'Carrot Taproot Plot B1',
  'Carrot Taproot Plot B2',
  'Strawberry Crown C1',
  'Strawberry Crown C2',
  'Sweet Corn Root D1',
  'Turf & Nursery Plot D2',
  'Onion Bulb Block E1',
  'Onion Bulb Block E2',
  'Tomato Root Zone F1',
  'Tomato Root Zone F2',
  'Ornamental Shrub G1',
  'Ornamental Shrub G2',
  'Sugar Beet Plot H1',
  'Sugar Beet Plot H2',
  'Ginger Rhizome I1',
  'Ginger Rhizome I2',
  'Citrus Feeder Root J1',
  'Citrus Feeder Root J2',
];

const INITIAL_ZONE_READINGS = [
  { id: 'Zone 01', moisture: 58, temperature: 22.4, humidity: 62, online: true },
  { id: 'Zone 02', moisture: 62, temperature: 21.8, humidity: 64, online: true },
  { id: 'Zone 03', moisture: 79, temperature: 27.5, humidity: 78, online: true }, // Potential Hotspot (Excess moisture + warm)
  { id: 'Zone 04', moisture: 54, temperature: 23.1, humidity: 58, online: true },
  { id: 'Zone 05', moisture: 16, temperature: 34.0, humidity: 29, online: true }, // High-Risk Hotspot (Severe dry + heat)
  { id: 'Zone 06', moisture: 65, temperature: 20.5, humidity: 67, online: true },
  { id: 'Zone 07', moisture: 51, temperature: 24.2, humidity: 55, online: true },
  { id: 'Zone 08', moisture: 21, temperature: 28.5, humidity: 33, online: true }, // Potential Hotspot (Demo target Zone 08!)
  { id: 'Zone 09', moisture: 60, temperature: 22.0, humidity: 61, online: true },
  { id: 'Zone 10', moisture: 68, temperature: 21.2, humidity: 69, online: true },
  { id: 'Zone 11', moisture: 23, temperature: 28.0, humidity: 42, online: true }, // Potential Hotspot (Dry + warm)
  { id: 'Zone 12', moisture: 55, temperature: 23.6, humidity: 59, online: true },
  { id: 'Zone 13', moisture: 49, temperature: 24.8, humidity: 52, online: true },
  { id: 'Zone 14', moisture: 84, temperature: 33.0, humidity: 89, online: true }, // High-Risk Hotspot (Waterlogged + heat)
  { id: 'Zone 15', moisture: 42, temperature: 32.0, humidity: 50, online: true }, // Potential Hotspot (Moderate moisture + high temp)
  { id: 'Zone 16', moisture: 63, temperature: 22.7, humidity: 65, online: true },
  { id: 'Zone 17', moisture: 57, temperature: 21.9, humidity: 60, online: false }, // Offline simulated node (Normal cached)
  { id: 'Zone 18', moisture: 66, temperature: 20.9, humidity: 68, online: true },
  { id: 'Zone 19', moisture: 82, temperature: 24.0, humidity: 87, online: true }, // Potential Hotspot (Excess moisture + saturated pore)
  { id: 'Zone 20', moisture: 59, temperature: 22.3, humidity: 63, online: true },
];

// Deterministic pseudo-random generator for consistent 30-day history
function seededValue(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function generate30DayHistory() {
  const days = [];
  const baseDate = new Date('2026-12-08T12:00:00');
  for (let i = 29; i >= 0; i--) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const seed = 30 - i;
    const potentialCount = Math.round(2 + seededValue(seed * 3) * 4);
    const highRiskCount = i < 4 ? 2 : Math.round(seededValue(seed * 7) * 2);
    const waterLiters = Math.round(680 + seededValue(seed * 11) * 420);
    const avgMoisture = Math.round((48 + seededValue(seed * 5) * 14) * 10) / 10;
    const avgTemp = Math.round((21.5 + seededValue(seed * 13) * 5.2) * 10) / 10;

    days.push({
      date: d.toISOString().slice(0, 10),
      label,
      potentialHotspots: potentialCount,
      highRiskHotspots: highRiskCount,
      totalHotspots: potentialCount + highRiskCount,
      waterConsumptionL: waterLiters,
      avgMoisture,
      avgTemp,
    });
  }
  return days;
}

export function generateInitialState() {
  const now = new Date('2026-12-08T14:45:00+05:30');

  const zones = INITIAL_ZONE_READINGS.map((raw, idx) => {
    const updatedTime = new Date(now.getTime() - idx * 95 * 1000).toISOString();
    const baseZone = {
      id: raw.id,
      sensorId: `SIM-SOIL-${String(idx + 1).padStart(2, '0')}`,
      cropBlock: CROP_BLOCKS[idx],
      moisture: raw.moisture,
      temperature: raw.temperature,
      humidity: raw.humidity,
      online: raw.online,
      lastUpdated: updatedTime,
      infestationConfirmed: false,
      irrigationActive: false,
      lastAnalyzedAt: new Date(now.getTime() - (idx + 3) * 180 * 1000).toISOString(),
    };

    const evaluation = evaluateZoneRisk(baseZone, DEFAULT_THRESHOLDS);
    return {
      ...baseZone,
      riskScore: evaluation.score,
      riskLevel: evaluation.classification,
      status: evaluation.status,
      detectedAt: evaluation.status !== 'Normal' ? updatedTime : null,
      lastAnalysis: evaluation,
    };
  });

  const alerts = zones
    .filter((z) => z.status !== 'Normal')
    .map((z, idx) => ({
      id: `ALT-${1001 + idx}`,
      zoneId: z.id,
      severity: z.status === 'High-Risk Hotspot' ? 'High Risk' : 'Potential Hotspot',
      title:
        z.status === 'High-Risk Hotspot'
          ? `High-Risk Suspected Hotspot in ${z.id}`
          : `Potential Hotspot Detected in ${z.id}`,
      message: `${z.lastAnalysis.reasons
        .filter((r) => r.severity !== 'normal')
        .map((r) => `${r.metric}: ${r.value}`)
        .join(' • ')}`,
      moisture: z.moisture,
      temperature: z.temperature,
      humidity: z.humidity,
      timestamp: z.detectedAt,
      acknowledged: false,
      suspectedOnly: !z.infestationConfirmed,
    }));

  const treatmentHistory = [
    {
      id: 'TRT-2041',
      zoneId: 'Zone 02',
      riskLevel: 'Moderate Risk',
      recommendedSpecies: 'Heterorhabditis bacteriophora',
      approvalStatus: 'Approved by Farmer',
      sprayingStatus: 'Completed',
      timestamp: '2026-12-06T09:30:00+05:30',
      quantityLiters: 42,
      nematodeDose: '300M IJs (Simulated)',
      beforeReading: { moisture: 23, temperature: 28.8, riskScore: 47 },
      afterReading: { moisture: 54, temperature: 22.6, riskScore: 8 },
      notes: 'Scout confirmed white grub pressure; targeted drench completed.',
    },
    {
      id: 'TRT-2042',
      zoneId: 'Zone 09',
      riskLevel: 'High Risk',
      recommendedSpecies: 'Steinernema carpocapsae',
      approvalStatus: 'Approved by Farmer',
      sprayingStatus: 'Completed',
      timestamp: '2026-12-05T17:15:00+05:30',
      quantityLiters: 50,
      nematodeDose: '420M IJs (Simulated)',
      beforeReading: { moisture: 19, temperature: 31.5, riskScore: 68 },
      afterReading: { moisture: 58, temperature: 23.4, riskScore: 10 },
      notes: 'Evening application after pre-irrigation; root-zone larvae suppressed.',
    },
    {
      id: 'TRT-2043',
      zoneId: 'Zone 16',
      riskLevel: 'Moderate Risk',
      recommendedSpecies: 'Steinernema feltiae',
      approvalStatus: 'Approved by Farmer',
      sprayingStatus: 'Completed',
      timestamp: '2026-12-03T07:45:00+05:30',
      quantityLiters: 38,
      nematodeDose: '280M IJs (Simulated)',
      beforeReading: { moisture: 77, temperature: 14.2, riskScore: 46 },
      afterReading: { moisture: 61, temperature: 21.8, riskScore: 6 },
      notes: 'Cool-season fungus gnat drench applied after drainage improved.',
    },
    {
      id: 'TRT-2044',
      zoneId: 'Zone 05',
      riskLevel: 'High Risk',
      recommendedSpecies: 'Heterorhabditis bacteriophora',
      approvalStatus: 'Pending Farmer Approval',
      sprayingStatus: 'Awaiting Approval',
      timestamp: '2026-12-08T14:20:00+05:30',
      quantityLiters: 55,
      nematodeDose: '450M IJs (Simulated)',
      beforeReading: { moisture: 16, temperature: 34.0, riskScore: 94 },
      afterReading: null,
      notes: 'Pre-irrigation advised before biological application due to severe dry soil.',
    },
  ];

  const irrigationHistory = [
    {
      id: 'IRR-501',
      zoneId: 'Zone 01',
      mode: 'Automatic',
      litersUsed: 185,
      moistureBefore: 31,
      moistureAfter: 58,
      status: 'Completed',
      timestamp: '2026-12-08T06:30:00+05:30',
    },
    {
      id: 'IRR-502',
      zoneId: 'Zone 07',
      mode: 'Manual Approved',
      litersUsed: 140,
      moistureBefore: 33,
      moistureAfter: 51,
      status: 'Completed',
      timestamp: '2026-12-08T07:10:00+05:30',
    },
    {
      id: 'IRR-503',
      zoneId: 'Zone 12',
      mode: 'Automatic',
      litersUsed: 160,
      moistureBefore: 34,
      moistureAfter: 55,
      status: 'Completed',
      timestamp: '2026-12-07T18:05:00+05:30',
    },
    {
      id: 'IRR-504',
      zoneId: 'Zone 04',
      mode: 'Manual Approved',
      litersUsed: 155,
      moistureBefore: 32,
      moistureAfter: 54,
      status: 'Completed',
      timestamp: '2026-12-07T06:45:00+05:30',
    },
    {
      id: 'IRR-505',
      zoneId: 'Zone 20',
      mode: 'Automatic',
      litersUsed: 175,
      moistureBefore: 30,
      moistureAfter: 59,
      status: 'Completed',
      timestamp: '2026-12-06T17:40:00+05:30',
    },
  ];

  const activityLogs = [
    {
      id: 'ACT-01',
      type: 'sensor',
      zoneId: 'Zone 08',
      message: 'SIM-SOIL-08 reported dry soil (21%) & elevated warmth (28.5°C)',
      timestamp: '2026-12-08T14:38:00+05:30',
    },
    {
      id: 'ACT-02',
      type: 'sensor',
      zoneId: 'Zone 05',
      message: 'SIM-SOIL-05 crossed high-risk threshold (Moisture 16%, Temp 34.0°C)',
      timestamp: '2026-12-08T14:41:00+05:30',
    },
    {
      id: 'ACT-03',
      type: 'sensor',
      zoneId: 'Zone 14',
      message: 'SIM-SOIL-14 flagged excess moisture (84%) & high temp (33.0°C)',
      timestamp: '2026-12-08T14:32:00+05:30',
    },
    {
      id: 'ACT-04',
      type: 'sensor',
      zoneId: 'Zone 17',
      message: 'SIM-SOIL-17 simulated telemetry node offline — using cached values',
      timestamp: '2026-12-08T14:19:00+05:30',
    },
  ];

  const farmers = [
    {
      id: 'FRM-001',
      username: 'farm',
      name: 'Rajesh Patel',
      farmName: 'GreenValley Root Farm',
      location: 'Nashik Sector A',
      assignedZones: 'Zone 01 – Zone 10',
      status: 'Active',
      joinedAt: '2026-09-12',
    },
    {
      id: 'FRM-002',
      username: 'priya_farm',
      name: 'Priya Sharma',
      farmName: 'Kaveri Nursery Plots',
      location: 'Coimbatore Block B',
      assignedZones: 'Zone 11 – Zone 16',
      status: 'Active',
      joinedAt: '2026-10-04',
    },
    {
      id: 'FRM-003',
      username: 'arjun_agro',
      name: 'Arjun Nair',
      farmName: 'Malabar Ginger & Citrus',
      location: 'Wayanad Zone C',
      assignedZones: 'Zone 17 – Zone 20',
      status: 'Active',
      joinedAt: '2026-11-18',
    },
  ];

  const farmerQueries = [
    {
      id: 'QRY-101',
      farmerUsername: 'farm',
      farmerName: 'Rajesh Patel',
      zoneId: 'Zone 08',
      category: 'Pest / Hotspot Advice',
      subject: 'Dry soil & potential hotspot warning in Zone 08',
      message:
        'Zone 08 moisture dropped to 21% and flagged a Potential Hotspot. Should we pre-irrigate before applying Heterorhabditis?',
      status: 'Open',
      adminReply: '',
      createdAt: '2026-12-08T13:45:00+05:30',
      updatedAt: '2026-12-08T13:45:00+05:30',
    },
    {
      id: 'QRY-102',
      farmerUsername: 'priya_farm',
      farmerName: 'Priya Sharma',
      zoneId: 'Zone 17',
      category: 'Sensor Issue',
      subject: 'SIM-SOIL-17 probe showing offline status',
      message:
        'Zone 17 probe went offline after morning field maintenance. Please check telemetry sync.',
      status: 'In Progress',
      adminReply:
        'Scheduled simulated probe diagnostics for SIM-SOIL-17. Use manual inspection until node reconnects.',
      createdAt: '2026-12-08T11:20:00+05:30',
      updatedAt: '2026-12-08T12:10:00+05:30',
    },
  ];

  return {
    zones,
    thresholds: { ...DEFAULT_THRESHOLDS },
    alerts,
    treatmentHistory,
    irrigationHistory,
    activityLogs,
    farmers,
    farmerQueries,
    historical30Days: generate30DayHistory(),
    autoIrrigationEnabled: true,
    totalWaterConsumptionBase: 1945,
  };
}
