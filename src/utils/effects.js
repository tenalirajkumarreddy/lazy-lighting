// Utility functions for effects
const hslToRgb = (h, s, l) => {
  h = h / 360;
  s = s / 100;
  l = l / 100;
  
  let r, g, b;
  
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
};

const parseColor = (color) => {
  if (color.startsWith('#')) {
    const r = parseInt(color.substr(1, 2), 16);
    const g = parseInt(color.substr(3, 2), 16);
    const b = parseInt(color.substr(5, 2), 16);
    return { r, g, b };
  } else if (color.startsWith('hsl')) {
    const match = color.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
    if (match) {
      return hslToRgb(parseInt(match[1]), parseInt(match[2]), parseInt(match[3]));
    }
  }
  return { r: 59, g: 130, b: 246 }; // default blue
};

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

// Solid fill effect
const renderSolid = (ctx, surface) => {
  ctx.fillStyle = surface.color;
  const bounds = getSurfaceBounds(surface.points);
  ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
};

// Gradient effect
const renderGradient = (ctx, surface, time) => {
  const bounds = getSurfaceBounds(surface.points);
  const centerX = bounds.x + bounds.width / 2;
  const centerY = bounds.y + bounds.height / 2;
  
  const angle = (surface.rotation + time * surface.speed * 20) * Math.PI / 180;
  const length = Math.max(bounds.width, bounds.height);
  
  const x1 = centerX - Math.cos(angle) * length;
  const y1 = centerY - Math.sin(angle) * length;
  const x2 = centerX + Math.cos(angle) * length;
  const y2 = centerY + Math.sin(angle) * length;
  
  const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
  gradient.addColorStop(0, surface.color);
  
  // Create complementary color
  const baseColor = parseColor(surface.color);
  const complementary = `rgb(${255 - baseColor.r}, ${255 - baseColor.g}, ${255 - baseColor.b})`;
  gradient.addColorStop(1, complementary);
  
  ctx.fillStyle = gradient;
  ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
};

// Plasma effect
const renderPlasma = (ctx, surface, time) => {
  const bounds = getSurfaceBounds(surface.points);
  const width = Math.ceil(bounds.width);
  const height = Math.ceil(bounds.height);
  
  if (width <= 0 || height <= 0) return;
  
  // Create offscreen canvas for the effect
  const offscreenCanvas = document.createElement('canvas');
  offscreenCanvas.width = width;
  offscreenCanvas.height = height;
  const offscreenCtx = offscreenCanvas.getContext('2d');
  
  const imageData = offscreenCtx.createImageData(width, height);
  const data = imageData.data;
  
  const baseColor = parseColor(surface.color);
  const freq = 0.02 * surface.scale;
  const t = time * surface.speed;
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      
      const value = Math.sin(x * freq + t) +
                    Math.sin(y * freq * 0.8 + t * 0.7) +
                    Math.sin((x + y) * freq * 0.5 + t) +
                    Math.sin(Math.sqrt(x*x + y*y) * freq * 0.4 + t * 1.2);
      
      const normalized = (value + 4) / 8;
      
      data[i] = baseColor.r * normalized;
      data[i + 1] = baseColor.g * normalized;
      data[i + 2] = baseColor.b * normalized;
      data[i + 3] = 255;
    }
  }
  
  offscreenCtx.putImageData(imageData, 0, 0);
  
  // Draw the offscreen canvas into the clipped region
  ctx.drawImage(offscreenCanvas, bounds.x, bounds.y);
};

