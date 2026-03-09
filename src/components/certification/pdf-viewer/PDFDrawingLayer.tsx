// PDFDrawingLayer Component
// Handles click-drag to draw new issue regions

import { useState, useRef, useCallback } from "react";
import { BoundingBox } from "@/types/review";

interface PDFDrawingLayerProps {
  isActive: boolean;
  onDrawComplete: (boundingBox: BoundingBox) => void;
}

const PDFDrawingLayer = ({ isActive, onDrawComplete }: PDFDrawingLayerProps) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [currentPoint, setCurrentPoint] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const getPercentageCoords = useCallback((e: React.MouseEvent) => {
    if (!containerRef.current) return { x: 0, y: 0 };

    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    return {
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    };
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!isActive) return;

    const coords = getPercentageCoords(e);
    setStartPoint(coords);
    setCurrentPoint(coords);
    setIsDrawing(true);
  }, [isActive, getPercentageCoords]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDrawing || !startPoint) return;

    const coords = getPercentageCoords(e);
    setCurrentPoint(coords);
  }, [isDrawing, startPoint, getPercentageCoords]);

  const handleMouseUp = useCallback(() => {
    if (!isDrawing || !startPoint || !currentPoint) {
      setIsDrawing(false);
      setStartPoint(null);
      setCurrentPoint(null);
      return;
    }

    // Calculate bounding box
    const x = Math.min(startPoint.x, currentPoint.x);
    const y = Math.min(startPoint.y, currentPoint.y);
    const width = Math.abs(currentPoint.x - startPoint.x);
    const height = Math.abs(currentPoint.y - startPoint.y);

    // Only create if the rectangle has meaningful size (at least 2% in both dimensions)
    if (width >= 2 && height >= 2) {
      onDrawComplete({ x, y, width, height });
    }

    setIsDrawing(false);
    setStartPoint(null);
    setCurrentPoint(null);
  }, [isDrawing, startPoint, currentPoint, onDrawComplete]);

  // Calculate rectangle for preview
  const getPreviewRect = () => {
    if (!startPoint || !currentPoint) return null;

    const x = Math.min(startPoint.x, currentPoint.x);
    const y = Math.min(startPoint.y, currentPoint.y);
    const width = Math.abs(currentPoint.x - startPoint.x);
    const height = Math.abs(currentPoint.y - startPoint.y);

    return { x, y, width, height };
  };

  const previewRect = getPreviewRect();

  if (!isActive) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 cursor-crosshair"
      style={{ zIndex: 20 }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Drawing preview */}
      {isDrawing && previewRect && (
        <svg className="absolute inset-0 h-full w-full pointer-events-none">
          <rect
            x={`${previewRect.x}%`}
            y={`${previewRect.y}%`}
            width={`${previewRect.width}%`}
            height={`${previewRect.height}%`}
            className="fill-amber-500/30 stroke-amber-500 stroke-2"
            strokeDasharray="4 2"
          />
        </svg>
      )}

      {/* Instructions overlay */}
      {!isDrawing && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/5">
          <div className="rounded-lg bg-background/95 px-4 py-2 shadow-lg">
            <p className="text-sm text-foreground">
              Click and drag to mark an issue region
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PDFDrawingLayer;
