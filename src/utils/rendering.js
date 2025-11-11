// Draw grid overlay
export const drawGrid = (ctx, gridSize, width, height) => {
  ctx.save();
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.3;
  
  // Vertical lines
  for (let x = 0; x <= width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  
  // Horizontal lines
  for (let y = 0; y <= height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  
  ctx.restore();
};

// Draw test patterns
export const drawTestPattern = (ctx, pattern, width, height) => {
  ctx.save();
  
  switch (pattern) {
    case 'checkerboard':
      drawCheckerboard(ctx, width, height);
      break;
    case 'colorbars':
      drawColorBars(ctx, width, height);
      break;
    case 'crosshair':
      drawCrosshair(ctx, width, height);
      break;
    case 'grid':
      drawTestGrid(ctx, width, height);
      break;
  }
  
  ctx.restore();
};

// Checkerboard pattern
const drawCheckerboard = (ctx, width, height) => {
  const squareSize = 50;
  
  for (let y = 0; y < height; y += squareSize) {
    for (let x = 0; x < width; x += squareSize) {
      const isEven = (Math.floor(x / squareSize) + Math.floor(y / squareSize)) % 2 === 0;
      ctx.fillStyle = isEven ? '#ffffff' : '#000000';
      ctx.fillRect(x, y, squareSize, squareSize);
    }
  }
};

// Color bars pattern
const drawColorBars = (ctx, width, height) => {
  const colors = [
    '#ffffff', // White
    '#ffff00', // Yellow
    '#00ffff', // Cyan
    '#00ff00', // Green
    '#ff00ff', // Magenta
    '#ff0000', // Red
    '#0000ff'  // Blue
  ];
  
  const barWidth = width / colors.length;
  
  colors.forEach((color, index) => {
    ctx.fillStyle = color;
    ctx.fillRect(index * barWidth, 0, barWidth, height);
  });
};

// Crosshair pattern
const drawCrosshair = (ctx, width, height) => {
  const centerX = width / 2;
  const centerY = height / 2;
  
  // Draw background
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
  
  // Draw crosshair
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  
  // Horizontal line
  ctx.beginPath();
  ctx.moveTo(0, centerY);
  ctx.lineTo(width, centerY);
  ctx.stroke();
  
  // Vertical line
  ctx.beginPath();
  ctx.moveTo(centerX, 0);
  ctx.lineTo(centerX, height);
  ctx.stroke();
  
  // Center circle
  ctx.beginPath();
  ctx.arc(centerX, centerY, 50, 0, Math.PI * 2);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.arc(centerX, centerY, 100, 0, Math.PI * 2);
  ctx.stroke();
  
  // Corner markers
  const markerSize = 50;
  const corners = [
    { x: 0, y: 0 },
    { x: width - markerSize, y: 0 },
    { x: 0, y: height - markerSize },
    { x: width - markerSize, y: height - markerSize }
  ];
  
  corners.forEach(corner => {
    ctx.strokeRect(corner.x, corner.y, markerSize, markerSize);
  });
};

// Test grid with numbers
const drawTestGrid = (ctx, width, height) => {
  const gridSize = 100;
  
  // Draw background
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
  
  // Draw grid lines
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  
  for (let x = 0; x <= width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  
  for (let y = 0; y <= height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  
  // Draw numbers
  ctx.fillStyle = '#ffffff';
  ctx.font = '12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  for (let y = 0; y <= height; y += gridSize) {
    for (let x = 0; x <= width; x += gridSize) {
      ctx.fillText(`${x},${y}`, x + gridSize / 2, y + gridSize / 2);
    }
  }
};
