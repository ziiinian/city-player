import express, { Request, Response } from 'express';
import { supabase } from '../lib/supabase.js';
import type { CreateCommentData } from '../../src/types/index.js';

const router = express.Router();

// 获取活动评论列表
router.get('/event/:eventId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const { page = '1', limit = '20' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // 获取总数
    const { count: total, error: countError } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true })
      .eq('event_id', eventId)
      .eq('status', 'APPROVED');

    if (countError) {
      throw countError;
    }

    // 获取评论列表
    const { data: comments, error: commentsError } = await supabase
      .from('comments')
      .select('*')
      .eq('event_id', eventId)
      .eq('status', 'APPROVED')
      .order('created_at', { ascending: false })
      .range(skip, skip + limitNum - 1);

    if (commentsError) {
      throw commentsError;
    }

    // 转换字段名为camelCase
    const formattedComments = comments?.map(comment => ({
      id: comment.id,
      eventId: comment.event_id,
      content: comment.content,
      authorName: comment.author_name,
      status: comment.status,
      createdAt: comment.created_at,
      updatedAt: comment.updated_at
    })) || [];

    res.json({
      success: true,
      data: {
        comments: formattedComments,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: total || 0,
          totalPages: Math.ceil((total || 0) / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('获取评论列表失败:', error);
    res.status(500).json({
      success: false,
      error: '获取评论列表失败'
    });
  }
});

// 获取所有评论 (管理员)
router.get('/', async (req: Request, res: Response) => {
  try {
    const adminToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({
        success: false,
        error: '无权限操作'
      });
    }

    const { page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // 获取总数
    const { count: total, error: countError } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      throw countError;
    }

    // 获取评论列表，包含关联的活动信息
    const { data: comments, error: commentsError } = await supabase
      .from('comments')
      .select(`
        *,
        events!inner(
          id,
          title
        )
      `)
      .order('created_at', { ascending: false })
      .range(skip, skip + limitNum - 1);

    if (commentsError) {
      throw commentsError;
    }

    // 转换字段名为camelCase
    const formattedComments = comments?.map(comment => ({
      id: comment.id,
      eventId: comment.event_id,
      content: comment.content,
      authorName: comment.author_name,
      status: comment.status,
      createdAt: comment.created_at,
      updatedAt: comment.updated_at,
      event: {
        id: comment.events.id,
        title: comment.events.title
      }
    })) || [];

    res.json({
      success: true,
      data: {
        comments: formattedComments,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: total || 0,
          totalPages: Math.ceil((total || 0) / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('获取评论列表失败:', error);
    res.status(500).json({
      success: false,
      error: '获取评论列表失败'
    });
  }
});

// 创建评论
router.post('/', async (req: Request, res: Response) => {
  try {
    const commentData: CreateCommentData = req.body;

    // 验证必填字段
    if (!commentData.eventId || !commentData.content || !commentData.authorName) {
      return res.status(400).json({
        success: false,
        error: '缺少必填字段'
      });
    }

    // 验证活动是否存在
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('id')
      .eq('id', commentData.eventId)
      .single();

    if (eventError || !event) {
      return res.status(404).json({
        success: false,
        error: '活动不存在'
      });
    }

    // 创建评论
    const { data: comment, error: commentError } = await supabase
      .from('comments')
      .insert({
        event_id: commentData.eventId,
        content: commentData.content,
        author_name: commentData.authorName,
        status: 'PENDING'
      })
      .select()
      .single();

    if (commentError) {
      throw commentError;
    }

    // 转换字段名为camelCase
    const formattedComment = {
      id: comment.id,
      eventId: comment.event_id,
      content: comment.content,
      authorName: comment.author_name,
      status: comment.status,
      createdAt: comment.created_at,
      updatedAt: comment.updated_at
    };

    res.status(201).json({
      success: true,
      data: formattedComment,
      message: '评论提交成功，等待审核'
    });
  } catch (error) {
    console.error('创建评论失败:', error);
    res.status(500).json({
      success: false,
      error: '创建评论失败'
    });
  }
});

// 获取待审核评论列表 (管理员)
router.get('/pending', async (req: Request, res: Response) => {
  try {
    const adminToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({
        success: false,
        error: '无权限操作'
      });
    }

    const { page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // 获取待审核评论总数
    const { count: total, error: countError } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'PENDING');

    if (countError) {
      throw countError;
    }

    // 获取待审核评论列表，包含关联的活动信息
    const { data: comments, error: commentsError } = await supabase
      .from('comments')
      .select(`
        *,
        events!inner(
          id,
          title
        )
      `)
      .eq('status', 'PENDING')
      .order('created_at', { ascending: false })
      .range(skip, skip + limitNum - 1);

    if (commentsError) {
      throw commentsError;
    }

    // 转换字段名为camelCase
    const formattedComments = comments?.map(comment => ({
      id: comment.id,
      eventId: comment.event_id,
      content: comment.content,
      authorName: comment.author_name,
      status: comment.status,
      createdAt: comment.created_at,
      updatedAt: comment.updated_at,
      event: {
        id: comment.events.id,
        title: comment.events.title
      }
    })) || [];

    res.json({
      success: true,
      data: {
        comments: formattedComments,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: total || 0,
          totalPages: Math.ceil((total || 0) / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('获取待审核评论失败:', error);
    res.status(500).json({
      success: false,
      error: '获取待审核评论失败'
    });
  }
});

// 审核评论 (管理员)
router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const adminToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({
        success: false,
        error: '无权限操作'
      });
    }

    const { id } = req.params;
    const { status } = req.body;

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: '无效的状态值'
      });
    }

    // 更新评论状态并获取关联的活动信息
    const { data: comment, error: updateError } = await supabase
      .from('comments')
      .update({ status })
      .eq('id', id)
      .select(`
        *,
        events!inner(
          id,
          title
        )
      `)
      .single();

    if (updateError) {
      throw updateError;
    }

    // 记录审核日志
    const { error: auditError } = await supabase
      .from('audit')
      .insert({
        action: `Comment ${status}`,
        details: `Comment: ${comment.content} on Event: ${comment.events.title}`
      });

    if (auditError) {
      console.error('记录审核日志失败:', auditError);
    }

    // 转换字段名为camelCase
    const formattedComment = {
      id: comment.id,
      eventId: comment.event_id,
      content: comment.content,
      authorName: comment.author_name,
      status: comment.status,
      createdAt: comment.created_at,
      updatedAt: comment.updated_at,
      event: {
        id: comment.events.id,
        title: comment.events.title
      }
    };

    res.json({
      success: true,
      data: formattedComment,
      message: `评论已${status === 'APPROVED' ? '通过' : '拒绝'}审核`
    });
  } catch (error) {
    console.error('审核评论失败:', error);
    res.status(500).json({
      success: false,
      error: '审核评论失败'
    });
  }
});

// 删除评论 (管理员)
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

    // 删除评论
    const { error: deleteError } = await supabase
      .from('comments')
      .delete()
      .eq('id', id);

    if (deleteError) {
      throw deleteError;
    }

    res.json({
      success: true,
      message: '评论删除成功'
    });
  } catch (error) {
    console.error('删除评论失败:', error);
    res.status(500).json({
      success: false,
      error: '删除评论失败'
    });
  }
});

export default router;