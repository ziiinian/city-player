"use client";
import { useState, useRef, useId, useEffect, useCallback } from "react";
import { useTheme } from '../../hooks/useTheme';

interface SlideData {
  title: string;
  button: string;
  src: string;
}

interface SlideProps {
  slide: SlideData;
  index: number;
  current: number;
  handleSlideClick: (index: number) => void;
}

const Slide = ({ slide, index, current, handleSlideClick }: SlideProps) => {
  const slideRef = useRef<HTMLLIElement>(null);

  const xRef = useRef(0);
  const yRef = useRef(0);
  const frameRef = useRef<number>();

  useEffect(() => {
    const animate = () => {
      if (!slideRef.current) return;

      const x = xRef.current;
      const y = yRef.current;

      slideRef.current.style.setProperty("--x", `${x}px`);
      slideRef.current.style.setProperty("--y", `${y}px`);

      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  const handleMouseMove = (event: React.MouseEvent) => {
    const el = slideRef.current;
    if (!el) return;

    const r = el.getBoundingClientRect();
    xRef.current = event.clientX - (r.left + Math.floor(r.width / 2));
    yRef.current = event.clientY - (r.top + Math.floor(r.height / 2));
  };

  const handleMouseLeave = () => {
    xRef.current = 0;
    yRef.current = 0;
  };

  const imageLoaded = (event: React.SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.style.opacity = "1";
  };

  const { src, button, title } = slide;

  return (
    <li
      ref={slideRef}
      className="w-[70vmin] h-[70vmin] mx-[4vmin] flex flex-col items-center justify-center relative text-center text-white transition-all duration-500 ease-in-out flex-shrink-0"
      onClick={() => handleSlideClick(index)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        opacity: current === index ? 1 : 0.7,
        transform: current === index ? "scale(1.05)" : "scale(0.95)",
        transition: "all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      }}
    >
      <div
        className="absolute top-0 left-0 w-full h-full bg-[#1D1F2F] rounded-lg overflow-hidden transition-all duration-300 ease-out shadow-lg"
        style={{
          transform:
            current === index
              ? "translate3d(calc(var(--x) / 30), calc(var(--y) / 30), 0)"
              : "none",
        }}
      >
        <img
          className="absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
          style={{
            opacity: current === index ? 1 : 0.8,
          }}
          alt={title}
          src={src}
          onLoad={imageLoaded}
          loading="eager"
          decoding="sync"
        />
        {current === index && (
          <div className="absolute inset-0 bg-black/20 transition-all duration-500" />
        )}
      </div>

      <article
        className={`relative p-6 transition-all duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
          current === index ? "opacity-100 visible translate-y-0" : "opacity-80 visible translate-y-2"
        }`}
      >
        <h2 className="text-lg md:text-xl lg:text-2xl font-semibold relative mb-4">
          {title}
        </h2>
        <div className="flex justify-center">
          <button className="px-4 py-2 w-fit mx-auto text-sm text-black bg-white border border-transparent flex justify-center items-center rounded-xl hover:shadow-lg transition duration-200 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)]">
            {button}
          </button>
        </div>
      </article>
    </li>
  );
};



interface CarouselProps {
  slides: SlideData[];
}

export function Carousel({ slides }: CarouselProps) {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionTimeoutRef = useRef<NodeJS.Timeout>();

  // 安全的索引验证函数
  const validateIndex = useCallback((index: number): number => {
    if (!slides || slides.length === 0) return 0;
    if (index < 0) return slides.length - 1;
    if (index >= slides.length) return 0;
    return index;
  }, [slides]);

  // 增强的防抖切换函数，添加严格的状态验证
  const debouncedSetCurrent = useCallback((newIndex: number) => {
    // 多重安全检查
    if (isTransitioning || !slides || slides.length === 0) return;
    
    const validatedIndex = validateIndex(newIndex);
    
    // 确保索引确实发生了变化
    if (validatedIndex === current) return;
    
    setIsTransitioning(true);
    setCurrent(validatedIndex);
    
    // 清除之前的定时器
    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
    }
    
    // 设置新的定时器
    transitionTimeoutRef.current = setTimeout(() => {
      setIsTransitioning(false);
    }, 500); // 与动画时间保持一致
  }, [current, isTransitioning, slides, validateIndex]);



  // 监控current状态，确保始终在有效范围内
  useEffect(() => {
    if (slides && slides.length > 0) {
      const validatedCurrent = validateIndex(current);
      if (validatedCurrent !== current && !isTransitioning) {
        setCurrent(validatedCurrent);
      }
    }
  }, [current, slides, validateIndex, isTransitioning]);





  // 清理定时器
  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, []);



  const id = useId();

  // 最终的安全检查：确保渲染时current索引有效
  const safeCurrent = slides && slides.length > 0 ? validateIndex(current) : 0;

  return (
    <div
      className="w-full max-w-7xl mx-auto relative overflow-hidden py-8"
      aria-labelledby={`carousel-heading-${id}`}
    >
      <div className="overflow-x-auto scrollbar-hide">
        <ul
          className="flex gap-2 sm:gap-4 md:gap-6 px-4 sm:px-6 transition-transform duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
          style={{
            transform: `translateX(calc(-${safeCurrent} * (70vmin + 8vmin)))`,
          }}
        >
          {slides.map((slide, index) => (
            <Slide
              key={index}
              slide={slide}
              index={index}
              current={safeCurrent}
              handleSlideClick={() => {}}
            />
          ))}
        </ul>
      </div>


    </div>
  );
}