import React from 'react';

const Toolbar = ({
  tool,
  setTool,
  onUndo,
  onRedo,
  onClear,
  onSave,
  onOpen,
  onClose,
  onExport,
  canUndo,
  canRedo,
  isSaveDisabled,
  isCloseDisabled,
  isClearDisabled
}) => {
  const tools = [
    { id: 'select', name: '选择', icon: '👆' },
    { id: 'text', name: '文本', icon: '📝' },
    { id: 'image', name: '图片', icon: '🖼️' },
    { id: 'brush', name: '画笔', icon: '✏️' },
    { id: 'line', name: '直线', icon: '📏' },
    { id: 'rectangle', name: '矩形', icon: '⬜' },
    { id: 'circle', name: '圆形', icon: '⭕' }
  ];

  return (
    <>
      {/* 顶部工具栏 */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: 'white',
        padding: '8px 20px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        gap: '20px'
      }}>
        {/* 工具选择 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontSize: '12px', color: '#666', fontWeight: 'bold', marginRight: '4px' }}>工具</span>
          {tools.map(t => (
            <button
              key={t.id}
              onClick={() => setTool(t.id)}
              style={{
                padding: '6px 10px',
                border: tool === t.id ? '2px solid #2196F3' : '1px solid #ddd',
                borderRadius: '4px',
                backgroundColor: tool === t.id ? '#e3f2fd' : 'white',
                cursor: 'pointer',
                fontSize: '16px',
                transition: 'all 0.2s'
              }}
              title={t.name}
            >
              {t.icon}
            </button>
          ))}
        </div>

        {/* 分隔线 */}
        <div style={{ width: '1px', height: '24px', backgroundColor: '#ddd' }} />

        {/* 操作按钮 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontSize: '12px', color: '#666', fontWeight: 'bold', marginRight: '4px' }}>操作</span>
          <button
            onClick={onUndo}
            disabled={!canUndo}
            style={{
              padding: '6px 10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: canUndo ? 'white' : '#f5f5f5',
              cursor: canUndo ? 'pointer' : 'not-allowed',
              fontSize: '16px',
              opacity: canUndo ? 1 : 0.5
            }}
            title="撤销"
          >
            ↩️
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            style={{
              padding: '6px 10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: canRedo ? 'white' : '#f5f5f5',
              cursor: canRedo ? 'pointer' : 'not-allowed',
              fontSize: '16px',
              opacity: canRedo ? 1 : 0.5
            }}
            title="重做"
          >
            ↪️
          </button>
          <button
            onClick={onClear}
            disabled={isClearDisabled()}
            style={{
              padding: '6px 10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: isClearDisabled() ? '#f5f5f5' : 'white',
              cursor: isClearDisabled() ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              opacity: isClearDisabled() ? 0.5 : 1
            }}
            title="清空"
          >
            🗑️
          </button>
        </div>

        {/* 分隔线 */}
        <div style={{ width: '1px', height: '24px', backgroundColor: '#ddd' }} />

        {/* 文件按钮 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontSize: '12px', color: '#666', fontWeight: 'bold', marginRight: '4px' }}>文件</span>
          <button
            onClick={onOpen}
            style={{
              padding: '6px 10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: 'white',
              cursor: 'pointer',
              fontSize: '16px'
            }}
            title="打开项目"
          >
            📂
          </button>
          <button
            onClick={onSave}
            disabled={isSaveDisabled()}
            style={{
              padding: '6px 10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: isSaveDisabled() ? '#f5f5f5' : 'white',
              cursor: isSaveDisabled() ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              opacity: isSaveDisabled() ? 0.5 : 1
            }}
            title="保存项目"
          >
            💾
          </button>
          <button
            onClick={onClose}
            disabled={isCloseDisabled()}
            style={{
              padding: '6px 10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: isCloseDisabled() ? '#f5f5f5' : 'white',
              cursor: isCloseDisabled() ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              opacity: isCloseDisabled() ? 0.5 : 1
            }}
            title="关闭文件"
          >
            ❌
          </button>
          <button
            onClick={onExport}
            style={{
              padding: '6px 10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: 'white',
              cursor: 'pointer',
              fontSize: '16px'
            }}
            title="导出图片"
          >
            📤
          </button>
        </div>

      </div>
    </>
  );
};

export default Toolbar;
