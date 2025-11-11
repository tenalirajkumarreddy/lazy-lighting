// Background effect rendering functions

// Moving colors effect
export const renderMovingColors = (ctx, time, speed, width, height) => {
  const gradient = ctx.createLinearGradient(
    Math.sin(time * speed) * width,
    Math.cos(time * speed) * height,
    Math.sin(time * speed + Math.PI) * width,
    Math.cos(time * speed + Math.PI) * height
  );
  
  const hue1 = (time * speed * 30) % 360;
  const hue2 = (hue1 + 120) % 360;
  const hue3 = (hue1 + 240) % 360;
  
  gradient.addColorStop(0, `hsl(${hue1}, 70%, 50%)`);
  gradient.addColorStop(0.5, `hsl(${hue2}, 70%, 50%)`);
  gradient.addColorStop(1, `hsl(${hue3}, 70%, 50%)`);
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
};

// Moving stripes effect
export const renderMovingStripes = (ctx, time, speed, width, height) => {
  const stripeWidth = 50;
  const offset = (time * speed * 100) % (stripeWidth * 2);
  
  for (let x = -stripeWidth * 2 + offset; x < width + stripeWidth; x += stripeWidth * 2) {
    const hue = ((x / 10) + time * speed * 50) % 360;
    ctx.fillStyle = `hsl(${hue}, 70%, 50%)`;
    ctx.fillRect(x, 0, stripeWidth, height);
  }
};

// Vertical moving stripes
export const renderVerticalStripes = (ctx, time, speed, width, height) => {
  const stripeHeight = 50;
  const offset = (time * speed * 100) % (stripeHeight * 2);
  
  for (let y = -stripeHeight * 2 + offset; y < height + stripeHeight; y += stripeHeight * 2) {
    const hue = ((y / 10) + time * speed * 50) % 360;
    ctx.fillStyle = `hsl(${hue}, 70%, 50%)`;
    ctx.fillRect(0, y, width, stripeHeight);
  }
};

// Diagonal stripes effect
export const renderDiagonalStripes = (ctx, time, speed, width, height) => {
  const stripeWidth = 60;
  const offset = (time * speed * 100) % (stripeWidth * 2);
  
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(Math.PI / 4);
  
  const maxDim = Math.sqrt(width * width + height * height);
  
  for (let x = -maxDim + offset; x < maxDim; x += stripeWidth * 2) {
    const hue = ((x / 10) + time * speed * 50) % 360;
    ctx.fillStyle = `hsl(${hue}, 70%, 50%)`;
    ctx.fillRect(x - maxDim / 2, -maxDim, stripeWidth, maxDim * 2);
  }
  
  ctx.restore();
};

