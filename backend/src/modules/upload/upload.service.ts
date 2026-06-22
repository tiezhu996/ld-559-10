import { Injectable } from '@nestjs/common';
import { validateUploadedFile } from './upload.validator';

@Injectable()
export class UploadService {
  validate(file: Express.Multer.File): string {
    validateUploadedFile(file);
    return `/uploads/${file.filename}`;
  }
}
