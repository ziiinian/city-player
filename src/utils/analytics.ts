// 埋点系统 - 事件上报工具

interface AnalyticsEvent {
  event_name: string;
  event_time: number;
  page_url: string;
  user_agent: string;
  event_data?: Record<string, any>;
}

class Analytics {
  private events: AnalyticsEvent[] = [];
  private sessionStartTime: number = Date.now();
  private pageStartTime: number = Date.now();
  private isEnabled: boolean = true;

  constructor() {
    // 在开发环境中可以禁用埋点
    this.isEnabled = process.env.NODE_ENV === 'production';
    
    // 页面卸载时发送剩余事件
    window.addEventListener('beforeunload', () => {
      this.flush();
    });

    // 页面可见性变化时处理
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.flush();
      }
    });
  }

  // 记录事件
  track(eventName: string, eventData?: Record<string, any>) {
    if (!this.isEnabled) {
      console.log(`[Analytics] ${eventName}`, eventData);
      return;
    }

    const event: AnalyticsEvent = {
      event_name: eventName,
      event_time: Date.now(),
      page_url: window.location.href,
      user_agent: navigator.userAgent,
      event_data: eventData
    };

    this.events.push(event);

    // 批量发送，避免频繁请求
    if (this.events.length >= 10) {
      this.flush();
    }
  }

  // 页面浏览事件
  trackPageView(pageName: string, additionalData?: Record<string, any>) {
    this.pageStartTime = Date.now();
    this.track('page_view', {
      page_name: pageName,
      ...additionalData
    });
  }

  // 页面停留时长
  trackPageDuration(pageName: string) {
    const duration = Date.now() - this.pageStartTime;
    this.track('page_duration', {
      page_name: pageName,
      duration_ms: duration,
      duration_seconds: Math.round(duration / 1000)
    });
  }

  // 点击事件
  trackClick(elementType: string, elementId?: string, additionalData?: Record<string, any>) {
    this.track('click', {
      element_type: elementType,
      element_id: elementId,
      ...additionalData
    });
  }

  // 展开/收起事件
  trackToggle(toggleType: string, isExpanded: boolean, additionalData?: Record<string, any>) {
    this.track('toggle', {
      toggle_type: toggleType,
      is_expanded: isExpanded,
      ...additionalData
    });
  }

  // 曝光事件
  trackExposure(elementType: string, elementId?: string, additionalData?: Record<string, any>) {
    this.track('exposure', {
      element_type: elementType,
      element_id: elementId,
      ...additionalData
    });
  }

  // 发送事件到服务器
  private async flush() {
    if (this.events.length === 0) return;

    const eventsToSend = [...this.events];
    this.events = [];

    try {
      // 在实际项目中，这里应该发送到真实的埋点服务器
      // 现在只是模拟发送
      if (this.isEnabled) {
        await fetch('/api/analytics', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            events: eventsToSend,
            session_id: this.getSessionId(),
            timestamp: Date.now()
          }),
        });
      }
    } catch (error) {
      console.warn('[Analytics] Failed to send events:', error);
      // 发送失败时，可以选择重新加入队列或丢弃
    }
  }

  // 获取会话ID
  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('analytics_session_id');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('analytics_session_id', sessionId);
    }
    return sessionId;
  }

  // 手动发送事件
  sendEvents() {
    this.flush();
  }

  // 启用/禁用埋点
  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }
}

// 创建全局实例
export const analytics = new Analytics();

// 导出类型
export type { AnalyticsEvent };