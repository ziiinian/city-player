import express, { Request, Response } from 'express';
import { supabase } from '../lib/supabase.js';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import type { PosterGenerateData } from '../../src/types/index.js';

const router = express.Router();

// 生成活动海报
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const posterData: PosterGenerateData = req.body;

    // 验证必填字段
    if (!posterData.eventId) {
      return res.status(400).json({
        success: false,
        error: '缺少活动ID'
      });
    }

    // 获取活动信息
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select(`
        id,
        title,
        description,
        location,
        start_time,
        cover_image,
        wechat_qr
      `)
      .eq('id', posterData.eventId)
      .single();

    if (eventError || !event) {
      return res.status(404).json({
        success: false,
        error: '活动不存在'
      });
    }

    // 转换字段名
    const eventData = {
      id: event.id,
      title: event.title,
      description: event.description,
      location: event.location,
      startTime: new Date(event.start_time),
      coverImage: event.cover_image,
      wechatQR: event.wechat_qr
    };



    // 格式化日期
    const formatDate = (date: Date) => {
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
      });
    };

    // 海报SVG模板
    const posterSVG = {
      type: 'div',
      props: {
        style: {
          width: '600px',
          height: '800px',
          background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
          display: 'flex',
          flexDirection: 'column',
          padding: '40px',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          color: 'white',
          position: 'relative'
        },
        children: [
          // 顶部装饰
          {
            type: 'div',
            props: {
              style: {
                position: 'absolute',
                top: '0',
                left: '0',
                right: '0',
                height: '8px',
                background: '#1E3A8A'
              }
            }
          },
          // 标题
          {
            type: 'h1',
            props: {
              style: {
                fontSize: '48px',
                fontWeight: 'bold',
                marginBottom: '20px',
                lineHeight: '1.2',
                textAlign: 'center'
              },
              children: eventData.title
            }
          },
          // 活动图片区域
          eventData.coverImage ? {
            type: 'div',
            props: {
              style: {
                width: '100%',
                height: '300px',
                borderRadius: '16px',
                overflow: 'hidden',
                marginBottom: '30px',
                background: 'rgba(255, 255, 255, 0.1)'
              },
              children: {
                type: 'img',
                props: {
                  src: eventData.coverImage,
                  style: {
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }
                }
              }
            }
          } : {
            type: 'div',
            props: {
              style: {
                width: '100%',
                height: '200px',
                borderRadius: '16px',
                background: 'rgba(255, 255, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '30px',
                fontSize: '24px',
                color: 'rgba(255, 255, 255, 0.7)'
              },
              children: '米兰学生活动'
            }
          },
          // 活动信息
          {
            type: 'div',
            props: {
              style: {
                flex: '1',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px'
              },
              children: [
                // 时间
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      fontSize: '20px'
                    },
                    children: [
                      {
                        type: 'div',
                        props: {
                          style: {
                            width: '24px',
                            height: '24px',
                            background: '#1E3A8A',
                            borderRadius: '50%'
                          }
                        }
                      },
                      formatDate(eventData.startTime)
                    ]
                  }
                },
                // 地点
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      fontSize: '20px'
                    },
                    children: [
                      {
                        type: 'div',
                        props: {
                          style: {
                            width: '24px',
                            height: '24px',
                            background: '#1E3A8A',
                            borderRadius: '50%'
                          }
                        }
                      },
                      eventData.location
                    ]
                  }
                },
                // 描述
                eventData.description ? {
                  type: 'div',
                  props: {
                    style: {
                      fontSize: '18px',
                      lineHeight: '1.5',
                      opacity: '0.9',
                      marginTop: '10px'
                    },
                    children: eventData.description.length > 100 
                      ? eventData.description.substring(0, 100) + '...'
                      : eventData.description
                  }
                } : null
              ].filter(Boolean)
            }
          },
          // 底部信息
          {
            type: 'div',
            props: {
              style: {
                marginTop: 'auto',
                paddingTop: '30px',
                borderTop: '2px solid rgba(255, 255, 255, 0.2)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    },
                    children: [
                      {
                        type: 'div',
                        props: {
                          style: {
                            fontSize: '24px',
                            fontWeight: 'bold'
                          },
                          children: '米兰学生活动平台'
                        }
                      },
                      {
                        type: 'div',
                        props: {
                          style: {
                            fontSize: '14px',
                            opacity: '0.8'
                          },
                          children: '扫码添加客服微信咨询详情'
                        }
                      }
                    ]
                  }
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      width: '80px',
                      height: '80px',
                      background: 'white',
                      borderRadius: '8px',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    },
                    children: {
                      type: 'img',
                      props: {
                        src: eventData.wechatQR || 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=WeChat%20QR%20code%20for%20customer%20service%2C%20black%20and%20white%2C%20clean%20design&image_size=square',
                        style: {
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          borderRadius: '4px'
                        }
                      }
                    }
                  }
                }
              ]
            }
          }
        ]
      }
    };

    // 生成SVG
    const svg = await satori(posterSVG as any, {
      width: 600,
      height: 800,
      fonts: []
    });

    // 转换为PNG
    const resvg = new Resvg(svg);
    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();

    // 设置响应头
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="${eventData.title}-poster.png"`);
    res.setHeader('Cache-Control', 'public, max-age=3600'); // 缓存1小时

    res.send(pngBuffer);
  } catch (error) {
    console.error('生成海报失败:', error);
    res.status(500).json({
      success: false,
      error: '生成海报失败'
    });
  }
});

// 获取海报预览URL
router.get('/preview/:eventId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;

    // 验证活动是否存在
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('id, title')
      .eq('id', eventId)
      .single();

    if (eventError || !event) {
      return res.status(404).json({
        success: false,
        error: '活动不存在'
      });
    }

    const previewUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/posters/generate`;

    res.json({
      success: true,
      data: {
        previewUrl,
        eventId,
        eventTitle: event.title
      }
    });
  } catch (error) {
    console.error('获取海报预览失败:', error);
    res.status(500).json({
      success: false,
      error: '获取海报预览失败'
    });
  }
});

export default router;