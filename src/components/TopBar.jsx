import React, { useRef, useState } from 'react';
import { MousePointer, Square, Pentagon, Grid3x3, Layers, Image, Grid, Maximize, TestTube, Save, FolderOpen, Download } from 'lucide-react';

function TopBar({
  mode,
  setMode,
  showGrid,
  setShowGrid,
  testPattern,
  setTestPattern,
  projectName,
  setProjectName,
  surfaces,
  setSurfaces,
  canvasWidth,
  canvasHeight,
  gridSize,
  backgroundColor,
  snapToGrid,
  showNotification,
  selectedFrameTemplate,
  setSelectedFrameTemplate
}) {
  const fileInputRef = useRef(null);
  const [showElementsMenu, setShowElementsMenu] = useState(false);
  const [showFramesSubmenu, setShowFramesSubmenu] = useState(false);

  const modes = [
    { id: 'select', icon: MousePointer, label: 'Select' },
    { id: 'draw-rect', icon: Square, label: 'Rectangle' },
    { id: 'draw-poly', icon: Pentagon, label: 'Polygon' },
    { id: 'warp', icon: Grid3x3, label: 'Warp' },
  ];

  const frameTemplates = [
    { id: 'classic', name: 'Classic Frame', preview: 'Simple elegant frame' },
    { id: 'ornate', name: 'Ornate Frame', preview: 'Decorative corners' },
    { id: 'modern', name: 'Modern Frame', preview: 'Clean lines' },
    { id: 'vintage', name: 'Vintage Frame', preview: 'Antique style' },
    { id: 'polaroid', name: 'Polaroid', preview: 'Photo style' },
    { id: 'gallery', name: 'Gallery Frame', preview: 'Museum style' },
    { id: 'neon', name: 'Neon Frame', preview: 'Glowing edges' },
    { id: 'wooden', name: 'Wooden Frame', preview: 'Natural texture' }
  ];

  const handleSelectFrame = (template) => {
    setSelectedFrameTemplate(template);
    setMode('add-frame');
    setShowElementsMenu(false);
    setShowFramesSubmenu(false);
    showNotification(`Selected ${template.name}`, 'info');
  };

  const handleAddImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            setMode('add-image');
            setShowElementsMenu(false);
            showNotification('Click to place image', 'info');
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleSaveProject = () => {
    const project = {
      version: "1.0",
      name: projectName,
      canvasWidth,
      canvasHeight,
      surfaces,
      settings: {
        gridSize,
        backgroundColor,
        snapToGrid
      },
      timestamp: Date.now()
    };
    
    const json = JSON.stringify(project, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName.replace(/\s+/g, '-')}.projmap`;
    a.click();
    
    URL.revokeObjectURL(url);
    showNotification('Project saved', 'success');
  };

  const handleLoadProject = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const project = JSON.parse(e.target.result);
        
        setSurfaces(project.surfaces);
        setProjectName(project.name);
        showNotification('Project loaded successfully', 'success');
      } catch (err) {
        showNotification('Failed to load project: Invalid file format', 'error');
      }
    };
    
    reader.readAsText(file);
  };

  const handleExportImage = () => {
    const canvas = document.getElementById('mainCanvas');
    if (!canvas) return;
    
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `projection-${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);
      showNotification('Image exported', 'success');
    });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const cycleTestPattern = () => {
    const patterns = [null, 'checkerboard', 'colorbars', 'crosshair', 'grid'];
    const currentIndex = patterns.indexOf(testPattern);
    const nextIndex = (currentIndex + 1) % patterns.length;
    setTestPattern(patterns[nextIndex]);
  };

  return (
    <div className="h-16 bg-dark-sidebar border-b border-gray-800 flex items-center justify-between px-4">
      {/* Left section */}
      <div className="flex items-center space-x-4">
        <h1 className="text-xl font-bold text-white">Projection Mapper</h1>
      </div>
      
      {/* Center section - Mode buttons */}
      <div className="flex items-center space-x-2">
        {modes.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setMode(id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded transition-colors ${
              mode === id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
            title={label}
          >
            <Icon size={18} />
            <span className="text-sm font-medium">{label}</span>
          </button>
        ))}
        
        {/* Elements button with dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowElementsMenu(!showElementsMenu);
              setShowFramesSubmenu(false);
            }}
            className={`flex items-center space-x-2 px-4 py-2 rounded transition-colors ${
              mode === 'add-frame' || mode === 'add-image'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
            title="Elements"
          >
            <Layers size={18} />
            <span className="text-sm font-medium">Elements</span>
          </button>
          
          {/* Elements dropdown menu */}
          {showElementsMenu && (
            <div className="absolute top-full mt-2 left-0 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50 min-w-48">
              <div className="relative">
                <button
                  onClick={() => setShowFramesSubmenu(!showFramesSubmenu)}
                  className="w-full px-4 py-3 text-left text-white hover:bg-gray-700 flex items-center justify-between rounded-t-lg"
                >
                  <div className="flex items-center space-x-2">
                    <Square size={16} />
                    <span className="text-sm">Frames</span>
                  </div>
                  <span className="text-xs">▶</span>
                </button>
                
                {/* Frames submenu */}
                {showFramesSubmenu && (
                  <div className="absolute left-full top-0 ml-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl min-w-56 max-h-96 overflow-y-auto">
                    {frameTemplates.map((template) => (
                      <button
                        key={template.id}
                        onClick={() => handleSelectFrame(template)}
                        className={`w-full px-4 py-3 text-left hover:bg-gray-700 border-b border-gray-700 last:border-b-0 ${
                          selectedFrameTemplate?.id === template.id ? 'bg-blue-600' : ''
                        }`}
                      >
                        <div className="text-sm font-medium text-white">{template.name}</div>
                        <div className="text-xs text-gray-400 mt-1">{template.preview}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <button
                onClick={handleAddImage}
                className="w-full px-4 py-3 text-left text-white hover:bg-gray-700 flex items-center space-x-2 rounded-b-lg border-t border-gray-700"
              >
                <Image size={16} />
                <span className="text-sm">Add Image</span>
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Right section - View and project controls */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setShowGrid(!showGrid)}
          className={`p-2 rounded transition-colors ${
            showGrid ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
          title="Toggle Grid"
        >
          <Grid size={18} />
        </button>
        
        <button
          onClick={toggleFullscreen}
          className="p-2 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded transition-colors"
          title="Fullscreen"
        >
          <Maximize size={18} />
        </button>
        
        <button
          onClick={cycleTestPattern}
          className={`p-2 rounded transition-colors ${
            testPattern ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
          title="Test Pattern"
        >
          <TestTube size={18} />
        </button>
        
        <div className="w-px h-8 bg-gray-700 mx-2"></div>
        
        <button
          onClick={handleSaveProject}
          className="flex items-center space-x-2 px-3 py-2 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded transition-colors"
          title="Save Project"
        >
          <Save size={18} />
          <span className="text-sm">Save</span>
        </button>
        
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center space-x-2 px-3 py-2 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded transition-colors"
          title="Load Project"
        >
          <FolderOpen size={18} />
          <span className="text-sm">Load</span>
        </button>
        
        <button
          onClick={handleExportImage}
          className="flex items-center space-x-2 px-3 py-2 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded transition-colors"
          title="Export Image"
        >
          <Download size={18} />
          <span className="text-sm">Export</span>
        </button>
        
        <input
          ref={fileInputRef}
          type="file"
          accept=".projmap"
          onChange={handleLoadProject}
          className="hidden"
        />
      </div>
    </div>
  );
}

export default TopBar;
