import React, { useEffect, useRef, useState } from 'react';

const WorkspacePanel = ({
  color,
  setColor,
  brushSize,
  setBrushSize,
  selectedShapeIndex,
  selectedShape,
  onUpdateShape,
  textInput,
  onTextInputChange,
  onTextInputBlur,
  onTextInputCancel,
  inputValue,
  onSaveText
}) => {
  const textAreaRef = useRef(null);
  const hasFocusedRef = useRef(false); // 记录是否真正聚焦过
  const blurTimeoutRef = useRef(null);
  const currentTextInputRef = useRef(null); // 记录当前的 textInput

  // 更新 currentTextInputRef
  useEffect(() => {
    currentTextInputRef.current = textInput;
  }, [textInput]);

  // 当textInput出现时，自动聚焦到输入框
  useEffect(() => {
    console.log('WorkspacePanel textInput changed:', textInput);
    if (textInput) {
      // 清除之前的失焦定时器
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
        blurTimeoutRef.current = null;
        console.log('Cleared previous blur timeout');
      }
      // 重置聚焦状态
      hasFocusedRef.current = false;
      // 延迟聚焦，确保 DOM 完全渲染
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (textAreaRef.current) {
            textAreaRef.current.focus();
            // 如果是编辑已有文本（有 editingIndex），将光标移到最后
            if (textInput.editingIndex !== undefined) {
              const length = textAreaRef.current.value.length;
              textAreaRef.current.setSelectionRange(length, length);
            }
            console.log('Textarea focused');
          }
        }, 50);
      });
    }
  }, [textInput]);
  const colors = [
    '#000000', '#808080', '#FFFFFF', '#FF0000'
  ];

  const handleFontSizeChange = (newFontSize) => {
    if (selectedShapeIndex !== null && selectedShape && selectedShape.type === 'text') {
      onUpdateShape(selectedShapeIndex, { ...selectedShape, fontSize: newFontSize });
    }
  };

  const isTextSelected = selectedShape && selectedShape.type === 'text';

  return (
    <div style={{
      position: 'fixed',
      top: '50px',
      right: 0,
      width: '220px',
      height: 'calc(100vh - 50px)',
      backgroundColor: 'white',
      borderLeft: '1px solid #ddd',
      boxShadow: '-2px 0 10px rgba(0,0,0,0.1)',
      zIndex: 999,
      padding: '16px',
      overflowY: 'auto'
    }}>
      <h3 style={{
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#333',
        marginBottom: '16px',
        paddingBottom: '8px',
        borderBottom: '2px solid #2196F3'
      }}>
        工作区
      </h3>

      {/* 颜色选择 */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{
          fontSize: '12px',
          color: '#666',
          fontWeight: 'bold',
          marginBottom: '8px'
        }}>
          颜色
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {colors.map(c => (
            <button
              key={c}
              onClick={() => setColor(c)}
              style={{
                width: '28px',
                height: '28px',
                border: color === c ? '3px solid #2196F3' : '2px solid #ddd',
                borderRadius: '4px',
                backgroundColor: c,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              title={c}
            />
          ))}
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            style={{
              width: '32px',
              height: '32px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              padding: '0'
            }}
          />
        </div>
      </div>

      {/* 画笔大小 */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{
          fontSize: '12px',
          color: '#666',
          fontWeight: 'bold',
          marginBottom: '8px'
        }}>
          大小: {brushSize}px
        </div>
        <input
          type="range"
          min="1"
          max="50"
          value={brushSize}
          onChange={(e) => setBrushSize(Number(e.target.value))}
          style={{ width: '100%' }}
        />
      </div>

      {/* 文本输入框（当激活时显示） */}
      {textInput && (
        <div style={{
          marginTop: '20px',
          padding: '12px',
          backgroundColor: '#fff9c4',
          borderRadius: '6px',
          border: '2px solid #FBC02D',
          animation: 'highlight 0.3s ease-in-out'
        }}>
          <div style={{
            fontSize: '12px',
            color: '#F57F17',
            fontWeight: 'bold',
            marginBottom: '8px'
          }}>
            文本编辑
          </div>
          <textarea
            ref={textAreaRef}
            autoFocus
            value={inputValue}
            onChange={onTextInputChange}
            onFocus={() => {
              console.log('Textarea onFocus called');
              // 清除之前的失焦定时器
              if (blurTimeoutRef.current) {
                clearTimeout(blurTimeoutRef.current);
                blurTimeoutRef.current = null;
              }
              hasFocusedRef.current = true;
            }}
            onBlur={() => {
              console.log('Textarea onBlur called, hasFocusedRef:', hasFocusedRef.current);
              // 保存当前的 textInput
              const blurredTextInput = currentTextInputRef.current;
              const blurredHasFocused = hasFocusedRef.current;
              console.log('Saving blurred textInput:', blurredTextInput, 'hasFocused:', blurredHasFocused);

              // 延迟处理，给 React 重新渲染一个机会
              blurTimeoutRef.current = setTimeout(() => {
                // 检查 textInput 是否已经改变（说明是 React 重新渲染导致的失焦）
                if (currentTextInputRef.current !== blurredTextInput) {
                  console.log('textInput changed, ignoring blur event');
                  blurTimeoutRef.current = null;
                  return;
                }

                // 检查是否真正聚焦过
                if (!blurredHasFocused) {
                  console.log('Not executing blur handler - never focused');
                  blurTimeoutRef.current = null;
                  return;
                }

                console.log('Executing blur handler after delay');
                onTextInputBlur();
                blurTimeoutRef.current = null;
              }, 50);
            }}
            placeholder="输入文本后按Enter确认，Shift+Enter换行"
            onKeyDown={(e) => {
              // Enter 确认输入
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onSaveText();
              }
            }}
            style={{
              width: '100%',
              height: '100px',
              padding: '8px',
              fontSize: '13px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              outline: 'none',
              resize: 'vertical',
              fontFamily: 'inherit',
              boxSizing: 'border-box'
            }}
          />
        </div>
      )}

      {/* 字号控制（仅当选中文本时显示） */}
      {isTextSelected && (
        <div style={{
          marginTop: '20px',
          padding: '12px',
          backgroundColor: '#e3f2fd',
          borderRadius: '6px',
          border: '1px solid #2196F3'
        }}>
          <div style={{
            fontSize: '12px',
            color: '#1976D2',
            fontWeight: 'bold',
            marginBottom: '8px'
          }}>
            文本字号
          </div>
          <div style={{
            fontSize: '12px',
            color: '#666',
            marginBottom: '8px'
          }}>
            当前字号: {selectedShape.fontSize || 18}px
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={selectedShape.fontSize || 18}
            onChange={(e) => handleFontSizeChange(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>
      )}

      {/* 选中信息 */}
      {selectedShapeIndex !== null && (
        <div style={{
          marginTop: '20px',
          padding: '12px',
          backgroundColor: '#f5f5f5',
          borderRadius: '6px'
        }}>
          <div style={{
            fontSize: '12px',
            color: '#666',
            fontWeight: 'bold',
            marginBottom: '8px'
          }}>
            选中信息
          </div>
          <div style={{ fontSize: '11px', color: '#888' }}>
            <div>类型: {selectedShape?.type || '未知'}</div>
            {isTextSelected && (
              <div>文本: {selectedShape.text?.substring(0, 20) || '无'}...</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkspacePanel;
