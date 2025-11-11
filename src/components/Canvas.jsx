import React, { useRef, useEffect, useState, useCallback } from 'react';
import { renderEffects } from '../utils/effects';
import { drawGrid, drawTestPattern } from '../utils/rendering';
import { backgroundEffects } from '../utils/backgroundEffects';

function Canvas({
  surfaces,
  setSurfaces,
  selectedId,
  setSelectedId,
  mode,
  showGrid,
  gridSize,
  snapToGrid,
  testPattern,
  isPlaying,
  speed,
  backgroundColor,
  backgroundEffect,
  backgroundSpeed,
  canvasWidth,
  canvasHeight,
  addSurface,
  updateSurface,
  pushHistory
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  
  // Drawing state
  const [drawingPoints, setDrawingPoints] = useState([]);
  const [tempPoint, setTempPoint] = useState(null);
  
  // Warp mode state
  const [draggedPoint, setDraggedPoint] = useState(null);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  
  // Move/resize state
  const [isDraggingSurface, setIsDraggingSurface] = useState(false);
  const [dragStartPos, setDragStartPos] = useState(null);
  const [draggedSurfaceId, setDraggedSurfaceId] = useState(null);
  const [resizeHandle, setResizeHandle] = useState(null);
  const [hoveredHandle, setHoveredHandle] = useState(null);

  // Animation
  const animationRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  // Get canvas coordinates from mouse event
  const getCanvasCoords = useCallback((e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    let x = (e.clientX - rect.left) / scale;
    let y = (e.clientY - rect.top) / scale;
    
    // Snap to grid if enabled
    if (snapToGrid && e.shiftKey) {
      x = Math.round(x / gridSize) * gridSize;
      y = Math.round(y / gridSize) * gridSize;
    }
    
    return { x, y };
  }, [scale, snapToGrid, gridSize]);

  // Point in polygon test
  const pointInPolygon = useCallback((point, polygon) => {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].x, yi = polygon[i].y;
      const xj = polygon[j].x, yj = polygon[j].y;
      
      const intersect = ((yi > point.y) !== (yj > point.y))
        && (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }, []);

  // Find nearest control point
  const findNearestPoint = useCallback((pos, threshold = 15) => {
    const selectedSurface = surfaces.find(s => s.id === selectedId);
    if (!selectedSurface) return null;
    
    for (let i = 0; i < selectedSurface.points.length; i++) {
      const point = selectedSurface.points[i];
      const dx = point.x - pos.x;
      const dy = point.y - pos.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < threshold / scale) {
        return i;
      }
    }
    return null;
  }, [surfaces, selectedId, scale]);

  // Get resize handles for a surface
  const getResizeHandles = useCallback((surface) => {
    const bounds = getSurfaceBounds(surface.points);
    return {
      topLeft: { x: bounds.x, y: bounds.y, cursor: 'nw-resize' },
      topRight: { x: bounds.x + bounds.width, y: bounds.y, cursor: 'ne-resize' },
      bottomLeft: { x: bounds.x, y: bounds.y + bounds.height, cursor: 'sw-resize' },
      bottomRight: { x: bounds.x + bounds.width, y: bounds.y + bounds.height, cursor: 'se-resize' },
      top: { x: bounds.x + bounds.width / 2, y: bounds.y, cursor: 'n-resize' },
      bottom: { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height, cursor: 's-resize' },
      left: { x: bounds.x, y: bounds.y + bounds.height / 2, cursor: 'w-resize' },
      right: { x: bounds.x + bounds.width, y: bounds.y + bounds.height / 2, cursor: 'e-resize' }
    };
  }, []);

  // Helper to get surface bounds
  const getSurfaceBounds = (points) => {
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);
    return {
      x: Math.min(...xs),
      y: Math.min(...ys),
      width: Math.max(...xs) - Math.min(...xs),
      height: Math.max(...ys) - Math.min(...ys)
    };
  };

  // Find resize handle near position
  const findResizeHandle = useCallback((pos, surface, threshold = 15) => {
    const handles = getResizeHandles(surface);
    
    for (const [name, handle] of Object.entries(handles)) {
      const dx = handle.x - pos.x;
      const dy = handle.y - pos.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < threshold / scale) {
        return { name, ...handle };
      }
    }
    return null;
  }, [getResizeHandles, scale]);

  // Handle mouse down
  const handleMouseDown = useCallback((e) => {
    const pos = getCanvasCoords(e);
    
    if (mode === 'select') {
      // Check for resize handles first
      const selectedSurface = surfaces.find(s => s.id === selectedId);
      if (selectedSurface && !selectedSurface.locked) {
        const handle = findResizeHandle(pos, selectedSurface);
        if (handle) {
          setResizeHandle(handle);
          setDragStartPos(pos);
          return;
        }
      }
      
      // Find and select surface
      for (let i = surfaces.length - 1; i >= 0; i--) {
        if (pointInPolygon(pos, surfaces[i].points)) {
          setSelectedId(surfaces[i].id);
          if (!surfaces[i].locked) {
            setIsDraggingSurface(true);
            setDraggedSurfaceId(surfaces[i].id);
            setDragStartPos(pos);
          }
          return;
        }
      }
      setSelectedId(null);
    } else if (mode === 'warp') {
      // Start dragging control point
      const pointIndex = findNearestPoint(pos);
      if (pointIndex !== null) {
        setDraggedPoint(pointIndex);
        setDragStartPos(pos);
      }
    }
  }, [mode, surfaces, selectedId, getCanvasCoords, pointInPolygon, findNearestPoint, findResizeHandle]);

  // Handle mouse move
  const handleMouseMove = useCallback((e) => {
    const pos = getCanvasCoords(e);
    
    if (mode === 'draw-rect' || mode === 'draw-poly') {
      setTempPoint(pos);
    } else if (mode === 'select') {
      // Handle surface movement
      if (isDraggingSurface && draggedSurfaceId && dragStartPos) {
        const surface = surfaces.find(s => s.id === draggedSurfaceId);
        if (surface && !surface.locked) {
          const dx = pos.x - dragStartPos.x;
          const dy = pos.y - dragStartPos.y;
          
          const newPoints = surface.points.map(p => ({
            x: p.x + dx,
            y: p.y + dy
          }));
          
          updateSurface(draggedSurfaceId, { points: newPoints });
          setDragStartPos(pos);
        }
      }
      // Handle resizing
      else if (resizeHandle && selectedId && dragStartPos) {
        const surface = surfaces.find(s => s.id === selectedId);
        if (surface && !surface.locked) {
          const dx = pos.x - dragStartPos.x;
          const dy = pos.y - dragStartPos.y;
          const bounds = getSurfaceBounds(surface.points);
          
          let newBounds = { ...bounds };
          
          // Update bounds based on handle
          if (resizeHandle.name.includes('top')) newBounds.y += dy, newBounds.height -= dy;
          if (resizeHandle.name.includes('bottom')) newBounds.height += dy;
          if (resizeHandle.name.includes('left')) newBounds.x += dx, newBounds.width -= dx;
          if (resizeHandle.name.includes('right')) newBounds.width += dx;
          
          // Prevent negative dimensions
          if (newBounds.width < 10 || newBounds.height < 10) return;
          
          // Calculate scale factors
          const scaleX = newBounds.width / bounds.width;
          const scaleY = newBounds.height / bounds.height;
          
          // Transform all points
          const newPoints = surface.points.map(p => ({
            x: newBounds.x + (p.x - bounds.x) * scaleX,
            y: newBounds.y + (p.y - bounds.y) * scaleY
          }));
          
          updateSurface(selectedId, { points: newPoints });
          setDragStartPos(pos);
        }
      }
      // Show hover state for handles
      else if (selectedId) {
        const surface = surfaces.find(s => s.id === selectedId);
        if (surface && !surface.locked) {
          const handle = findResizeHandle(pos, surface);
          setHoveredHandle(handle);
        }
      }
    } else if (mode === 'warp') {
      if (draggedPoint !== null) {
        // Update dragged point
        const selectedSurface = surfaces.find(s => s.id === selectedId);
        if (selectedSurface && !selectedSurface.locked) {
          const newPoints = [...selectedSurface.points];
          newPoints[draggedPoint] = pos;
          updateSurface(selectedId, { points: newPoints });
        }
      } else {
        // Update hovered point
        setHoveredPoint(findNearestPoint(pos));
      }
    }
  }, [mode, draggedPoint, isDraggingSurface, draggedSurfaceId, dragStartPos, resizeHandle, 
      surfaces, selectedId, getCanvasCoords, updateSurface, findNearestPoint, 
      getSurfaceBounds, findResizeHandle]);

  // Handle mouse up
  const handleMouseUp = useCallback(() => {
    if (draggedPoint !== null || isDraggingSurface || resizeHandle) {
      pushHistory(surfaces);
    }
    setDraggedPoint(null);
    setIsDraggingSurface(false);
    setDraggedSurfaceId(null);
    setDragStartPos(null);
    setResizeHandle(null);
  }, [draggedPoint, isDraggingSurface, resizeHandle, surfaces, pushHistory]);

  // Handle click
  const handleClick = useCallback((e) => {
    const pos = getCanvasCoords(e);
    
    if (mode === 'draw-rect') {
      if (drawingPoints.length === 0) {
        // First corner
        setDrawingPoints([pos]);
      } else {
        // Complete rectangle
        const start = drawingPoints[0];
        const points = [
          start,
          { x: pos.x, y: start.y },
          pos,
          { x: start.x, y: pos.y }
        ];
        addSurface(points);
        setDrawingPoints([]);
        setTempPoint(null);
      }
    } else if (mode === 'draw-poly') {
      if (drawingPoints.length < 12) {
        setDrawingPoints([...drawingPoints, pos]);
      }
    }
  }, [mode, drawingPoints, getCanvasCoords, addSurface]);

  // Handle double click (complete polygon)
  const handleDoubleClick = useCallback(() => {
    if (mode === 'draw-poly' && drawingPoints.length >= 3) {
      addSurface(drawingPoints);
      setDrawingPoints([]);
      setTempPoint(null);
    }
  }, [mode, drawingPoints, addSurface]);

  // Keyboard handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Complete polygon with Enter
      if (e.key === 'Enter' && mode === 'draw-poly' && drawingPoints.length >= 3) {
        addSurface(drawingPoints);
        setDrawingPoints([]);
        setTempPoint(null);
      }
      
      // Cancel drawing with Escape
      if (e.key === 'Escape') {
        setDrawingPoints([]);
        setTempPoint(null);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, drawingPoints, addSurface]);

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    
    const render = () => {
      // Clear canvas
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      
      // Calculate elapsed time
      const elapsed = (Date.now() - startTimeRef.current) / 1000 * speed;
      
      // Draw background effect
      if (backgroundEffect && backgroundEffect !== 'none' && backgroundEffects[backgroundEffect]) {
        backgroundEffects[backgroundEffect](ctx, elapsed, backgroundSpeed, canvasWidth, canvasHeight);
      }
      
      // Draw test pattern
      if (testPattern) {
        drawTestPattern(ctx, testPattern, canvasWidth, canvasHeight);
      }
      
      // Draw grid
      if (showGrid) {
        drawGrid(ctx, gridSize, canvasWidth, canvasHeight);
      }
      
      // Render surfaces
      surfaces.forEach(surface => {
        if (!surface.visible) return;
        
        ctx.save();
        
        // Create clipping path
        ctx.beginPath();
        ctx.moveTo(surface.points[0].x, surface.points[0].y);
        for (let i = 1; i < surface.points.length; i++) {
          ctx.lineTo(surface.points[i].x, surface.points[i].y);
        }
        ctx.closePath();
        
        // Set blend mode and opacity
        ctx.globalAlpha = surface.opacity;
        ctx.globalCompositeOperation = surface.blendMode;
        
        // Render effect
        ctx.clip();
        renderEffects[surface.effect](ctx, surface, elapsed, canvasWidth, canvasHeight);
        
        // Draw outline if selected
        if (surface.id === selectedId) {
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        
        ctx.restore();
      });
      
      // Draw control points in warp mode
      if (mode === 'warp' && selectedId) {
        const selectedSurface = surfaces.find(s => s.id === selectedId);
        if (selectedSurface) {
          selectedSurface.points.forEach((point, index) => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, index === hoveredPoint ? 8 : 6, 0, Math.PI * 2);
            ctx.fillStyle = index === draggedPoint ? '#ef4444' : '#10b981';
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
          });
        }
      }
      
      // Draw resize handles in select mode
      if (mode === 'select' && selectedId) {
        const selectedSurface = surfaces.find(s => s.id === selectedId);
        if (selectedSurface && !selectedSurface.locked) {
          const handles = getResizeHandles(selectedSurface);
          
          Object.entries(handles).forEach(([name, handle]) => {
            const isHovered = hoveredHandle && hoveredHandle.name === name;
            const size = isHovered ? 8 : 6;
            
            ctx.beginPath();
            ctx.arc(handle.x, handle.y, size, 0, Math.PI * 2);
            ctx.fillStyle = resizeHandle && resizeHandle.name === name ? '#ef4444' : '#3b82f6';
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
          });
        }
      }
      
      // Draw temporary points during drawing
      if (drawingPoints.length > 0) {
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(drawingPoints[0].x, drawingPoints[0].y);
        for (let i = 1; i < drawingPoints.length; i++) {
          ctx.lineTo(drawingPoints[i].x, drawingPoints[i].y);
        }
        if (tempPoint) {
          ctx.lineTo(tempPoint.x, tempPoint.y);
        }
        ctx.stroke();
        
        // Draw points
        drawingPoints.forEach(point => {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#3b82f6';
          ctx.fill();
        });
        
        if (tempPoint && mode === 'draw-rect' && drawingPoints.length === 1) {
          // Preview rectangle
          const start = drawingPoints[0];
          ctx.strokeStyle = '#3b82f6';
          ctx.strokeRect(start.x, start.y, tempPoint.x - start.x, tempPoint.y - start.y);
        }
      }
      
      if (isPlaying) {
        animationRef.current = requestAnimationFrame(render);
      }
    };
    
    render();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [surfaces, selectedId, mode, showGrid, gridSize, testPattern, backgroundColor, 
      backgroundEffect, backgroundSpeed, canvasWidth, canvasHeight, isPlaying, speed, 
      drawingPoints, tempPoint, hoveredPoint, draggedPoint, getResizeHandles, 
      hoveredHandle, resizeHandle]);

  // Determine cursor based on mode and hover state
  const getCursor = () => {
    if (mode === 'warp') return 'move';
    if (mode.includes('draw')) return 'crosshair';
    if (mode === 'select') {
      if (hoveredHandle) return hoveredHandle.cursor;
      if (isDraggingSurface) return 'grabbing';
      const selectedSurface = surfaces.find(s => s.id === selectedId);
      if (selectedSurface && !selectedSurface.locked) return 'grab';
    }
    return 'default';
  };

  // Update scale to fit container
  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;
      
      const scaleX = containerWidth / canvasWidth;
      const scaleY = containerHeight / canvasHeight;
      const newScale = Math.min(scaleX, scaleY, 1);
      
      setScale(newScale);
    };
    
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [canvasWidth, canvasHeight]);

  return (
    <div 
      ref={containerRef}
      className="flex-1 flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: '#0a0a0a' }}
    >
      <canvas
        id="mainCanvas"
        ref={canvasRef}
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'center',
          cursor: getCursor(),
          imageRendering: 'crisp-edges'
        }}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
    </div>
  );
}

export default Canvas;
