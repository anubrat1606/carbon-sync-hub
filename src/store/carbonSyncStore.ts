import { create } from 'zustand';

// --- Types ---
export type FactoryStatus = 'Online' | 'Offline' | 'Maintenance';
export type StatusFlag = 'Safe' | 'High' | 'Critical';
export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface Factory {
  id: string;
  name: string;
  industryType: string;
  status: FactoryStatus;
  x: number;
  y: number;
}

export interface ScadaTag {
  tagId: string;
  factoryId: string;
  factoryName: string;
  parameter: string;
  currentValue: number;
  previousValue: number;
  unit: string;
  statusFlag: StatusFlag;
  min: number;
  max: number;
  highThreshold: number;
  criticalThreshold: number;
}

export interface SymbiosisContract {
  id: string;
  producerId: string;
  consumerId: string;
  resourceType: string;
  flowRateActive: number;
  maxFlowRate: number;
  carbonOffsetKgPerHr: number;
  status: 'Flowing' | 'Pending' | 'Suspended';
}

export interface Alert {
  id: string;
  timestamp: Date;
  severity: AlertSeverity;
  message: string;
  factoryId?: string;
}

interface CarbonSyncState {
  factories: Factory[];
  scadaTags: ScadaTag[];
  contracts: SymbiosisContract[];
  alerts: Alert[];
  selectedNodeId: string | null;
  setSelectedNode: (id: string | null) => void;
  tick: () => void;
}

// --- Initial Data ---
const initialFactories: Factory[] = [
  { id: 'f1', name: 'SteelCorp', industryType: 'Steel', status: 'Online', x: 150, y: 80 },
  { id: 'f2', name: 'TextilePro', industryType: 'Textile', status: 'Online', x: 450, y: 80 },
  { id: 'f3', name: 'AgriGrow', industryType: 'Agriculture', status: 'Online', x: 150, y: 280 },
  { id: 'f4', name: 'ChemWorks', industryType: 'Chemical', status: 'Online', x: 450, y: 280 },
];

const initialScadaTags: ScadaTag[] = [
  { tagId: 's1', factoryId: 'f1', factoryName: 'SteelCorp', parameter: 'Exhaust Temp', currentValue: 380, previousValue: 380, unit: '°C', statusFlag: 'Safe', min: 200, max: 500, highThreshold: 380, criticalThreshold: 420 },
  { tagId: 's2', factoryId: 'f1', factoryName: 'SteelCorp', parameter: 'Gas Pressure', currentValue: 245, previousValue: 245, unit: 'kPa', statusFlag: 'Safe', min: 150, max: 400, highThreshold: 320, criticalThreshold: 370 },
  { tagId: 's3', factoryId: 'f2', factoryName: 'TextilePro', parameter: 'Boiler Temp', currentValue: 165, previousValue: 165, unit: '°C', statusFlag: 'Safe', min: 100, max: 250, highThreshold: 200, criticalThreshold: 230 },
  { tagId: 's4', factoryId: 'f2', factoryName: 'TextilePro', parameter: 'Water Flow', currentValue: 42, previousValue: 42, unit: 'm³/h', statusFlag: 'Safe', min: 10, max: 80, highThreshold: 60, criticalThreshold: 72 },
  { tagId: 's5', factoryId: 'f3', factoryName: 'AgriGrow', parameter: 'CO₂ Intake', currentValue: 18.5, previousValue: 18.5, unit: 'kg/h', statusFlag: 'Safe', min: 5, max: 35, highThreshold: 28, criticalThreshold: 32 },
  { tagId: 's6', factoryId: 'f3', factoryName: 'AgriGrow', parameter: 'Heat Recv Temp', currentValue: 72, previousValue: 72, unit: '°C', statusFlag: 'Safe', min: 30, max: 120, highThreshold: 95, criticalThreshold: 110 },
  { tagId: 's7', factoryId: 'f4', factoryName: 'ChemWorks', parameter: 'Reactor Pressure', currentValue: 520, previousValue: 520, unit: 'kPa', statusFlag: 'Safe', min: 300, max: 800, highThreshold: 650, criticalThreshold: 740 },
  { tagId: 's8', factoryId: 'f4', factoryName: 'ChemWorks', parameter: 'Effluent Flow', currentValue: 35, previousValue: 35, unit: 'm³/h', statusFlag: 'Safe', min: 10, max: 60, highThreshold: 48, criticalThreshold: 55 },
];

