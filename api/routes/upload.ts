import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const router = express.Router();

// for esm mode
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 配置multer存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../public/uploads');
    // 确保目录存在
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // 生成唯一文件名：时间戳 + 随机数 + 原始扩展名
    const timestamp = Date.now();
    const random = Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `${timestamp}-${random}${ext}`);
  }
});

// 文件过滤器 - 只允许图片
const fileFilter = (req: any, file: any, cb: any) => {
  console.log('🎯 [FileFilter] ===== 开始文件验证 =====');
  console.log('🎯 [FileFilter] 检查文件:', {
    originalname: file.originalname,
    mimetype: file.mimetype,
    extension: path.extname(file.originalname).toLowerCase(),
    fieldname: file.fieldname,
    encoding: file.encoding
  });
  
  // 允许的MIME类型
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'image/webp',
    'image/heic',
    'image/heif'
  ];
  
  // 允许的文件扩展名
  const allowedExtensions = /\.(jpeg|jpg|png|gif|webp|heic|heif)$/i;
  
  // 检查MIME类型
  const validMimeType = allowedMimeTypes.includes(file.mimetype) || file.mimetype.startsWith('image/');
  
  // 检查文件扩展名
  const validExtension = allowedExtensions.test(file.originalname);
  
  // 特殊处理：如果是从前端处理过的文件（通常是blob），主要依赖MIME类型
  const isProcessedFile = file.originalname === 'blob' || !file.originalname.includes('.');
  
  console.log('🎯 [FileFilter] 验证结果:', {
    validMimeType,
    validExtension,
    isProcessedFile,
    actualMimetype: file.mimetype,
    originalname: file.originalname
  });

  // 如果是处理过的文件，主要检查MIME类型
  if (isProcessedFile) {
    if (validMimeType) {
      console.log('🎯 [FileFilter] 处理过的文件通过验证');
      return cb(null, true);
    }
  } else {
    // 原始文件需要同时检查MIME类型和扩展名
    if (validMimeType && validExtension) {
      console.log('🎯 [FileFilter] 原始文件通过验证');
      return cb(null, true);
    }
  }
  
  console.log('🎯 [FileFilter] 文件验证失败');
  cb(new Error('只允许上传图片文件 (jpeg, jpg, png, gif, webp, heic, heif)'));
};

// 配置multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB限制 (支持HEIC等大文件)
  },
  fileFilter: fileFilter
});

// 添加请求日志中间件
router.use('/', (req, res, next) => {
  console.log('🎯 [Upload] 收到请求:', req.method, req.url);
  console.log('🎯 [Upload] Headers:', JSON.stringify(req.headers, null, 2));
  console.log('🎯 [Upload] Content-Type:', req.headers['content-type']);
  console.log('🎯 [Upload] Content-Length:', req.headers['content-length']);
  next();
});

/**
 * POST /api/upload
 * 上传单个文件
 */
router.post('/', upload.single('file'), (req, res) => {
  try {
    console.log('🎯 [Upload] 进入上传处理器');
    console.log('🎯 [Upload] req.file:', req.file);
    console.log('🎯 [Upload] req.body:', req.body);
    
    if (!req.file) {
      console.log('🎯 [Upload] 错误: 没有文件被上传');
      return res.status(400).json({ error: '没有文件被上传' });
    }

    // 返回文件访问URL
    const fileUrl = `/uploads/${req.file.filename}`;
    
    console.log('🎯 [Upload] 上传成功, 返回URL:', fileUrl);
    
    res.json({
      success: true,
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: fileUrl
      }
    });
  } catch (error) {
    console.error('文件上传错误:', error);
    res.status(500).json({
      success: false,
      error: '文件上传失败'
    });
  }
});

/**
 * POST /api/upload/multiple
 * 上传多个文件
 */
router.post('/multiple', upload.array('files', 5), (req, res) => {
  try {
    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      return res.status(400).json({
        success: false,
        error: '没有上传文件'
      });
    }

    const files = req.files as Express.Multer.File[];
    const fileData = files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      url: `/uploads/${file.filename}`
    }));
    
    res.json({
      success: true,
      data: fileData
    });
  } catch (error) {
    console.error('多文件上传错误:', error);
    res.status(500).json({
      success: false,
      error: '文件上传失败'
    });
  }
});

// 错误处理中间件
router.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.log('🎯 [Upload] 错误处理中间件捕获到错误:', error);
  console.log('🎯 [Upload] 错误类型:', error.constructor.name);
  console.log('🎯 [Upload] 错误代码:', error.code);
  console.log('🎯 [Upload] 错误消息:', error.message);
  
  if (error instanceof multer.MulterError) {
    console.log('🎯 [Upload] Multer错误:', error.code);
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: '文件大小超过限制 (最大20MB)'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: '文件数量超过限制 (最多5个)'
      });
    }
  }
  
  res.status(400).json({
    success: false,
    error: error.message || '文件上传失败'
  });
});

export default router;