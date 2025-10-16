"use client"

import React, { useState, useRef, useEffect } from "react"
import {
  Pen,
  PaintBucket,
  Home,
  Ruler,
  DollarSign,
  Building2,
  CheckCircle,
  Sparkles,
  Star,
  ArrowRight,
  Zap,
  Clock,
  MapPin,
  FileText,
  BookOpen,
  Users,
  Calendar,
  Target,
  Award,
  Heart,
  Lightbulb,
  Palette,
  Settings,
  TrendingUp,
  Timer,
  AlertTriangle,
  QrCode
} from "lucide-react"
import { motion, useScroll, useTransform, useInView, Variants } from "framer-motion"
import LetterModal from "./letter-modal"
import DisplayCards from "./display-cards"


// Component interfaces and implementations

interface ServiceItemProps {
  icon: React.ReactNode
  secondaryIcon?: React.ReactNode
  title: string
  description: string | React.ReactNode
  variants: Variants
  delay: number
  direction: "left" | "right"
  isEventDetails?: boolean // 标识是否为活动详情组件
}

// 活动详情组件 - 显示活动的详细信息
const ServiceItem = ({ icon: Icon, secondaryIcon: SecondaryIcon, title, description, variants, delay, direction, isEventDetails }: ServiceItemProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // 处理活动详情点击事件 - 打开LetterModal弹窗
  const handleDetailsClick = () => {
    if (isEventDetails) {
      setIsModalOpen(true);
    }
  };
  
  const handleCloseModal = () => {
    setIsModalOpen(false);
  };
  
  return (
    <>
      <motion.div
        className={`flex flex-col group min-h-[140px] h-auto px-2 ${isEventDetails ? 'cursor-pointer' : ''}`}
        variants={variants}
        transition={{ delay }}
        whileHover={{ y: -5, transition: { duration: 0.2 } }}
        onClick={isEventDetails ? handleDetailsClick : undefined}
      >
        <motion.div
          className="flex items-center gap-3 mb-4"
          initial={{ x: direction === "left" ? -20 : 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: delay + 0.2 }}
        >
          <motion.div
            className="text-[#88734C] bg-[#88734C]/10 p-3 rounded-lg transition-colors duration-300 group-hover:bg-[#88734C]/20 relative flex-shrink-0"
            whileHover={{ rotate: [0, -10, 10, -5, 0], transition: { duration: 0.5 } }}
          >
            {Icon}
            {SecondaryIcon}
          </motion.div>
          <h3 className="text-xl font-medium text-[#202e44] group-hover:text-[#88734C] transition-colors duration-300 flex-1">
            {title}
          </h3>
        </motion.div>
        <motion.div className="pl-6 flex-1">
          {isEventDetails ? (
            <div>
              <p 
                className="text-sm leading-relaxed transition-all duration-300 line-clamp-3 hover:text-[#88734C]/80"
                style={{ color: "#202e44b3" }}
                title="点击查看完整详情"
              >
                {description}
              </p>
            </div>
          ) : (
            <div className="text-[#202e44]/70 text-sm leading-relaxed">
              {description}
            </div>
          )}
        </motion.div>
        <motion.div
            className="mt-4 pl-6 flex items-center text-[#88734C] text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0 }}
        >
          <span className="flex items-center gap-1">
            Learn more <ArrowRight className="w-3 h-3" />
          </span>
        </motion.div>
      </motion.div>
      
      {/* LetterModal 弹窗 */}
      {isEventDetails && (
        <LetterModal
          open={isModalOpen}
          onClose={handleCloseModal}
          size="lg"
        >
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-[#202e44] mb-4">{title}</h2>
            <div className="text-[#202e44]/80 leading-relaxed whitespace-pre-wrap">
              {description}
            </div>
          </div>
        </LetterModal>
      )}
    </>
  )
}



interface AboutUsSectionProps {
  coverImage?: string;
  title?: string;
  description?: string; // 活动详情数据
  summary?: string; // 活动简介数据
  guidelines?: string; // 活动须知数据
  disclaimer?: string; // 免责申明数据
  startTime?: string;
  endTime?: string;
  location?: string;
  locationName?: string;
  detailedAddress?: string;
  depositCents?: number; // 定金（以分为单位）
  enrollFeeCents?: number; // 报名费用（以分为单位）
  capacity?: number; // 活动最大人数
}

export default function AboutUsSection({ coverImage, title, description, summary, startTime, endTime, location, locationName, detailedAddress, guidelines, disclaimer, depositCents, enrollFeeCents, capacity }: AboutUsSectionProps = {}) {
  // 弹窗状态管理
  const [guidelinesModalOpen, setGuidelinesModalOpen] = useState(false);
  const [disclaimerModalOpen, setDisclaimerModalOpen] = useState(false);

  // 格式化时间显示函数 - 严格三段式设计
  const formatTimeDisplay = () => {
    if (!startTime || !endTime) {
      return (
        <>
          <div className="font-bold text-[#202e44] mb-1">19:00 - 02:00</div>
          <div className="font-semibold text-[#202e44] mb-1">2025年9月27日 星期六</div>
          <div><span className="font-bold">持续时长：</span>7小时</div>
        </>
      );
    }
    
    const start = new Date(startTime);
    const end = new Date(endTime);
    
    // 格式化开始时间和结束时间
    const startTimeStr = start.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    const endTimeStr = end.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    
    // 格式化日期和星期几
    const dateStr = start.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
    const weekdayStr = start.toLocaleDateString('zh-CN', { weekday: 'long' });
    
    // 计算持续时间
    const durationMs = end.getTime() - start.getTime();
    const durationHours = Math.floor(durationMs / (1000 * 60 * 60));
    const durationMinutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    
    let durationStr = '';
    if (durationHours > 0) {
      durationStr = `${durationHours}小时`;
      if (durationMinutes > 0) {
        durationStr += `${durationMinutes}分钟`;
      }
    } else {
      durationStr = `${durationMinutes}分钟`;
    }
    
    // 返回严格三段式JSX结构
    return (
      <>
        <div className="font-bold text-[#202e44] mb-1">{startTimeStr} - {endTimeStr}</div>
        <div className="font-semibold text-[#202e44] mb-1">{dateStr} {weekdayStr}</div>
        <div><span className="font-bold">持续时长：</span>{durationStr}</div>
      </>
    );
  };

  const formatAddressDisplay = () => {
    if (!locationName && !detailedAddress && !location) {
      return (
        <div className="text-lg leading-loose">
          Transform your living spaces with our expert interior design services. We blend functionality and aesthetics to create spaces that reflect your unique style and personality.
        </div>
      );
    }
    
    // 显示完整的地点信息：地点名称和详细地址 - 分为上下两部分显示
    return (
      <div className="text-lg leading-relaxed space-y-1">
        {locationName && (
          <div className="font-bold text-[#202e44] text-xl">
            {locationName}
          </div>
        )}
        {detailedAddress && (
          <div className="font-medium text-[#202e44] text-base opacity-80">
            {detailedAddress}
          </div>
        )}
        {!locationName && !detailedAddress && location && (
          <div className="font-semibold text-[#202e44]">{location}</div>
        )}
      </div>
    );
  };

  const formatEventDetailsDisplay = () => {
    if (!description) {
      return "暂无活动详情信息 / No event details available";
    }
    return description;
  };

  const formatEventSummaryDisplay = () => {
    console.log('🔍 [AboutUsSection] formatEventSummaryDisplay - 接收到的summary参数:', summary);
    console.log('🔍 [AboutUsSection] formatEventSummaryDisplay - summary类型:', typeof summary);
    console.log('🔍 [AboutUsSection] formatEventSummaryDisplay - summary是否为空:', !summary);
    
    if (!summary) {
      console.log('⚠️ [AboutUsSection] formatEventSummaryDisplay - summary为空，使用默认文本');
      return "欢迎参加我们精心准备的活动！这里将为您提供活动的简要介绍和亮点概述，让您快速了解活动的核心内容和特色。";
    }
    
    console.log('✅ [AboutUsSection] formatEventSummaryDisplay - 返回summary内容:', summary);
    return summary;
  };

  // 二维码模糊状态管理
  const [isQrCodeBlurred, setIsQrCodeBlurred] = useState(true);

  // 格式化活动人数和二维码显示
  const formatCapacityAndQrCodeDisplay = () => {
    const displayCapacity = capacity || 50; // 默认50人
    
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 活动人数部分 */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#88734C]" />
            <span className="font-semibold text-[#202e44]">活动人数</span>
          </div>
          <div className="bg-gradient-to-br from-[#88734C]/15 via-[#88734C]/10 to-[#88734C]/5 rounded-xl p-4 border border-[#88734C]/20 shadow-sm">
            <div className="text-center space-y-1">
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-3xl font-bold text-[#88734C]">
                  {displayCapacity}
                </span>
                <span className="text-sm text-[#202e44]/70 font-medium">人上限</span>
              </div>

            </div>
          </div>
        </div>

        {/* 客服二维码部分 */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-[#88734C]" />
            <span className="font-semibold text-[#202e44]">神秘二维码</span>
          </div>
          <div className="flex flex-col items-center space-y-2">
            <div 
              className="relative w-28 h-28 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border-2 border-dashed border-[#88734C]/30 flex items-center justify-center cursor-pointer transition-all duration-300 hover:border-[#88734C]/50 hover:shadow-md group"
              onClick={() => setIsQrCodeBlurred(!isQrCodeBlurred)}
              title={isQrCodeBlurred ? "点击查看清晰二维码" : "点击模糊二维码"}
            >
              {/* 二维码图标 - 只对这个应用模糊效果 */}
              <QrCode className={`w-14 h-14 text-[#88734C]/60 transition-all duration-300 group-hover:text-[#88734C]/80 ${isQrCodeBlurred ? 'filter blur-sm' : ''}`} />
              
              {/* 点击提示 - 不受模糊影响 */}
              {isQrCodeBlurred && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/5 rounded-xl">
                  <span className="text-xs text-[#202e44] font-medium bg-white/95 px-3 py-1.5 rounded-lg shadow-sm border border-[#88734C]/20 hover:bg-white transition-all duration-200 hover:shadow-md">
                    点击查看
                  </span>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    );
  };

  const formatFeeDisplay = () => {
    if (!depositCents && !enrollFeeCents) {
      return (
        <>
          <div className="font-bold text-[#202e44] mb-1">活动费用详情请咨询主办方</div>
          <div className="font-semibold text-[#202e44] mb-1">Fee details available upon inquiry</div>
          <div><span className="font-bold">支付方式：</span>现场确认</div>
        </>
      );
    }
    
    const depositRMB = depositCents ? depositCents.toFixed(2) : null;
    const enrollFeeEUR = enrollFeeCents ? enrollFeeCents.toFixed(2) : null;
    
    // 返回严格三段式JSX结构
    return (
      <>
        {depositRMB && (
          <div className="font-bold text-[#202e44] mb-1">定金：￥{depositRMB}</div>
        )}
        {enrollFeeEUR && (
          <div className="font-semibold text-[#202e44] mb-1">报名费：€{enrollFeeEUR}</div>
        )}
        <div>
          <span className="font-bold">总计：</span>
          {depositRMB && enrollFeeEUR ? `￥${depositRMB} + €${enrollFeeEUR}` : 
           depositRMB ? `￥${depositRMB}` : 
           enrollFeeEUR ? `€${enrollFeeEUR}` : '待确认'}
        </div>
      </>
    );
  };

  // 创建费用信息的cards数据
  const createFeeCards = () => {
    const cards = [];
    
    if (depositCents) {
      cards.push({
        icon: "💰",
        title: "定金",
        subtitle: "Deposit",
        description: `￥${depositCents.toFixed(2)}`,
        className: "bg-gradient-to-br from-blue-500/10 to-blue-600/20 border-blue-200/50"
      });
    }
    
    if (enrollFeeCents) {
      cards.push({
        icon: "💳",
        title: "报名费",
        subtitle: "Registration Fee",
        description: `€${enrollFeeCents.toFixed(2)}`,
        className: "bg-gradient-to-br from-green-500/10 to-green-600/20 border-green-200/50"
      });
    }
    
    // 如果没有费用信息，显示默认卡片
    if (cards.length === 0) {
      cards.push(
        {
          icon: "📞",
          title: "咨询费用",
          subtitle: "Contact for Pricing",
          description: "请联系主办方",
          className: "bg-gradient-to-br from-gray-500/10 to-gray-600/20 border-gray-200/50"
        },
        {
          icon: "💼",
          title: "现场确认",
          subtitle: "On-site Payment",
          description: "支持多种方式",
          className: "bg-gradient-to-br from-purple-500/10 to-purple-600/20 border-purple-200/50"
        }
      );
    }
    
    return cards;
  };

  // 创建活动须知和免责声明的cards数据
  const createNoticeCards = () => {
    return [
      {
        icon: <FileText className="size-4 text-orange-300" />,
        title: "活动须知",
        description: "点击查看详细须知",
        className: "[grid-area:stack] hover:-translate-y-10",
        iconClassName: "text-orange-500",
        titleClassName: "text-orange-500",
        onClick: () => setGuidelinesModalOpen(true)
      },
      {
        icon: <AlertTriangle className="size-4 text-red-300" />,
        title: "免责声明",
        description: "点击查看免责条款",
        className: "[grid-area:stack] translate-x-16 translate-y-10 hover:-translate-y-1",
        iconClassName: "text-red-500",
        titleClassName: "text-red-500",
        onClick: () => setDisclaimerModalOpen(true)
      }
    ];
  };

  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(sectionRef, { once: false, amount: 0.1 })

  // Parallax effect for decorative elements
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })

  const y1 = useTransform(scrollYProgress, [0, 1], [0, -50])
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 50])
  const rotate1 = useTransform(scrollYProgress, [0, 1], [0, 20])
  const rotate2 = useTransform(scrollYProgress, [0, 1], [0, -20])

  useEffect(() => {
    setIsVisible(true)
  }, [])

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6 },
    },
  }

  const services = [
    {
      icon: <Clock className="w-6 h-6" />,
      secondaryIcon: <Sparkles className="w-4 h-4 absolute -top-1 -right-1 text-[#A9BBC8]" />,
      title: "活动时间 / Event Time",
      description: (
        <div className="text-lg leading-loose">
          {formatTimeDisplay()}
        </div>
      ),
      position: "left",
      isEventDetails: false,
    },
    {
      icon: <FileText className="w-6 h-6" />,
      secondaryIcon: <Sparkles className="w-4 h-4 absolute -top-1 -right-1 text-[#A9BBC8]" />,
      title: "活动详情 / Event Details",
      description: formatEventDetailsDisplay(),
      position: "left",
      isEventDetails: true,
    },
    {
      icon: <Users className="w-6 h-6" />,
      secondaryIcon: <QrCode className="w-4 h-4 absolute -top-1 -right-1 text-[#A9BBC8]" />,
      title: "活动人数 & 客服二维码",
      description: formatCapacityAndQrCodeDisplay(),
      position: "right",
      isEventDetails: false,
    },
    {
      icon: <DollarSign className="w-6 h-6" />,
      secondaryIcon: <Star className="w-4 h-4 absolute -top-1 -right-1 text-[#A9BBC8]" />,
      title: "费用信息 / Fee Information",
      description: (
        <div className="text-lg leading-loose">
          {formatFeeDisplay()}
        </div>
      ),
      position: "left",
      isEventDetails: false,
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      secondaryIcon: <Sparkles className="w-4 h-4 absolute -top-1 -right-1 text-[#A9BBC8]" />,
      title: "活动地址 / Event Location",
      description: formatAddressDisplay(),
      position: "right",
      isEventDetails: false,
    },
    {
      icon: <AlertTriangle className="w-6 h-6" />,
      secondaryIcon: <CheckCircle className="w-4 h-4 absolute -top-1 -right-1 text-[#A9BBC8]" />,
      title: "活动须知 & 免责申明",
      description: (
        <div className="w-full max-w-md mx-auto scale-90">
          <DisplayCards cards={createNoticeCards()} />
        </div>
      ),
      position: "right",
      isEventDetails: false,
    },
  ]



  return (
    <section
      id="about-section"
      ref={sectionRef}
      className="w-full py-24 px-4 bg-gradient-to-b from-[#F2F2EB] to-[#F8F8F2] text-[#202e44] overflow-hidden relative"
    >
      {/* Decorative background elements */}
      <motion.div
        className="absolute top-20 left-10 w-64 h-64 rounded-full bg-[#88734C]/5 blur-3xl"
        style={{ y: y1, rotate: rotate1 }}
      />
      <motion.div
        className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-[#A9BBC8]/5 blur-3xl"
        style={{ y: y2, rotate: rotate2 }}
      />
      <motion.div
        className="absolute top-1/2 left-1/4 w-4 h-4 rounded-full bg-[#88734C]/30"
        animate={{
          y: [0, -15, 0],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 3,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
      />
      <motion.div 
        className="absolute bottom-1/3 right-1/4 w-6 h-6 rounded-full bg-[#A9BBC8]/30" 
        animate={{ 
          y: [0, 20, 0], 
          opacity: [0.5, 1, 0.5], 
        }} 
        transition={{ 
          duration: 4, 
          repeat: Number.POSITIVE_INFINITY, 
          ease: "easeInOut", 
          delay: 1, 
        }} 
      />
      
      {/* Additional breathing animation balls for interface filling */}
      <motion.div
        className="absolute top-1/4 right-1/3 w-3 h-3 rounded-full bg-[#88734C]/30"
        animate={{
          y: [0, -12, 0],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 2.5,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 0.8,
        }}
      />
      <motion.div
        className="absolute bottom-1/4 left-1/3 w-5 h-5 rounded-full bg-[#A9BBC8]/30"
        animate={{
          y: [0, 15, 0],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 3.5,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 1.5,
        }}
      />
      <motion.div
        className="absolute top-3/4 left-1/6 w-2 h-2 rounded-full bg-[#88734C]/30"
        animate={{
          y: [0, -8, 0],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 2,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 0.3,
        }}
      />
      <motion.div
        className="absolute top-1/6 right-1/6 w-4 h-4 rounded-full bg-[#A9BBC8]/30"
        animate={{
          y: [0, 18, 0],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 4.5,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 2,
        }}
      />
      <motion.div
        className="absolute bottom-1/6 right-2/3 w-3 h-3 rounded-full bg-[#88734C]/30"
        animate={{
          y: [0, -10, 0],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 2.8,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 1.2,
        }}
      />
      
      {/* Additional three breathing animation balls for left and right areas */}
      <motion.div
        className="absolute top-2/3 left-1/12 w-4 h-4 rounded-full bg-[#A9BBC8]/30"
        animate={{
          y: [0, 16, 0],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 3.2,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 0.6,
        }}
      />
      <motion.div
        className="absolute top-1/3 right-1/12 w-3 h-3 rounded-full bg-[#88734C]/30"
        animate={{
          y: [0, -14, 0],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 2.6,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 1.8,
        }}
      />
      <motion.div
        className="absolute bottom-2/5 left-1/20 w-5 h-5 rounded-full bg-[#A9BBC8]/30"
        animate={{
          y: [0, 22, 0],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 3.8,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 2.4,
        }}
      />

      <motion.div 
        className="container mx-auto max-w-7xl relative z-10 px-2" 
        initial="hidden" 
        animate={isInView ? "visible" : "hidden"} 
        variants={containerVariants} 
      > 
        <motion.div className="flex flex-col items-center mb-6" variants={itemVariants}> 
          <motion.span 
            className="text-[#88734C] font-medium mb-2 flex items-center gap-2" 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.6, delay: 0.2 }} 
          > 
            <Zap className="w-4 h-4" /> 
            DISCOVER OUR STORY 
          </motion.span> 
          <h2 className="text-4xl md:text-5xl font-light mb-4 text-center">{title || 'About Us'}</h2> 
          <motion.div 
            className="w-24 h-1 bg-[#88734C]" 
            initial={{ width: 0 }} 
            animate={{ width: 96 }} 
            transition={{ duration: 1, delay: 0.5 }} 
          ></motion.div> 
        </motion.div>

        {/* 活动简介组件 - 显示活动的简要介绍信息 */}
        <motion.div className="text-center max-w-6xl mx-auto mb-16" variants={itemVariants}>
          <div 
            className="text-[#202e44]/80 text-lg md:text-xl font-semibold px-2 sm:px-4"
            style={{
              lineHeight: '1.6',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxHeight: 'calc(1.6em * 3)',
              letterSpacing: '0.025em'
            }}
          >
            {formatEventSummaryDisplay()}
          </div>
        </motion.div> 
 
 
 
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 relative"> 
          {/* Left Column */} 
          <div className="space-y-12 md:space-y-20 flex flex-col justify-start pr-2"> 
            {services 
              .filter((service) => service.position === "left") 
              .map((service, index) => ( 
                <ServiceItem 
                  key={`left-${index}`} 
                  icon={service.icon} 
                  secondaryIcon={service.secondaryIcon} 
                  title={service.title} 
                  description={service.description} 
                  variants={itemVariants}
                  delay={index * 0.2} 
                  direction="left" 
                  isEventDetails={service.isEventDetails} 
                /> 
              ))} 
          </div> 
 
          {/* Center Image */} 
          <div className="flex justify-center items-center order-first md:order-none mb-8 md:mb-0"> 
            <motion.div className="relative w-full max-w-xs" variants={itemVariants}> 
              <motion.div 
                className="rounded-md overflow-hidden shadow-xl" 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }} 
                transition={{ duration: 0.8, delay: 0.3 }} 
                whileHover={{ scale: 1.03, transition: { duration: 0.3 } }} 
              > 
                <img 
                  src={coverImage || "/images/login.jpg"} 
                  alt={coverImage ? "Event Cover" : "关于我们"} 
                  className="w-full h-full object-cover" 
                  loading="lazy"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/background-texture.jpg";
                  }}
                /> 
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-t from-[#202e44]/50 to-transparent" 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  transition={{ duration: 0.8, delay: 0.9 }} 
                /> 
              </motion.div> 
              <motion.div 
                className="absolute inset-0 border-4 border-[#A9BBC8] rounded-md -m-3 z-[-1]" 
                initial={{ opacity: 0, scale: 1.1 }} 
                animate={{ opacity: 1, scale: 1 }} 
                transition={{ duration: 0.8, delay: 0.6 }} 
              ></motion.div> 
 
              {/* Floating accent elements */} 
              <motion.div 
                className="absolute -top-4 -right-8 w-16 h-16 rounded-full bg-[#88734C]/10" 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 1, delay: 0.9 }} 
                style={{ y: y1 }} 
              ></motion.div> 
              <motion.div 
                 className="absolute -bottom-6 -left-10 w-20 h-20 rounded-full bg-[#A9BBC8]/15" 
                 initial={{ opacity: 0, y: -20 }} 
                 animate={{ opacity: 1, y: 0 }} 
                 transition={{ duration: 1, delay: 1.1 }} 
                 style={{ y: y2 }} 
               ></motion.div>

               {/* Additional decorative elements */}
               <motion.div 
                 className="absolute -top-10 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#88734C]" 
                 animate={{ 
                   y: [0, -10, 0], 
                   opacity: [0.5, 1, 0.5], 
                 }} 
                 transition={{ 
                   duration: 2, 
                   repeat: Number.POSITIVE_INFINITY, 
                   ease: "easeInOut", 
                 }} 
               ></motion.div> 
               <motion.div 
                 className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#A9BBC8]" 
                 animate={{ 
                   y: [0, 10, 0], 
                   opacity: [0.5, 1, 0.5], 
                 }} 
                 transition={{ 
                   duration: 2, 
                   repeat: Number.POSITIVE_INFINITY, 
                   ease: "easeInOut", 
                   delay: 0.5, 
                 }} 
               ></motion.div>
             </motion.div> 
           </div> 
 
           {/* Right Column */}
           <div className="space-y-12 md:space-y-20 flex flex-col justify-start pl-2">
             {services
               .filter((service) => service.position === "right")
               .map((service, index) => (
                 <ServiceItem
                   key={`right-${index}`}
                   icon={service.icon}
                   secondaryIcon={service.secondaryIcon}
                   title={service.title}
                   description={service.description}
                   variants={itemVariants}
                   delay={index * 0.2}
                   direction="right"
                   isEventDetails={service.isEventDetails}
                 />
               ))}
           </div> 
         </div> 


       </motion.div>
       
       {/* 活动须知弹窗 */}
       <LetterModal
         open={guidelinesModalOpen}
         onClose={() => setGuidelinesModalOpen(false)}
         size="lg"
       >
         <div className="space-y-4">
           <h2 className="text-2xl font-bold text-[#202e44] mb-4">活动须知</h2>
           <div className="text-[#202e44]/80 leading-relaxed whitespace-pre-wrap">
             {guidelines || '活动须知内容将在此处显示。请遵守活动规则，确保安全参与。\n\n1. 请准时参加活动\n2. 遵守现场秩序\n3. 注意个人安全\n4. 爱护公共设施\n5. 配合工作人员安排'}
           </div>
         </div>
       </LetterModal>
       
       {/* 免责申明弹窗 */}
       <LetterModal
         open={disclaimerModalOpen}
         onClose={() => setDisclaimerModalOpen(false)}
         size="lg"
       >
         <div className="space-y-4">
           <h2 className="text-2xl font-bold text-[#202e44] mb-4">免责申明</h2>
           <div className="text-[#202e44]/80 leading-relaxed whitespace-pre-wrap">
             {disclaimer || '免责申明内容暂未提供。本活动主办方保留最终解释权，参与者需自行承担相关风险。\n\n1. 参与者应对自身安全负责\n2. 活动期间如发生意外，主办方不承担责任\n3. 参与者应遵守相关法律法规\n4. 主办方有权根据实际情况调整活动安排\n5. 本申明的最终解释权归主办方所有'}
           </div>
         </div>
       </LetterModal>
    </section>
  )
}