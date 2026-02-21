import { useEffect } from 'react';
import { TopNav } from '@/components/TopNav';
import { KPIRow } from '@/components/KPIRow';
import { ScadaFeed } from '@/components/ScadaFeed';
import { DigitalTwinGraph } from '@/components/DigitalTwinGraph';
import { AlertsFeed } from '@/components/AlertsFeed';
import { useCarbonSyncStore } from '@/store/carbonSyncStore';

const Index = () => {
  const tick = useCarbonSyncStore((s) => s.tick);

  useEffect(() => {
    const interval = setInterval(tick, 1500);
    return () => clearInterval(interval);
  }, [tick]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <TopNav />
      <KPIRow />
      <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-[1fr_2fr_1fr]">
        <ScadaFeed />
        <DigitalTwinGraph />
        <AlertsFeed />
      </main>
    </div>
  );
};

export default Index;
