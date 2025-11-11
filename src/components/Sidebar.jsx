import React from 'react';
import { Eye, EyeOff, Lock, Unlock, Trash2, Copy } from 'lucide-react';

function Sidebar({
  surfaces,
  setSurfaces,
  selectedId,
  setSelectedId,
  selectedSurface,
  updateSurface,
  deleteSurface,
  duplicateSurface,
  gridSize,
  setGridSize,
  snapToGrid,
  setSnapToGrid,
  canvasWidth,
  canvasHeight,
  setCanvasWidth,
  setCanvasHeight,
  backgroundColor,
  setBackgroundColor,
  backgroundEffect,
  setBackgroundEffect,
  backgroundSpeed,
  setBackgroundSpeed
}) {
  const effects = [
    { value: 'solid', label: 'Solid Fill' },
    { value: 'gradient', label: 'Gradient' },
    { value: 'plasma', label: 'Plasma' },
    { value: 'wave', label: 'Wave' },
    { value: 'pulse', label: 'Pulse' },
    { value: 'kaleidoscope', label: 'Kaleidoscope' },
    { value: 'frame', label: 'Photo Frame' },
    { value: 'ornateFrame', label: 'Ornate Frame' },
    { value: 'neonFrame', label: 'Neon Frame' }
  ];

  const blendModes = [
    { value: 'normal', label: 'Normal' },
    { value: 'multiply', label: 'Multiply' },
    { value: 'screen', label: 'Screen' },
    { value: 'overlay', label: 'Overlay' },
    { value: 'lighten', label: 'Lighten' },
    { value: 'darken', label: 'Darken' }
  ];

  const resolutions = [
    { width: 1920, height: 1080, label: '1920x1080 (Full HD)' },
    { width: 2560, height: 1440, label: '2560x1440 (QHD)' },
    { width: 3840, height: 2160, label: '3840x2160 (4K)' }
  ];

  const colorPresets = [
    '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e',
    '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
    '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#ffffff'
  ];

  const moveSurface = (index, direction) => {
    const newSurfaces = [...surfaces];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIndex < 0 || targetIndex >= newSurfaces.length) return;
    
    [newSurfaces[index], newSurfaces[targetIndex]] = [newSurfaces[targetIndex], newSurfaces[index]];
    setSurfaces(newSurfaces);
  };

  const generateRandomPalette = () => {
    if (!selectedSurface) return;
    const hue = Math.floor(Math.random() * 360);
    updateSurface(selectedId, { color: `hsl(${hue}, 70%, 60%)` });
  };

  return (
    <div className="w-80 bg-dark-sidebar border-r border-gray-800 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        {/* Surfaces List */}
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-sm font-semibold text-gray-400 mb-3">SURFACES</h2>
          <div className="space-y-2">
            {surfaces.map((surface, index) => (
              <div
                key={surface.id}
                onClick={() => setSelectedId(surface.id)}
                className={`p-3 rounded cursor-pointer transition-colors ${
                  selectedId === surface.id
                    ? 'bg-gray-700 border-l-4 border-green-500'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: surface.color }}
                    ></div>
                    <span className="text-sm text-white font-medium">{surface.name}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateSurface(surface.id, { visible: !surface.visible });
                      }}
                      className="p-1 hover:bg-gray-600 rounded"
                      title={surface.visible ? 'Hide' : 'Show'}
                    >
                      {surface.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateSurface(surface.id, { locked: !surface.locked });
                      }}
                      className="p-1 hover:bg-gray-600 rounded"
                      title={surface.locked ? 'Unlock' : 'Lock'}
                    >
                      {surface.locked ? <Lock size={14} /> : <Unlock size={14} />}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateSurface(surface.id);
                      }}
                      className="p-1 hover:bg-gray-600 rounded"
                      title="Duplicate"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSurface(surface.id);
                      }}
                      className="p-1 hover:bg-red-600 rounded"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {surfaces.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">
                No surfaces yet. Draw one to get started!
              </p>
            )}
          </div>
        </div>

        {/* Effect Controls */}
        {selectedSurface && selectedSurface.type !== 'frame' && (
          <div className="p-4 border-b border-gray-800">
            <h2 className="text-sm font-semibold text-gray-400 mb-3">EFFECT CONTROLS</h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 block mb-1">Effect Type</label>
                <select
                  value={selectedSurface.effect}
                  onChange={(e) => updateSurface(selectedId, { effect: e.target.value })}
                  className="w-full bg-gray-800 text-white text-sm rounded px-3 py-2 border border-gray-700 focus:border-blue-500 focus:outline-none"
                >
                  {effects.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1">
                  Speed: {selectedSurface.speed.toFixed(1)}x
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="5"
                  step="0.1"
                  value={selectedSurface.speed}
                  onChange={(e) => updateSurface(selectedId, { speed: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1">
                  Opacity: {Math.round(selectedSurface.opacity * 100)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={selectedSurface.opacity}
                  onChange={(e) => updateSurface(selectedId, { opacity: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1">
                  Scale: {selectedSurface.scale.toFixed(1)}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.1"
                  value={selectedSurface.scale}
                  onChange={(e) => updateSurface(selectedId, { scale: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1">
                  Rotation: {selectedSurface.rotation}°
                </label>
                <input
                  type="range"
                  min="0"
                  max="360"
                  step="1"
                  value={selectedSurface.rotation}
                  onChange={(e) => updateSurface(selectedId, { rotation: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1">Blend Mode</label>
                <select
                  value={selectedSurface.blendMode}
                  onChange={(e) => updateSurface(selectedId, { blendMode: e.target.value })}
                  className="w-full bg-gray-800 text-white text-sm rounded px-3 py-2 border border-gray-700 focus:border-blue-500 focus:outline-none"
                >
                  {blendModes.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Color Controls */}
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-sm font-semibold text-gray-400 mb-3">COLOR CONTROLS</h2>
          
          {selectedSurface && (
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 block mb-2">Primary Color</label>
                <input
                  type="color"
                  value={selectedSurface.color.startsWith('#') ? selectedSurface.color : '#3b82f6'}
                  onChange={(e) => updateSurface(selectedId, { color: e.target.value })}
                  className="w-full h-10 rounded cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-2">Color Presets</label>
                <div className="grid grid-cols-6 gap-2">
                  {colorPresets.map((color) => (
                    <button
                      key={color}
                      onClick={() => updateSurface(selectedId, { color })}
                      className="w-full h-8 rounded border-2 border-gray-700 hover:border-white transition-colors"
                      style={{ backgroundColor: color }}
                    ></button>
                  ))}
                </div>
              </div>

              <button
                onClick={generateRandomPalette}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
              >
                Random Color
              </button>
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="p-4">
          <h2 className="text-sm font-semibold text-gray-400 mb-3">SETTINGS</h2>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1">
                Grid Size: {gridSize}px
              </label>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={gridSize}
                onChange={(e) => setGridSize(parseInt(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-xs text-gray-400">Snap to Grid</label>
              <input
                type="checkbox"
                checked={snapToGrid}
                onChange={(e) => setSnapToGrid(e.target.checked)}
                className="w-4 h-4"
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1">Canvas Resolution</label>
              <select
                value={`${canvasWidth}x${canvasHeight}`}
                onChange={(e) => {
                  const [width, height] = e.target.value.split('x').map(Number);
                  setCanvasWidth(width);
                  setCanvasHeight(height);
                }}
                className="w-full bg-gray-800 text-white text-sm rounded px-3 py-2 border border-gray-700 focus:border-blue-500 focus:outline-none"
              >
                {resolutions.map(({ width, height, label }) => (
                  <option key={`${width}x${height}`} value={`${width}x${height}`}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-2">Background Color</label>
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="w-full h-10 rounded cursor-pointer"
              />
            </div>
            
            <div>
              <label className="text-xs text-gray-400 block mb-1">Background Effect</label>
              <select
                value={backgroundEffect}
                onChange={(e) => setBackgroundEffect(e.target.value)}
                className="w-full bg-gray-800 text-white text-sm rounded px-3 py-2 border border-gray-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="none">None (Solid Color)</option>
                <option value="movingColors">Moving Colors</option>
                <option value="movingStripes">Moving Stripes</option>
                <option value="verticalStripes">Vertical Stripes</option>
                <option value="diagonalStripes">Diagonal Stripes</option>
                <option value="particles">Particles</option>
                <option value="gridLines">Grid Lines</option>
                <option value="pulsingGrid">Pulsing Grid</option>
                <option value="radialWaves">Radial Waves</option>
                <option value="matrixRain">Matrix Rain</option>
                <option value="starfield">Starfield</option>
                <option value="plasmaBackground">Plasma</option>
              </select>
            </div>
            
            {backgroundEffect !== 'none' && (
              <div>
                <label className="text-xs text-gray-400 block mb-1">
                  Background Speed: {backgroundSpeed.toFixed(1)}x
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="5"
                  step="0.1"
                  value={backgroundSpeed}
                  onChange={(e) => setBackgroundSpeed(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
