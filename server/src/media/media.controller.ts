import {
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { MediaService } from './media.module';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('media')
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('kyc')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload vendor KYC document to private Supabase bucket' })
  async uploadKyc(@UploadedFile() file: Express.Multer.File) {
    return this.mediaService.uploadPrivateKyc(file, 'kyc');
  }

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload public image to Supabase public-media bucket' })
  async uploadPublic(@UploadedFile() file: Express.Multer.File) {
    return this.mediaService.uploadPublicImage(file, 'uploads');
  }
}
