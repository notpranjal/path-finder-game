export default function Node({
  col,
  row,
  isStart,
  isFinish,
  isWall,
  isVisited,
  isPath,
  isPlayer,
  isHumanPath,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
}) {
  let extraClass = '';
  if (isPlayer) extraClass = 'node-player';
  else if (isFinish) extraClass = 'node-finish';
  else if (isStart) extraClass = 'node-start';
  else if (isHumanPath) extraClass = 'node-human-path';
  else if (isPath) extraClass = 'node-path opacity-80';
  else if (isWall) extraClass = 'node-wall';
  else if (isVisited) extraClass = 'node-visited opacity-60';

  const baseClass = `node w-[40px] h-[40px] sm:w-[60px] sm:h-[60px] flex items-center justify-center border border-[rgba(69,162,158,0.2)] inline-block select-none ${extraClass}`;

  return (
    <div
      id={`node-${row}-${col}`}
      className={baseClass}
      onMouseDown={() => onMouseDown && onMouseDown(row, col)}
      onMouseEnter={() => onMouseEnter && onMouseEnter(row, col)}
      onMouseUp={() => onMouseUp && onMouseUp()}
    ></div>
  );
}