const initialContracts: SymbiosisContract[] = [
  { id: 'c1', producerId: 'f1', consumerId: 'f3', resourceType: 'Waste Heat', flowRateActive: 12.4, maxFlowRate: 20, carbonOffsetKgPerHr: 85, status: 'Flowing' },
  { id: 'c2', producerId: 'f1', consumerId: 'f4', resourceType: 'CO₂', flowRateActive: 8.2, maxFlowRate: 15, carbonOffsetKgPerHr: 62, status: 'Flowing' },
  { id: 'c3', producerId: 'f4', consumerId: 'f2', resourceType: 'Gray Water', flowRateActive: 5.1, maxFlowRate: 10, carbonOffsetKgPerHr: 28, status: 'Pending' },
];

let alertCounter = 0;

function getStatusFlag(value: number, high: number, critical: number): StatusFlag {
  if (value >= critical) return 'Critical';
  if (value >= high) return 'High';
  return 'Safe';
}

function randomFluctuate(value: number, min: number, max: number): number {
  const delta = (max - min) * (Math.random() * 0.05 - 0.025);
  return Math.round(Math.min(max, Math.max(min, value + delta)) * 10) / 10;
}

export const useCarbonSyncStore = create<CarbonSyncState>((set, get) => ({
  factories: initialFactories,
  scadaTags: initialScadaTags,
  contracts: initialContracts,
  alerts: [],
  selectedNodeId: null,
  setSelectedNode: (id) => set({ selectedNodeId: id }),

  tick: () => {
    const state = get();
    const newAlerts: Alert[] = [];

    const newTags = state.scadaTags.map((tag) => {
      const newValue = randomFluctuate(tag.currentValue, tag.min, tag.max);
      const newFlag = getStatusFlag(newValue, tag.highThreshold, tag.criticalThreshold);
      const oldFlag = tag.statusFlag;

      if (newFlag === 'Critical' && oldFlag !== 'Critical') {
        alertCounter++;
        newAlerts.push({
          id: `alert-${alertCounter}`,
          timestamp: new Date(),
          severity: 'critical',
          message: `⚠️ ${tag.factoryName} ${tag.parameter} at ${newValue}${tag.unit} — CRITICAL threshold breached!`,
          factoryId: tag.factoryId,
        });
      } else if (newFlag === 'High' && oldFlag === 'Safe') {
        alertCounter++;
        newAlerts.push({
          id: `alert-${alertCounter}`,
          timestamp: new Date(),
          severity: 'warning',
          message: `🔶 ${tag.factoryName} ${tag.parameter} rising to ${newValue}${tag.unit} — approaching limits.`,
          factoryId: tag.factoryId,
        });
      }

      return { ...tag, previousValue: tag.currentValue, currentValue: newValue, statusFlag: newFlag };
    });

    // Occasionally fluctuate contract flow rates
    const newContracts = state.contracts.map((c) => {
      if (Math.random() > 0.7) {
        const newFlow = Math.round(Math.min(c.maxFlowRate, Math.max(1, c.flowRateActive + (Math.random() - 0.5) * 2)) * 10) / 10;
        return { ...c, flowRateActive: newFlow };
      }
      return c;
    });

    // Generate symbiosis routing alerts for critical tags
    const criticalTags = newTags.filter(t => t.statusFlag === 'Critical');
    if (criticalTags.length > 0 && Math.random() > 0.6) {
      const tag = criticalTags[0];
      const contract = state.contracts.find(c => c.producerId === tag.factoryId);
      if (contract) {
        const consumer = state.factories.find(f => f.id === contract.consumerId);
        alertCounter++;
        newAlerts.push({
          id: `alert-${alertCounter}`,
          timestamp: new Date(),
          severity: 'info',
          message: `🔄 Routing excess ${contract.resourceType} from ${tag.factoryName} to ${consumer?.name} via Contract #${contract.id.replace('c', '40')}`,
          factoryId: tag.factoryId,
        });
      }
    }

    set({
      scadaTags: newTags,
      contracts: newContracts,
      alerts: [...newAlerts, ...state.alerts].slice(0, 50),
    });
  },
}));
