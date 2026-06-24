import {
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { randomBytes } from 'crypto';
import { diskStorage } from 'multer';
import { extname, join } from 'path';

import { AdminAuthGuard } from '../auth/admin-auth.guard';
import { UploadsService } from './uploads.service';

@Controller('api/admin/uploads')
@UseGuards(AdminAuthGuard)
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: join(process.cwd(), 'public', 'uploads'),
        filename: (_request, file, callback) => {
          const extension = extname(file.originalname).toLowerCase();
          const hashId = `${Date.now().toString(36)}-${randomBytes(8).toString('hex')}`;

          callback(null, `${hashId}${extension}`);
        },
      }),
      limits: {
        fileSize: 8 * 1024 * 1024,
      },
    }),
  )
  upload(@UploadedFile() file: Express.Multer.File) {
    return this.uploadsService.fileUploaded(file);
  }

  @Post('cleanup')
  cleanupUnusedFiles() {
    return this.uploadsService.cleanupUnusedFiles();
  }
}