// Particles effect
export const renderParticles = (ctx, time, speed, width, height) => {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
  
  const particleCount = 100;
  
  for (let i = 0; i < particleCount; i++) {
    const x = ((i * 137.5 + time * speed * 50) % width);
    const y = ((i * 234.7 + time * speed * 30) % height);
    const size = 2 + Math.sin(time * speed * 2 + i) * 2;
    const hue = (i * 3.6 + time * speed * 100) % 360;
    
    ctx.fillStyle = `hsl(${hue}, 70%, 60%)`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
};

// Grid lines effect
export const renderGridLines = (ctx, time, speed, width, height) => {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
  
  const gridSize = 50;
  const offset = (time * speed * 30) % gridSize;
  const hue = (time * speed * 50) % 360;
  
  ctx.strokeStyle = `hsl(${hue}, 70%, 50%)`;
  ctx.lineWidth = 2;
  
  // Vertical lines
  for (let x = offset; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  
  // Horizontal lines
  for (let y = offset; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
};

// Pulsing grid effect
export const renderPulsingGrid = (ctx, time, speed, width, height) => {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
  
  const gridSize = 80;
  const pulse = Math.sin(time * speed * 3) * 0.5 + 0.5;
  
  for (let y = 0; y < height; y += gridSize) {
    for (let x = 0; x < width; x += gridSize) {
      const distance = Math.sqrt(
        Math.pow(x - width / 2, 2) + Math.pow(y - height / 2, 2)
      );
      const delay = distance / 500;
      const localPulse = Math.sin(time * speed * 3 - delay) * 0.5 + 0.5;
      const hue = (distance / 5 + time * speed * 50) % 360;
      
      ctx.fillStyle = `hsla(${hue}, 70%, 50%, ${localPulse * 0.8})`;
      ctx.fillRect(x, y, gridSize - 2, gridSize - 2);
    }
  }
};

// Radial waves effect
export const renderRadialWaves = (ctx, time, speed, width, height) => {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
  
  const centerX = width / 2;
  const centerY = height / 2;
  const maxRadius = Math.sqrt(width * width + height * height) / 2;
  
  for (let r = 0; r < maxRadius; r += 30) {
    const wave = Math.sin(r / 50 - time * speed * 2);
    const alpha = (wave + 1) / 2 * 0.7;
    const hue = (r / 3 + time * speed * 50) % 360;
    
    ctx.strokeStyle = `hsla(${hue}, 70%, 50%, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, centerY, r + (time * speed * 30) % 30, 0, Math.PI * 2);
    ctx.stroke();
  }
};

// Matrix rain effect
export const renderMatrixRain = (ctx, time, speed, width, height) => {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
  ctx.fillRect(0, 0, width, height);
  
  const columns = Math.floor(width / 20);
  const drops = [];
  
  for (let i = 0; i < columns; i++) {
    if (!drops[i]) drops[i] = Math.random() * height;
    
    const x = i * 20;
    const y = drops[i];
    
    ctx.fillStyle = '#0F0';
    ctx.font = '15px monospace';
    ctx.fillText(String.fromCharCode(Math.random() * 128), x, y);
    
    if (y > height && Math.random() > 0.975) {
      drops[i] = 0;
    }
    drops[i] += speed * 20;
  }
};

// Starfield effect
export const renderStarfield = (ctx, time, speed, width, height) => {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
  
  const starCount = 200;
  const centerX = width / 2;
  const centerY = height / 2;
  
  for (let i = 0; i < starCount; i++) {
    const angle = (i / starCount) * Math.PI * 2;
    const distance = (((time * speed * 100 + i * 50) % 1000)) / 1000;
    const x = centerX + Math.cos(angle) * distance * width / 2;
    const y = centerY + Math.sin(angle) * distance * height / 2;
    const size = distance * 3;
    
    ctx.fillStyle = `rgba(255, 255, 255, ${distance})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
};

// Plasma background
export const renderPlasmaBackground = (ctx, time, speed, width, height) => {
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;
  
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const value = Math.sin(x / 50 + time * speed) +
                    Math.sin(y / 30 + time * speed * 0.7) +
                    Math.sin((x + y) / 40 + time * speed) +
                    Math.sin(Math.sqrt(x*x + y*y) / 50 + time * speed * 1.2);
      
      const hue = ((value * 60 + time * speed * 50) % 360);
      const rgb = hslToRgb(hue, 70, 50);
      
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const i = ((y + dy) * width + (x + dx)) * 4;
          if (i < data.length) {
            data[i] = rgb.r;
            data[i + 1] = rgb.g;
            data[i + 2] = rgb.b;
            data[i + 3] = 255;
          }
        }
      }
    }
  }
  
  ctx.putImageData(imageData, 0, 0);
};

// Helper function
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

export const backgroundEffects = {
  none: null,
  movingColors: renderMovingColors,
  movingStripes: renderMovingStripes,
  verticalStripes: renderVerticalStripes,
  diagonalStripes: renderDiagonalStripes,
  particles: renderParticles,
  gridLines: renderGridLines,
  pulsingGrid: renderPulsingGrid,
  radialWaves: renderRadialWaves,
  matrixRain: renderMatrixRain,
  starfield: renderStarfield,
  plasmaBackground: renderPlasmaBackground
};
