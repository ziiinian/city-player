import express, { Request, Response } from 'express';
import { supabase } from '../lib/supabase.js';
import type { CreatePollData, CreateVoteData } from '../../src/types/index.js';

const router = express.Router();

// 获取投票列表
router.get('/', async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '10', status } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};
    if (status && status !== 'all') {
      const now = new Date();
      if (status === 'active') {
        where.AND = [
          { startDate: { lte: now } },
          { endDate: { gte: now } }
        ];
      } else if (status === 'ended') {
        where.endDate = { lt: now };
      } else if (status === 'upcoming') {
        where.startDate = { gt: now };
      }
    }

    // 构建Supabase查询条件
    let query = supabase.from('polls').select('*');
    
    if (status && status !== 'all') {
      const now = new Date().toISOString();
      if (status === 'active') {
        query = query.lte('start_date', now).gte('end_date', now);
      } else if (status === 'ended') {
        query = query.lt('end_date', now);
      } else if (status === 'upcoming') {
        query = query.gt('start_date', now);
      }
    }

    // 获取总数
    const { count: total } = await supabase
      .from('polls')
      .select('*', { count: 'exact', head: true });

    // 获取投票列表
    const { data: polls, error: pollsError } = await query
      .order('created_at', { ascending: false })
      .range(skip, skip + limitNum - 1);

    if (pollsError) {
      throw pollsError;
    }

    // 获取每个投票的投票记录
    const pollsWithVotes = await Promise.all(
      (polls || []).map(async (poll) => {
        const { data: votes, error: votesError } = await supabase
          .from('votes')
          .select('selected_option')
          .eq('poll_id', poll.id);

        if (votesError) {
          console.error('获取投票记录失败:', votesError);
          return { ...poll, votes: [] };
        }

        return { ...poll, votes: votes || [] };
      })
    );

    // 计算投票结果
    const pollsWithResults = pollsWithVotes.map(poll => {
      const voteCount = poll.votes.length;
      const optionCounts = {
        option1: poll.votes.filter(v => v.selected_option === 1).length,
        option2: poll.votes.filter(v => v.selected_option === 2).length,
        option3: poll.votes.filter(v => v.selected_option === 3).length
      };

      const optionPercentages = {
        option1: voteCount > 0 ? Math.round((optionCounts.option1 / voteCount) * 100) : 0,
        option2: voteCount > 0 ? Math.round((optionCounts.option2 / voteCount) * 100) : 0,
        option3: voteCount > 0 ? Math.round((optionCounts.option3 / voteCount) * 100) : 0
      };

      // 转换字段名为camelCase
      const formattedPoll = {
        id: poll.id,
        title: poll.title,
        option1: poll.option1,
        option2: poll.option2,
        option3: poll.option3,
        isActive: poll.is_active,
        startDate: poll.start_date ? new Date(poll.start_date) : null,
        endDate: poll.end_date ? new Date(poll.end_date) : null,
        createdAt: new Date(poll.created_at),
        updatedAt: new Date(poll.updated_at)
      };

      return {
        ...formattedPoll,
        results: {
          totalVotes: voteCount,
          optionCounts,
          optionPercentages
        }
      };
    });

    res.json({
      success: true,
      data: {
        polls: pollsWithResults,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: total || 0,
          totalPages: Math.ceil((total || 0) / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('获取投票列表失败:', error);
    res.status(500).json({
      success: false,
      error: '获取投票列表失败'
    });
  }
});

// 获取投票详情
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 获取投票信息
    const { data: poll, error: pollError } = await supabase
      .from('polls')
      .select('*')
      .eq('id', id)
      .single();

    if (pollError || !poll) {
      return res.status(404).json({
        success: false,
        error: '投票不存在'
      });
    }

    // 获取投票记录
    const { data: votes, error: votesError } = await supabase
      .from('votes')
      .select('*')
      .eq('poll_id', id);

    if (votesError) {
      console.error('获取投票记录失败:', votesError);
    }

    const votesList = votes || [];

    // 计算投票结果
    const voteCount = votesList.length;
    const optionCounts = {
      option1: votesList.filter(v => v.selected_option === 1).length,
      option2: votesList.filter(v => v.selected_option === 2).length,
      option3: votesList.filter(v => v.selected_option === 3).length
    };

    const optionPercentages = {
      option1: voteCount > 0 ? Math.round((optionCounts.option1 / voteCount) * 100) : 0,
      option2: voteCount > 0 ? Math.round((optionCounts.option2 / voteCount) * 100) : 0,
      option3: voteCount > 0 ? Math.round((optionCounts.option3 / voteCount) * 100) : 0
    };

    // 检查投票状态
    const status = poll.is_active ? 'active' : 'ended';

    // 转换字段名为camelCase
    const formattedPoll = {
      id: poll.id,
      title: poll.title,
      option1: poll.option1,
      option2: poll.option2,
      option3: poll.option3,
      isActive: poll.is_active,
      startDate: poll.start_date ? new Date(poll.start_date) : null,
      endDate: poll.end_date ? new Date(poll.end_date) : null,
      createdAt: new Date(poll.created_at),
      updatedAt: new Date(poll.updated_at)
    };

    const pollWithResults = {
      ...formattedPoll,
      status,
      results: {
        totalVotes: voteCount,
        optionCounts,
        optionPercentages
      },
      votes: votesList.map(vote => ({
        id: vote.id,
        selectedOption: vote.selected_option,
        voterIP: vote.voter_ip,
        createdAt: new Date(vote.created_at)
      }))
    };

    res.json({
      success: true,
      data: pollWithResults
    });
  } catch (error) {
    console.error('获取投票详情失败:', error);
    res.status(500).json({
      success: false,
      error: '获取投票详情失败'
    });
  }
});

