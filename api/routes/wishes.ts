import express, { Request, Response } from 'express';
import { supabase } from '../lib/supabase.js';
import type { CreateWishData } from '../../src/types/index.js';

const router = express.Router();

// 获取心愿留言列表
router.get('/', async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '20', sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // 获取总数
    const { count: total, error: countError } = await supabase
      .from('wishes')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      throw countError;
    }

    // 转换排序字段名
    const sortField = sortBy === 'createdAt' ? 'created_at' : sortBy as string;
    const ascending = sortOrder === 'asc';

    // 获取心愿留言列表
    const { data: wishes, error: wishesError } = await supabase
      .from('wishes')
      .select('*')
      .order(sortField, { ascending })
      .range(skip, skip + limitNum - 1);

    if (wishesError) {
      throw wishesError;
    }

    // 转换字段名为camelCase
    const formattedWishes = wishes?.map(wish => ({
      id: wish.id,
      content: wish.content,
      authorName: wish.author_name,
      authorAvatar: wish.author_avatar,
      category: wish.category,
      createdAt: wish.created_at,
      updatedAt: wish.updated_at
    })) || [];

    res.json({
      success: true,
      data: {
        wishes: formattedWishes,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: total || 0,
          totalPages: Math.ceil((total || 0) / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('获取心愿留言列表失败:', error);
    res.status(500).json({
      success: false,
      error: '获取心愿留言列表失败'
    });
  }
});

// 创建心愿留言
router.post('/', async (req: Request, res: Response) => {
  try {
    const wishData: CreateWishData = req.body;

    // 验证必填字段
    if (!wishData.content || !wishData.authorName) {
      return res.status(400).json({
        success: false,
        error: '缺少必填字段'
      });
    }

    // 内容长度限制
    if (wishData.content.length > 500) {
      return res.status(400).json({
        success: false,
        error: '心愿内容不能超过500字符'
      });
    }

    // 创建心愿留言
    const { data: wish, error: wishError } = await supabase
      .from('wishes')
      .insert({
        content: wishData.content,
        author_name: wishData.authorName,
        author_avatar: wishData.authorAvatar,
        category: wishData.category || 'general'
      })
      .select()
      .single();

    if (wishError) {
      throw wishError;
    }

    // 转换字段名为camelCase
    const formattedWish = {
      id: wish.id,
      content: wish.content,
      authorName: wish.author_name,
      authorAvatar: wish.author_avatar,
      category: wish.category,
      createdAt: wish.created_at,
      updatedAt: wish.updated_at
    };

    res.status(201).json({
      success: true,
      data: formattedWish,
      message: '心愿留言提交成功'
    });
  } catch (error) {
    console.error('创建心愿留言失败:', error);
    res.status(500).json({
      success: false,
      error: '创建心愿留言失败'
    });
  }
});

// 获取心愿留言详情
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const { data: wish, error: wishError } = await supabase
      .from('wishes')
      .select('*')
      .eq('id', id)
      .single();

    if (wishError || !wish) {
      return res.status(404).json({
        success: false,
        error: '心愿留言不存在'
      });
    }

    // 转换字段名为camelCase
    const formattedWish = {
      id: wish.id,
      content: wish.content,
      authorName: wish.author_name,
      authorAvatar: wish.author_avatar,
      category: wish.category,
      createdAt: wish.created_at,
      updatedAt: wish.updated_at
    };

    res.json({
      success: true,
      data: formattedWish
    });
  } catch (error) {
    console.error('获取心愿留言详情失败:', error);
    res.status(500).json({
      success: false,
      error: '获取心愿留言详情失败'
    });
  }
});

// 删除心愿留言 (管理员)
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const adminToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({
        success: false,
        error: '无权限操作'
      });
    }

    const { id } = req.params;

    const { error: deleteError } = await supabase
      .from('wishes')
      .delete()
      .eq('id', id);

    if (deleteError) {
      throw deleteError;
    }

    res.json({
      success: true,
      message: '心愿留言删除成功'
    });
  } catch (error) {
    console.error('删除心愿留言失败:', error);
    res.status(500).json({
      success: false,
      error: '删除心愿留言失败'
    });
  }
});

// 获取心愿留言统计信息 (管理员)
router.get('/admin/stats', async (req: Request, res: Response) => {
  try {
    const adminToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({
        success: false,
        error: '无权限操作'
      });
    }

    // 总数统计
    const { count: totalCount, error: countError } = await supabase
      .from('wishes')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      throw countError;
    }

    // 按分类统计
    const { data: allWishes, error: wishesError } = await supabase
      .from('wishes')
      .select('category, created_at');

    if (wishesError) {
      throw wishesError;
    }

    // 手动计算分类统计
    const categoryStats = allWishes.reduce((acc: any[], wish) => {
      const existing = acc.find(item => item.category === wish.category);
      if (existing) {
        existing.count++;
      } else {
        acc.push({ category: wish.category, count: 1 });
      }
      return acc;
    }, []);

    // 按日期统计 (最近7天)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentWishes = allWishes.filter(wish => 
      new Date(wish.created_at) >= sevenDaysAgo
    );

    // 手动计算日期统计
    const recentStats = recentWishes.reduce((acc: any[], wish) => {
      const date = new Date(wish.created_at).toISOString().split('T')[0];
      const existing = acc.find(item => item.date === date);
      if (existing) {
        existing.count++;
      } else {
        acc.push({ date, count: 1 });
      }
      return acc;
    }, []).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    res.json({
      success: true,
      data: {
        totalCount: totalCount || 0,
        categoryStats,
        recentStats
      }
    });
  } catch (error) {
    console.error('获取心愿留言统计失败:', error);
    res.status(500).json({
      success: false,
      error: '获取心愿留言统计失败'
    });
  }
});

export default router;