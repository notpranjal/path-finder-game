export function aStar(grid, startNode, endNode) {
  const visitedNodesInOrder = [];
  const openSet = [];
  
  startNode.gDistance = 0;
  startNode.hDistance = getManhattanDistance(startNode, endNode);
  startNode.fDistance = startNode.gDistance + startNode.hDistance;
  openSet.push(startNode);

  while (openSet.length > 0) {
    // Sort by fDistance. If equal, sort by hDistance
    openSet.sort((a, b) => {
      if (a.fDistance === b.fDistance) {
        return a.hDistance - b.hDistance;
      }
      return a.fDistance - b.fDistance;
    });

    const currentNode = openSet.shift();

    if (currentNode.isWall) continue;

    // We reached the target
    if (currentNode === endNode) {
      currentNode.isVisited = true;
      visitedNodesInOrder.push(currentNode);
      return visitedNodesInOrder;
    }

    if (!currentNode.isVisited) {
      currentNode.isVisited = true;
      visitedNodesInOrder.push(currentNode);

      const neighbors = getUnvisitedNeighbors(currentNode, grid);
      for (const neighbor of neighbors) {
        if (neighbor.isWall || neighbor.isVisited) continue;

        const tentativeGDistance = currentNode.gDistance + 1;

        if (tentativeGDistance < neighbor.gDistance) {
          neighbor.previousNode = currentNode;
          neighbor.gDistance = tentativeGDistance;
          neighbor.hDistance = getManhattanDistance(neighbor, endNode);
          neighbor.fDistance = neighbor.gDistance + neighbor.hDistance;

          if (!openSet.includes(neighbor)) {
            openSet.push(neighbor);
          }
        }
      }
    }
  }

  return visitedNodesInOrder;
}

function getUnvisitedNeighbors(node, grid) {
  const neighbors = [];
  const { col, row } = node;
  
  // top, right, bottom, left
  if (row > 0) neighbors.push(grid[row - 1][col]);
  if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]);
  if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);
  if (col > 0) neighbors.push(grid[row][col - 1]);
  
  return neighbors.filter(neighbor => !neighbor.isVisited);
}

function getManhattanDistance(nodeA, nodeB) {
  return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
}

export function getNodesInShortestPathOrder(finishNode) {
  const nodesInShortestPathOrder = [];
  let currentNode = finishNode;
  
  // Backtrack through previous nodes to find shortest path
  // Exclude the starting node if previous is null but only push if valid
  while (currentNode !== null && currentNode !== undefined) {
    nodesInShortestPathOrder.unshift(currentNode);
    currentNode = currentNode.previousNode;
  }
  return nodesInShortestPathOrder;
}
