import { useEffect, useRef, useState, useCallback } from 'react';
import IconButton from '../molecules/IconButton';

interface Point {
  x: number;
  y: number;
}

interface DrawingData {
  id: string;
  points: Point[];
  color: string;
  lineWidth: number;
  participantId: string;
  timestamp: number;
}

interface AnnotationCanvasProps {
  width: number;
  height: number;
  participantId: string;
  onDrawingData: (data: DrawingData) => void;
  remoteDrawings: DrawingData[];
}

function AnnotationCanvas({
  width,
  height,
  participantId,
  onDrawingData,
  remoteDrawings,
}: AnnotationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<Point[]>([]);
  const [currentDrawingId, setCurrentDrawingId] = useState<string>('');
  const [drawingColor, setDrawingColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(3);

  // Undo 기능을 위한 로컬 드로잉 히스토리
  const [localDrawings, setLocalDrawings] = useState<DrawingData[]>([]);
  const [undoHistory, setUndoHistory] = useState<string[]>([]);
  const [hiddenDrawings, setHiddenDrawings] = useState<Set<string>>(new Set());

  // Canvas 초기화 및 모든 드로잉 렌더링
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Canvas 크기 설정
    canvas.width = width;
    canvas.height = height;

    // Canvas 초기화
    ctx.clearRect(0, 0, width, height);

    // 숨겨지지 않은 드로잉들만 렌더링
    const visibleRemoteDrawings = remoteDrawings.filter(
      (drawing) => !hiddenDrawings.has(drawing.id),
    );
    const allDrawings = [...visibleRemoteDrawings, ...localDrawings];

    // 모든 드로잉 렌더링
    allDrawings.forEach((drawing) => {
      if (drawing.points.length > 1) {
        ctx.strokeStyle = drawing.color;
        ctx.lineWidth = drawing.lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        ctx.moveTo(drawing.points[0].x, drawing.points[0].y);

        for (let i = 1; i < drawing.points.length; i++) {
          ctx.lineTo(drawing.points[i].x, drawing.points[i].y);
        }

        ctx.stroke();
      }
    });
  }, [width, height, remoteDrawings, localDrawings, hiddenDrawings]);

  const getRelativePosition = useCallback((e: React.MouseEvent | React.TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX, clientY;
    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    } else {
      return { x: 0, y: 0 };
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }, []);

  const startDrawing = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      const point = getRelativePosition(e);
      const drawingId = `${participantId}-${Date.now()}`;

      setIsDrawing(true);
      setCurrentDrawingId(drawingId);
      setCurrentPath([point]);

      // 즉시 첫 번째 점 전송
      const initialData: DrawingData = {
        id: drawingId,
        points: [point],
        color: drawingColor,
        lineWidth: lineWidth,
        participantId: participantId,
        timestamp: Date.now(),
      };
      onDrawingData(initialData);
    },
    [getRelativePosition, participantId, drawingColor, lineWidth, onDrawingData],
  );

  const draw = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!isDrawing) return;
      e.preventDefault();

      const point = getRelativePosition(e);
      const newPath = [...currentPath, point];
      setCurrentPath(newPath);

      // 실시간으로 점 전송
      const drawingData: DrawingData = {
        id: currentDrawingId,
        points: newPath,
        color: drawingColor,
        lineWidth: lineWidth,
        participantId: participantId,
        timestamp: Date.now(),
      };
      onDrawingData(drawingData);
    },
    [
      isDrawing,
      getRelativePosition,
      currentPath,
      currentDrawingId,
      drawingColor,
      lineWidth,
      participantId,
      onDrawingData,
    ],
  );

  const stopDrawing = useCallback(() => {
    if (isDrawing && currentPath.length > 0 && currentDrawingId) {
      // 완성된 드로잉을 undo 히스토리에 추가 (ID만 저장)
      setUndoHistory((prev) => [...prev, currentDrawingId]);
    }

    setIsDrawing(false);
    setCurrentPath([]);
    setCurrentDrawingId('');
  }, [isDrawing, currentPath, currentDrawingId]);

  // Undo 기능
  const handleUndo = useCallback(() => {
    if (undoHistory.length === 0) return;

    const lastDrawingId = undoHistory[undoHistory.length - 1];

    // 해당 드로잉을 숨김 처리
    setHiddenDrawings((prev) => new Set([...prev, lastDrawingId]));
    setUndoHistory((prev) => prev.slice(0, -1));

    // 서버에 undo 이벤트 전송
    const undoData: DrawingData = {
      id: `undo-${lastDrawingId}-${Date.now()}`,
      points: [],
      color: 'undo',
      lineWidth: 0,
      participantId: participantId,
      timestamp: Date.now(),
    };
    onDrawingData(undoData);
  }, [undoHistory, participantId, onDrawingData]);

  const clearCanvas = useCallback(() => {
    // 모든 히스토리 초기화
    setLocalDrawings([]);
    setUndoHistory([]);
    setHiddenDrawings(new Set());

    // 클리어 이벤트 전송
    const clearData: DrawingData = {
      id: `clear-${Date.now()}`,
      points: [],
      color: 'clear',
      lineWidth: 0,
      participantId: participantId,
      timestamp: Date.now(),
    };
    onDrawingData(clearData);
  }, [participantId, onDrawingData]);

  return (
    <div className="relative w-full h-full">
      {/* 도구 모음 */}
      <div className="absolute bottom-4 left-4 bg-tertiary px-4 py-3 rounded-md z-20 flex gap-4 items-center">
        {/* 색상 선택 */}
        <div className="relative group">
          {/* 숨겨진 color input을 하단에 배치 */}
          <input
            type="color"
            value={drawingColor}
            onChange={(e) => setDrawingColor(e.target.value)}
            className="absolute bottom-full mb-2 opacity-0 pointer-events-none"
            id="color-picker"
          />
          <div
            className="w-8 h-8 rounded-full cursor-pointer transition-all duration-200 group-hover:scale-105"
            style={{ backgroundColor: drawingColor }}
            onClick={() => {
              const colorInput = document.getElementById('color-picker') as HTMLInputElement;
              if (colorInput) {
                colorInput.click();
              }
            }}
          />
        </div>

        {/* 선 두께 선택 */}
        <div className="flex flex-row gap-3">
          <div className="flex flex-row items-center gap-3">
            {/* 커스텀 슬라이더 */}
            <div className="relative w-20 h-2 rounded-full overflow-hidden">
              <div
                className="absolute left-0 top-0 h-full bg-primary rounded-full transition-all duration-200"
                style={{ width: `${(lineWidth / 10) * 100}%` }}
              />
              <input
                type="range"
                min="1"
                max="10"
                value={lineWidth}
                onChange={(e) => setLineWidth(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer bg-transparent"
              />
              <div
                className="absolute top-1/2 w-4 h-4 bg-secondary rounded-full shadow-lg transform -translate-y-1/2 transition-all duration-200 hover:scale-110 hover:shadow-xl cursor-pointer z-10"
                style={{ left: `calc(${(lineWidth / 10) * 100}% - 8px)` }}
              />
            </div>
            <div className="flex items-center justify-center w-6 h-6 bg-white rounded-full">
              <span className="text-xs font-semibold text-gray-600">{lineWidth}</span>
            </div>
          </div>
        </div>

        {/* 되돌리기 버튼 */}
        <IconButton
          iconName="ArrowUturnLeftIcon"
          buttonVariant={undoHistory.length === 0 ? 'default' : 'filled'}
          buttonSize="sm"
          iconWeight="normal"
          onClick={handleUndo}
          disabled={undoHistory.length === 0}
          className={`w-7 h-7 ${undoHistory.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="되돌리기"
        />

        {/* 전체 지우기 버튼 */}
        <IconButton
          iconName="TrashIcon"
          buttonVariant="filled"
          buttonSize="sm"
          iconWeight="normal"
          onClick={clearCanvas}
          className="w-7 h-7"
          title="전체 지우기"
        />
      </div>

      {/* 드로잉 캔버스 */}
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full cursor-crosshair touch-none"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />
    </div>
  );
}

export default AnnotationCanvas;
