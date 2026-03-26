# Theory & Mechanics: How it All Works

This document explores the underlying theoretical concepts linking the algorithms with the React application structure.

---

## 1. Graph Theory in a Grid
Even though we see an 8x8 visual grid, the pathfinding algorithms treat this maze as an **Undirected Graph**. 
- Each square (`Node.jsx`) represents a Vertex.
- The adjacency between squares (Up, Down, Left, Right distances) represents the Edges.
- Because every move costs exactly 1 unit of energy (no diagonals, no terrain penalties), the graph is **Unweighted**.

## 2. React Lifecycles vs Real-Time Animation
### The Problem with React State
React operates on a Virtual DOM. If an algorithm takes 40 steps to find a path, updating the entire 8x8 Grid state `40 times` in `400 milliseconds` forces React to recalculate and diff the entire board repeatedly. This creates intense CPU lag and visual stuttering.

### The Hybrid Solution
To circumvent this, the application splits logic from rendering:
1. The algorithms (`aStar` & `bfs`) run completely mathematically in a millisecond, detached from the UI, generating a blueprint array of `visitedNodesInOrder`.
2. The UI then takes this blueprint and uses a classic `setTimeout` loop combined with `document.getElementById` to inject CSS classes into specific nodes instantly.
3. **Result**: We get the declarative safety of React for initializing the maze, and the blistering 60FPS speed of Vanilla JavaScript for animating the algorithms.

## 3. Human Telemetry vs Algorithm Determinism
When a player clicks **Play Human**, the application sets a continuous listener on the `window` object for keyboard events.
- **Human Error**: A human uses visual intuition to solve the maze. If they explore a dead end, they must manually walk back, adding steps to the `Human Steps` counter.
- **Algorithm Backtracking**: Unlike humans, algorithms track pointers. When Breadth-First Search exhausts a dead end, it doesn't need to manually "walk back." It simply jumps to the next available pointer in its Queue memory array. 

This difference in deterministic memory tracking is why Algorithms will almost always evaluate fewer linear steps on a fixed path than a human relying on sequential physical movement.
