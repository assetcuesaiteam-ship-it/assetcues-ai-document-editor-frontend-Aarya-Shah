import { useCallback, useEffect, useState } from 'react';

interface PanelState {
  leftWidth: number;
  rightWidth: number;
  leftCollapsed: boolean;
  rightCollapsed: boolean;
  toggleLeft: () => void;
  toggleRight: () => void;
  startDragLeft: () => void;
  startDragRight: () => void;
}

/**
 * Manages resizable & collapsible desktop panels (default: 20% / 50% / 30%).
 */
export function useResizablePanels(): PanelState {
  const [leftWidth, setLeftWidth] = useState<number>(20);
  const [rightWidth, setRightWidth] = useState<number>(30);
  const [leftCollapsed, setLeftCollapsed] = useState<boolean>(false);
  const [rightCollapsed, setRightCollapsed] = useState<boolean>(false);
  const [dragging, setDragging] = useState<'left' | 'right' | null>(null);

  useEffect(() => {
    if (!dragging) return;

    const handleMove = (e: MouseEvent) => {
      const vw = window.innerWidth;
      if (dragging === 'left') {
        const next = Math.min(34, Math.max(15, (e.clientX / vw) * 100));
        setLeftWidth(Number(next.toFixed(1)));
      } else if (dragging === 'right') {
        const next = Math.min(42, Math.max(22, ((vw - e.clientX) / vw) * 100));
        setRightWidth(Number(next.toFixed(1)));
      }
    };

    const handleUp = () => setDragging(null);

    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);

    return () => {
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [dragging]);

  const toggleLeft = useCallback(() => setLeftCollapsed((v) => !v), []);
  const toggleRight = useCallback(() => setRightCollapsed((v) => !v), []);
  const startDragLeft = useCallback(() => setDragging('left'), []);
  const startDragRight = useCallback(() => setDragging('right'), []);

  return {
    leftWidth,
    rightWidth,
    leftCollapsed,
    rightCollapsed,
    toggleLeft,
    toggleRight,
    startDragLeft,
    startDragRight,
  };
}
