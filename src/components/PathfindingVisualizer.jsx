"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Node from './Node';
import { aStar, getNodesInShortestPathOrder } from '../lib/astar';
import { bfs } from '../lib/bfs';

const ROWS = 8;
const COLS = 8;

const MAZE_MAP = [
  ['S', '0', 'W', '0', '0', '0', 'W', '0'],
  ['W', '0', 'W', '0', 'W', '0', 'W', '0'],
  ['0', '0', '0', '0', 'W', '0', '0', '0'],
  ['0', 'W', 'W', 'W', 'W', 'W', '0', '0'],
  ['0', '0', '0', '0', '0', '0', '0', 'W'],
  ['W', 'W', 'W', '0', 'W', 'W', '0', '0'],
  ['0', '0', '0', '0', 'W', '0', '0', '0'],
  ['0', 'W', 'W', 'W', 'W', '0', 'W', 'E'],
];

const START_NODE_ROW = 0;
const START_NODE_COL = 0;
const FINISH_NODE_ROW = 7;
const FINISH_NODE_COL = 7;

export default function PathfindingVisualizer() {
  const [grid, setGrid] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [humanPlaying, setHumanPlaying] = useState(false);
  const [humanFinished, setHumanFinished] = useState(false);
  
  const [humanSteps, setHumanSteps] = useState(0);
  const [algoSteps, setAlgoSteps] = useState(0);
  const [logs, setLogs] = useState([]);

  const playerPosRef = useRef({ r: START_NODE_ROW, c: START_NODE_COL });
  const gridRef = useRef([]);
  const logsEndRef = useRef(null);

  const getInitialGrid = useCallback((useRandom = false) => {
    const newGrid = [];
    for (let row = 0; row < ROWS; row++) {
      const currentRow = [];
      for (let col = 0; col < COLS; col++) {
        const isStart = row === START_NODE_ROW && col === START_NODE_COL;
        const isFinish = row === FINISH_NODE_ROW && col === FINISH_NODE_COL;
        
        let isWall = false;
        if (useRandom) {
          if (!isStart && !isFinish) isWall = Math.random() < 0.25;
        } else {
          isWall = MAZE_MAP[row][col] === 'W';
        }

        currentRow.push({
          col,
          row,
          isStart,
          isFinish,
          isWall,
          isPlayer: isStart && humanPlaying,
          isHumanPath: false,
          gDistance: Infinity,
          hDistance: Infinity,
          fDistance: Infinity,
          isVisited: false,
          isPath: false,
          previousNode: null,
        });
      }
      newGrid.push(currentRow);
    }
    return newGrid;
  }, [humanPlaying]);

  useEffect(() => {
    const initialGrid = getInitialGrid();
    gridRef.current = initialGrid;
    setGrid(initialGrid);
  }, [getInitialGrid]);

  useEffect(() => {
    // Auto scroll logs
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  const addLog = (msg) => {
    setLogs((prev) => [...prev, msg]);
  };

  const movePlayer = useCallback((dr, dc) => {
    if (!humanPlaying || humanFinished || isRunning) return;

    const { r, c } = playerPosRef.current;
    const nr = r + dr;
    const nc = c + dc;

    if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return;

    const currentGrid = [...gridRef.current.map(row => [...row])];
    if (currentGrid[nr][nc].isWall) return;

    currentGrid[r][c].isPlayer = false;
    currentGrid[r][c].isHumanPath = true;

    currentGrid[nr][nc].isPlayer = true;
    playerPosRef.current = { r: nr, c: nc };
    
    setHumanSteps(s => {
      const newSteps = s + 1;
      addLog(`Human stepped to (${nr}, ${nc}). Total: ${newSteps}`);
      return newSteps;
    });

    gridRef.current = currentGrid;
    setGrid(currentGrid);
    
    if (nr === FINISH_NODE_ROW && nc === FINISH_NODE_COL) {
      setHumanFinished(true);
      setHumanPlaying(false);
      addLog(`HUMAN REACHED DESTINATION!`);
    }
  }, [humanPlaying, humanFinished, isRunning]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      switch (e.key) {
        case 'ArrowUp':
        case 'w': movePlayer(-1, 0); break;
        case 'ArrowDown':
        case 's': movePlayer(1, 0); break;
        case 'ArrowLeft':
        case 'a': movePlayer(0, -1); break;
        case 'ArrowRight':
        case 'd': movePlayer(0, 1); break;
        default: break;
      }
    };
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer]);

  const startHumanPlay = () => {
    if (isRunning) return;
    setHumanPlaying(true);
    setHumanFinished(false);
    setHumanSteps(0);
    setAlgoSteps(0);
    setLogs(["Started Human Play Mode. Use WASD or Arrows."]);
    playerPosRef.current = { r: START_NODE_ROW, c: START_NODE_COL };
    
    // Maintain current walls, just reset paths
    const currentGrid = [...gridRef.current.map(row => [...row])];
    for(let r=0; r<ROWS; r++){
      for(let c=0; c<COLS; c++){
        currentGrid[r][c].isPlayer = (r===START_NODE_ROW && c===START_NODE_COL);
        currentGrid[r][c].isHumanPath = false;
        currentGrid[r][c].isVisited = false;
        currentGrid[r][c].isPath = false;
      }
    }
    clearDomClasses();
    
    gridRef.current = currentGrid;
    setGrid(currentGrid);
  };

  const solveAlgo = (algoName) => {
    if (isRunning) return;
    setIsRunning(true);
    setHumanPlaying(false);
    setLogs([`Searching optimally using ${algoName}...`]);
    setAlgoSteps(0);

    const currentGrid = [...gridRef.current.map(row => [...row])];
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        currentGrid[row][col].isVisited = false;
        currentGrid[row][col].isPath = false;
        currentGrid[row][col].isPlayer = false;
        currentGrid[row][col].isHumanPath = false;
        currentGrid[row][col].gDistance = Infinity;
        currentGrid[row][col].hDistance = Infinity;
        currentGrid[row][col].fDistance = Infinity;
        currentGrid[row][col].previousNode = null;
      }
    }

    const startNode = currentGrid[START_NODE_ROW][START_NODE_COL];
    const finishNode = currentGrid[FINISH_NODE_ROW][FINISH_NODE_COL];
    
    let visitedNodesInOrder = [];
    if (algoName === 'A*') {
      visitedNodesInOrder = aStar(currentGrid, startNode, finishNode);
    } else {
      visitedNodesInOrder = bfs(currentGrid, startNode, finishNode);
    }
    
    const nodesInShortestPathOrder = getNodesInShortestPathOrder(finishNode);
    gridRef.current = currentGrid;
    setGrid([...currentGrid]);

    if (!nodesInShortestPathOrder.includes(startNode) && nodesInShortestPathOrder.length > 0) {
      animateAlgo(visitedNodesInOrder, nodesInShortestPathOrder, algoName);
    } else if (nodesInShortestPathOrder.length === 0) {
      addLog(`[${algoName}] No path exists!`);
      setIsRunning(false);
    } else {
      animateAlgo(visitedNodesInOrder, nodesInShortestPathOrder, algoName);
    }
  };

  const clearDomClasses = () => {
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const nodeElements = document.getElementById(`node-${row}-${col}`);
        if (nodeElements) {
          const node = gridRef.current[row][col];
          let extraClass = '';
          if (node.isFinish) extraClass = 'node-finish';
          else if (node.isStart) extraClass = 'node-start';
          else if (node.isWall) extraClass = 'node-wall';
          
          nodeElements.className = `node w-[40px] h-[40px] sm:w-[60px] sm:h-[60px] border border-[rgba(69,162,158,0.2)] inline-block select-none ${extraClass}`;
        }
      }
    }
  };

  const resetBoard = (random = false) => {
    if (isRunning) return;
    setHumanPlaying(false);
    setHumanFinished(false);
    setHumanSteps(0);
    setAlgoSteps(0);
    setLogs([random ? "Generated Random Maze" : "Resetting to Fixed Maze"]);
    
    const cleanGrid = getInitialGrid(random);
    gridRef.current = cleanGrid;
    setGrid(cleanGrid);
    setTimeout(clearDomClasses, 10);
  };

  const animateAlgo = (visitedNodesInOrder, nodesInShortestPathOrder, algoName) => {
    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
      if (i === visitedNodesInOrder.length) {
        setTimeout(() => {
          animateShortestPath(nodesInShortestPathOrder, algoName);
        }, 50 * i);
        return;
      }
      setTimeout(() => {
        const node = visitedNodesInOrder[i];
        
        let statStr = algoName === 'A*' 
          ? `[f:${node.fDistance===Infinity?'∞':node.fDistance}, h:${node.hDistance===Infinity?'∞':node.hDistance}]` 
          : ``;
          
        addLog(`[${algoName}] Explored Node (${node.row}, ${node.col}) ${statStr}`);
        
        if (!node.isStart && !node.isFinish) {
          document.getElementById(`node-${node.row}-${node.col}`).className =
            'node w-[40px] h-[40px] sm:w-[60px] sm:h-[60px] border border-[rgba(69,162,158,0.2)] inline-block select-none node-visited opacity-60';
        }
      }, 50 * i);
    }
  };

  const animateShortestPath = (nodesInShortestPathOrder, algoName) => {
    addLog(`[${algoName}] Finalizing shortest path trace...`);
    for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
      setTimeout(() => {
        const node = nodesInShortestPathOrder[i];
        if (!node.isStart && !node.isFinish) {
          document.getElementById(`node-${node.row}-${node.col}`).className =
            'node w-[40px] h-[40px] sm:w-[60px] sm:h-[60px] border border-[rgba(69,162,158,0.2)] inline-block select-none node-path opacity-80';
        }
        if (i === nodesInShortestPathOrder.length - 1) {
          setAlgoSteps(nodesInShortestPathOrder.length - 1);
          addLog(`[${algoName}] finished! Total optimal steps: ${nodesInShortestPathOrder.length - 1}`);
          setIsRunning(false);
        }
      }, 50 * i);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 mt-10 w-full max-w-6xl mx-auto items-start justify-center px-4">
      
      {/* Left Area: Controls & Grid */}
      <div className="flex flex-col items-center flex-1 w-full max-w-2xl">
        <div className="flex flex-wrap justify-center gap-4 mb-6 text-sm font-bold glass-panel p-4">
          <button
            onClick={startHumanPlay}
            disabled={isRunning}
            className="px-4 py-2 bg-transparent border-2 border-[var(--color-neon-green)] text-[var(--color-neon-green)] rounded hover:bg-[var(--color-neon-green)] hover:text-[#0b0c10] transition-colors shadow-[inset_0_0_10px_rgba(57,255,20,0.2)] disabled:opacity-50"
          >
            Play Human
          </button>
          <button
            onClick={() => solveAlgo('A*')}
            disabled={isRunning || humanPlaying}
            className="px-4 py-2 bg-transparent border-2 border-[var(--color-neon-blue)] text-[var(--color-neon-blue)] rounded hover:bg-[var(--color-neon-blue)] hover:text-[#0b0c10] transition-colors shadow-[inset_0_0_10px_rgba(10,226,255,0.2)] disabled:opacity-50"
          >
            Solve A*
          </button>
          <button
             onClick={() => solveAlgo('BFS')}
             disabled={isRunning || humanPlaying}
             className="px-4 py-2 bg-transparent border-2 border-[var(--color-neon-purple)] text-[var(--color-neon-purple)] rounded hover:bg-[var(--color-neon-purple)] hover:text-[#0b0c10] transition-colors shadow-[inset_0_0_10px_rgba(181,55,242,0.2)] disabled:opacity-50"
          >
            Solve BFS
          </button>
          <button
            onClick={() => resetBoard(true)}
            disabled={isRunning}
            className="px-4 py-2 bg-transparent border-2 border-[var(--color-neon-yellow)] text-[var(--color-neon-yellow)] rounded hover:bg-[var(--color-neon-yellow)] hover:text-[#0b0c10] transition-colors shadow-[inset_0_0_10px_rgba(253,245,0,0.2)] disabled:opacity-50"
          >
            Rand Maze
          </button>
          <button
            onClick={() => resetBoard(false)}
            disabled={isRunning}
            className="px-4 py-2 bg-transparent border-2 border-[var(--color-neon-pink)] text-[var(--color-neon-pink)] rounded hover:bg-[var(--color-neon-pink)] hover:text-[#0b0c10] transition-colors shadow-[inset_0_0_10px_rgba(255,0,255,0.2)] disabled:opacity-50"
          >
            Fixed Maze
          </button>
        </div>

        <div className="flex gap-10 mb-4 font-mono text-lg font-bold">
          <div className="text-[var(--color-neon-green)] drop-shadow-[0_0_5px_var(--color-neon-green)]">Human: {humanSteps}</div>
          <div className="text-[var(--color-neon-yellow)] drop-shadow-[0_0_5px_var(--color-neon-yellow)]">Algo: {algoSteps}</div>
        </div>

        <div className="grid-container border border-[var(--color-neon-blue)] shadow-[0_0_20px_rgba(10,226,255,0.3)] p-2 bg-[var(--color-dark-panel)] rounded-lg">
          {grid.map((row, rowIdx) => {
            return (
              <div key={rowIdx} className="flex">
                {row.map((node, nodeIdx) => {
                  const { row, col, isFinish, isStart, isWall, isPlayer, isHumanPath, isPath, isVisited } = node;
                  return (
                    <Node
                      key={nodeIdx}
                      col={col}
                      isFinish={isFinish}
                      isStart={isStart}
                      isWall={isWall}
                      isPlayer={isPlayer}
                      isHumanPath={isHumanPath}
                      isPath={isPath}
                      isVisited={isVisited}
                      row={row}
                    ></Node>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Area: Terminal Logs Panel */}
      <div className="glass-panel w-full lg:w-80 h-[480px] flex flex-col p-4 font-mono text-xs">
        <h2 className="text-[var(--color-neon-pink)] font-black text-lg mb-2 uppercase border-b border-[var(--color-neon-pink)] pb-2 flex items-center justify-between">
          <span>System Logs</span>
          <span className="animate-pulse shadow-[0_0_5px_#ff00ff] bg-[#ff00ff] w-2 h-2 rounded-full inline-block"></span>
        </h2>
        <div className="flex-1 overflow-y-auto space-y-1 pr-2 text-[var(--foreground)] opacity-90 tracking-wider">
          {logs.length === 0 && <div className="opacity-50 text-center mt-10">[ AWAITING INSTRUCTIONS ]</div>}
          {logs.map((log, i) => (
            <div key={i} className={`${log.includes('finished') || log.includes('REACHED') ? 'text-[var(--color-neon-yellow)] font-bold' : ''}`}>
              <span className="opacity-50 mr-2">{i.toString().padStart(3, '0')}</span> {log}
            </div>
          ))}
          <div ref={logsEndRef} />
        </div>
      </div>
      
    </div>
  );
}
