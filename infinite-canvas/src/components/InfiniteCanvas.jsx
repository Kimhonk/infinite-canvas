import { useRef, useEffect, useState } from 'react';

const InfiniteCanvas = ({ tool, color, brushSize, shapes, selectedShapeIndex, onAddShape, onUpdateShape, onSelectShape, onInsertImage, onTextInputStart, onTextEdit, previewText, textInput }) => {
  const canvasRef = useRef(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isShapeDragging, setIsShapeDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState({ x: 0, y: 0 });
  const [currentPath, setCurrentPath] = useState(null);
  const [imageInput, setImageInput] = useState(null);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState(null);
  const [cursor, setCursor] = useState('default');
  const [lastClickTime, setLastClickTime] = useState(0);
  const [lastClickShapeIndex, setLastClickShapeIndex] = useState(null);
  const resizeHandleSize = 8;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      redraw();
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // 手动添加滚轮事件监听器，指定 { passive: false }
    const handleWheelManual = (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      const newScale = Math.max(0.1, Math.min(5, transform.scale * delta));
      
      const worldPos = screenToWorld(mouseX, mouseY);
      const newX = mouseX - worldPos.x * newScale;
      const newY = mouseY - worldPos.y * newScale;
      
      setTransform({ x: newX, y: newY, scale: newScale });
    };
    
    canvas.addEventListener('wheel', handleWheelManual, { passive: false });
    
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      canvas.removeEventListener('wheel', handleWheelManual);
    };
  }, [transform]);

  useEffect(() => {
    redraw();
  }, [transform, shapes, currentPath, selectedShapeIndex, previewText, textInput]);

  // 监控 tool 变化
  useEffect(() => {
    console.log('Tool changed to:', tool);
  }, [tool]);

  // 当 imageInput 状态改变时，自动触发文件选择器的点击
  useEffect(() => {
    if (imageInput) {
      console.log('Image input state changed, triggering file dialog');
      setTimeout(() => {
        const fileInput = document.querySelector('input[type="file"][accept="image/*"]');
        if (fileInput) {
          console.log('Found file input, clicking...');
          fileInput.click();
        } else {
          console.log('File input not found yet');
        }
      }, 100);
    }
  }, [imageInput]);

  const redraw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.scale, transform.scale);

    // 绘制网格背景
    drawGrid(ctx);

    // 绘制所有形状
    shapes.forEach((shape, index) => {
      drawShape(ctx, shape, index);
      // 绘制选中框（如果正在编辑这个文本，跳过绘制原始文本的选中框）
      if (index === selectedShapeIndex && !(textInput && textInput.editingIndex === index)) {
        drawSelectionBox(ctx, shape, index);
      }
    });

    // 绘制当前正在画的路径
    if (currentPath) {
      drawShape(ctx, currentPath, -1);
    }

    // 绘制预览文本（从prop传入）
    if (previewText) {
      drawShape(ctx, previewText, textInput && textInput.editingIndex !== undefined ? textInput.editingIndex : -1);
      // 显示选中框以查看文本框范围
      drawSelectionBox(ctx, previewText, textInput && textInput.editingIndex !== undefined ? textInput.editingIndex : -1);
    }

    ctx.restore();
  };

  const drawGrid = (ctx) => {
    const gridSize = 50;
    const startX = Math.floor(-transform.x / transform.scale / gridSize) * gridSize;
    const startY = Math.floor(-transform.y / transform.scale / gridSize) * gridSize;
    const endX = startX + window.innerWidth / transform.scale + gridSize * 2;
    const endY = startY + window.innerHeight / transform.scale + gridSize * 2;
    
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1 / transform.scale;
    
    for (let x = startX; x < endX; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
      ctx.stroke();
    }
    
    for (let y = startY; y < endY; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
      ctx.stroke();
    }
  };

  const drawShape = (ctx, shape, index) => {
    ctx.strokeStyle = shape.color;
    ctx.lineWidth = shape.brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    if (shape.type === 'path') {
      ctx.beginPath();
      if (shape.points.length > 0) {
        ctx.moveTo(shape.points[0].x, shape.points[0].y);
        for (let i = 1; i < shape.points.length; i++) {
          ctx.lineTo(shape.points[i].x, shape.points[i].y);
        }
      }
      ctx.stroke();
    } else if (shape.type === 'line') {
      ctx.beginPath();
      ctx.moveTo(shape.startX, shape.startY);
      ctx.lineTo(shape.endX, shape.endY);
      ctx.stroke();
    } else if (shape.type === 'rectangle') {
      ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
    } else if (shape.type === 'circle') {
      // 从边界框计算圆心和半径
      const centerX = shape.x + shape.width / 2;
      const centerY = shape.y + shape.height / 2;
      const radius = Math.min(Math.abs(shape.width), Math.abs(shape.height)) / 2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (shape.type === 'text') {
      ctx.fillStyle = shape.color;
      ctx.font = `${shape.fontSize || 18}px Arial`;
      ctx.textBaseline = 'top';
      const fontSize = shape.fontSize || 18;
      const lineHeight = fontSize * 1.2;
      
      // 如果正在编辑这个文本，使用预览文本的内容
      let displayText = shape.text;
      if (textInput && textInput.editingIndex === index && previewText) {
        displayText = previewText.text;
      }

      // 如果有指定的宽度限制，则进行自动换行
      if (shape.width && shape.width > 0) {
        // 先按换行符分割
        const paragraphs = displayText.split('\n');
        let currentY = shape.y;

        paragraphs.forEach(paragraph => {
          // 对每个段落进行自动换行
          const words = paragraph.split('');
          let currentLine = '';

          for (let i = 0; i < words.length; i++) {
            const testLine = currentLine + words[i];
            const metrics = ctx.measureText(testLine);

            if (metrics.width > shape.width && currentLine !== '') {
              // 当前行已满，绘制并换行
              ctx.fillText(currentLine, shape.x, currentY);
              currentLine = words[i];
              currentY += lineHeight;
            } else {
              currentLine = testLine;
            }
          }

          // 绘制最后一行
          if (currentLine !== '') {
            ctx.fillText(currentLine, shape.x, currentY);
            currentY += lineHeight;
          }
        });
      } else {
        // 没有宽度限制，直接按换行符显示
        const lines = displayText.split('\n');
        lines.forEach((line, index) => {
          ctx.fillText(line, shape.x, shape.y + index * lineHeight);
        });
      }
    } else if (shape.type === 'image' && shape.image) {
      ctx.drawImage(shape.image, shape.x, shape.y, shape.width, shape.height);
    }
  };

  const drawSelectionBox = (ctx, shape, index) => {
    const padding = 5;
    ctx.strokeStyle = '#2196F3';
    ctx.lineWidth = 2 / transform.scale;
    ctx.setLineDash([5 / transform.scale, 5 / transform.scale]);

    let bounds = getShapeBounds(shape);
    ctx.strokeRect(bounds.x - padding, bounds.y - padding, bounds.width + padding * 2, bounds.height + padding * 2);
    ctx.setLineDash([]);

    // 为所有图形类型绘制调整大小的控制点
    const handleSize = resizeHandleSize / transform.scale;
    ctx.fillStyle = '#2196F3';
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2 / transform.scale;

    // 四个角的控制点
    const handles = [
      { x: bounds.x - padding, y: bounds.y - padding }, // 左上
      { x: bounds.x + bounds.width + padding, y: bounds.y - padding }, // 右上
      { x: bounds.x + bounds.width + padding, y: bounds.y + bounds.height + padding }, // 右下
      { x: bounds.x - padding, y: bounds.y + bounds.height + padding } // 左下
    ];

    handles.forEach(handle => {
      ctx.beginPath();
      ctx.rect(handle.x - handleSize / 2, handle.y - handleSize / 2, handleSize, handleSize);
      ctx.fill();
      ctx.stroke();
    });
  };

  const getShapeBounds = (shape) => {
    if (shape.type === 'path') {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      shape.points.forEach(point => {
        minX = Math.min(minX, point.x);
        minY = Math.min(minY, point.y);
        maxX = Math.max(maxX, point.x);
        maxY = Math.max(maxY, point.y);
      });
      return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    } else if (shape.type === 'line') {
      return {
        x: Math.min(shape.startX, shape.endX),
        y: Math.min(shape.startY, shape.endY),
        width: Math.abs(shape.endX - shape.startX),
        height: Math.abs(shape.endY - shape.startY)
      };
    } else if (shape.type === 'rectangle') {
      return {
        x: Math.min(shape.x, shape.x + shape.width),
        y: Math.min(shape.y, shape.y + shape.height),
        width: Math.abs(shape.width),
        height: Math.abs(shape.height)
      };
    } else if (shape.type === 'circle') {
      return {
        x: Math.min(shape.x, shape.x + shape.width),
        y: Math.min(shape.y, shape.y + shape.height),
        width: Math.abs(shape.width),
        height: Math.abs(shape.height)
      };
    } else if (shape.type === 'text') {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const fontSize = shape.fontSize || 18;
      ctx.font = `${fontSize}px Arial`;
      const lineHeight = fontSize * 1.2;

      // 如果文本有指定的宽度，使用该宽度
      // 否则自动计算文本宽度
      let textWidth;
      let textHeight;

      if (shape.width && shape.width > 0) {
        // 使用指定的宽度
        textWidth = shape.width;

        // 计算文本实际高度（考虑自动换行）
        const paragraphs = shape.text.split('\n');
        let totalLines = 0;

        paragraphs.forEach(paragraph => {
          const words = paragraph.split('');
          let currentLine = '';
          let lineCount = 0;

          for (let i = 0; i < words.length; i++) {
            const testLine = currentLine + words[i];
            const metrics = ctx.measureText(testLine);

            if (metrics.width > shape.width && currentLine !== '') {
              lineCount++;
              currentLine = words[i];
            } else {
              currentLine = testLine;
            }
          }

          if (currentLine !== '') {
            lineCount++;
          }

          totalLines += lineCount;
        });

        textHeight = totalLines * lineHeight;
      } else {
        // 没有指定宽度，自动计算
        const lines = shape.text.split('\n');
        let maxWidth = 0;
        lines.forEach(line => {
          const metrics = ctx.measureText(line);
          maxWidth = Math.max(maxWidth, metrics.width);
        });

        textWidth = maxWidth;
        textHeight = lines.length * lineHeight;
      }

      return {
        x: shape.x,
        y: shape.y,
        width: textWidth,
        height: shape.height && shape.height > 0 ? shape.height : textHeight
      };
    } else if (shape.type === 'image') {
      return {
        x: shape.x,
        y: shape.y,
        width: shape.width,
        height: shape.height
      };
    }
  };

  const isPointInShape = (x, y, shape) => {
    const bounds = getShapeBounds(shape);
    const padding = 10;
    return x >= bounds.x - padding && x <= bounds.x + bounds.width + padding &&
           y >= bounds.y - padding && y <= bounds.y + bounds.height + padding;
  };

  const findResizeHandleAtPoint = (x, y, shape) => {
    const bounds = getShapeBounds(shape);
    const padding = 5;
    const handleSize = resizeHandleSize / transform.scale;

    // 四个角的控制点
    const handles = [
      { id: 'nw', x: bounds.x - padding, y: bounds.y - padding }, // 左上
      { id: 'ne', x: bounds.x + bounds.width + padding, y: bounds.y - padding }, // 右上
      { id: 'se', x: bounds.x + bounds.width + padding, y: bounds.y + bounds.height + padding }, // 右下
      { id: 'sw', x: bounds.x - padding, y: bounds.y + bounds.height + padding } // 左下
    ];

    for (const handle of handles) {
      if (x >= handle.x - handleSize / 2 && x <= handle.x + handleSize / 2 &&
          y >= handle.y - handleSize / 2 && y <= handle.y + handleSize / 2) {
        return handle.id;
      }
    }

    return null;
  };

  const findShapeAtPoint = (x, y) => {
    // 从后往前查找，优先选中上层的图形
    for (let i = shapes.length - 1; i >= 0; i--) {
      if (isPointInShape(x, y, shapes[i])) {
        return i;
      }
    }
    return null;
  };

  const screenToWorld = (screenX, screenY) => {
    return {
      x: (screenX - transform.x) / transform.scale,
      y: (screenY - transform.y) / transform.scale
    };
  };

  const moveShape = (shape, dx, dy) => {
    if (shape.type === 'path') {
      return {
        ...shape,
        points: shape.points.map(point => ({
          x: point.x + dx,
          y: point.y + dy
        }))
      };
    } else if (shape.type === 'line') {
      return {
        ...shape,
        startX: shape.startX + dx,
        startY: shape.startY + dy,
        endX: shape.endX + dx,
        endY: shape.endY + dy
      };
    } else if (shape.type === 'rectangle') {
      return {
        ...shape,
        x: shape.x + dx,
        y: shape.y + dy
      };
    } else if (shape.type === 'circle') {
      return {
        ...shape,
        x: shape.x + dx,
        y: shape.y + dy
      };
    } else if (shape.type === 'text' || shape.type === 'image') {
      return {
        ...shape,
        x: shape.x + dx,
        y: shape.y + dy
      };
    }
    return shape;
  };

  const resizeShape = (shape, handle, dx, dy, lastMouseX, lastMouseY, currentMouseX, currentMouseY) => {
    if (shape.type === 'rectangle' || shape.type === 'image') {
      let newX = shape.x;
      let newY = shape.y;
      let newWidth = shape.width;
      let newHeight = shape.height;

      // 计算最小尺寸限制
      const minSize = 10;

      switch (handle) {
        case 'nw': // 左上角
          newX += dx;
          newY += dy;
          newWidth -= dx;
          newHeight -= dy;
          // 限制：左上角不能超过右下角
          if (newWidth < minSize) {
            newWidth = minSize;
            newX = shape.x + shape.width - minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
            newY = shape.y + shape.height - minSize;
          }
          break;
        case 'ne': // 右上角
          newY += dy;
          newWidth += dx;
          newHeight -= dy;
          // 限制：右上角不能超过左下角
          if (newWidth < minSize) {
            newWidth = minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
            newY = shape.y + shape.height - minSize;
          }
          break;
        case 'se': // 右下角
          newWidth += dx;
          newHeight += dy;
          // 限制：右下角不能超过左上角
          if (newWidth < minSize) {
            newWidth = minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
          }
          break;
        case 'sw': // 左下角
          newX += dx;
          newWidth -= dx;
          newHeight += dy;
          // 限制：左下角不能超过右上角
          if (newWidth < minSize) {
            newWidth = minSize;
            newX = shape.x + shape.width - minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
          }
          break;
      }

      return {
        ...shape,
        x: newX,
        y: newY,
        width: newWidth,
        height: newHeight
      };
    } else if (shape.type === 'text') {
      // 文本按照矩形方式调整（基于边界框）
      const bounds = getShapeBounds(shape);
      const minSize = 10;

      let newX = bounds.x;
      let newY = bounds.y;
      let newWidth = bounds.width;
      let newHeight = bounds.height;

      switch (handle) {
        case 'nw': // 左上角
          newX += dx;
          newY += dy;
          newWidth -= dx;
          newHeight -= dy;
          // 限制：左上角不能超过右下角
          if (newWidth < minSize) {
            newWidth = minSize;
            newX = bounds.x + bounds.width - minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
            newY = bounds.y + bounds.height - minSize;
          }
          break;
        case 'ne': // 右上角
          newY += dy;
          newWidth += dx;
          newHeight -= dy;
          // 限制：右上角不能超过左下角
          if (newWidth < minSize) {
            newWidth = minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
            newY = bounds.y + bounds.height - minSize;
          }
          break;
        case 'se': // 右下角
          newWidth += dx;
          newHeight += dy;
          // 限制：右下角不能超过左上角
          if (newWidth < minSize) {
            newWidth = minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
          }
          break;
        case 'sw': // 左下角
          newX += dx;
          newWidth -= dx;
          newHeight += dy;
          // 限制：左下角不能超过右上角
          if (newWidth < minSize) {
            newWidth = minSize;
            newX = bounds.x + bounds.width - minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
          }
          break;
      }

      // 文本调整：字号保持18px不变，边框宽度可以调整
      const fixedFontSize = 18;

      // 计算新的位置和宽度
      let newPosX = shape.x;
      let newPosY = shape.y;

      switch (handle) {
        case 'nw': // 左上角 - 保持右下角位置不变
          newPosX = newX;
          newPosY = newY;
          break;
        case 'ne': // 右上角 - 保持左下角位置不变
          newPosY = newY;
          break;
        case 'se': // 右下角 - 保持左上角位置不变
          // 位置不变，只改变宽度和高度
          break;
        case 'sw': // 左下角 - 保持右上角位置不变
          newPosX = newX;
          break;
      }

      return {
        ...shape,
        x: newPosX,
        y: newPosY,
        width: newWidth,
        height: newHeight,
        fontSize: fixedFontSize
      };
    } else if (shape.type === 'circle') {
      // 圆形按照矩形方式调整（基于边界框，限制为正方形）
      const bounds = getShapeBounds(shape);
      const minSize = 10;

      let newX = bounds.x;
      let newY = bounds.y;
      let newWidth = bounds.width;
      let newHeight = bounds.height;

      switch (handle) {
        case 'nw': // 左上角
          newX += dx;
          newY += dy;
          newWidth -= dx;
          newHeight -= dy;
          // 限制：左上角不能超过右下角
          if (newWidth < minSize) {
            newWidth = minSize;
            newX = bounds.x + bounds.width - minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
            newY = bounds.y + bounds.height - minSize;
          }
          break;
        case 'ne': // 右上角
          newY += dy;
          newWidth += dx;
          newHeight -= dy;
          // 限制：右上角不能超过左下角
          if (newWidth < minSize) {
            newWidth = minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
            newY = bounds.y + bounds.height - minSize;
          }
          break;
        case 'se': // 右下角
          newWidth += dx;
          newHeight += dy;
          // 限制：右下角不能超过左上角
          if (newWidth < minSize) {
            newWidth = minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
          }
          break;
        case 'sw': // 左下角
          newX += dx;
          newWidth -= dx;
          newHeight += dy;
          // 限制：左下角不能超过右上角
          if (newWidth < minSize) {
            newWidth = minSize;
            newX = bounds.x + bounds.width - minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
          }
          break;
      }

      // 限制为正方形：使用较大的边作为正方形边长
      const size = Math.max(newWidth, newHeight);
      
      // 根据拖拽方向调整位置和大小
      switch (handle) {
        case 'nw': // 左上角
          if (newWidth !== size) {
            newWidth = size;
            newX = bounds.x + bounds.width - size;
          }
          if (newHeight !== size) {
            newHeight = size;
            newY = bounds.y + bounds.height - size;
          }
          break;
        case 'ne': // 右上角
          if (newHeight !== size) {
            newHeight = size;
            newY = bounds.y + bounds.height - size;
          }
          newWidth = size;
          break;
        case 'se': // 右下角
          newWidth = size;
          newHeight = size;
          break;
        case 'sw': // 左下角
          if (newWidth !== size) {
            newWidth = size;
            newX = bounds.x + bounds.width - size;
          }
          newHeight = size;
          break;
      }

      return {
        ...shape,
        x: newX,
        y: newY,
        width: newWidth,
        height: newHeight
      };
    } else if (shape.type === 'line') {
      // 直线按照矩形方式调整（基于边界框）
      const bounds = getShapeBounds(shape);
      const minSize = 10;

      // 保存原始方向信息
      const originalStartX = shape.startX;
      const originalEndX = shape.endX;
      const originalStartY = shape.startY;
      const originalEndY = shape.endY;

      // 判断原始方向
      const isStartLeft = originalStartX <= originalEndX;
      const isStartTop = originalStartY <= originalEndY;

      let newX = bounds.x;
      let newY = bounds.y;
      let newWidth = bounds.width;
      let newHeight = bounds.height;

      switch (handle) {
        case 'nw': // 左上角
          newX += dx;
          newY += dy;
          newWidth -= dx;
          newHeight -= dy;
          // 限制：左上角不能超过右下角
          if (newWidth < minSize) {
            newWidth = minSize;
            newX = bounds.x + bounds.width - minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
            newY = bounds.y + bounds.height - minSize;
          }
          break;
        case 'ne': // 右上角
          newY += dy;
          newWidth += dx;
          newHeight -= dy;
          // 限制：右上角不能超过左下角
          if (newWidth < minSize) {
            newWidth = minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
            newY = bounds.y + bounds.height - minSize;
          }
          break;
        case 'se': // 右下角
          newWidth += dx;
          newHeight += dy;
          // 限制：右下角不能超过左上角
          if (newWidth < minSize) {
            newWidth = minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
          }
          break;
        case 'sw': // 左下角
          newX += dx;
          newWidth -= dx;
          newHeight += dy;
          // 限制：左下角不能超过右上角
          if (newWidth < minSize) {
            newWidth = minSize;
            newX = bounds.x + bounds.width - minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
          }
          break;
      }

      // 根据新的边界框计算端点，保持原始方向
      let newStartX, newStartY, newEndX, newEndY;

      if (isStartLeft) {
        newStartX = newX;
        newEndX = newX + newWidth;
      } else {
        newStartX = newX + newWidth;
        newEndX = newX;
      }

      if (isStartTop) {
        newStartY = newY;
        newEndY = newY + newHeight;
      } else {
        newStartY = newY + newHeight;
        newEndY = newY;
      }

      return {
        ...shape,
        startX: newStartX,
        startY: newStartY,
        endX: newEndX,
        endY: newEndY
      };
    } else if (shape.type === 'path') {
      // 画笔路径按照矩形方式调整（基于边界框）
      const bounds = getShapeBounds(shape);
      const currentWidth = bounds.width;
      const currentHeight = bounds.height;
      const minSize = 10;

      if (currentWidth === 0 || currentHeight === 0) {
        return shape;
      }

      let newX = bounds.x;
      let newY = bounds.y;
      let newWidth = bounds.width;
      let newHeight = bounds.height;

      switch (handle) {
        case 'nw': // 左上角
          newX += dx;
          newY += dy;
          newWidth -= dx;
          newHeight -= dy;
          // 限制：左上角不能超过右下角
          if (newWidth < minSize) {
            newWidth = minSize;
            newX = bounds.x + bounds.width - minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
            newY = bounds.y + bounds.height - minSize;
          }
          break;
        case 'ne': // 右上角
          newY += dy;
          newWidth += dx;
          newHeight -= dy;
          // 限制：右上角不能超过左下角
          if (newWidth < minSize) {
            newWidth = minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
            newY = bounds.y + bounds.height - minSize;
          }
          break;
        case 'se': // 右下角
          newWidth += dx;
          newHeight += dy;
          // 限制：右下角不能超过左上角
          if (newWidth < minSize) {
            newWidth = minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
          }
          break;
        case 'sw': // 左下角
          newX += dx;
          newWidth -= dx;
          newHeight += dy;
          // 限制：左下角不能超过右上角
          if (newWidth < minSize) {
            newWidth = minSize;
            newX = bounds.x + bounds.width - minSize;
          }
          if (newHeight < minSize) {
            newHeight = minSize;
          }
          break;
      }

      // 计算缩放比例
      const scaleX = newWidth / currentWidth;
      const scaleY = newHeight / currentHeight;

      // 确定缩放中心点（保持对角点不变）
      let centerX, centerY;
      switch (handle) {
        case 'nw': // 左上角 - 以右下角为缩放中心
          centerX = bounds.x + bounds.width;
          centerY = bounds.y + bounds.height;
          break;
        case 'ne': // 右上角 - 以左下角为缩放中心
          centerX = bounds.x;
          centerY = bounds.y + bounds.height;
          break;
        case 'se': // 右下角 - 以左上角为缩放中心
          centerX = bounds.x;
          centerY = bounds.y;
          break;
        case 'sw': // 左下角 - 以右上角为缩放中心
          centerX = bounds.x + bounds.width;
          centerY = bounds.y;
          break;
      }

      // 缩放所有点
      const newPoints = shape.points.map(point => ({
        x: centerX + (point.x - centerX) * scaleX,
        y: centerY + (point.y - centerY) * scaleY
      }));

      return {
        ...shape,
        points: newPoints
      };
    }
  };


const handleMouseDown = (e) => {
    console.log('handleMouseDown called, tool:', tool, 'button:', e.button);

    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    if (e.button === 0 && e.ctrlKey) {
      // Ctrl+左键：平移画布
      setIsDragging(true);
      setLastMouse({ x: mouseX, y: mouseY });
    } else if (e.button === 0) {
      // 左键：绘图或选择
      const worldPos = screenToWorld(mouseX, mouseY);
      console.log('Left button clicked, tool:', tool, 'worldPos:', worldPos);

      if (tool === 'select') {
        // 选择工具：首先检测是否点击了调整大小的控制点
        if (selectedShapeIndex !== null) {
          const selectedShape = shapes[selectedShapeIndex];
          const resizeHandle = findResizeHandleAtPoint(worldPos.x, worldPos.y, selectedShape);
          if (resizeHandle) {
            setIsResizing(true);
            setResizeHandle(resizeHandle);
            setLastMouse({ x: worldPos.x, y: worldPos.y });
            return;
          }
        }

        // 检测是否点击了图形
        const clickedShapeIndex = findShapeAtPoint(worldPos.x, worldPos.y);
        if (clickedShapeIndex !== null) {
          const clickedShape = shapes[clickedShapeIndex];
          const currentTime = Date.now();

          // 检测双击文本
          if (clickedShape.type === 'text' &&
              lastClickShapeIndex === clickedShapeIndex &&
              currentTime - lastClickTime < 500) {
            // 双击文本，进入编辑模式
            onTextEdit(clickedShapeIndex, clickedShape);
            setLastClickTime(0);
            setLastClickShapeIndex(null);
            return;
          }

          setLastClickTime(currentTime);
          setLastClickShapeIndex(clickedShapeIndex);
          onSelectShape(clickedShapeIndex);
          setIsShapeDragging(true);
          setLastMouse({ x: worldPos.x, y: worldPos.y });
        } else {
          onSelectShape(null);
          setLastClickTime(0);
          setLastClickShapeIndex(null);
          // 未选中图形时，允许拖拽画布
          setIsDragging(true);
          setLastMouse({ x: mouseX, y: mouseY });
        }
      } else if (tool === 'text') {
        // 文本工具：首先检测是否点击了已有文本
        const clickedShapeIndex = findShapeAtPoint(worldPos.x, worldPos.y);
        if (clickedShapeIndex !== null) {
          const clickedShape = shapes[clickedShapeIndex];
          if (clickedShape.type === 'text') {
            // 点击了已有文本，进入编辑模式
            console.log('Text tool clicked on existing text at:', worldPos);
            onTextEdit(clickedShapeIndex, clickedShape);
            return;
          }
        }

        // 否则在点击位置创建新文本
        console.log('Text tool clicked at:', worldPos);
        onTextInputStart(worldPos.x, worldPos.y);
      } else if (tool === 'image') {
        // 图片工具：在点击位置触发文件选择
        console.log('Image tool clicked at:', worldPos);
        setImageInput({
          x: worldPos.x,
          y: worldPos.y
        });
      } else if (tool === 'brush') {
        setIsDrawing(true);
        setCurrentPath({
          type: 'path',
          points: [{ x: worldPos.x, y: worldPos.y }],
          color,
          brushSize
        });
      } else if (tool === 'line') {
        setIsDrawing(true);
        setCurrentPath({
          type: 'line',
          startX: worldPos.x,
          startY: worldPos.y,
          endX: worldPos.x,
          endY: worldPos.y,
          color,
          brushSize
        });
      } else if (tool === 'rectangle') {
        setIsDrawing(true);
        setCurrentPath({
          type: 'rectangle',
          x: worldPos.x,
          y: worldPos.y,
          width: 0,
          height: 0,
          color,
          brushSize
        });
      } else if (tool === 'circle') {
        setIsDrawing(true);
        setCurrentPath({
          type: 'circle',
          x: worldPos.x,
          y: worldPos.y,
          width: 0,
          height: 0,
          color,
          brushSize
        });
      }
    }
  };

  const handleMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    if (isDragging) {
      const dx = mouseX - lastMouse.x;
      const dy = mouseY - lastMouse.y;
      setTransform(prev => ({
        x: prev.x + dx,
        y: prev.y + dy,
        scale: prev.scale
      }));
      setLastMouse({ x: mouseX, y: mouseY });
    } else if (isResizing && selectedShapeIndex !== null) {
      const worldPos = screenToWorld(mouseX, mouseY);
      const dx = worldPos.x - lastMouse.x;
      const dy = worldPos.y - lastMouse.y;

      // 调整选中的图形大小
      const shape = shapes[selectedShapeIndex];
      const updatedShape = resizeShape(shape, resizeHandle, dx, dy, lastMouse.x, lastMouse.y, worldPos.x, worldPos.y);
      onUpdateShape(selectedShapeIndex, updatedShape);

      setLastMouse({ x: worldPos.x, y: worldPos.y });
    } else if (isShapeDragging && selectedShapeIndex !== null) {
      const worldPos = screenToWorld(mouseX, mouseY);
      const dx = worldPos.x - lastMouse.x;
      const dy = worldPos.y - lastMouse.y;

      // 移动选中的图形
      const shape = shapes[selectedShapeIndex];
      const updatedShape = moveShape(shape, dx, dy);
      onUpdateShape(selectedShapeIndex, updatedShape);

      setLastMouse({ x: worldPos.x, y: worldPos.y });
    } else if (isDrawing && currentPath) {
      const worldPos = screenToWorld(mouseX, mouseY);

      if (currentPath.type === 'path') {
        setCurrentPath(prev => ({
          ...prev,
          points: [...prev.points, { x: worldPos.x, y: worldPos.y }]
        }));
      } else if (currentPath.type === 'line') {
        setCurrentPath(prev => ({
          ...prev,
          endX: worldPos.x,
          endY: worldPos.y
        }));
      } else if (currentPath.type === 'rectangle') {
        setCurrentPath(prev => ({
          ...prev,
          width: worldPos.x - prev.x,
          height: worldPos.y - prev.y
        }));
      } else if (currentPath.type === 'circle') {
        // 圆形：限制为正方形边界框
        const dx = worldPos.x - currentPath.x;
        const dy = worldPos.y - currentPath.y;
        const size = Math.max(Math.abs(dx), Math.abs(dy)); // 使用较大的边作为正方形边长
        
        // 根据拖拽方向确定宽高的符号
        const width = dx >= 0 ? size : -size;
        const height = dy >= 0 ? size : -size;
        
        setCurrentPath(prev => ({
          ...prev,
          width: width,
          height: height
        }));
      }
    } else {
      // 更新光标样式
      if (tool === 'select' && selectedShapeIndex !== null) {
        const worldPos = screenToWorld(mouseX, mouseY);
        const selectedShape = shapes[selectedShapeIndex];
        const handle = findResizeHandleAtPoint(worldPos.x, worldPos.y, selectedShape);
        
        if (handle) {
          // 根据控制点位置设置光标
          const cursors = {
            'nw': 'nwse-resize',
            'ne': 'nesw-resize',
            'se': 'nwse-resize',
            'sw': 'nesw-resize'
          };
          setCursor(cursors[handle] || 'default');
        } else if (isPointInShape(worldPos.x, worldPos.y, selectedShape)) {
          setCursor('grab');
        } else {
          setCursor('default');
        }
      } else if (tool === 'select') {
        setCursor('default');
      } else {
        setCursor('crosshair');
      }
    }
  };

  const handleMouseUp = (e) => {
    if (isDragging) {
      setIsDragging(false);
    } else if (isResizing) {
      setIsResizing(false);
      setResizeHandle(null);
    } else if (isShapeDragging) {
      setIsShapeDragging(false);
    } else if (isDrawing && currentPath) {
      setIsDrawing(false);
      onAddShape(currentPath);
      setCurrentPath(null);
    }
  };

  const handleWheel = (e) => {
    // 阻止默认的滚动行为
    e.preventDefault();
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.max(0.1, Math.min(5, transform.scale * delta));
    
    const worldPos = screenToWorld(mouseX, mouseY);
    const newX = mouseX - worldPos.x * newScale;
    const newY = mouseY - worldPos.y * newScale;
    
    setTransform({ x: newX, y: newY, scale: newScale });
  };

  const handleImageInputChange = (e) => {
    const file = e.target.files[0];
    console.log('Image input change, file:', file);
    if (!file || !imageInput) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // 计算合适的显示尺寸（最大500px）
        const maxSize = 500;
        let width = img.width;
        let height = img.height;
        
        if (width > maxSize || height > maxSize) {
          const ratio = Math.min(maxSize / width, maxSize / height);
          width *= ratio;
          height *= ratio;
        }

        onAddShape({
          type: 'image',
          x: imageInput.x,
          y: imageInput.y,
          width,
          height,
          image: img,
          imageData: event.target.result
        });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    setImageInput(null);
    e.target.value = ''; // 重置文件输入
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          top: '50px',
          left: 0,
          cursor: isDragging ? 'grabbing' :
                 isResizing ? cursor :
                 isShapeDragging ? 'grabbing' :
                 cursor
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
      
      {/* 图片文件选择器 */}
      {imageInput && (
        <>
          {console.log('Rendering image input')}
          <input
            type="file"
            accept="image/*"
            autoFocus
            onChange={handleImageInputChange}
            style={{
              position: 'absolute',
              left: '-9999px',
              top: '-9999px',
              opacity: 0
            }}
          />
        </>
      )}
    </>
  );
};

export default InfiniteCanvas;
