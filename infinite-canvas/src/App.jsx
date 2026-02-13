import React, { useState, useEffect } from 'react';
import InfiniteCanvas from './components/InfiniteCanvas';
import Toolbar from './components/Toolbar';
import WorkspacePanel from './components/WorkspacePanel';
import './App.css';

// 离开确认对话框组件
function LeaveConfirmDialog({ isOpen, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
        maxWidth: '400px',
        minWidth: '300px'
      }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#333' }}>
          确认关闭文件?
        </h3>
        <p style={{ margin: '0 0 24px 0', fontSize: '14px', color: '#666', lineHeight: '1.5' }}>
          您有未保存的内容。关闭前是否要保存您的工作?
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            onClick={onCancel}
            style={{
              padding: '10px 20px',
              border: '1px solid #ddd',
              backgroundColor: 'white',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              color: '#666'
            }}
          >
            取消
          </button>
          <button
            onClick={() => onConfirm(false)}
            style={{
              padding: '10px 20px',
              border: 'none',
              backgroundColor: '#ff4d4f',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              color: 'white'
            }}
          >
            直接关闭
          </button>
          <button
            onClick={() => onConfirm(true)}
            style={{
              padding: '10px 20px',
              border: 'none',
              backgroundColor: '#1890ff',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              color: 'white'
            }}
          >
            保存后关闭
          </button>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [tool, setTool] = useState('select');
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(3);
  const [shapes, setShapes] = useState([]);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [selectedShapeIndex, setSelectedShapeIndex] = useState(null);
  const [textInput, setTextInput] = useState(null); // { x, y, editingIndex }
  const [inputValue, setInputValue] = useState('');
  const [previewText, setPreviewText] = useState(null); // 实时预览文本
  const [isEditing, setIsEditing] = useState(false); // 是否正在编辑
  const [currentFileHandle, setCurrentFileHandle] = useState(null); // 当前打开的文件句柄
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false); // 是否有未保存的更改
  const [showLeaveDialog, setShowLeaveDialog] = useState(false); // 是否显示关闭确认对话框
  const [pendingNavigation, setPendingNavigation] = useState(null); // 待处理的关闭操作
  const [originalFileShapes, setOriginalFileShapes] = useState(null); // 原始文件内容(用于检测更新)

  // 判断保存按钮是否应该禁用
  const isSaveDisabled = () => {
    // 如果是新画布(没有文件句柄),有内容时可以保存
    if (!currentFileHandle) {
      return !hasUnsavedChanges; // 没有未保存的更改时禁用
    }
    // 如果是本地文件,有更新时可以保存
    return !hasUnsavedChanges; // 没有未保存的更改时禁用
  };

  // 判断关闭按钮是否应该禁用
  const isCloseDisabled = () => {
    // 如果是新画布,没有内容时禁用
    if (!currentFileHandle) {
      return shapes.length === 0; // 没有内容时禁用
    }
    // 如果是本地文件,始终可用(无论是否有更新)
    return false;
  };

  // 判断清空按钮是否应该禁用
  const isClearDisabled = () => {
    return shapes.length === 0; // 没有内容时禁用
  };

  // 比较两个形状数组是否相同
  const areShapesEqual = (shapes1, shapes2) => {
    if (!shapes1 || !shapes2) return false;
    if (shapes1.length !== shapes2.length) return false;
    
    // 深度比较每个形状
    const str1 = JSON.stringify(shapes1);
    const str2 = JSON.stringify(shapes2);
    return str1 === str2;
  };

  const addToHistory = (newShapes) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push([...newShapes]);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleAddShape = (shape) => {
    const newShapes = [...shapes, shape];
    setShapes(newShapes);
    addToHistory(newShapes);
    
    // 检查是否有未保存的更改
    if (currentFileHandle || originalFileShapes !== null) {
      // 如果是本地文件或者新画布已经保存过,检查与原始内容是否有变化
      const hasChanges = !areShapesEqual(newShapes, originalFileShapes);
      setHasUnsavedChanges(hasChanges);
    } else {
      // 如果是新画布且从未保存过,只要有内容就认为有未保存的更改
      setHasUnsavedChanges(true);
    }
  };

  const handleUpdateShape = (index, updatedShape) => {
    const newShapes = [...shapes];
    newShapes[index] = updatedShape;
    setShapes(newShapes);
    addToHistory(newShapes);
    
    // 检查是否有未保存的更改
    if (currentFileHandle || originalFileShapes !== null) {
      // 如果是本地文件或者新画布已经保存过,检查与原始内容是否有变化
      const hasChanges = !areShapesEqual(newShapes, originalFileShapes);
      setHasUnsavedChanges(hasChanges);
    } else {
      // 如果是新画布且从未保存过,只要有内容就认为有未保存的更改
      setHasUnsavedChanges(true);
    }
  };

  const handleSelectShape = (index) => {
    setSelectedShapeIndex(index);
  };

  // 开始文本输入
  const handleTextInputStart = (x, y) => {
    console.log('handleTextInputStart called:', { x, y });
    // 如果已经在编辑其他文本且有内容，先保存
    if (isEditing && inputValue.trim()) {
      console.log('Auto-saving previous text:', inputValue);
      saveText();
    }
    // 创建新的文本输入状态
    setTextInput({ x, y, editingIndex: undefined });
    setInputValue('');
    // 立即创建空的预览文本，以便显示选中框
    setPreviewText({
      type: 'text',
      x,
      y,
      text: '',
      color,
      fontSize: 18,
      width: 200,
      height: 0  // 空文本时高度为0，由画布计算默认高度
    });
    setIsEditing(true);
    // 清空选中状态，避免显示选中框
    setSelectedShapeIndex(null);
  };

  // 编辑已有文本
  const handleTextEdit = (index, shape) => {
    console.log('handleTextEdit called:', index, shape);
    // 如果已经在编辑其他文本且有内容，先保存
    if (isEditing && inputValue.trim()) {
      console.log('Auto-saving previous text:', inputValue);
      saveText();
    }
    setTextInput({ x: shape.x, y: shape.y, editingIndex: index });
    setInputValue(shape.text);
    // 立即创建预览文本，以便显示选中框
    // 使用原始文本的实际高度，如果不存在则设为0由画布计算
    setPreviewText({
      type: 'text',
      x: shape.x,
      y: shape.y,
      text: shape.text,
      color: shape.color,
      fontSize: shape.fontSize || 18,
      width: shape.width || 200,
      height: shape.height || 0  // 使用原始高度，如果为0则由画布计算
    });
    setIsEditing(true);
    // 保持选中状态，显示选中框以查看文本框范围
    setSelectedShapeIndex(index);
  };

  // 文本输入变化
  const handleTextInputChange = (e) => {
    const newValue = e.target.value;
    console.log('handleTextInputChange called, newValue:', `"${newValue}"`);
    setInputValue(newValue);

    // 实时预览
    if (textInput) {
      setPreviewText({
        type: 'text',
        x: textInput.x,
        y: textInput.y,
        text: newValue,
        color,
        fontSize: 18,
        width: 200,
        height: newValue ? 0 : 22  // 空文本时使用默认高度为 fontSize * 1.2，有文本时由画布计算
      });
    }
  };

  // 保存文本
  const saveText = () => {
    if (!textInput || !inputValue.trim()) {
      clearTextState();
      return;
    }

    if (textInput.editingIndex !== undefined) {
      // 编辑模式：更新已有文本
      const shape = shapes[textInput.editingIndex];
      const updatedShape = { ...shape, text: inputValue };
      handleUpdateShape(textInput.editingIndex, updatedShape);
      console.log('Text updated:', inputValue);
    } else {
      // 新建模式：创建新文本
      handleAddShape({
        type: 'text',
        x: textInput.x,
        y: textInput.y,
        text: inputValue,
        color,
        fontSize: 18,
        width: 200,
        height: 0
      });
      console.log('Text saved:', inputValue);
    }
    clearTextState();
  };

  // 清除文本状态
  const clearTextState = () => {
    setTextInput(null);
    setInputValue('');
    setPreviewText(null);
    setIsEditing(false);
  };

  // 文本输入完成（失焦时保存）
  const handleTextInputBlur = () => {
    console.log('handleTextInputBlur called, isEditing:', isEditing, 'inputValue:', `"${inputValue}"`, 'hasContent:', inputValue.trim() !== '');

    // 保存当前状态到局部变量
    const currentIsEditing = isEditing;
    const currentInputValue = inputValue;

    // 延迟处理，给其他事件（如点击画布）一个机会先执行
    setTimeout(() => {
      // 如果已经在编辑新的文本，说明是用户点击了画布，不需要在这里保存
      if (textInput && currentIsEditing && currentInputValue !== inputValue) {
        console.log('Switching to new text input, not saving in blur handler');
        return;
      }

      // 否则，如果有内容则保存
      if (currentIsEditing && currentInputValue.trim()) {
        console.log('Saving text in blur handler:', currentInputValue);
        saveText();
      } else {
        console.log('Not saving - no content');
        clearTextState();
      }
    }, 100);
  };

  // 取消文本输入
  const handleTextInputCancel = () => {
    console.log('handleTextInputCancel called');
    clearTextState();
  };

  const handleDeleteShape = () => {
    if (selectedShapeIndex !== null) {
      const newShapes = shapes.filter((_, index) => index !== selectedShapeIndex);
      setShapes(newShapes);
      addToHistory(newShapes);
      setSelectedShapeIndex(null);
      
      // 检查是否有未保存的更改
      if (currentFileHandle || originalFileShapes !== null) {
        const hasChanges = !areShapesEqual(newShapes, originalFileShapes);
        setHasUnsavedChanges(hasChanges);
      } else {
        setHasUnsavedChanges(true);
      }
    }
  };

  const handleColorChange = (newColor) => {
    setColor(newColor);
    // 如果有选中的图形，更新其颜色
    if (selectedShapeIndex !== null) {
      const shape = shapes[selectedShapeIndex];
      // 只更新支持颜色的图形类型
      if (['text', 'brush', 'line', 'rectangle', 'circle'].includes(shape.type)) {
        const updatedShape = { ...shape, color: newColor };
        handleUpdateShape(selectedShapeIndex, updatedShape);
      }
    }
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const newShapes = [...history[newIndex]];
      setShapes(newShapes);
      
      // 检查是否有未保存的更改
      if (currentFileHandle || originalFileShapes !== null) {
        const hasChanges = !areShapesEqual(newShapes, originalFileShapes);
        setHasUnsavedChanges(hasChanges);
      } else {
        setHasUnsavedChanges(true);
      }
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const newShapes = [...history[newIndex]];
      setShapes(newShapes);
      
      // 检查是否有未保存的更改
      if (currentFileHandle || originalFileShapes !== null) {
        const hasChanges = !areShapesEqual(newShapes, originalFileShapes);
        setHasUnsavedChanges(hasChanges);
      } else {
        setHasUnsavedChanges(true);
      }
    }
  };

  const handleClear = () => {
    if (isClearDisabled()) {
      // 如果清空按钮应该禁用,不执行任何操作
      return;
    }
    setShapes([]);
    addToHistory([]);
    setHasUnsavedChanges(true); // 清空画布也算作更改
  };

  // 关闭当前文件，回到原始画布状态
  const handleClose = () => {
    if (isCloseDisabled()) {
      // 如果关闭按钮应该禁用,不执行任何操作
      return;
    }

    if (hasUnsavedChanges) {
      // 有未保存的更改,显示关闭确认对话框
      setPendingNavigation({ type: 'close' });
      setShowLeaveDialog(true);
    } else {
      // 没有未保存的更改,直接关闭
      resetToInitialState();
    }
  };

  // 重置到初始状态
  const resetToInitialState = () => {
    setShapes([]);
    setHistory([]);
    setHistoryIndex(-1);
    setSelectedShapeIndex(null);
    setCurrentFileHandle(null);
    setOriginalFileShapes(null); // 重置原始文件内容
    setHasUnsavedChanges(false);
    setTextInput(null);
    setInputValue('');
    setPreviewText(null);
    setIsEditing(false);
  };

  const handleSave = async () => {
    const data = {
      shapes,
      timestamp: new Date().toISOString()
    };

    // 如果有当前打开的文件句柄，使用 File System Access API 保存到原文件
    if (currentFileHandle) {
      try {
        console.log('使用File System Access API保存到原文件');
        const writable = await currentFileHandle.createWritable();
        const dataStr = JSON.stringify(data, null, 2);
        await writable.write(dataStr);
        await writable.close();
        setHasUnsavedChanges(false);
        setOriginalFileShapes([...shapes]); // 更新原始文件内容
        alert('文件已保存！');
        return Promise.resolve(); // 成功保存，返回已解决的Promise
      } catch (error) {
        console.error('保存文件失败:', error);
        const errorMsg = '保存文件失败，将另存为新文件';
        alert(errorMsg);
        // 继续执行下面的代码，尝试另存为新文件
        // 标记错误已处理,避免重复显示错误
        error.handled = true;
      }
    }

    // 否则，保存为新文件
    return new Promise((resolve, reject) => {
      try {
        const dataStr = JSON.stringify(data, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const filename = `infinite-canvas-${Date.now()}.json`;
        
        console.log('开始保存文件:', filename, '大小:', blob.size, '字节');
        
        // 创建一个简单的下载函数
        const downloadFile = () => {
          try {
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.style.position = 'absolute';
            a.style.left = '-9999px';
            
            document.body.appendChild(a);
            
            // 使用dispatchEvent来模拟点击
            const clickEvent = new MouseEvent('click', {
              view: window,
              bubbles: true,
              cancelable: false
            });
            
            a.dispatchEvent(clickEvent);
            
            // 立即设置未保存状态为 false
            setHasUnsavedChanges(false);
            setOriginalFileShapes([...shapes]);
            
            // 延迟清理
            setTimeout(() => {
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
              alert('文件已保存为: ' + filename);
              resolve();
            }, 100);
          } catch (error) {
            console.error('下载文件失败:', error);
            const downloadError = new Error('下载文件失败: ' + error.message);
            downloadError.handled = true;
            reject(downloadError);
          }
        };
        
        // 立即执行下载
        downloadFile();
      } catch (error) {
        console.error('文件保存失败:', error);
        // 标记错误已处理
        error.handled = true;
        reject(error);
      }
    });
  };

  const handleOpen = async () => {
    // 使用 File System Access API（如果支持）
    if ('showOpenFilePicker' in window) {
      try {
        const [fileHandle] = await window.showOpenFilePicker({
          types: [{
            description: 'JSON Files',
            accept: { 'application/json': ['.json'] }
          }],
          multiple: false
        });

        const file = await fileHandle.getFile();
        const content = await file.text();
        const data = JSON.parse(content);

        if (data.shapes && Array.isArray(data.shapes)) {
          setShapes(data.shapes);
          setHistory([data.shapes]);
          setHistoryIndex(0);
          setCurrentFileHandle(fileHandle); // 保存文件句柄
          setOriginalFileShapes([...data.shapes]); // 保存原始文件内容
          setHasUnsavedChanges(false); // 重置未保存状态
          alert(`文件 "${file.name}" 加载成功！`);
        } else {
          alert('无效的文件格式');
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('打开文件失败:', error);
          alert('无法打开文件：' + error.message);
        }
      }
    } else {
      // 浏览器不支持 File System Access API，使用隐藏的文件输入框
      const input = document.getElementById('file-input');
      if (input) {
        input.click();
      }
    }
  };

  // 处理传统文件输入框的文件选择（用于不支持 File System Access API 的浏览器）
  const handleFileInputChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.shapes && Array.isArray(data.shapes)) {
          setShapes(data.shapes);
          setHistory([data.shapes]);
          setHistoryIndex(0);
          setCurrentFileHandle(null); // 传统方式无法获取文件句柄
          setOriginalFileShapes([...data.shapes]); // 保存原始文件内容
          setHasUnsavedChanges(false); // 重置未保存状态
          alert('文件加载成功！');
        } else {
          alert('无效的文件格式');
        }
      } catch (error) {
        alert('无法解析文件：' + error.message);
      }
    };
    reader.readAsText(file);
    // 重置文件输入，允许重复选择同一文件
    event.target.value = '';
  };

  const handleExport = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    // 创建临时画布来导出整个画布内容
    const tempCanvas = document.createElement('canvas');
    const ctx = tempCanvas.getContext('2d');

    // 计算所有形状的边界
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    shapes.forEach(shape => {
      if (shape.type === 'path') {
        shape.points.forEach(point => {
          minX = Math.min(minX, point.x);
          minY = Math.min(minY, point.y);
          maxX = Math.max(maxX, point.x);
          maxY = Math.max(maxY, point.y);
        });
      } else if (shape.type === 'line') {
        minX = Math.min(minX, shape.startX, shape.endX);
        minY = Math.min(minY, shape.startY, shape.endY);
        maxX = Math.max(maxX, shape.startX, shape.endX);
        maxY = Math.max(maxY, shape.startY, shape.endY);
      } else if (shape.type === 'rectangle') {
        minX = Math.min(minX, shape.x, shape.x + shape.width);
        minY = Math.min(minY, shape.y, shape.y + shape.height);
        maxX = Math.max(maxX, shape.x, shape.x + shape.width);
        maxY = Math.max(maxY, shape.y, shape.y + shape.height);
      } else if (shape.type === 'circle') {
        minX = Math.min(minX, shape.centerX - shape.radius);
        minY = Math.min(minY, shape.centerY - shape.radius);
        maxX = Math.max(maxX, shape.centerX + shape.radius);
        maxY = Math.max(maxY, shape.centerY + shape.radius);
      } else if (shape.type === 'text') {
        minX = Math.min(minX, shape.x);
        minY = Math.min(minY, shape.y);
        maxX = Math.max(maxX, shape.x + 200); // 估算文本宽度
        maxY = Math.max(maxY, shape.y + (shape.fontSize || 20));
      } else if (shape.type === 'image') {
        minX = Math.min(minX, shape.x);
        minY = Math.min(minY, shape.y);
        maxX = Math.max(maxX, shape.x + shape.width);
        maxY = Math.max(maxY, shape.y + shape.height);
      }
    });

    // 如果没有形状，导出空白区域
    if (minX === Infinity) {
      minX = 0;
      minY = 0;
      maxX = 800;
      maxY = 600;
    }

    // 添加边距
    const padding = 50;
    minX -= padding;
    minY -= padding;
    maxX += padding;
    maxY += padding;

    const width = maxX - minX;
    const height = maxY - minY;

    tempCanvas.width = width;
    tempCanvas.height = height;

    // 绘制白色背景
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, width, height);

    // 绘制所有形状
    ctx.save();
    ctx.translate(-minX, -minY);

    shapes.forEach(shape => {
      if (shape.type === 'path') {
        ctx.strokeStyle = shape.color;
        ctx.lineWidth = shape.brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        if (shape.points.length > 0) {
          ctx.moveTo(shape.points[0].x, shape.points[0].y);
          for (let i = 1; i < shape.points.length; i++) {
            ctx.lineTo(shape.points[i].x, shape.points[i].y);
          }
        }
        ctx.stroke();
      } else if (shape.type === 'line') {
        ctx.strokeStyle = shape.color;
        ctx.lineWidth = shape.brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(shape.startX, shape.startY);
        ctx.lineTo(shape.endX, shape.endY);
        ctx.stroke();
      } else if (shape.type === 'rectangle') {
        ctx.strokeStyle = shape.color;
        ctx.lineWidth = shape.brushSize;
        ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
      } else if (shape.type === 'circle') {
        ctx.strokeStyle = shape.color;
        ctx.lineWidth = shape.brushSize;
        ctx.beginPath();
        ctx.arc(shape.centerX, shape.centerY, shape.radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (shape.type === 'text') {
        ctx.fillStyle = shape.color;
        ctx.font = `${shape.fontSize || 20}px Arial`;
        ctx.textBaseline = 'top';
        ctx.fillText(shape.text, shape.x, shape.y);
      } else if (shape.type === 'image' && shape.imageData) {
        const img = new Image();
        img.src = shape.imageData;
        ctx.drawImage(img, shape.x, shape.y, shape.width, shape.height);
      }
    });

    ctx.restore();

    // 导出为 PNG
    const url = tempCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `infinite-canvas-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;
  const [isHelpCollapsed, setIsHelpCollapsed] = useState(true);

  // 处理离开确认（仅用于关闭文件）
  const handleLeaveConfirm = async (shouldSave) => {
    if (shouldSave) {
      // 保存后再关闭
      try {
        await handleSave();
        // handleSave函数内部已经显示"文件已保存！"提示
      } catch (error) {
        console.error('保存失败:', error);
        // handleSave函数内部可能已经显示错误提示
        // 如果没有显示,这里显示一个错误提示
        if (!error.handled) {
          alert('保存失败: ' + error.message);
        }
        // 保存失败，保持对话框打开，让用户知道发生了什么
        // 用户可以点击取消，然后重试保存
        return;
      }
    }

    // 关闭对话框
    setShowLeaveDialog(false);

    // 重置到初始状态
    resetToInitialState();
  };

  // 处理取消离开
  const handleLeaveCancel = () => {
    setShowLeaveDialog(false);
    setPendingNavigation(null);
  };





  // 监听工具切换，清空文本输入状态
  useEffect(() => {
    console.log('Tool changed to:', tool);
    // 如果从文本工具切换到其他工具，清空文本输入状态
    if (tool !== 'text' && (isEditing || textInput)) {
      console.log('Switching away from text tool, clearing text input state');
      // 如果有内容，先保存
      if (isEditing && inputValue.trim()) {
        saveText();
      } else {
        clearTextState();
      }
    }
  }, [tool]);

  // 处理键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e) => {
      // ESC 键：切换到选择工具
      if (e.key === 'Escape' && tool !== 'select') {
        setTool('select');
        setSelectedShapeIndex(null); // 同时取消选中
      }
      // Delete 键：删除选中的图形
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedShapeIndex !== null) {
          e.preventDefault(); // 防止删除输入框中的文字
          handleDeleteShape();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tool, selectedShapeIndex]);

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <InfiniteCanvas
        tool={tool}
        color={color}
        brushSize={brushSize}
        shapes={shapes}
        selectedShapeIndex={selectedShapeIndex}
        onAddShape={handleAddShape}
        onUpdateShape={handleUpdateShape}
        onSelectShape={handleSelectShape}
        onTextInputStart={handleTextInputStart}
        onTextEdit={handleTextEdit}
        previewText={previewText}
        textInput={textInput}
      />
      <Toolbar
        tool={tool}
        setTool={setTool}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onClear={handleClear}
        onSave={handleSave}
        onOpen={handleOpen}
        onClose={handleClose}
        onExport={handleExport}
        canUndo={canUndo}
        canRedo={canRedo}
        isSaveDisabled={isSaveDisabled}
        isCloseDisabled={isCloseDisabled}
        isClearDisabled={isClearDisabled}
      />
      <WorkspacePanel
        color={color}
        setColor={handleColorChange}
        brushSize={brushSize}
        setBrushSize={setBrushSize}
        selectedShapeIndex={selectedShapeIndex}
        selectedShape={selectedShapeIndex !== null ? shapes[selectedShapeIndex] : null}
        onUpdateShape={handleUpdateShape}
        textInput={textInput}
        onTextInputChange={handleTextInputChange}
        onTextInputBlur={handleTextInputBlur}
        onTextInputCancel={handleTextInputCancel}
        inputValue={inputValue}
        onSaveText={saveText}
      />
      {/* 隐藏的文件输入 */}
      <input
        type="file"
        id="file-input"
        accept=".json"
        style={{ display: 'none' }}
        onChange={handleFileInputChange}
      />
      {/* 离开确认对话框 */}
      <LeaveConfirmDialog
        isOpen={showLeaveDialog}
        onConfirm={handleLeaveConfirm}
        onCancel={handleLeaveCancel}
      />
      {/* 使用说明 */}
      <div style={{
        position: 'fixed',
        bottom: 20,
        left: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        padding: isHelpCollapsed ? '10px' : '12px 16px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
        fontSize: '12px',
        color: '#666',
        maxWidth: isHelpCollapsed ? 'auto' : '300px',
        zIndex: 1000,
        transition: 'all 0.3s ease'
      }}>
        {isHelpCollapsed ? (
          <button
            onClick={() => setIsHelpCollapsed(false)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '20px',
              padding: '4px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="展开快捷键说明"
          >
            ❓
          </button>
        ) : (
          <>
            <button
              onClick={() => setIsHelpCollapsed(true)}
              style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '12px',
                padding: '4px',
                borderRadius: '4px',
                color: '#999'
              }}
              title="收起快捷键说明"
            >
              ✕
            </button>
            <div style={{ fontWeight: 'bold', marginBottom: '8px', paddingRight: '20px' }}>快捷键说明：</div>
            <div>• ESC：快速切换到选择工具</div>
            <div>• Delete：删除选中的图形</div>
            <div>• 选择工具：点击选中图形，拖拽移动；点击空白区域拖拽画布</div>
            <div>• 文本工具：点击画布，输入多行文本后按Enter确认，Shift+Enter换行</div>
            <div>• 图片工具：点击画布，选择图片文件插入</div>
            <div>• 鼠标滚轮：缩放画布</div>
            <div>• Ctrl + 左键拖动：平移画布</div>
            <div>• 左键拖动：绘制图形</div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;