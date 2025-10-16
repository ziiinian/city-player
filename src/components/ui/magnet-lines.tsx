import { useRef, useEffect, useCallback } from "react";

// 优化的节流函数，减少延迟提升响应性
function throttle(func, delay = 12) { // 平衡性能和流畅度
  let timeoutId;
  let lastExecTime = 0;
  return function (...args) {
    const currentTime = Date.now();
    
    if (currentTime - lastExecTime > delay) {
      func.apply(this, args);
      lastExecTime = currentTime;
    } else {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func.apply(this, args);
        lastExecTime = Date.now();
      }, delay - (currentTime - lastExecTime));
    }
  };
}

function MagnetLines({
  rows = 9,
  columns = 9,
  containerSize = "80vmin",
  lineColor = "#efefef",
  lineWidth = "1vmin",
  lineHeight = "6vmin",
  baseAngle = -10,
  className = "",
  style = {},
  enableInteraction = true, // 新增：允许禁用交互以提升性能
  throttleDelay = 12 // 新增：节流延迟，优化性能
}) {
  const containerRef = useRef(null);
  const itemsRef = useRef([]);
  const animationFrameRef = useRef<number>();

  // 优化的指针移动处理函数
  const onPointerMove = useCallback((pointer) => {
    if (!enableInteraction) return;
    
    // 使用requestAnimationFrame优化性能
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    animationFrameRef.current = requestAnimationFrame(() => {
      const items = itemsRef.current;
      if (!items.length) return;
      
      // 批量更新DOM，减少重排重绘
      items.forEach((item) => {
        const rect = item.getBoundingClientRect();
        const centerX = rect.x + rect.width / 2;
        const centerY = rect.y + rect.height / 2;

        const b = pointer.x - centerX;
        const a = pointer.y - centerY;
        const c = Math.sqrt(a * a + b * b) || 1;
        const r = ((Math.acos(b / c) * 180) / Math.PI) * (pointer.y > centerY ? 1 : -1);

        item.style.setProperty("--rotate", `${r}deg`);
      });
    });
  }, [enableInteraction]);

  // 节流处理的指针移动事件
  const throttledPointerMove = useCallback(
    throttle(onPointerMove, throttleDelay),
    [onPointerMove, throttleDelay]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enableInteraction) return;

    // 缓存DOM元素引用
    itemsRef.current = Array.from(container.querySelectorAll("span"));
    const items = itemsRef.current;

    // 使用节流版本的事件处理器
    window.addEventListener("pointermove", throttledPointerMove, { passive: true });

    // 初始化位置
    if (items.length) {
      const middleIndex = Math.floor(items.length / 2);
      const rect = items[middleIndex].getBoundingClientRect();
      onPointerMove({ x: rect.x, y: rect.y });
    }

    return () => {
      window.removeEventListener("pointermove", throttledPointerMove);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [enableInteraction, throttledPointerMove, onPointerMove]);

  const total = rows * columns;
  const spans = Array.from({ length: total }, (_, i) => (
    <span
      key={i}
      className="block origin-center"
      style={{
        backgroundColor: lineColor,
        width: lineWidth,
        height: lineHeight,
        transform: "rotate(var(--rotate))",
        willChange: "transform",
        ['--rotate' as any]: `${baseAngle}deg`
      }}
    />
  ));

  return (
    <div
      ref={containerRef}
      className={`grid place-items-center ${className}`}
      style={{
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
        width: containerSize,
        height: containerSize,
        minHeight: '100vh',
        minWidth: '100vw',
        ...style
      }}
    >
      {spans}
    </div>
  );
}

export { MagnetLines };