import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, BookOpen, List, Settings, Clock, HelpCircle } from 'lucide-react';
import { type EventWithDetails } from '../types';
import { useTheme } from '../hooks/useTheme';

interface Section {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: string;
}

interface ReadingModeDrawerProps {
  event: EventWithDetails;
  isOpen: boolean;
  onClose: () => void;
}

const ReadingModeDrawer: React.FC<ReadingModeDrawerProps> = ({
  event,
  isOpen,
  onClose
}) => {
  const { tokens } = useTheme();
  const [activeSection, setActiveSection] = useState<string>('intro');
  const contentRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const drawerRef = useRef<HTMLDivElement>(null);
  const focusReturnRef = useRef<HTMLElement | null>(null);

  // 解析活动描述为不同章节
  const parseDescription = (description: string): Section[] => {
    const sections: Section[] = [
      {
        id: 'intro',
        title: '活动简介',
        icon: <BookOpen className="w-4 h-4" />,
        content: description.split('\n\n')[0] || description.substring(0, 500) + '...'
      },
      {
        id: 'process',
        title: '活动流程',
        icon: <List className="w-4 h-4" />,
        content: '1. 签到入场 (14:00-14:30)\n\n参与者需要在指定时间内到达活动现场，进行签到登记。请携带有效身份证件和报名确认信息。\n\n2. 开场介绍 (14:30-14:45)\n\n主办方将介绍活动背景、目标和流程安排，帮助参与者了解活动内容和注意事项。\n\n3. 主要活动 (14:45-17:00)\n\n核心活动时间，包括主题分享、互动环节、实践操作等。请积极参与，充分利用学习机会。\n\n4. 交流总结 (17:00-17:30)\n\n活动总结和自由交流时间，参与者可以分享心得体会，建立联系网络。'
      },
      {
        id: 'rules',
        title: '参与规则',
        icon: <Settings className="w-4 h-4" />,
        content: '• 请准时到达活动现场\n\n迟到可能会影响您的参与体验，请合理安排出行时间。\n\n• 活动期间请保持手机静音\n\n为了维护良好的活动氛围，请将手机调至静音模式。\n\n• 遵守现场工作人员安排\n\n配合工作人员的引导和管理，确保活动顺利进行。\n\n• 爱护活动场地和设施\n\n请保持场地整洁，爱护公共设施和设备。\n\n• 尊重其他参与者\n\n保持友善和包容的态度，营造积极的交流环境。'
      },
      {
        id: 'equipment',
        title: '所需设备',
        icon: <Clock className="w-4 h-4" />,
        content: '• 个人笔记本电脑（推荐）\n\n如果活动涉及实践操作，建议携带个人电脑以获得更好的体验。\n\n• 笔记本和笔\n\n用于记录重要信息和个人感悟，建议准备质量较好的文具。\n\n• 舒适的服装\n\n选择适合长时间活动的舒适服装，考虑室内温度变化。\n\n• 水杯（现场提供饮用水）\n\n保持水分补充，现场会提供饮用水，建议自带水杯环保出行。\n\n• 充电设备\n\n如需使用电子设备，请准备相应的充电器和充电宝。'
      },
      {
        id: 'faq',
        title: '常见问题',
        icon: <HelpCircle className="w-4 h-4" />,
        content: 'Q: 活动是否提供餐食？\nA: 活动提供茶歇和轻食，正餐需要自理。我们会在休息时间提供咖啡、茶水和小点心。\n\nQ: 可以带朋友参加吗？\nA: 需要单独报名，不支持代报名。每位参与者都需要通过正式报名流程，以确保活动质量和安全。\n\nQ: 活动取消如何退费？\nA: 活动开始前24小时可全额退费。如遇不可抗力因素导致活动取消，将全额退还费用。\n\nQ: 是否提供停车位？\nA: 场地附近有公共停车场，建议提前了解停车信息或选择公共交通出行。\n\nQ: 活动是否有年龄限制？\nA: 具体年龄要求请查看活动详情，一般建议18岁以上成年人参加。'
      }
    ];
    
    return sections;
  };

  const sections = parseDescription(event.description);

  // 滚动到指定章节
  const scrollToSection = useCallback((sectionId: string) => {
    const element = sectionRefs.current[sectionId];
    if (element && contentRef.current) {
      const container = contentRef.current;
      const elementTop = element.offsetTop - container.offsetTop;
      container.scrollTo({
        top: elementTop - 80, // 考虑顶部固定栏高度
        behavior: 'smooth'
      });
      setActiveSection(sectionId);
    }
  }, []);

  // 监听滚动，更新当前活跃章节
  useEffect(() => {
    if (!isOpen || !contentRef.current) return;

    const handleScroll = () => {
      if (!contentRef.current) return;
      
      const container = contentRef.current;
      const scrollTop = container.scrollTop;
      
      // 找到当前可见的章节
      for (const section of sections) {
        const element = sectionRefs.current[section.id];
        if (element) {
          const elementTop = element.offsetTop - container.offsetTop;
          const elementBottom = elementTop + element.offsetHeight;
          
          if (scrollTop >= elementTop - 100 && scrollTop < elementBottom - 100) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    const container = contentRef.current;
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [isOpen, sections]);

  // 键盘事件处理
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!isOpen) return;

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        onClose();
        break;
      case 'Tab':
        // 焦点锁定在抽屉内
        const focusableElements = drawerRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements && focusableElements.length > 0) {
          const firstElement = focusableElements[0] as HTMLElement;
          const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
          
          if (event.shiftKey) {
            if (document.activeElement === firstElement) {
              event.preventDefault();
              lastElement.focus();
            }
          } else {
            if (document.activeElement === lastElement) {
              event.preventDefault();
              firstElement.focus();
            }
          }
        }
        break;
    }
  }, [isOpen, onClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // 管理焦点和滚动
  useEffect(() => {
    if (isOpen) {
      // 保存当前焦点元素
      focusReturnRef.current = document.activeElement as HTMLElement;
      
      // 禁用页面滚动
      document.body.style.overflow = 'hidden';
      
      // 设置焦点到抽屉
      setTimeout(() => {
        drawerRef.current?.focus();
      }, 100);
    } else {
      // 恢复页面滚动
      document.body.style.overflow = 'unset';
      
      // 恢复焦点
      if (focusReturnRef.current) {
        focusReturnRef.current.focus();
      }
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* 遮罩层 */}
      <div 
        className="fixed inset-0 z-40 transition-opacity duration-300"
        style={{ backgroundColor: tokens.ink + '80' }}
        onClick={onClose}
        aria-label="关闭阅读模式"
        aria-hidden="true"
      />
      
      {/* 抽屉容器 */}
      <div 
        ref={drawerRef}
        className="fixed inset-y-0 right-0 w-full md:w-[600px] shadow-2xl z-50 transform transition-transform duration-300 ease-out reading-drawer"
        style={{ backgroundColor: tokens.panel }}
        role="dialog"
        aria-modal="true"
        aria-label="活动详情阅读模式"
        tabIndex={-1}
      >
        {/* 头部 */}
        <div 
          className="flex items-center justify-between p-6 border-b sticky top-0 z-10"
          style={{
            borderColor: tokens.muted + '2D',
            backgroundColor: tokens.panel
          }}
        >
          <div>
            <h2 
              className="text-xl font-semibold"
              style={{ color: tokens.ink }}
            >
              活动详情
            </h2>
            <p 
              className="text-sm mt-1"
              style={{ color: tokens.muted }}
            >
              {event.title}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-opacity-50 min-touch-target"
            style={{ 
              color: tokens.muted
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = tokens.muted + '20'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            aria-label="关闭阅读模式"
          >
            <X className="w-5 h-5" style={{ color: tokens.muted }} />
          </button>
        </div>

        {/* 内容区域 */}
        <div className="flex h-full">
          {/* 目录导航 */}
          <div 
            className="w-48 border-r overflow-y-auto"
            style={{
              borderColor: tokens.muted + '2D',
              backgroundColor: tokens.panel + 'F0'
            }}
          >
            <div className="p-4">
              <h3 
                className="text-sm font-medium mb-3"
                style={{ color: tokens.ink }}
              >
                目录
              </h3>
              <nav className="space-y-1">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => scrollToSection(section.id)}
                    className="w-full flex items-center space-x-2 px-3 py-2 text-left rounded-lg transition-colors text-sm focus:outline-none focus:ring-2 focus:ring-opacity-50 min-touch-target"
                    style={{
                      backgroundColor: activeSection === section.id ? tokens.accentB + '20' : 'transparent',
                      color: activeSection === section.id ? tokens.accentB : tokens.muted,
                      borderLeft: activeSection === section.id ? `2px solid ${tokens.accentB}` : 'none'
                    }}
                    onMouseEnter={(e) => {
                      if (activeSection !== section.id) {
                        e.currentTarget.style.backgroundColor = tokens.muted + '20';
                        e.currentTarget.style.color = tokens.ink;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (activeSection !== section.id) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = tokens.muted;
                      }
                    }}
                    aria-current={activeSection === section.id ? 'true' : 'false'}
                  >
                    {section.icon}
                    <span>{section.title}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* 章节内容 */}
          <div className="flex-1 overflow-hidden">
            <div 
              ref={contentRef}
              className="h-full overflow-y-auto p-6 space-y-8"
              style={{ 
                scrollbarWidth: 'thin',
                scrollPaddingTop: '80px' // 考虑顶部固定栏高度
              }}
            >
              {sections.map((section) => (
                <div
                  key={section.id}
                  ref={(el) => (sectionRefs.current[section.id] = el)}
                  className="scroll-mt-20" // 考虑顶部固定栏高度
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <div style={{ color: tokens.accentB }}>{section.icon}</div>
                    <h4 className="text-lg font-semibold" style={{ color: tokens.ink }}>
                      {section.title}
                    </h4>
                  </div>
                  <div className="leading-relaxed whitespace-pre-line text-sm" style={{ color: tokens.ink }}>
                    {section.content}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReadingModeDrawer;