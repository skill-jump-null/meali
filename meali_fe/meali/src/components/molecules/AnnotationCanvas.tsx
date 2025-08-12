import { useEffect, useRef, useState, useCallback } from 'react';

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
  const [drawingColor, setDrawingColor] = useState('#ff0000');
  const [lineWidth, setLineWidth] = useState(3);

  // Canvas 초기화 및 리모트 드로잉 렌더링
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

    // 리모트 드로잉 렌더링
    remoteDrawings.forEach((drawing) => {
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
  }, [width, height, remoteDrawings]);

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
    setIsDrawing(false);
    setCurrentPath([]);
    setCurrentDrawingId('');
  }, []);

  const clearCanvas = useCallback(() => {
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
      <div className="absolute top-2.5 right-2.5 bg-white/90 p-2.5 rounded-lg z-20 flex gap-2.5 items-center shadow-lg">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold">색상:</label>
          <input
            type="color"
            value={drawingColor}
            onChange={(e) => setDrawingColor(e.target.value)}
            className="w-10 h-7 border-none rounded cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold">두께:</label>
          <input
            type="range"
            min="1"
            max="10"
            value={lineWidth}
            onChange={(e) => setLineWidth(Number(e.target.value))}
            className="w-15"
          />
          <span className="text-xs text-center">{lineWidth}px</span>
        </div>

        <button
          onClick={clearCanvas}
          className="px-3 py-2 bg-red-500 text-white border-none rounded cursor-pointer text-xs font-bold hover:bg-red-600 transition-colors"
        >
          지우기
        </button>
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
