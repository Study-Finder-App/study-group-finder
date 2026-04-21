import React, { useState, useRef } from 'react';
import { Stage, Layer, Rect, Circle, Line } from 'react-konva';
import type { WhiteboardShape } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface WhiteboardProps {
  shapes: WhiteboardShape[];
  onShapesChange: (shapes: WhiteboardShape[]) => void;
}

export const Whiteboard: React.FC<WhiteboardProps> = ({ shapes, onShapesChange }) => {
  const [tool, setTool] = useState<'rect' | 'circle' | 'line'>('line');
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentShape, setCurrentShape] = useState<WhiteboardShape | null>(null);
  const stageRef = useRef<any>(null);

  const handleMouseDown = (e: any) => {
    setIsDrawing(true);
    const pos = e.target.getStage().getPointerPosition();
    const newShape: WhiteboardShape = {
      id: uuidv4(),
      type: tool,
      x: pos.x,
      y: pos.y,
      stroke: '#000000',
      strokeWidth: 2,
      ...(tool === 'rect' ? { width: 0, height: 0 } : {}),
      ...(tool === 'circle' ? { radius: 0 } : {}),
      ...(tool === 'line' ? { points: [pos.x, pos.y] } : {}),
    };
    setCurrentShape(newShape);
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing || !currentShape) return;
    const pos = e.target.getStage().getPointerPosition();

    if (tool === 'rect') {
      setCurrentShape({
        ...currentShape,
        width: pos.x - currentShape.x,
        height: pos.y - currentShape.y,
      });
    } else if (tool === 'circle') {
      const dist = Math.sqrt(Math.pow(pos.x - currentShape.x, 2) + Math.pow(pos.y - currentShape.y, 2));
      setCurrentShape({
        ...currentShape,
        radius: dist,
      });
    } else if (tool === 'line') {
      setCurrentShape({
        ...currentShape,
        points: currentShape.points?.concat([pos.x, pos.y]),
      });
    }
  };

  const handleMouseUp = () => {
    if (!currentShape) return;
    setIsDrawing(false);
    onShapesChange([...shapes, currentShape]);
    setCurrentShape(null);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl overflow-hidden shadow-sm border border-black/5">
      <div className="p-2 border-bottom border-black/5 flex gap-2 bg-stone-50">
        <button 
          onClick={() => setTool('line')}
          className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${tool === 'line' ? 'bg-stone-900 text-white' : 'hover:bg-stone-200'}`}
        >
          Pencil
        </button>
        <button 
          onClick={() => setTool('rect')}
          className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${tool === 'rect' ? 'bg-stone-900 text-white' : 'hover:bg-stone-200'}`}
        >
          Rectangle
        </button>
        <button 
          onClick={() => setTool('circle')}
          className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${tool === 'circle' ? 'bg-stone-900 text-white' : 'hover:bg-stone-200'}`}
        >
          Circle
        </button>
        <button 
          onClick={() => onShapesChange([])}
          className="px-3 py-1 rounded-md text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 ml-auto"
        >
          Clear
        </button>
      </div>
      <div className="flex-1 bg-stone-100 relative cursor-crosshair overflow-hidden">
        <Stage
          width={800}
          height={600}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          ref={stageRef}
          className="absolute inset-0"
        >
          <Layer>
            {shapes.map((shape) => {
              if (shape.type === 'rect') return <Rect key={shape.id} {...shape} />;
              if (shape.type === 'circle') return <Circle key={shape.id} {...shape} />;
              if (shape.type === 'line') return <Line key={shape.id} {...shape} points={shape.points} stroke={shape.stroke} strokeWidth={shape.strokeWidth} tension={0.5} lineCap="round" />;
              return null;
            })}
            {currentShape && (
              <>
                {currentShape.type === 'rect' && <Rect {...currentShape} />}
                {currentShape.type === 'circle' && <Circle {...currentShape} />}
                {currentShape.type === 'line' && <Line {...currentShape} points={currentShape.points} stroke={currentShape.stroke} strokeWidth={currentShape.strokeWidth} tension={0.5} lineCap="round" />}
              </>
            )}
          </Layer>
        </Stage>
      </div>
    </div>
  );
};
