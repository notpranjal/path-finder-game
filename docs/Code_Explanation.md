# Code Explanation

This document breaks down the core architecture and codebase of the **Algorithm Maze Solver** to help you understand how the React components and logic intersect.

## 📂 Directory Structure

The project is structured using the Next.js App Router paradigm:
```text
src/
├── app/
│   ├── page.jsx                # The main entry page
│   └── globals.css             # Tailwind and custom CSS (Theming / Animations)
├── components/
│   ├── PathfindingVisualizer.jsx # The core Game Loop and Grid manager
│   └── Node.jsx                # The individual interactive Grid cells
└── lib/
    ├── astar.js                # A* Algorithm Logic
    └── bfs.js                  # Breadth-First Search Logic
```

---

## 🧩 Core Components

### 1. `PathfindingVisualizer.jsx`
This is the brain of the application. It maintains the global state of the 8x8 grid.
- **State Management**: Uses `useState` to track human vs algorithm steps, the activity logs, and the run states.
- **Grid Initialization**: Defines the hardcoded `MAZE_MAP` and random map generators.
- **Game Loops**: Contains the `movePlayer` callback combined with a `window` keydown listener to track Human gameplay real-time.
- **DOM Manipulation (*Performance Optimization*)**: Instead of forcing React to re-render all 64 nodes on every single algorithm step (which would be slow), the visualizer uses direct DOM commands (`document.getElementById().className`) inside rapid `setTimeout` sequences to achieve buttery-smooth 60FPS CSS animations.

### 2. `Node.jsx`
A pure dumb component representing a single box on the grid.
- It receives boolean properties like `isWall`, `isStart`, `isPath`, etc.
- Translates these booleans into specific Tailwind styling classes which trigger the CSS animations built in `globals.css`.

### 3. `src/lib/` (The Algorithms)
- The algorithms are decoupled from the UI context. They take in the `grid` state, the `startNode`, and `endNode`, and run purely mathematical loops.
- **Output**: They return an array called `visitedNodesInOrder` which the `PathfindingVisualizer` then iterates over to visually simulate the algorithm's process point by point.
