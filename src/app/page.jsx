import PathfindingVisualizer from '../components/PathfindingVisualizer';

export const metadata = {
  title: 'Algorithm Maze Solver',
  description: 'An interactive 8x8 maze showcasing human intuition vs Pathfinding algorithms.',
};

export default function Home() {
  return (
    <main className="min-h-screen p-8 flex flex-col items-center justify-center bg-[var(--background)]">
      <header className="mb-4 text-center">
        <h1 className="text-4xl sm:text-6xl font-black mb-2 tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-neon-blue)] via-[var(--color-neon-purple)] to-[var(--color-neon-pink)] drop-shadow-[0_0_10px_rgba(181,55,242,0.8)]">
          ALGORITHM MAZE SOLVER
        </h1>
        <p className="text-[var(--foreground)] text-sm uppercase tracking-widest opacity-80 mb-2">
          Race against pathfinding algorithms
        </p>
      </header>

      <PathfindingVisualizer />

    </main>
  );
}
