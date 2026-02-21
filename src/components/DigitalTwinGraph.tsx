import { Factory, Zap, Droplets, Flame } from 'lucide-react';
import { useCarbonSyncStore } from '@/store/carbonSyncStore';
import { cn } from '@/lib/utils';

const resourceIcons: Record<string, React.ElementType> = {
  'Waste Heat': Flame,
  'CO₂': Zap,
  'Gray Water': Droplets,
};

const statusDot: Record<string, string> = {
  Online: 'bg-neon',
  Offline: 'bg-muted-foreground',
  Maintenance: 'bg-amber',
};

export function DigitalTwinGraph() {
  const factories = useCarbonSyncStore((s) => s.factories);
  const contracts = useCarbonSyncStore((s) => s.contracts);
  const selectedNodeId = useCarbonSyncStore((s) => s.selectedNodeId);
  const setSelectedNode = useCarbonSyncStore((s) => s.setSelectedNode);

  return (
    <div className="glass-card flex h-full flex-col rounded-lg">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Digital Twin</h2>
      </div>
      <div className="relative flex-1 overflow-hidden p-4">
        <svg className="absolute inset-0 h-full w-full" style={{ zIndex: 0 }}>
          <defs>
            <linearGradient id="flowGreen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(142, 71%, 45%)" stopOpacity="0.8" />
              <stop offset="100%" stopColor="hsl(142, 71%, 45%)" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="flowAmber" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(38, 92%, 50%)" stopOpacity="0.8" />
              <stop offset="100%" stopColor="hsl(38, 92%, 50%)" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          {contracts.map((contract) => {
            const producer = factories.find((f) => f.id === contract.producerId);
            const consumer = factories.find((f) => f.id === contract.consumerId);
            if (!producer || !consumer) return null;

            const isHighlighted = !selectedNodeId || selectedNodeId === contract.producerId || selectedNodeId === contract.consumerId;
            const color = contract.status === 'Flowing' ? 'url(#flowGreen)' : 'url(#flowAmber)';
            const strokeColor = contract.status === 'Flowing' ? 'hsl(142, 71%, 45%)' : 'hsl(38, 92%, 50%)';

            // Offset for node center (node is ~120x80)
            const x1 = producer.x + 60;
            const y1 = producer.y + 40;
            const x2 = consumer.x + 60;
            const y2 = consumer.y + 40;

            return (
              <g key={contract.id} opacity={isHighlighted ? 1 : 0.15}>
                <line
                  x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke={strokeColor}
                  strokeWidth="2"
                  strokeDasharray="8 4"
                  opacity={0.3}
                />
                <line
                  x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke={color}
                  strokeWidth="2"
                  strokeDasharray="8 4"
                >
                  <animate attributeName="stroke-dashoffset" values="24;0" dur="1.5s" repeatCount="indefinite" />
                </line>
                <text
                  x={(x1 + x2) / 2}
                  y={(y1 + y2) / 2 - 8}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[10px]"
                >
                  {contract.resourceType} · {contract.flowRateActive} m³/h
                </text>
              </g>
            );
          })}
        </svg>

        {factories.map((factory) => {
          const isSelected = selectedNodeId === factory.id;
          const isHighlighted = !selectedNodeId || selectedNodeId === factory.id ||
            contracts.some(c => (c.producerId === factory.id || c.consumerId === factory.id) && (c.producerId === selectedNodeId || c.consumerId === selectedNodeId));

          return (
            <div
              key={factory.id}
              className={cn(
                'absolute flex w-[120px] cursor-pointer flex-col items-center rounded-lg border border-border bg-card p-3 transition-all duration-200',
                isSelected && 'ring-2 ring-neon glow-neon',
                !isHighlighted && 'opacity-30',
              )}
              style={{ left: factory.x, top: factory.y, zIndex: 1 }}
              onClick={() => setSelectedNode(isSelected ? null : factory.id)}
            >
              <Factory className="mb-1 h-5 w-5 text-muted-foreground" />
              <span className="text-xs font-semibold text-foreground">{factory.name}</span>
              <span className="text-[10px] text-muted-foreground">{factory.industryType}</span>
              <span className={cn('mt-1 inline-block h-2 w-2 rounded-full', statusDot[factory.status])} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
