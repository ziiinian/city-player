// 组件尺寸测量工具

export interface ComponentMeasurement {
  width: number;
  height: number;
  computedWidth: string;
  computedHeight: string;
  additionalInfo?: Record<string, string>;
}

export interface MeasurementReport {
  mainContainer?: ComponentMeasurement;
  gridContainer?: ComponentMeasurement;
  leftContent?: ComponentMeasurement;
  rightImage?: ComponentMeasurement;
  imageContainer?: ComponentMeasurement;
  mobileLayout?: ComponentMeasurement;
  viewport: {
    width: number;
    height: number;
    devicePixelRatio: number;
    breakpoint: string;
  };
}

export function measureEventHeroPoster(): MeasurementReport {
  const report: MeasurementReport = {
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
      breakpoint: window.innerWidth >= 1024 ? '桌面端 (lg+)' : window.innerWidth >= 768 ? '平板端 (md)' : '移动端 (sm)'
    }
  };

  // 测量最外层容器
  const mainContainer = document.querySelector('.w-full.max-w-\\[1280px\\].mx-auto') as HTMLElement;
  if (mainContainer) {
    const rect = mainContainer.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(mainContainer);
    report.mainContainer = {
      width: rect.width,
      height: rect.height,
      computedWidth: computedStyle.width,
      computedHeight: computedStyle.height,
      additionalInfo: {
        maxWidth: computedStyle.maxWidth,
        padding: computedStyle.padding,
        margin: computedStyle.margin
      }
    };
  }

  // 测量网格容器
  const gridContainer = document.querySelector('.hidden.lg\\:grid.lg\\:grid-cols-12') as HTMLElement;
  if (gridContainer) {
    const rect = gridContainer.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(gridContainer);
    report.gridContainer = {
      width: rect.width,
      height: rect.height,
      computedWidth: computedStyle.width,
      computedHeight: computedStyle.height,
      additionalInfo: {
        gridTemplateColumns: computedStyle.gridTemplateColumns,
        gap: computedStyle.gap
      }
    };
  }

  // 测量左侧内容区域
  const leftContent = document.querySelector('.col-span-7.flex.flex-col') as HTMLElement;
  if (leftContent) {
    const rect = leftContent.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(leftContent);
    report.leftContent = {
      width: rect.width,
      height: rect.height,
      computedWidth: computedStyle.width,
      computedHeight: computedStyle.height,
      additionalInfo: {
        minHeight: computedStyle.minHeight,
        flexDirection: computedStyle.flexDirection,
        justifyContent: computedStyle.justifyContent
      }
    };
  }

  // 测量右侧图片区域
  const rightImage = document.querySelector('.col-span-5.flex.flex-col') as HTMLElement;
  if (rightImage) {
    const rect = rightImage.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(rightImage);
    report.rightImage = {
      width: rect.width,
      height: rect.height,
      computedWidth: computedStyle.width,
      computedHeight: computedStyle.height,
      additionalInfo: {
        position: computedStyle.position
      }
    };

    // 测量图片容器
    const imageContainer = rightImage.querySelector('.relative.rounded-2xl.overflow-hidden') as HTMLElement;
    if (imageContainer) {
      const imgRect = imageContainer.getBoundingClientRect();
      const imgStyle = window.getComputedStyle(imageContainer);
      report.imageContainer = {
        width: imgRect.width,
        height: imgRect.height,
        computedWidth: imgStyle.width,
        computedHeight: imgStyle.height,
        additionalInfo: {
          aspectRatio: imgStyle.aspectRatio,
          borderRadius: imgStyle.borderRadius,
          boxShadow: imgStyle.boxShadow
        }
      };
    }
  }

  // 测量移动端布局
  const mobileLayout = document.querySelector('.lg\\:hidden.space-y-6') as HTMLElement;
  if (mobileLayout) {
    const rect = mobileLayout.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(mobileLayout);
    report.mobileLayout = {
      width: rect.width,
      height: rect.height,
      computedWidth: computedStyle.width,
      computedHeight: computedStyle.height,
      additionalInfo: {
        gap: computedStyle.gap
      }
    };
  }

  return report;
}

