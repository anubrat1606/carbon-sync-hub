import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, FileText, Leaf, Gauge } from 'lucide-react';
import { useCarbonSyncStore } from '@/store/carbonSyncStore';

function AnimatedNumber({ target, prefix = '', suffix = '', decimals = 0 }: { target: number; prefix?: string; suffix?: string; decimals?: number }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const duration = 1500;
    const start = performance.now();
    const from = value;
    function animate(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(from + (target - from) * eased);
      if (progress < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }, [target]);

  return (
    <span className="font-mono text-2xl font-bold text-foreground">
      {prefix}{value.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}{suffix}
    </span>
  );
}

export function KPIRow() {
  const contracts = useCarbonSyncStore((s) => s.contracts);
  const scadaTags = useCarbonSyncStore((s) => s.scadaTags);

  const totalOffset = contracts.reduce((sum, c) => sum + c.carbonOffsetKgPerHr, 0);
  const activeContracts = contracts.filter((c) => c.status === 'Flowing').length;
  const resourcesSaved = totalOffset * 12.5;
  const criticalCount = scadaTags.filter((t) => t.statusFlag === 'Critical').length;
  const gridHealth = Math.max(0, 100 - criticalCount * 15 - scadaTags.filter(t => t.statusFlag === 'High').length * 5);

  const kpis = [
    { label: 'Total CO₂ Offset', value: totalOffset, suffix: ' kg/hr', icon: TrendingUp, glow: 'glow-neon' },
    { label: 'Active Contracts', value: activeContracts, suffix: '', icon: FileText, glow: 'glow-neon' },
    { label: 'Resources Saved', value: resourcesSaved, prefix: '₹', suffix: '', icon: Leaf, glow: 'glow-neon', decimals: 0 },
    { label: 'Grid Health', value: gridHealth, suffix: '%', icon: Gauge, glow: gridHealth > 70 ? 'glow-neon' : gridHealth > 40 ? 'glow-amber' : 'glow-crimson' },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 p-4 lg:grid-cols-4">
      {kpis.map((kpi, i) => (
        <motion.div
          key={kpi.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1, duration: 0.4 }}
          className={`glass-card rounded-lg p-4 ${kpi.glow}`}
        >
          <div className="mb-2 flex items-center gap-2 text-muted-foreground">
            <kpi.icon className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider">{kpi.label}</span>
          </div>
          <AnimatedNumber target={kpi.value} prefix={kpi.prefix} suffix={kpi.suffix} decimals={kpi.decimals ?? 0} />
        </motion.div>
      ))}
    </div>
  );
}
