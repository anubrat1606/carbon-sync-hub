import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCarbonSyncStore } from '@/store/carbonSyncStore';
import { cn } from '@/lib/utils';

const flagColors: Record<string, string> = {
  Safe: 'bg-neon/20 text-neon border-neon/30',
  High: 'bg-amber/20 text-amber border-amber/30',
  Critical: 'bg-crimson/20 text-crimson border-crimson/30',
};

export function ScadaFeed() {
  const scadaTags = useCarbonSyncStore((s) => s.scadaTags);

  return (
    <div className="glass-card flex h-full flex-col rounded-lg">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">SCADA Live Feed</h2>
      </div>
      <ScrollArea className="flex-1 p-2">
        <div className="space-y-1">
          {scadaTags.map((tag) => {
            const increased = tag.currentValue > tag.previousValue;
            const decreased = tag.currentValue < tag.previousValue;
            const flashColor = increased ? 'text-crimson' : decreased ? 'text-neon' : 'text-foreground';

            return (
              <div
                key={tag.tagId}
                className="flex items-center justify-between rounded px-3 py-2 transition-colors hover:bg-secondary/50"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">{tag.factoryName}</p>
                  <p className="text-sm font-medium text-foreground">{tag.parameter}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={cn('font-mono text-sm font-semibold transition-colors duration-300', flashColor)}>
                    {tag.currentValue.toFixed(1)}
                    <span className="ml-1 text-xs text-muted-foreground">{tag.unit}</span>
                  </span>
                  <Badge className={cn('text-[10px]', flagColors[tag.statusFlag])}>
                    {tag.statusFlag}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