export function printMeasurementReport(report: MeasurementReport): void {
  console.log('=== EventHeroPoster 组件尺寸测量报告 ===\n');
  
  if (report.mainContainer) {
    console.log('📦 最外层容器div:');
    console.log(`   实际渲染尺寸: ${report.mainContainer.width.toFixed(2)}px × ${report.mainContainer.height.toFixed(2)}px`);
    console.log(`   计算样式宽度: ${report.mainContainer.computedWidth}`);
    console.log(`   计算样式高度: ${report.mainContainer.computedHeight}`);
    if (report.mainContainer.additionalInfo) {
      Object.entries(report.mainContainer.additionalInfo).forEach(([key, value]) => {
        console.log(`   ${key}: ${value}`);
      });
    }
    console.log('');
  }
  
  if (report.gridContainer) {
    console.log('🔲 桌面端网格布局div:');
    console.log(`   实际渲染尺寸: ${report.gridContainer.width.toFixed(2)}px × ${report.gridContainer.height.toFixed(2)}px`);
    if (report.gridContainer.additionalInfo) {
      Object.entries(report.gridContainer.additionalInfo).forEach(([key, value]) => {
        console.log(`   ${key}: ${value}`);
      });
    }
    console.log('');
  }
  
  if (report.leftContent) {
    console.log('📝 左侧内容区域div (col-span-7):');
    console.log(`   实际渲染尺寸: ${report.leftContent.width.toFixed(2)}px × ${report.leftContent.height.toFixed(2)}px`);
    if (report.leftContent.additionalInfo) {
      Object.entries(report.leftContent.additionalInfo).forEach(([key, value]) => {
        console.log(`   ${key}: ${value}`);
      });
    }
    console.log('');
  }
  
  if (report.rightImage) {
    console.log('🖼️ 右侧图片区域div (col-span-5):');
    console.log(`   实际渲染尺寸: ${report.rightImage.width.toFixed(2)}px × ${report.rightImage.height.toFixed(2)}px`);
    if (report.rightImage.additionalInfo) {
      Object.entries(report.rightImage.additionalInfo).forEach(([key, value]) => {
        console.log(`   ${key}: ${value}`);
      });
    }
    console.log('');
    
    if (report.imageContainer) {
      console.log('   📷 图片容器div:');
      console.log(`      实际渲染尺寸: ${report.imageContainer.width.toFixed(2)}px × ${report.imageContainer.height.toFixed(2)}px`);
      if (report.imageContainer.additionalInfo) {
        Object.entries(report.imageContainer.additionalInfo).forEach(([key, value]) => {
          console.log(`      ${key}: ${value}`);
        });
      }
      console.log('');
    }
  }
  
  if (report.mobileLayout) {
    console.log('📱 移动端布局div:');
    console.log(`   实际渲染尺寸: ${report.mobileLayout.width.toFixed(2)}px × ${report.mobileLayout.height.toFixed(2)}px`);
    if (report.mobileLayout.additionalInfo) {
      Object.entries(report.mobileLayout.additionalInfo).forEach(([key, value]) => {
        console.log(`   ${key}: ${value}`);
      });
    }
    console.log('');
  }
  
  console.log('🖥️ 视口信息:');
  console.log(`   视口尺寸: ${report.viewport.width}px × ${report.viewport.height}px`);
  console.log(`   设备像素比: ${report.viewport.devicePixelRatio}`);
  console.log(`   当前断点: ${report.viewport.breakpoint}`);
  console.log('');
  
  console.log('=== 测量完成 ===');
}

// 全局函数，供浏览器控制台调用
if (typeof window !== 'undefined') {
  (window as any).measureEventHeroPoster = () => {
    const report = measureEventHeroPoster();
    printMeasurementReport(report);
    return report;
  };
}