// Wave effect
const renderWave = (ctx, surface, time) => {
  const bounds = getSurfaceBounds(surface.points);
  const width = Math.ceil(bounds.width);
  const height = Math.ceil(bounds.height);
  
  if (width <= 0 || height <= 0) return;
  
  // Create offscreen canvas for the effect
  const offscreenCanvas = document.createElement('canvas');
  offscreenCanvas.width = width;
  offscreenCanvas.height = height;
  const offscreenCtx = offscreenCanvas.getContext('2d');
  
  const imageData = offscreenCtx.createImageData(width, height);
  const data = imageData.data;
  
  const baseColor = parseColor(surface.color);
  const centerX = width / 2;
  const centerY = height / 2;
  const t = time * surface.speed * 2;
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      
      const dx = x - centerX;
      const dy = y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      const wave = Math.sin(distance * 0.05 * surface.scale - t);
      const intensity = (wave + 1) / 2;
      
      data[i] = baseColor.r * intensity;
      data[i + 1] = baseColor.g * intensity;
      data[i + 2] = baseColor.b * intensity;
      data[i + 3] = 255;
    }
  }
  
  offscreenCtx.putImageData(imageData, 0, 0);
  
  // Draw the offscreen canvas into the clipped region
  ctx.drawImage(offscreenCanvas, bounds.x, bounds.y);
};

// Pulse effect
const renderPulse = (ctx, surface, time) => {
  const bounds = getSurfaceBounds(surface.points);
  const bpm = 120; // beats per minute
  const beatDuration = 60 / bpm;
  const pulseValue = Math.sin(time * surface.speed * Math.PI * 2 / beatDuration);
  const intensity = (pulseValue + 1) / 2;
  
  const baseColor = parseColor(surface.color);
  ctx.fillStyle = `rgb(${baseColor.r * intensity}, ${baseColor.g * intensity}, ${baseColor.b * intensity})`;
  ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
};

// Kaleidoscope effect
const renderKaleidoscope = (ctx, surface, time) => {
  const bounds = getSurfaceBounds(surface.points);
  const centerX = bounds.x + bounds.width / 2;
  const centerY = bounds.y + bounds.height / 2;
  const segments = 6;
  const rotation = time * surface.speed * 0.5;
  
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(rotation);
  
  const baseColor = parseColor(surface.color);
  
  for (let i = 0; i < segments; i++) {
    const angle = (Math.PI * 2 / segments) * i;
    ctx.save();
    ctx.rotate(angle);
    
    // Draw a pattern segment
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(bounds.width / 2, 0);
    ctx.lineTo(bounds.width / 2, bounds.height / 4);
    ctx.closePath();
    
    const hue = (i / segments) * 360;
    const rgb = hslToRgb(hue, 70, 60);
    ctx.fillStyle = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    ctx.fill();
    
    ctx.restore();
  }
  
  ctx.restore();
};

// Photo frame effect
const renderFrame = (ctx, surface, time) => {
  const bounds = getSurfaceBounds(surface.points);
  const frameWidth = Math.min(bounds.width, bounds.height) * 0.1 * surface.scale;
  const baseColor = parseColor(surface.color);
  
  // Inner content area (white)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bounds.x + frameWidth, bounds.y + frameWidth, 
               bounds.width - frameWidth * 2, bounds.height - frameWidth * 2);
  
  // Frame border with gradient
  const gradient = ctx.createLinearGradient(bounds.x, bounds.y, 
                                            bounds.x + bounds.width, bounds.y + bounds.height);
  gradient.addColorStop(0, surface.color);
  gradient.addColorStop(0.5, `rgb(${baseColor.r * 0.7}, ${baseColor.g * 0.7}, ${baseColor.b * 0.7})`);
  gradient.addColorStop(1, surface.color);
  
  ctx.fillStyle = gradient;
  
  // Top border
  ctx.fillRect(bounds.x, bounds.y, bounds.width, frameWidth);
  // Bottom border
  ctx.fillRect(bounds.x, bounds.y + bounds.height - frameWidth, bounds.width, frameWidth);
  // Left border
  ctx.fillRect(bounds.x, bounds.y, frameWidth, bounds.height);
  // Right border
  ctx.fillRect(bounds.x + bounds.width - frameWidth, bounds.y, frameWidth, bounds.height);
  
  // Inner shadow effect
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(bounds.x + frameWidth, bounds.y + frameWidth, 
                 bounds.width - frameWidth * 2, bounds.height - frameWidth * 2);
};

