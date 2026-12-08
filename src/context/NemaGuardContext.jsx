import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { generateInitialState } from '../data/syntheticData';
import { evaluateZoneRisk, NEMATODE_SPECIES } from '../utils/riskEngine';

const STORAGE_KEY = 'nemaguard_demo_state_v1';

const NemaGuardContext = createContext(null);

function loadStoredState() {
  const defaults = generateInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.zones) || parsed.zones.length < 1) {
      return defaults;
    }
    return {
      ...defaults,
      ...parsed,
      farmers: Array.isArray(parsed.farmers) ? parsed.farmers : defaults.farmers,
      farmerQueries: Array.isArray(parsed.farmerQueries)
        ? parsed.farmerQueries
        : defaults.farmerQueries,
    };
  } catch {
    return defaults;
  }
}

export function NemaGuardProvider({ children }) {
  const [state, setState] = useState(loadStoredState);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedZoneId, setSelectedZoneId] = useState('Zone 08');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const stats = useMemo(() => {
    const totalZones = state.zones.length;
    const healthyZones = state.zones.filter((z) => z.status === 'Normal').length;
    const potentialHotspots = state.zones.filter((z) => z.status === 'Potential Hotspot').length;
    const highRiskZones = state.zones.filter((z) => z.status === 'High-Risk Hotspot').length;
    const treatmentsCompleted = state.treatmentHistory.filter(
      (t) => t.sprayingStatus === 'Completed'
    ).length;
    const activeSensors = state.zones.filter((z) => z.online).length;
    const avgMoisture =
      Math.round(
        (state.zones.reduce((sum, z) => sum + z.moisture, 0) / totalZones) * 10
      ) / 10;
    const avgTemperature =
      Math.round(
        (state.zones.reduce((sum, z) => sum + z.temperature, 0) / totalZones) * 10
      ) / 10;
    const totalWaterConsumption =
      (state.totalWaterConsumptionBase || 0) +
      state.irrigationHistory.reduce((sum, item) => sum + (item.litersUsed || 0), 0);

    return {
      totalZones,
      healthyZones,
      potentialHotspots,
      highRiskZones,
      treatmentsCompleted,
      activeSensors,
      avgMoisture,
      avgTemperature,
      totalWaterConsumption,
    };
  }, [state.zones, state.treatmentHistory, state.irrigationHistory, state.totalWaterConsumptionBase]);

  const selectedZone = useMemo(
    () => state.zones.find((z) => z.id === selectedZoneId) || state.zones[0],
    [state.zones, selectedZoneId]
  );

  const navigateTo = (tab, zoneId = null) => {
    if (zoneId) setSelectedZoneId(zoneId);
    setActiveTab(tab);
  };

  const refreshSensorReadings = () => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const newAlerts = [...prev.alerts];
      const newLogs = [...prev.activityLogs];

      const updatedZones = prev.zones.map((z) => {
        if (!z.online) return z;
        // Subtle realistic fluctuations so zone profiles remain recognizable
        const mDelta = Math.round((Math.random() - 0.5) * 4);
        const tDelta = Math.round((Math.random() - 0.5) * 1.4 * 10) / 10;
        const hDelta = Math.round((Math.random() - 0.5) * 4);

        const nextMoisture = Math.max(10, Math.min(92, z.moisture + mDelta));
        const nextTemp = Math.round(Math.max(10, Math.min(38, z.temperature + tDelta)) * 10) / 10;
        const nextHumidity = Math.max(20, Math.min(95, z.humidity + hDelta));

        const candidate = {
          ...z,
          moisture: nextMoisture,
          temperature: nextTemp,
          humidity: nextHumidity,
          lastUpdated: nowIso,
        };
        const evaluation = evaluateZoneRisk(candidate, prev.thresholds);

        // If zone newly crossed into hotspot, emit an alert
        if (evaluation.status !== 'Normal' && z.status === 'Normal') {
          newAlerts.unshift({
            id: `ALT-${Date.now().toString().slice(-4)}-${z.id.slice(-2)}`,
            zoneId: z.id,
            severity: evaluation.status === 'High-Risk Hotspot' ? 'High Risk' : 'Potential Hotspot',
            title: `${evaluation.status} Detected in ${z.id}`,
            message: `Moisture ${nextMoisture}%, Temp ${nextTemp}°C, Humidity ${nextHumidity}%`,
            moisture: nextMoisture,
            temperature: nextTemp,
            humidity: nextHumidity,
            timestamp: nowIso,
            acknowledged: false,
            suspectedOnly: !z.infestationConfirmed,
          });
        }

        return {
          ...candidate,
          riskScore: evaluation.score,
          riskLevel: evaluation.classification,
          status: evaluation.status,
          detectedAt:
            evaluation.status !== 'Normal' ? z.detectedAt || nowIso : null,
          lastAnalysis: evaluation,
        };
      });

      newLogs.unshift({
        id: `ACT-${Date.now()}`,
        type: 'sensor',
        zoneId: 'All Online Nodes',
        message: `Refreshed synthetic telemetry across ${updatedZones.filter((z) => z.online).length} simulated soil sensors`,
        timestamp: nowIso,
      });

      return {
        ...prev,
        zones: updatedZones,
        alerts: newAlerts.slice(0, 30),
        activityLogs: newLogs.slice(0, 25),
      };
    });
  };

  const toggleSensorOnline = (zoneId) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const updatedZones = prev.zones.map((z) => {
        if (z.id !== zoneId) return z;
        const nextOnline = !z.online;
        const candidate = { ...z, online: nextOnline, lastUpdated: nowIso };
        const evaluation = evaluateZoneRisk(candidate, prev.thresholds);
        return {
          ...candidate,
          riskScore: evaluation.score,
          riskLevel: evaluation.classification,
          status: evaluation.status,
          lastAnalysis: evaluation,
        };
      });
      const target = updatedZones.find((z) => z.id === zoneId);
      return {
        ...prev,
        zones: updatedZones,
        activityLogs: [
          {
            id: `ACT-${Date.now()}`,
            type: 'sensor',
            zoneId,
            message: `${target.sensorId} simulated connection set to ${target.online ? 'Online' : 'Offline'}`,
            timestamp: nowIso,
          },
          ...prev.activityLogs,
        ].slice(0, 25),
      };
    });
  };

  const runAiAnalysis = (zoneId) => {
    const nowIso = new Date().toISOString();
    let resultSnapshot = null;

    setState((prev) => {
      const targetZone = prev.zones.find((z) => z.id === zoneId);
      if (!targetZone) return prev;

      const evaluation = evaluateZoneRisk(targetZone, prev.thresholds);
      resultSnapshot = evaluation;

      const updatedZones = prev.zones.map((z) =>
        z.id === zoneId
          ? {
              ...z,
              riskScore: evaluation.score,
              riskLevel: evaluation.classification,
              status: evaluation.status,
              lastAnalyzedAt: nowIso,
              detectedAt: evaluation.status !== 'Normal' ? z.detectedAt || nowIso : null,
              lastAnalysis: evaluation,
            }
          : z
      );

      let updatedAlerts = [...prev.alerts];
      if (evaluation.status !== 'Normal') {
        const existingIdx = updatedAlerts.findIndex(
          (a) => a.zoneId === zoneId && !a.resolved
        );
        const alertObj = {
          id: existingIdx >= 0 ? updatedAlerts[existingIdx].id : `ALT-${Date.now().toString().slice(-4)}`,
          zoneId,
          severity: evaluation.status === 'High-Risk Hotspot' ? 'High Risk' : 'Potential Hotspot',
          title:
            evaluation.status === 'High-Risk Hotspot'
              ? `High-Risk Suspected Hotspot in ${zoneId}`
              : `Potential Hotspot Identified in ${zoneId}`,
          message: `AI Risk Score ${evaluation.score}/100 (${evaluation.classification}) • Moisture ${targetZone.moisture}%, Temp ${targetZone.temperature}°C`,
          moisture: targetZone.moisture,
          temperature: targetZone.temperature,
          humidity: targetZone.humidity,
          timestamp: nowIso,
          acknowledged: false,
          suspectedOnly: !targetZone.infestationConfirmed,
        };
        if (existingIdx >= 0) {
          updatedAlerts[existingIdx] = alertObj;
        } else {
          updatedAlerts.unshift(alertObj);
        }
      }

      return {
        ...prev,
        zones: updatedZones,
        alerts: updatedAlerts.slice(0, 30),
        activityLogs: [
          {
            id: `ACT-${Date.now()}`,
            type: 'ai',
            zoneId,
            message: `AI Risk Analysis completed for ${zoneId}: Score ${evaluation.score}/100 (${evaluation.status})`,
            timestamp: nowIso,
          },
          ...prev.activityLogs,
        ].slice(0, 25),
      };
    });

    return resultSnapshot;
  };

  const updateThresholds = (newThresholds) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const updatedZones = prev.zones.map((z) => {
        const evaluation = evaluateZoneRisk(z, newThresholds);
        return {
          ...z,
          riskScore: evaluation.score,
          riskLevel: evaluation.classification,
          status: evaluation.status,
          detectedAt: evaluation.status !== 'Normal' ? z.detectedAt || nowIso : null,
          lastAnalysis: evaluation,
        };
      });

      return {
        ...prev,
        thresholds: newThresholds,
        zones: updatedZones,
        activityLogs: [
          {
            id: `ACT-${Date.now()}`,
            type: 'settings',
            zoneId: 'System Rules',
            message: `Updated AI threshold rules (Dry <${newThresholds.moistureDryWarning}%, Excess >${newThresholds.moistureSuitableMax}%, Temp ${newThresholds.tempLowWarning}–${newThresholds.tempNormalMax}°C)`,
            timestamp: nowIso,
          },
          ...prev.activityLogs,
        ].slice(0, 25),
      };
    });
  };

  const toggleInfestationConfirmed = (zoneId) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const updatedZones = prev.zones.map((z) => {
        if (z.id !== zoneId) return z;
        const nextConfirmed = !z.infestationConfirmed;
        const candidate = { ...z, infestationConfirmed: nextConfirmed };
        const evaluation = evaluateZoneRisk(candidate, prev.thresholds);
        return {
          ...candidate,
          lastAnalysis: evaluation,
        };
      });
      const target = updatedZones.find((z) => z.id === zoneId);
      const updatedAlerts = prev.alerts.map((a) =>
        a.zoneId === zoneId ? { ...a, suspectedOnly: !target.infestationConfirmed } : a
      );
      return {
        ...prev,
        zones: updatedZones,
        alerts: updatedAlerts,
        activityLogs: [
          {
            id: `ACT-${Date.now()}`,
            type: 'scout',
            zoneId,
            message: target.infestationConfirmed
              ? `${zoneId} marked as Scout-Confirmed Infestation`
              : `${zoneId} reverted to Suspected Hotspot (Unverified)`,
            timestamp: nowIso,
          },
          ...prev.activityLogs,
        ].slice(0, 25),
      };
    });
  };

  const createTreatmentRecord = ({
    zoneId,
    speciesName,
    quantityLiters,
    nematodeDose,
    notes,
  }) => {
    const nowIso = new Date().toISOString();
    const id = `TRT-${Math.floor(2050 + Math.random() * 8900)}`;

    setState((prev) => {
      const zone = prev.zones.find((z) => z.id === zoneId);
      if (!zone) return prev;

      const record = {
        id,
        zoneId,
        riskLevel: zone.riskLevel,
        recommendedSpecies: speciesName || NEMATODE_SPECIES[2].name,
        approvalStatus: 'Approved by Farmer',
        sprayingStatus: 'In Progress',
        timestamp: nowIso,
        quantityLiters,
        nematodeDose,
        beforeReading: {
          moisture: zone.moisture,
          temperature: zone.temperature,
          riskScore: zone.riskScore,
        },
        afterReading: null,
        notes:
          notes ||
          'Farmer explicitly approved biological nematode drench after risk review.',
      };

      return {
        ...prev,
        treatmentHistory: [
          record,
          ...prev.treatmentHistory.filter(
            (t) => !(t.zoneId === zoneId && t.sprayingStatus === 'Awaiting Approval')
          ),
        ],
        activityLogs: [
          {
            id: `ACT-${Date.now()}`,
            type: 'treatment',
            zoneId,
            message: `Farmer approved nematode spraying (${record.recommendedSpecies}) in ${zoneId} [${id}]`,
            timestamp: nowIso,
          },
          ...prev.activityLogs,
        ].slice(0, 25),
      };
    });

    return id;
  };

  const finalizeTreatmentRecord = (treatmentId, { emergencyStopped = false } = {}) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const targetTrt = prev.treatmentHistory.find((t) => t.id === treatmentId);
      if (!targetTrt) return prev;

      if (emergencyStopped) {
        return {
          ...prev,
          treatmentHistory: prev.treatmentHistory.map((t) =>
            t.id === treatmentId
              ? {
                  ...t,
                  sprayingStatus: 'Emergency Stopped',
                  notes: `${t.notes} — Halted manually via Emergency Stop.`,
                }
              : t
          ),
          activityLogs: [
            {
              id: `ACT-${Date.now()}`,
              type: 'alert',
              zoneId: targetTrt.zoneId,
              message: `EMERGENCY STOP triggered for ${targetTrt.zoneId} sprayer operation [${treatmentId}]`,
              timestamp: nowIso,
            },
            ...prev.activityLogs,
          ].slice(0, 25),
        };
      }

      // On successful completion: update zone moisture/temp slightly from biological drench carrier & mitigation
      let afterSnapshot = null;
      const updatedZones = prev.zones.map((z) => {
        if (z.id !== targetTrt.zoneId) return z;

        const nextMoisture =
          z.moisture < 45
            ? Math.min(62, Math.max(52, z.moisture + 30))
            : z.moisture > 75
              ? 64
              : Math.min(68, z.moisture + 5);
        const nextTemp =
          z.temperature > 29
            ? Math.round((z.temperature - 4.5) * 10) / 10
            : Math.round((z.temperature - 1.2) * 10) / 10;
        const nextHumidity =
          z.humidity < 45
            ? Math.min(65, z.humidity + 22)
            : z.humidity > 85
              ? 68
              : z.humidity;

        const mitigatedZone = {
          ...z,
          moisture: nextMoisture,
          temperature: nextTemp,
          humidity: nextHumidity,
          lastUpdated: nowIso,
          lastAnalyzedAt: nowIso,
          infestationConfirmed: false,
        };
        const evaluation = evaluateZoneRisk(mitigatedZone, prev.thresholds);
        afterSnapshot = {
          moisture: nextMoisture,
          temperature: nextTemp,
          riskScore: evaluation.score,
        };

        return {
          ...mitigatedZone,
          riskScore: evaluation.score,
          riskLevel: evaluation.classification,
          status: evaluation.status,
          detectedAt: evaluation.status !== 'Normal' ? z.detectedAt : null,
          lastAnalysis: evaluation,
        };
      });

      const updatedHistory = prev.treatmentHistory.map((t) =>
        t.id === treatmentId
          ? {
              ...t,
              sprayingStatus: 'Completed',
              timestamp: nowIso,
              afterReading: afterSnapshot,
            }
          : t
      );

      const updatedAlerts = prev.alerts.map((a) =>
        a.zoneId === targetTrt.zoneId
          ? { ...a, acknowledged: true, resolved: true }
          : a
      );

      return {
        ...prev,
        zones: updatedZones,
        treatmentHistory: updatedHistory,
        alerts: updatedAlerts,
        activityLogs: [
          {
            id: `ACT-${Date.now()}`,
            type: 'treatment',
            zoneId: targetTrt.zoneId,
            message: `Biological nematode spraying completed in ${targetTrt.zoneId} (${targetTrt.quantityLiters}L) — Risk score reduced to ${afterSnapshot?.riskScore ?? 0}/100`,
            timestamp: nowIso,
          },
          ...prev.activityLogs,
        ].slice(0, 25),
      };
    });
  };

  const triggerIrrigation = (zoneId, mode = 'Manual Approved', liters = 150) => {
    const currentZone = state.zones.find((z) => z.id === zoneId);
    if (!currentZone) return { ok: false, message: 'Zone not found.' };

    if (currentZone.moisture >= state.thresholds.excessWaterBlock) {
      return {
        ok: false,
        blocked: true,
        message: `Over-watering protection active: ${zoneId} moisture is already ${currentZone.moisture}% (above ${state.thresholds.excessWaterBlock}% limit).`,
      };
    }

    const nowIso = new Date().toISOString();
    const moistureBefore = currentZone.moisture;
    const moistureAfter = Math.min(68, Math.max(moistureBefore + 22, 54));

    setState((prev) => {
      const updatedZones = prev.zones.map((z) => {
        if (z.id !== zoneId) return z;
        const candidate = {
          ...z,
          moisture: moistureAfter,
          humidity: Math.min(72, Math.max(z.humidity, 55)),
          irrigationActive: false,
          lastUpdated: nowIso,
        };
        const evaluation = evaluateZoneRisk(candidate, prev.thresholds);
        return {
          ...candidate,
          riskScore: evaluation.score,
          riskLevel: evaluation.classification,
          status: evaluation.status,
          detectedAt: evaluation.status !== 'Normal' ? z.detectedAt : null,
          lastAnalysis: evaluation,
        };
      });

      const irrRecord = {
        id: `IRR-${Math.floor(510 + Math.random() * 490)}`,
        zoneId,
        mode,
        litersUsed: liters,
        moistureBefore,
        moistureAfter,
        status: 'Completed',
        timestamp: nowIso,
      };

      return {
        ...prev,
        zones: updatedZones,
        irrigationHistory: [irrRecord, ...prev.irrigationHistory],
        activityLogs: [
          {
            id: `ACT-${Date.now()}`,
            type: 'irrigation',
            zoneId,
            message: `${mode} irrigation in ${zoneId}: ${liters}L applied (Moisture ${moistureBefore}% → ${moistureAfter}%)`,
            timestamp: nowIso,
          },
          ...prev.activityLogs,
        ].slice(0, 25),
      };
    });

    return {
      ok: true,
      message: `Irrigated ${zoneId} with ${liters}L (${moistureBefore}% → ${moistureAfter}%).`,
    };
  };

  const toggleAutoIrrigation = () => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      autoIrrigationEnabled: !prev.autoIrrigationEnabled,
      activityLogs: [
        {
          id: `ACT-${Date.now()}`,
          type: 'irrigation',
          zoneId: 'Irrigation Controller',
          message: `Automatic moisture-threshold irrigation mode turned ${!prev.autoIrrigationEnabled ? 'ON' : 'OFF'}`,
          timestamp: nowIso,
        },
        ...prev.activityLogs,
      ].slice(0, 25),
    }));
  };

  const acknowledgeAlert = (alertId) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) =>
        a.id === alertId ? { ...a, acknowledged: true } : a
      ),
    }));
  };

  const addZone = ({ zoneId, cropBlock, moisture, temperature, humidity, online = true }) => {
    const nowIso = new Date().toISOString();
    const trimmedId = zoneId.trim();
    const numMoisture = Math.max(0, Math.min(100, Number(moisture)));
    const numTemp = Math.max(-5, Math.min(50, Number(temperature)));
    const numHumidity = Math.max(0, Math.min(100, Number(humidity)));

    if (!trimmedId) return { ok: false, message: 'Zone ID is required.' };
    if (state.zones.some((z) => z.id.toLowerCase() === trimmedId.toLowerCase())) {
      return { ok: false, message: `${trimmedId} already exists.` };
    }

    const nextIndex = state.zones.length + 1;
    const baseZone = {
      id: trimmedId,
      sensorId: `SIM-SOIL-${String(nextIndex).padStart(2, '0')}`,
      cropBlock: cropBlock.trim() || `Custom Root Plot ${nextIndex}`,
      moisture: numMoisture,
      temperature: numTemp,
      humidity: numHumidity,
      online: Boolean(online),
      lastUpdated: nowIso,
      infestationConfirmed: false,
      irrigationActive: false,
      lastAnalyzedAt: nowIso,
    };

    const evaluation = evaluateZoneRisk(baseZone, state.thresholds);
    const newZone = {
      ...baseZone,
      riskScore: evaluation.score,
      riskLevel: evaluation.classification,
      status: evaluation.status,
      detectedAt: evaluation.status !== 'Normal' ? nowIso : null,
      lastAnalysis: evaluation,
    };

    setState((prev) => {
      const nextAlerts = [...prev.alerts];
      if (newZone.status !== 'Normal') {
        nextAlerts.unshift({
          id: `ALT-${Date.now().toString().slice(-4)}`,
          zoneId: newZone.id,
          severity: newZone.status === 'High-Risk Hotspot' ? 'High Risk' : 'Potential Hotspot',
          title: `${newZone.status} Detected in ${newZone.id}`,
          message: `Moisture ${newZone.moisture}%, Temp ${newZone.temperature}°C, Humidity ${newZone.humidity}%`,
          moisture: newZone.moisture,
          temperature: newZone.temperature,
          humidity: newZone.humidity,
          timestamp: nowIso,
          acknowledged: false,
          suspectedOnly: true,
        });
      }

      return {
        ...prev,
        zones: [...prev.zones, newZone],
        alerts: nextAlerts.slice(0, 30),
        activityLogs: [
          {
            id: `ACT-${Date.now()}`,
            type: 'sensor',
            zoneId: newZone.id,
            message: `Added new agricultural zone ${newZone.id} (${newZone.sensorId}) — Status: ${newZone.status}`,
            timestamp: nowIso,
          },
          ...prev.activityLogs,
        ].slice(0, 25),
      };
    });

    setSelectedZoneId(newZone.id);
    return { ok: true, zone: newZone };
  };

  const addFarmer = ({ name, username, farmName, location, assignedZones }) => {
    const trimmedUser = username.trim();
    const trimmedName = name.trim();
    if (!trimmedUser || !trimmedName) {
      return { ok: false, message: 'Farmer name and username are required.' };
    }
    if (state.farmers.some((f) => f.username.toLowerCase() === trimmedUser.toLowerCase())) {
      return { ok: false, message: `Username "${trimmedUser}" already exists.` };
    }
    const newFarmer = {
      id: `FRM-${String(state.farmers.length + 1).padStart(3, '0')}`,
      username: trimmedUser,
      name: trimmedName,
      farmName: farmName.trim() || 'Partner Root Farm',
      location: location.trim() || 'Sector D',
      assignedZones: assignedZones.trim() || 'Unassigned',
      status: 'Active',
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      farmers: [newFarmer, ...prev.farmers],
      activityLogs: [
        {
          id: `ACT-${Date.now()}`,
          type: 'admin',
          zoneId: newFarmer.assignedZones,
          message: `Admin registered farmer ${newFarmer.name} (@${newFarmer.username})`,
          timestamp: new Date().toISOString(),
        },
        ...prev.activityLogs,
      ].slice(0, 25),
    }));
    return { ok: true, farmer: newFarmer };
  };

  const toggleFarmerStatus = (farmerId) => {
    setState((prev) => ({
      ...prev,
      farmers: prev.farmers.map((f) =>
        f.id === farmerId
          ? { ...f, status: f.status === 'Active' ? 'Inactive' : 'Active' }
          : f
      ),
    }));
  };

  const removeFarmer = (farmerId) => {
    setState((prev) => ({
      ...prev,
      farmers: prev.farmers.filter((f) => f.id !== farmerId),
    }));
  };

  const raiseQuery = ({ farmerUsername, farmerName, zoneId, category, subject, message }) => {
    if (!subject.trim() || !message.trim()) {
      return { ok: false, message: 'Subject and query details are required.' };
    }
    const nowIso = new Date().toISOString();
    const newQuery = {
      id: `QRY-${Math.floor(105 + Math.random() * 890)}`,
      farmerUsername: farmerUsername || 'farm',
      farmerName: farmerName || 'Farmer',
      zoneId: zoneId || 'General',
      category: category || 'General',
      subject: subject.trim(),
      message: message.trim(),
      status: 'Open',
      adminReply: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setState((prev) => ({
      ...prev,
      farmerQueries: [newQuery, ...prev.farmerQueries],
      activityLogs: [
        {
          id: `ACT-${Date.now()}`,
          type: 'query',
          zoneId: newQuery.zoneId,
          message: `Farmer raised support query [${newQuery.id}]: ${newQuery.subject}`,
          timestamp: nowIso,
        },
        ...prev.activityLogs,
      ].slice(0, 25),
    }));
    return { ok: true, query: newQuery };
  };

  const respondToQuery = (queryId, { adminReply, status }) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      farmerQueries: prev.farmerQueries.map((q) =>
        q.id === queryId
          ? {
              ...q,
              adminReply: adminReply !== undefined ? adminReply : q.adminReply,
              status: status || q.status,
              updatedAt: nowIso,
            }
          : q
      ),
      activityLogs: [
        {
          id: `ACT-${Date.now()}`,
          type: 'admin',
          zoneId: 'Admin Support',
          message: `Admin updated query ${queryId} to ${status || 'Updated'}`,
          timestamp: nowIso,
        },
        ...prev.activityLogs,
      ].slice(0, 25),
    }));
  };

  const resetDemoData = () => {
    const fresh = generateInitialState();
    localStorage.removeItem(STORAGE_KEY);
    setState(fresh);
    setSelectedZoneId('Zone 08');
  };

  const value = {
    state,
    stats,
    activeTab,
    setActiveTab,
    selectedZoneId,
    setSelectedZoneId,
    selectedZone,
    navigateTo,
    refreshSensorReadings,
    toggleSensorOnline,
    runAiAnalysis,
    updateThresholds,
    toggleInfestationConfirmed,
    createTreatmentRecord,
    finalizeTreatmentRecord,
    triggerIrrigation,
    toggleAutoIrrigation,
    acknowledgeAlert,
    addZone,
    addFarmer,
    toggleFarmerStatus,
    removeFarmer,
    raiseQuery,
    respondToQuery,
    resetDemoData,
  };

  return (
    <NemaGuardContext.Provider value={value}>
      {children}
    </NemaGuardContext.Provider>
  );
}

export function useNemaGuard() {
  const ctx = useContext(NemaGuardContext);
  if (!ctx) throw new Error('useNemaGuard must be used within NemaGuardProvider');
  return ctx;
}
