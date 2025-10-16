import React, { useEffect, useRef, useState } from 'react';
import { X, ChevronRight } from 'lucide-react';
import { createPortal } from 'react-dom';

interface Section {
  id: string;
  title: string;
  content: string;
}

interface ActivityDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  sections: Section[];
  colorScheme: {
    ink: string;
    panel: string;
    accentA: string;
    gradTop: string;
  };
}

const ActivityDetailsModal: React.FC<ActivityDetailsModalProps> = ({
  isOpen,
  onClose,
  title,
  sections,
  colorScheme
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // 检测移动端
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 焦点管理
  useEffect(() => {
    if (isOpen) {
      // 保存触发按钮的引用
      triggerRef.current = document.activeElement as HTMLElement;
      
      // 禁用body滚动
      document.body.style.overflow = 'hidden';
      
      // 设置焦点到模态框
      setTimeout(() => {
        modalRef.current?.focus();
      }, 100);
    } else {
      // 恢复body滚动
      document.body.style.overflow = '';
      
      // 焦点回到触发按钮
      setTimeout(() => {
        triggerRef.current?.focus();
      }, 100);
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // 键盘事件处理
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      }

      // 焦点陷阱
      if (e.key === 'Tab') {
        const focusableElements = modalRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements && focusableElements.length > 0) {
          const firstElement = focusableElements[0] as HTMLElement;
          const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

          if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // 滚动监听，更新活跃章节
  useEffect(() => {
    if (!isOpen || !contentRef.current) return;

    const handleScroll = () => {
      const scrollTop = contentRef.current?.scrollTop || 0;
      const sections = contentRef.current?.querySelectorAll('[data-section-id]');
      
      if (!sections) return;

      let currentSection = '';
      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const containerRect = contentRef.current?.getBoundingClientRect();
        
        if (containerRect && rect.top <= containerRect.top + 100) {
          currentSection = section.getAttribute('data-section-id') || '';
        }
      });
      
      setActiveSection(currentSection);
    };

    const container = contentRef.current;
    container.addEventListener('scroll', handleScroll);
    handleScroll(); // 初始化
    
    return () => container.removeEventListener('scroll', handleScroll);
  }, [isOpen]);

  // 锚点跳转
  const scrollToSection = (sectionId: string) => {
    const element = contentRef.current?.querySelector(`[data-section-id="${sectionId}"]`);
    if (element && contentRef.current) {
      const container = contentRef.current;
      const elementTop = (element as HTMLElement).offsetTop;
      container.scrollTo({
        top: elementTop - 80, // scroll-margin-top
        behavior: 'smooth'
      });
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <div 
      className={`fixed inset-0 z-50 flex ${
        isMobile ? 'items-center justify-center' : 'items-start justify-end'
      }`}
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className={`${
          isMobile 
            ? 'w-full h-full max-w-none' 
            : 'w-[520px] h-full max-h-screen'
        } flex flex-col focus:outline-none`}
        style={{ backgroundColor: colorScheme.panel }}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* 头部 */}
        <div 
          className="flex items-center justify-between p-6 border-b border-opacity-20"
          style={{ 
            borderColor: colorScheme.ink,
            background: `linear-gradient(135deg, ${colorScheme.gradTop}, ${colorScheme.panel})`
          }}
        >
          <h2 
            id="modal-title"
            className="text-xl font-semibold"
            style={{ color: colorScheme.ink }}
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors hover:bg-black hover:bg-opacity-10 focus:outline-none focus:ring-2 focus:ring-opacity-50 min-h-[44px] min-w-[44px]"
            style={{}}
            aria-label="关闭详情"
          >
            <X className="w-5 h-5" style={{ color: colorScheme.ink }} />
          </button>
        </div>

        {/* 目录导航 */}
        {sections.length > 1 && (
          <div 
            className="p-4 border-b border-opacity-20"
            style={{ borderColor: colorScheme.ink }}
          >
            <nav className="flex flex-wrap gap-2">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`px-3 py-1 text-sm rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-opacity-50 min-h-[44px] flex items-center ${
                    activeSection === section.id ? 'font-medium' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor: activeSection === section.id ? colorScheme.accentA : 'transparent',
                    color: activeSection === section.id ? 'white' : colorScheme.ink
                  }}
                >
                  {section.title}
                  {activeSection === section.id && (
                    <ChevronRight className="w-3 h-3 ml-1" />
                  )}
                </button>
              ))}
            </nav>
          </div>
        )}

        {/* 内容区域 */}
        <div 
          ref={contentRef}
          className="flex-1 overflow-y-auto p-6 space-y-8"
          style={{ color: colorScheme.ink }}
        >
          {sections.map((section) => (
            <section
              key={section.id}
              data-section-id={section.id}
              className="scroll-mt-20"
            >
              <h3 className="text-lg font-semibold mb-4">{section.title}</h3>
              <div className="prose prose-sm max-w-none">
                {section.content.split('\n').map((paragraph, index) => (
                  <p key={index} className="mb-3 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default ActivityDetailsModal;