import React, { useState, useCallback, useEffect } from 'react';
import TopBar from './components/TopBar';
import Sidebar from './components/Sidebar';
import Canvas from './components/Canvas';
import Notifications from './components/Notifications';

function App() {
  // Surface management
  const [surfaces, setSurfaces] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  
  // Mode state
  const [mode, setMode] = useState('select'); // 'select' | 'draw-rect' | 'draw-poly' | 'warp' | 'add-frame' | 'add-image'
  const [selectedFrameTemplate, setSelectedFrameTemplate] = useState(null);
  
  // View settings
  const [showGrid, setShowGrid] = useState(true);
  const [gridSize, setGridSize] = useState(50);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [testPattern, setTestPattern] = useState(null);
  
  // Animation settings
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1.0);
  
  // Project settings
  const [projectName, setProjectName] = useState('Untitled Project');
  const [canvasWidth, setCanvasWidth] = useState(1920);
  const [canvasHeight, setCanvasHeight] = useState(1080);
  const [backgroundColor, setBackgroundColor] = useState('#000000');
  const [backgroundEffect, setBackgroundEffect] = useState('none');
  const [backgroundSpeed, setBackgroundSpeed] = useState(1.0);
  
  // Notification
  const [notification, setNotification] = useState(null);
  
  // History for undo/redo
  const [history, setHistory] = useState({
    past: [],
    present: null,
    future: []
  });

  // Generate unique ID
  const generateId = () => `surface-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // Get random color from palette
  const getRandomColor = () => {
    const hue = Math.floor(Math.random() * 360);
    return `hsl(${hue}, 70%, 60%)`;
  };

  // Add surface
  const addSurface = useCallback((points, type = 'shape', frameTemplate = null, imageData = null) => {
    const newSurface = {
      id: generateId(),
      points: points,
      type: type, // 'shape' | 'frame' | 'image'
      color: getRandomColor(),
      effect: type === 'frame' ? 'solid' : 'solid',
      opacity: 1.0,
      speed: 1.0,
      scale: 1.0,
      rotation: 0,
      blendMode: 'normal',
      locked: false,
      visible: true,
      name: type === 'frame' ? `Frame ${surfaces.length + 1}` : type === 'image' ? `Image ${surfaces.length + 1}` : `Surface ${surfaces.length + 1}`,
      frameTemplate: frameTemplate,
      frameStyle: frameTemplate ? {
        borderWidth: 20,
        borderColor: getRandomColor(),
        shadowBlur: 10,
        cornerStyle: 'rounded' // 'rounded' | 'sharp' | 'ornate'
      } : null,
      imageData: imageData,
      imageFit: 'cover' // 'cover' | 'contain' | 'fill' | 'stretch'
    };
    
    setSurfaces(prev => [...prev, newSurface]);
    setSelectedId(newSurface.id);
    pushHistory([...surfaces, newSurface]);
    showNotification(type === 'frame' ? 'Frame added' : type === 'image' ? 'Image added' : 'Surface created');
  }, [surfaces]);

  // Update surface
  const updateSurface = useCallback((id, updates) => {
    setSurfaces(prev => {
      const newSurfaces = prev.map(s => s.id === id ? { ...s, ...updates } : s);
      pushHistory(newSurfaces);
      return newSurfaces;
    });
  }, []);

  // Delete surface
  const deleteSurface = useCallback((id) => {
    setSurfaces(prev => {
      const newSurfaces = prev.filter(s => s.id !== id);
      pushHistory(newSurfaces);
      return newSurfaces;
    });
    if (selectedId === id) {
      setSelectedId(null);
    }
    showNotification('Surface deleted');
  }, [selectedId]);

  // Duplicate surface
  const duplicateSurface = useCallback((id) => {
    const surface = surfaces.find(s => s.id === id);
    if (!surface) return;
    
    const newSurface = {
      ...surface,
      id: generateId(),
      name: `${surface.name} Copy`,
      points: surface.points.map(p => ({ x: p.x + 20, y: p.y + 20 }))
    };
    
    setSurfaces(prev => {
      const newSurfaces = [...prev, newSurface];
      pushHistory(newSurfaces);
      return newSurfaces;
    });
    setSelectedId(newSurface.id);
    showNotification('Surface duplicated');
  }, [surfaces]);

  // History management
  const pushHistory = (newState) => {
    setHistory(prev => ({
      past: [...prev.past.slice(-49), prev.present].filter(Boolean),
      present: JSON.parse(JSON.stringify(newState)),
      future: []
    }));
  };

  const undo = useCallback(() => {
    if (history.past.length === 0) return;
    
    setHistory(prev => ({
      past: prev.past.slice(0, -1),
      present: prev.past[prev.past.length - 1],
      future: [prev.present, ...prev.future]
    }));
    
    setSurfaces(history.past[history.past.length - 1]);
    showNotification('Undo');
  }, [history]);

  const redo = useCallback(() => {
    if (history.future.length === 0) return;
    
    setHistory(prev => ({
      past: [...prev.past, prev.present],
      present: prev.future[0],
      future: prev.future.slice(1)
    }));
    
    setSurfaces(history.future[0]);
    showNotification('Redo');
  }, [history]);

  // Notification helper
  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Get selected surface
  const selectedSurface = surfaces.find(s => s.id === selectedId);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Prevent default for app shortcuts
      if ((e.ctrlKey || e.metaKey) && ['d', 'z', 'y'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
      
      // Delete selected surface
      if (e.key === 'Delete' && selectedId) {
        deleteSurface(selectedId);
      }
      
      // Duplicate surface (Ctrl+D)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedId) {
        duplicateSurface(selectedId);
      }
      
      // Undo (Ctrl+Z)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        undo();
      }
      
      // Redo (Ctrl+Shift+Z or Ctrl+Y)
      if ((e.ctrlKey || e.metaKey) && (e.shiftKey && e.key.toLowerCase() === 'z' || e.key.toLowerCase() === 'y')) {
        redo();
      }
      
      // Mode switching
      if (e.key.toLowerCase() === 's' && !e.ctrlKey && !e.metaKey) {
        setMode('select');
      }
      if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) {
        setMode('draw-rect');
      }
      if (e.key.toLowerCase() === 'p' && !e.ctrlKey && !e.metaKey) {
        setMode('draw-poly');
      }
      if (e.key.toLowerCase() === 'w' && !e.ctrlKey && !e.metaKey) {
        setMode('warp');
      }
      
      // Toggle grid (G)
      if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey) {
        setShowGrid(!showGrid);
      }
      
      // Toggle fullscreen (F)
      if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey) {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen();
        } else {
          document.exitFullscreen();
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, showGrid, deleteSurface, duplicateSurface, undo, redo]);

  return (
    <div className="w-screen h-screen bg-dark-bg flex flex-col overflow-hidden">
      <TopBar
        mode={mode}
        setMode={setMode}
        showGrid={showGrid}
        setShowGrid={setShowGrid}
        testPattern={testPattern}
        setTestPattern={setTestPattern}
        projectName={projectName}
        setProjectName={setProjectName}
        surfaces={surfaces}
        setSurfaces={setSurfaces}
        canvasWidth={canvasWidth}
        canvasHeight={canvasHeight}
        gridSize={gridSize}
        backgroundColor={backgroundColor}
        snapToGrid={snapToGrid}
        showNotification={showNotification}
        selectedFrameTemplate={selectedFrameTemplate}
        setSelectedFrameTemplate={setSelectedFrameTemplate}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          surfaces={surfaces}
          setSurfaces={setSurfaces}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          selectedSurface={selectedSurface}
          updateSurface={updateSurface}
          deleteSurface={deleteSurface}
          duplicateSurface={duplicateSurface}
          gridSize={gridSize}
          setGridSize={setGridSize}
          snapToGrid={snapToGrid}
          setSnapToGrid={setSnapToGrid}
          canvasWidth={canvasWidth}
          canvasHeight={canvasHeight}
          setCanvasWidth={setCanvasWidth}
          setCanvasHeight={setCanvasHeight}
          backgroundColor={backgroundColor}
          setBackgroundColor={setBackgroundColor}
          backgroundEffect={backgroundEffect}
          setBackgroundEffect={setBackgroundEffect}
          backgroundSpeed={backgroundSpeed}
          setBackgroundSpeed={setBackgroundSpeed}
        />
        
        <Canvas
          surfaces={surfaces}
          setSurfaces={setSurfaces}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          mode={mode}
          setMode={setMode}
          showGrid={showGrid}
          gridSize={gridSize}
          snapToGrid={snapToGrid}
          testPattern={testPattern}
          isPlaying={isPlaying}
          speed={speed}
          backgroundColor={backgroundColor}
          backgroundEffect={backgroundEffect}
          backgroundSpeed={backgroundSpeed}
          canvasWidth={canvasWidth}
          canvasHeight={canvasHeight}
          addSurface={addSurface}
          updateSurface={updateSurface}
          pushHistory={pushHistory}
          selectedFrameTemplate={selectedFrameTemplate}
          setSelectedFrameTemplate={setSelectedFrameTemplate}
        />
      </div>
      
      {notification && <Notifications notification={notification} />}
    </div>
  );
}

export default App;
