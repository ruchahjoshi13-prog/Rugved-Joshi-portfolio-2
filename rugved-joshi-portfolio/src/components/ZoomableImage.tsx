import React, { useRef, useState } from 'react';
import { ZoomIn, ZoomOut, Move, RefreshCw, Pointer } from 'lucide-react';

interface ZoomableImageProps {
  src: string;
  alt: string;
  isScrollMode?: boolean;
}

export default function ZoomableImage({ src, alt, isScrollMode = false }: ZoomableImageProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  
  const dragStart = useRef({ x: 0, y: 0 });
  const mouseDownPosition = useRef({ x: 0, y: 0 });
  const mouseDownTime = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Mobile pinch-to-zoom tracking refs
  const touchStartDist = useRef<number | null>(null);
  const touchStartScale = useRef<number>(1);

  // Unified zoom toggle function that zooms exactly onto the clicked/tapped coordinate
  const handleTapAtCoords = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;

    if (scale > 1) {
      // Zoom out to original size
      setScale(1);
      setPosition({ x: 0, y: 0 });
    } else {
      // Zoom in to 2.5x centered around tapped spot
      const targetScale = 2.5;
      const rect = container.getBoundingClientRect();
      const clickX = clientX - rect.left;
      const clickY = clientY - rect.top;

      let newX = (rect.width / 2 - clickX) * (targetScale - 1);
      let newY = (rect.height / 2 - clickY) * (targetScale - 1);

      // Boundary constraints to keep the image within view bounds
      const maxBoundX = (targetScale - 1) * rect.width / 2;
      const maxBoundY = (targetScale - 1) * rect.height / 2;

      setScale(targetScale);
      setPosition({
        x: Math.max(-maxBoundX, Math.min(maxBoundX, newX)),
        y: Math.max(-maxBoundY, Math.min(maxBoundY, newY))
      });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    mouseDownPosition.current = { x: e.clientX, y: e.clientY };
    mouseDownTime.current = Date.now();

    if (scale <= 1) return;
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const newX = e.clientX - dragStart.current.x;
    const newY = e.clientY - dragStart.current.y;

    // Limit dragging bounds based on current scale level
    const maxBoundX = (scale - 1) * (containerRef.current?.offsetWidth || 300) / 2;
    const maxBoundY = (scale - 1) * (containerRef.current?.offsetHeight || 200) / 2;

    setPosition({
      x: Math.max(-maxBoundX, Math.min(maxBoundX, newX)),
      y: Math.max(-maxBoundY, Math.min(maxBoundY, newY))
    });
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    setIsDragging(false);

    // Detect if mouse operation was a quick click or a click-drag
    const deltaX = Math.abs(e.clientX - mouseDownPosition.current.x);
    const deltaY = Math.abs(e.clientY - mouseDownPosition.current.y);
    const duration = Date.now() - mouseDownTime.current;

    // If moved less than 6 pixels and mouse held for less than 300ms, register as tap
    if (deltaX < 6 && deltaY < 6 && duration < 300) {
      handleTapAtCoords(e.clientX, e.clientY);
    }
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  // Touch Support for mobile devices
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      // Pinch to zoom initiated with 2 fingers
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      touchStartDist.current = dist;
      touchStartScale.current = scale;
      setIsDragging(false);
      return;
    }

    const touch = e.touches[0];
    if (!touch) return;

    mouseDownPosition.current = { x: touch.clientX, y: touch.clientY };
    mouseDownTime.current = Date.now();

    if (scale <= 1) return;
    setIsDragging(true);
    dragStart.current = { x: touch.clientX - position.x, y: touch.clientY - position.y };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && touchStartDist.current !== null) {
      // Scale dynamic pinch multiplier
      e.preventDefault();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const zoomFactor = dist / touchStartDist.current;
      const nextScale = touchStartScale.current * zoomFactor;
      const boundedScale = Math.max(1, Math.min(5, nextScale));

      setScale(boundedScale);
      if (boundedScale === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return;
    }

    if (!isDragging) return;
    const touch = e.touches[0];
    if (!touch) return;

    // Prevent screen scroll behavior only when dragging/panning zoomed-in images
    if (scale > 1) {
      e.preventDefault();
    }

    const newX = touch.clientX - dragStart.current.x;
    const newY = touch.clientY - dragStart.current.y;

    const maxBoundX = (scale - 1) * (containerRef.current?.offsetWidth || 300) / 2;
    const maxBoundY = (scale - 1) * (containerRef.current?.offsetHeight || 200) / 2;

    setPosition({
      x: Math.max(-maxBoundX, Math.min(maxBoundX, newX)),
      y: Math.max(-maxBoundY, Math.min(maxBoundY, newY))
    });
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      touchStartDist.current = null;
    }
    setIsDragging(false);

    // Only handle quick tap actions for single finger touches (no finger remaining on screen)
    if (e.touches.length > 0) return;

    const touch = e.changedTouches[0];
    if (!touch) return;

    const deltaX = Math.abs(touch.clientX - mouseDownPosition.current.x);
    const deltaY = Math.abs(touch.clientY - mouseDownPosition.current.y);
    const duration = Date.now() - mouseDownTime.current;

    if (deltaX < 6 && deltaY < 6 && duration < 300) {
      handleTapAtCoords(touch.clientX, touch.clientY);
    }
  };

  const handleReset = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleZoomIn = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextScale = Math.min(5, scale + 0.5);
    setScale(nextScale);
    if (nextScale === 1) {
      setPosition({ x: 0, y: 0 });
    }
  };

  const handleZoomOut = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextScale = Math.max(1, scale - 0.5);
    setScale(nextScale);
    if (nextScale === 1) {
      setPosition({ x: 0, y: 0 });
    }
  };

  // Reset scale and position whenever scrolling layout mode changes
  React.useEffect(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, [isScrollMode]);

  // Attach a persistent wheel event handler to enable natural trackpad scrolling and mouse-wheel movement/zoom
  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheelNative = (e: WheelEvent) => {
      // Pinch zoom (Ctrl/Meta key during mouse movement)
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const zoomFactor = 1.05;
        const nextScale = e.deltaY < 0 ? scale * zoomFactor : scale / zoomFactor;
        const boundedScale = Math.max(1, Math.min(5, nextScale));
        
        setScale(boundedScale);
        if (boundedScale === 1) {
          setPosition({ x: 0, y: 0 });
        }
        return;
      }

      // Scrolling translates directly to intuitive image navigation (panning) when zoomed
      if (scale > 1) {
        e.preventDefault();
        const scrollSpeed = 0.95;
        const newX = position.x - e.deltaX * scrollSpeed;
        const newY = position.y - e.deltaY * scrollSpeed;

        const maxBoundX = (scale - 1) * container.offsetWidth / 2;
        const maxBoundY = (scale - 1) * container.offsetHeight / 2;

        setPosition({
          x: Math.max(-maxBoundX, Math.min(maxBoundX, newX)),
          y: Math.max(-maxBoundY, Math.min(maxBoundY, newY))
        });
      } else {
        // When scale is 1, do NOT preventDefault to allow the user to naturally scroll the entire page/modal with mouse wheel or trackpad Gestures
      }
    };

    container.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheelNative);
    };
  }, [scale, position]);

  return (
    <div
      ref={containerRef}
      className="relative max-w-full h-auto overflow-hidden select-none rounded-2xl border border-slate-900 bg-[#060a16] shadow-2xl flex items-center justify-center p-1"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in' }}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
          transition: isDragging ? 'none' : 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className={`${isScrollMode ? 'max-w-[95vw] md:max-w-4xl max-h-none' : 'max-w-[95vw] max-h-[70vh] md:max-h-[75vh]'} w-auto h-auto object-contain pointer-events-none select-none transition-shadow`}
      />

      {/* Decorative subtle dark gradient at bottom */}
      {scale === 1 && (
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none transition-opacity duration-300" />
      )}

      {/* Control Action Buttons & Dynamic Badge UI */}
      <div 
        className="absolute top-3 right-3 z-20 flex items-center gap-2 pointer-events-auto"
        onMouseDown={(e) => e.stopPropagation()}
        onMouseUp={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1 bg-slate-950/90 hover:bg-slate-950 border border-slate-800/80 p-1 rounded-xl shadow-xl backdrop-blur-md">
          {/* Zoom Out Button */}
          <button
            onClick={handleZoomOut}
            disabled={scale <= 1}
            title="Zoom Out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all disabled:opacity-30 disabled:text-slate-650 cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          {/* Reset button */}
          {scale > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleReset();
              }}
              title="Reset Zoom"
              className="p-1.5 rounded-lg text-emerald-450 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Zoom In Button */}
          <button
            onClick={handleZoomIn}
            disabled={scale >= 5}
            title="Zoom In"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all disabled:opacity-30 disabled:text-slate-650 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Informational Status Badge */}
        <div className="hidden sm:flex px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-slate-800/80 text-[10px] font-mono items-center gap-1.5 shadow-xl backdrop-blur-md text-slate-200">
          {scale > 1 ? (
            <>
              <Move className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>Scroll or drag image to read all details</span>
            </>
          ) : (
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping mr-0.5" />
              <span>Click or scroll up to zoom</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
