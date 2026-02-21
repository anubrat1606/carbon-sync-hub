import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCarbonSyncStore, type AlertSeverity } from '@/store/carbonSyncStore';
import { cn } from '@/lib/utils';

const severityConfig: Record<AlertSeverity, { icon: React.ElementType; color: string }> = {
  info: { icon: Info, color: 'text-neon' },
  warning: { icon: AlertTriangle, color: 'text-amber' },
  critical: { icon: ShieldAlert, color: 'text-crimson' },
};

export function AlertsFeed() {
  const alerts = useCarbonSyncStore((s) => s.alerts);

  return (
    <div className="glass-card flex h-full flex-col rounded-lg">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Symbiosis Engine — Alerts
        </h2>
      </div>
      <ScrollArea className="flex-1 p-2">
        <AnimatePresence initial={false}>
          {alerts.length === 0 && (
            <p className="p-4 text-center text-xs text-muted-foreground">
              Monitoring… No alerts yet.
            </p>
          )}
          {alerts.map((alert) => {
            const config = severityConfig[alert.severity];
            const Icon = config.icon;

            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: -20, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="mb-1 flex items-start gap-3 rounded px-3 py-2 hover:bg-secondary/50"
              >
                <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', config.color)} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-foreground">{alert.message}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {alert.timestamp.toLocaleTimeString('en-GB')}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </ScrollArea>
    </div>
  );
}
