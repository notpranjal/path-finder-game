# Project Details: Algorithm Maze Solver

## 🚀 Overview
The **Algorithm Maze Solver** is an interactive web-based visualization tool designed to demonstrate the efficiency and mechanics of pathfinding algorithms. Built with **Next.js**, **React**, and **Tailwind CSS**, it features a retro-neon (Cyberpunk) aesthetic and allows users to compare human intuition against machine logic.

## 🛠️ Tech Stack
- **Framework**: Next.js (App Router)
- **Library**: React.js
- **Styling**: Vanilla CSS + Tailwind CSS (v4)
- **Algorithms**: A* Search (Manhattan Distance) and Breadth-First Search (BFS)
- **State Management**: React Hooks (`useState`, `useEffect`, `useRef`, `useCallback`)

## 🎮 Key Features
1. **Human Mode**: Users can manually navigate a character through the maze using `WASD` or `Arrow Keys`.
2. **Algorithm Mode**: Real-time visualization of A* and BFS algorithms solving the same maze.
3. **Maze Generation**:
   - **Fixed Maze**: A hardcoded layout for consistent benchmarking.
   - **Random Maze**: Instant procedural generation of obstacles.
4. **Side-by-Side Comparison**: Live step counting for both human and algorithm solutions.
5. **Interactive Logging**: A glassmorphism terminal panel that streams real-time execution data (nodes visited, heuristics, etc.).

## 🎨 Design Philosophy
The project employs a **Cyberpunk Neon** theme using:
- **Neon Purple/Blue/Pink**: Accent colors for interactive elements.
- **Glassmorphism**: Subtle blur and transparency for the logging panel.
- **CSS Keyframe Animations**: Smooth, glowing transitions for visited nodes and path traces.