// Ornate frame effect
const renderOrnateFrame = (ctx, surface, time) => {
  const bounds = getSurfaceBounds(surface.points);
  const frameWidth = Math.min(bounds.width, bounds.height) * 0.15 * surface.scale;
  const baseColor = parseColor(surface.color);
  
  // Inner content area (white)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bounds.x + frameWidth, bounds.y + frameWidth, 
               bounds.width - frameWidth * 2, bounds.height - frameWidth * 2);
  
  // Outer frame
  ctx.fillStyle = surface.color;
  ctx.fillRect(bounds.x, bounds.y, bounds.width, frameWidth);
  ctx.fillRect(bounds.x, bounds.y + bounds.height - frameWidth, bounds.width, frameWidth);
  ctx.fillRect(bounds.x, bounds.y, frameWidth, bounds.height);
  ctx.fillRect(bounds.x + bounds.width - frameWidth, bounds.y, frameWidth, bounds.height);
  
  // Decorative corners
  const cornerSize = frameWidth * 0.7;
  ctx.fillStyle = `rgb(${baseColor.r * 1.3}, ${baseColor.g * 1.3}, ${baseColor.b * 1.3})`;
  
  // Top-left corner decoration
  ctx.beginPath();
  ctx.arc(bounds.x + frameWidth / 2, bounds.y + frameWidth / 2, cornerSize, 0, Math.PI * 2);
  ctx.fill();
  
  // Top-right corner
  ctx.beginPath();
  ctx.arc(bounds.x + bounds.width - frameWidth / 2, bounds.y + frameWidth / 2, cornerSize, 0, Math.PI * 2);
  ctx.fill();
  
  // Bottom-left corner
  ctx.beginPath();
  ctx.arc(bounds.x + frameWidth / 2, bounds.y + bounds.height - frameWidth / 2, cornerSize, 0, Math.PI * 2);
  ctx.fill();
  
  // Bottom-right corner
  ctx.beginPath();
  ctx.arc(bounds.x + bounds.width - frameWidth / 2, bounds.y + bounds.height - frameWidth / 2, cornerSize, 0, Math.PI * 2);
  ctx.fill();
  
  // Inner border
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.lineWidth = 3;
  ctx.strokeRect(bounds.x + frameWidth, bounds.y + frameWidth, 
                 bounds.width - frameWidth * 2, bounds.height - frameWidth * 2);
};

// Neon frame effect
const renderNeonFrame = (ctx, surface, time) => {
  const bounds = getSurfaceBounds(surface.points);
  const frameWidth = Math.min(bounds.width, bounds.height) * 0.08 * surface.scale;
  const baseColor = parseColor(surface.color);
  
  // Dark inner content
  ctx.fillStyle = '#000000';
  ctx.fillRect(bounds.x + frameWidth, bounds.y + frameWidth, 
               bounds.width - frameWidth * 2, bounds.height - frameWidth * 2);
  
  // Animated glow
  const pulse = Math.sin(time * surface.speed * 3) * 0.3 + 0.7;
  
  // Outer glow
  ctx.shadowBlur = 20;
  ctx.shadowColor = surface.color;
  ctx.strokeStyle = surface.color;
  ctx.lineWidth = frameWidth;
  ctx.globalAlpha = pulse;
  ctx.strokeRect(bounds.x + frameWidth / 2, bounds.y + frameWidth / 2, 
                 bounds.width - frameWidth, bounds.height - frameWidth);
  
  // Inner bright line
  ctx.shadowBlur = 10;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.globalAlpha = 1;
  ctx.strokeRect(bounds.x + frameWidth, bounds.y + frameWidth, 
                 bounds.width - frameWidth * 2, bounds.height - frameWidth * 2);
  
  ctx.shadowBlur = 0;
};

// Export all render functions
export const renderEffects = {
  solid: renderSolid,
  gradient: renderGradient,
  plasma: renderPlasma,
  wave: renderWave,
  pulse: renderPulse,
  kaleidoscope: renderKaleidoscope,
  frame: renderFrame,
  ornateFrame: renderOrnateFrame,
  neonFrame: renderNeonFrame
};
