import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Activity, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCarbonSyncStore } from '@/store/carbonSyncStore';

export function TopNav() {
  const [time, setTime] = useState(new Date());
  const { theme, setTheme } = useTheme();
  const scadaTags = useCarbonSyncStore((s) => s.scadaTags);

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const criticalCount = scadaTags.filter((t) => t.statusFlag === 'Critical').length;
  const highCount = scadaTags.filter((t) => t.statusFlag === 'High').length;

  const systemStatus = criticalCount > 0 ? 'Critical' : highCount > 0 ? 'Warning' : 'Optimal';
  const statusColor = criticalCount > 0 ? 'bg-crimson' : highCount > 0 ? 'bg-amber' : 'bg-neon';
  const statusText = criticalCount > 0 ? 'text-crimson' : highCount > 0 ? 'text-amber' : 'text-neon';

  return (
    <header className="flex items-center justify-between border-b border-border px-6 py-3">
      <div className="flex items-center gap-2">
        <Activity className="h-6 w-6 text-neon" />
        <span className="text-lg font-bold tracking-tight text-foreground">
          Carbon<span className="text-neon">Sync</span>
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className={`inline-block h-2.5 w-2.5 rounded-full ${statusColor} animate-pulse`} />
        <span className={`text-sm font-medium ${statusText}`}>
          System: {systemStatus}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <span className="font-mono text-sm text-muted-foreground">
          {time.toLocaleTimeString('en-GB')}
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>
    </header>
  );
}
