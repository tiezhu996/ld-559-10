import { BusinessException } from '../../exceptions/business.exception';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function validateUploadedFile(file: Express.Multer.File) {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    throw new BusinessException('仅支持图片（JPEG/PNG/GIF/WebP）和 PDF 文件');
  }
  if (file.size > MAX_SIZE_BYTES) {
    throw new BusinessException('文件大小不能超过 5MB');
  }
}
