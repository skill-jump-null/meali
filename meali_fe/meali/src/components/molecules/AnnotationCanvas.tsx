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
  myDrawings: DrawingData[]; // 내가 그린 드로잉들만
}

function AnnotationCanvas({
  width,
  height,
  participantId,
  onDrawingData,
  remoteDrawings,
  myDrawings, // 내가 그린 드로잉들만
}: AnnotationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<Point[]>([]);
  const [currentDrawingId, setCurrentDrawingId] = useState<string>('');
  const [drawingColor, setDrawingColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(3);

  // 내가 그린 드로잉 히스토리 (시간순 정렬) - 되돌리기 권한이 있는 것만
  const [myDrawingHistory, setMyDrawingHistory] = useState<string[]>([]);

  // 내가 그린 드로잉이 업데이트될 때 히스토리 재구성
  useEffect(() => {
    const sortedMyDrawings = myDrawings
      .filter((drawing) => drawing.points.length > 0) // 완성된 드로잉만
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((drawing) => drawing.id);

    setMyDrawingHistory(sortedMyDrawings);
  }, [myDrawings]);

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

    // 모든 드로잉 렌더링 (useRealtimeAnnotation에서 이미 필터링됨)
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

  // Undo 기능 - 내가 그린 드로잉 중 가장 최근 것을 되돌림
  const handleUndo = useCallback(() => {
    if (myDrawingHistory.length === 0) return;

    const lastMyDrawingId = myDrawingHistory[myDrawingHistory.length - 1];

    // 서버에 undo 이벤트 전송 (모든 참가자에게 실시간 반영)
    const undoData: DrawingData = {
      id: `undo-${lastMyDrawingId}-${Date.now()}`,
      points: [],
      color: 'undo',
      lineWidth: 0,
      participantId: participantId,
      timestamp: Date.now(),
    };
    onDrawingData(undoData);
  }, [myDrawingHistory, participantId, onDrawingData]);

  // 내 그림만 지우기
  const clearMyDrawings = useCallback(() => {
    console.log('🗑️ 쓰레기통 버튼 클릭됨!');
    console.log('myDrawingHistory:', myDrawingHistory);

    if (myDrawingHistory.length === 0) {
      console.log('❌ 내가 그린 그림이 없음');
      return;
    }

    console.log('✅ clear-my 이벤트 전송 중...');
    // 내 그림만 지우는 특별한 이벤트 전송
    const clearMyData: DrawingData = {
      id: `clear-my-${participantId}-${Date.now()}`,
      points: [],
      color: 'clear-my',
      lineWidth: 0,
      participantId: participantId,
      timestamp: Date.now(),
    };
    console.log('전송할 데이터:', clearMyData);
    onDrawingData(clearMyData);
  }, [myDrawingHistory, participantId, onDrawingData]);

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

        {/* 되돌리기 버튼 - 내가 그린 것만 되돌리기 가능 */}
        <IconButton
          iconName="ArrowUturnLeftIcon"
          buttonVariant={myDrawingHistory.length === 0 ? 'default' : 'filled'}
          buttonSize="sm"
          iconWeight="normal"
          onClick={handleUndo}
          disabled={myDrawingHistory.length === 0}
          className={`w-7 h-7 ${myDrawingHistory.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="내 그림 되돌리기"
        />

        {/* 내 그림만 전체 지우기 버튼 */}
        <IconButton
          iconName="TrashIcon"
          buttonVariant={myDrawingHistory.length === 0 ? 'default' : 'filled'}
          buttonSize="sm"
          iconWeight="normal"
          onClick={clearMyDrawings}
          disabled={myDrawingHistory.length === 0}
          className={`w-7 h-7 ${myDrawingHistory.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="내 그림만 전체 지우기"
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
