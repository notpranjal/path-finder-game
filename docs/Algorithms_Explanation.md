# Explanation of Algorithms Used

The showcase uses two highly distinct pathfinding algorithms to highlight different approaches to artificial intelligence navigation within a grid.

---

## Breadth-First Search (BFS)
**Type**: Unweighted, Uninformed algorithm.
**Guarantee**: Yes, it guarantees the shortest path on an unweighted grid.

### 🧠 How it Works
1. **The Queue**: BFS relies on a First-In-First-Out (FIFO) queue.
2. It evaluates the starting node, then evaluates *all* of its immediate neighbors, then explores *all* of their neighbors, mapping outward in a uniform circular "ripple."
3. It does not know where the Target is. It explores blindly in all directions equally until the Target is discovered.

### 🔍 Visualization Impact
When you click **Solve BFS**, you will see the visualization expand in a perfect circle (or diamond shape on a grid), flooding the maze uniformly regardless of where the goal is. It explores significantly more nodes than necessary, representing sheer brute force.

---

## A* Search (A-Star)
**Type**: Weighted, Informed algorithm.
**Guarantee**: Yes, it guarantees the shortest path.

### 🧠 How it Works
A* is a "smart" algorithm. It uses a **Heuristic**—an educated guess—to prioritize which direction to explore first. It uses three critical scores:
1. **`gDistance`**: The exact cost/distance from the Start Node to the current node.
2. **`hDistance` (Heuristic)**: The estimated distance from the current node to the Target Node. We use the **Manhattan Distance** calculation `(|x1 - x2| + |y1 - y2|)` because our grid restricts diagonal movement.
3. **`fDistance`**: The total estimated cost (`g` + `h`).

### 🔍 Visualization Impact
When you click **Solve A***, the algorithm ignores nodes pointing in the wrong direction. It actively "reaches" towards the target based on its heuristic. It explores significantly fewer nodes than BFS, making it drastically more efficient for large-scale maps.
