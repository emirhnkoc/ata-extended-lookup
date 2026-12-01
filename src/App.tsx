import rawDataset from './data/s1000d-sns.json';
import type { S1000dDataset } from './types/ata';

const dataset = rawDataset as S1000dDataset;

export default function App() {
  return (
    <main className="min-h-dvh p-6 font-sans">
      <h1 className="text-xl font-semibold">ATA Lookup — S1000D Issue 7</h1>
      <p className="mt-2 text-sm opacity-80">
        Loaded {dataset.metadata.chapterCount} chapters / {dataset.metadata.subsystemCount} subsystems.
      </p>
    </main>
  );
}