// 创建投票 (管理员)
router.post('/', async (req: Request, res: Response) => {
  try {
    const adminToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({
        success: false,
        error: '无权限操作'
      });
    }

    const pollData: CreatePollData = req.body;

    // 验证必填字段
    if (!pollData.title || !pollData.option1 || !pollData.option2 || !pollData.option3) {
      return res.status(400).json({
        success: false,
        error: '缺少必填字段'
      });
    }

    const { data: poll, error: pollError } = await supabase
      .from('polls')
      .insert({
        title: pollData.title,
        option1: pollData.option1,
        option2: pollData.option2,
        option3: pollData.option3,
        is_active: true
      })
      .select()
      .single();

    if (pollError) {
      throw pollError;
    }

    // 转换字段名为camelCase
    const formattedPoll = {
      id: poll.id,
      title: poll.title,
      option1: poll.option1,
      option2: poll.option2,
      option3: poll.option3,
      isActive: poll.is_active,
      startDate: poll.start_date ? new Date(poll.start_date) : null,
      endDate: poll.end_date ? new Date(poll.end_date) : null,
      createdAt: new Date(poll.created_at),
      updatedAt: new Date(poll.updated_at),
      _count: {
        votes: 0
      }
    };

    res.status(201).json({
      success: true,
      data: formattedPoll
    });
  } catch (error) {
    console.error('创建投票失败:', error);
    res.status(500).json({
      success: false,
      error: '创建投票失败'
    });
  }
});

// 提交投票
router.post('/:id/vote', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const voteData: CreateVoteData = req.body;

    // 验证必填字段
    if (voteData.selectedOption === undefined || !voteData.voterIP) {
      return res.status(400).json({
        success: false,
        error: '缺少必填字段'
      });
    }

    // 验证选项
    if (![1, 2, 3].includes(voteData.selectedOption)) {
      return res.status(400).json({
        success: false,
        error: '无效的投票选项'
      });
    }

    // 检查投票是否存在
    const { data: poll, error: pollError } = await supabase
      .from('polls')
      .select('*')
      .eq('id', id)
      .single();

    if (pollError || !poll) {
      return res.status(404).json({
        success: false,
        error: '投票不存在'
      });
    }

    // 检查投票是否激活
    if (!poll.is_active) {
      return res.status(400).json({
        success: false,
        error: '投票已结束'
      });
    }

    // 检查是否已经投过票 (基于IP，简单防重复)
    const { data: existingVote, error: existingVoteError } = await supabase
      .from('votes')
      .select('*')
      .eq('poll_id', id)
      .eq('voter_ip', voteData.voterIP)
      .single();

    if (existingVote && !existingVoteError) {
      return res.status(400).json({
        success: false,
        error: '您已经投过票了'
      });
    }

    const { data: vote, error: voteError } = await supabase
      .from('votes')
      .insert({
        poll_id: id,
        selected_option: voteData.selectedOption,
        voter_ip: voteData.voterIP
      })
      .select()
      .single();

    if (voteError) {
      throw voteError;
    }

    // 转换字段名为camelCase
    const formattedVote = {
      id: vote.id,
      pollId: vote.poll_id,
      selectedOption: vote.selected_option,
      voterIP: vote.voter_ip,
      createdAt: new Date(vote.created_at)
    };

    res.status(201).json({
      success: true,
      data: formattedVote,
      message: '投票成功'
    });
  } catch (error) {
    console.error('提交投票失败:', error);
    res.status(500).json({
      success: false,
      error: '提交投票失败'
    });
  }
});

// 删除投票 (管理员)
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

    // 先删除所有投票记录
    const { error: deleteVotesError } = await supabase
      .from('votes')
      .delete()
      .eq('poll_id', id);

    if (deleteVotesError) {
      console.error('删除投票记录失败:', deleteVotesError);
    }

    // 再删除投票
    const { error: deletePollError } = await supabase
      .from('polls')
      .delete()
      .eq('id', id);

    if (deletePollError) {
      throw deletePollError;
    }

    res.json({
      success: true,
      message: '投票删除成功'
    });
  } catch (error) {
    console.error('删除投票失败:', error);
    res.status(500).json({
      success: false,
      error: '删除投票失败'
    });
  }
});

export default router;