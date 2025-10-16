import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('开始初始化数据库...')

  // 清理现有数据
  await prisma.vote.deleteMany()
  await prisma.poll.deleteMany()
  await prisma.wish.deleteMany()
  await prisma.comment.deleteMany()
  await prisma.albumPhoto.deleteMany()
  await prisma.event.deleteMany()
  await prisma.audit.deleteMany()

  // 创建示例活动
  const event1 = await prisma.event.create({
    data: {
      title: '米兰中国新年聚会',
      description: '欢迎所有在米兰的华人留学生参加新年聚会，一起庆祝中国传统新年！我们将准备丰富的中式美食、传统游戏和精彩表演。这是一个认识新朋友、感受家乡温暖的绝佳机会。',
      startTime: new Date('2024-02-10T18:00:00+01:00'),
      endTime: new Date('2024-02-10T22:00:00+01:00'),
      location: '米兰市中心文化中心',
      coverImage: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1280&h=720&fit=crop&crop=center',
      priceNote: '定金20欧，余额现场支付30欧（⚠ 定金不退）',
      wechatQR: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=400&fit=crop&crop=center',
      status: 'ACTIVE'
    }
  })

  const event2 = await prisma.event.create({
    data: {
      title: '米兰春季徒步活动',
      description: '春暖花开，邀请大家一起到米兰周边的山区徒步，享受大自然的美景，呼吸新鲜空气。适合所有体能水平的朋友参加。',
      startTime: new Date('2024-03-15T09:00:00+01:00'),
      endTime: new Date('2024-03-15T17:00:00+01:00'),
      location: '米兰北部山区',
      coverImage: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=1280&h=720&fit=crop&crop=center',
      priceNote: '免费活动，自备午餐和水',
      wechatQR: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=400&fit=crop&crop=center',
      status: 'ACTIVE'
    }
  })

  const event3 = await prisma.event.create({
    data: {
      title: '米兰美食节',
      description: '已结束的美食节活动，大家一起品尝了各种意大利和中式美食，度过了愉快的时光。',
      startTime: new Date('2024-01-20T12:00:00+01:00'),
      endTime: new Date('2024-01-20T18:00:00+01:00'),
      location: '米兰大学附近餐厅',
      coverImage: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1280&h=720&fit=crop&crop=center',
      priceNote: '人均25欧',
      wechatQR: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=400&fit=crop&crop=center',
      status: 'ENDED',
      summary: '本次美食节圆满结束！共有30多位同学参加，大家品尝了正宗的意大利披萨、意面，以及家乡味道的麻辣香锅、小笼包。活动中大家互相交流学习和生活经验，建立了深厚的友谊。感谢所有参与的朋友们！'
    }
  })

  // 为已结束的活动添加相册照片
  await prisma.albumPhoto.createMany({
    data: [
      {
        eventId: event3.id,
        imageUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&h=600&fit=crop&crop=center',
        caption: '大家一起享用美食的合影'
      },
      {
        eventId: event3.id,
        imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=600&fit=crop&crop=center',
        caption: '丰富的中意美食'
      },
      {
        eventId: event3.id,
        imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=600&fit=crop&crop=center',
        caption: '同学们一起下厨的温馨时刻'
      }
    ]
  })

  // 创建示例评论
  await prisma.comment.createMany({
    data: [
      {
        eventId: event1.id,
        content: '太期待了！终于可以和大家一起过年了 🎉',
        authorName: '小明',
        status: 'APPROVED'
      },
      {
        eventId: event1.id,
        content: '请问会有饺子吗？好想吃家乡的味道',
        authorName: '小红',
        status: 'APPROVED'
      },
      {
        eventId: event2.id,
        content: '徒步活动听起来很棒！请问难度如何？',
        authorName: '小李',
        status: 'APPROVED'
      },
      {
        eventId: event3.id,
        content: '美食节太棒了！希望以后多举办这样的活动',
        authorName: '小王',
        status: 'APPROVED'
      },
      {
        eventId: event3.id,
        content: '那个麻辣香锅真的太好吃了，下次还要参加！',
        authorName: '小张',
        status: 'APPROVED'
      }
    ]
  })

  // 创建示例心愿留言
  await prisma.wish.createMany({
    data: [
      {
        content: '希望能组织一次看电影的活动，大家一起看中文电影',
        authorName: '匿名用户1'
      },
      {
        content: '想要一个学习交流会，可以分享学习经验和求职心得',
        authorName: '匿名用户2'
      },
      {
        content: '希望有机会组织去其他欧洲城市的旅行活动',
        authorName: '匿名用户3'
      }
    ]
  })

  // 创建示例投票
  const poll = await prisma.poll.create({
    data: {
      title: '下次活动你最希望参加什么类型？',
      option1: '户外徒步',
      option2: '美食聚会',
      option3: '文化交流',
      isActive: true
    }
  })

  // 创建示例投票结果
  await prisma.vote.createMany({
    data: [
      {
        pollId: poll.id,
        selectedOption: 1,
        voterIP: '192.168.1.1'
      },
      {
        pollId: poll.id,
        selectedOption: 2,
        voterIP: '192.168.1.2'
      },
      {
        pollId: poll.id,
        selectedOption: 2,
        voterIP: '192.168.1.3'
      },
      {
        pollId: poll.id,
        selectedOption: 3,
        voterIP: '192.168.1.4'
      },
      {
        pollId: poll.id,
        selectedOption: 2,
        voterIP: '192.168.1.5'
      }
    ]
  })

  // 创建审计日志
  await prisma.audit.createMany({
    data: [
      {
        action: 'CREATE_EVENT',
        details: `创建活动: ${event1.title}`
      },
      {
        action: 'CREATE_EVENT',
        details: `创建活动: ${event2.title}`
      },
      {
        action: 'CREATE_EVENT',
        details: `创建活动: ${event3.title}`
      },
      {
        action: 'CREATE_POLL',
        details: `创建投票: ${poll.title}`
      }
    ]
  })

  console.log('数据库初始化完成！')
  console.log(`创建了 ${await prisma.event.count()} 个活动`)
  console.log(`创建了 ${await prisma.comment.count()} 条评论`)
  console.log(`创建了 ${await prisma.wish.count()} 条心愿留言`)
  console.log(`创建了 ${await prisma.poll.count()} 个投票`)
  console.log(`创建了 ${await prisma.vote.count()} 条投票记录`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })