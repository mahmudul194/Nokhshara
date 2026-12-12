import { BadRequestException, Injectable, Logger, Module } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);
  private readonly supabase: SupabaseClient | null;
  private readonly publicBucket: string;
  private readonly privateBucket: string;

  constructor() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    this.supabase = url && key && !url.includes('[PROJECT_REF]') ? createClient(url, key) : null;
    this.publicBucket = process.env.SUPABASE_PUBLIC_BUCKET || 'public-media';
    this.privateBucket = process.env.SUPABASE_PRIVATE_BUCKET || 'private-kyc';
  }

  async uploadPublicImage(file: Express.Multer.File, folder = 'products'): Promise<{ url: string; path: string }> {
    this.validateFile(file, ['image/jpeg', 'image/png', 'image/webp', 'image/avif'], 5 * 1024 * 1024);
    const ext = file.originalname.split('.').pop() || 'webp';
    const path = `${folder}/${Date.now()}-${randomUUID()}.${ext}`;

    if (!this.supabase) {
      this.logger.warn(`Supabase storage not configured; returning sandbox media URL for ${path}`);
      return {
        path,
        url: `https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop`,
      };
    }

    const { error } = await this.supabase.storage.from(this.publicBucket).upload(path, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });
    if (error) {
      throw new BadRequestException(`Storage upload failed: ${error.message}`);
    }

    const { data } = this.supabase.storage.from(this.publicBucket).getPublicUrl(path);
    return { path, url: data.publicUrl };
  }

  async uploadPrivateKyc(file: Express.Multer.File, folder = 'kyc'): Promise<{ path: string }> {
    this.validateFile(
      file,
      ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
      10 * 1024 * 1024,
    );
    const ext = file.originalname.split('.').pop() || 'pdf';
    const path = `${folder}/${Date.now()}-${randomUUID()}.${ext}`;

    if (!this.supabase) {
      this.logger.warn(`Supabase storage not configured; returning sandbox private KYC path ${path}`);
      return { path: `sandbox://${this.privateBucket}/${path}` };
    }

    const { error } = await this.supabase.storage.from(this.privateBucket).upload(path, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });
    if (error) {
      throw new BadRequestException(`Private KYC upload failed: ${error.message}`);
    }

    return { path };
  }

  async getSignedKycUrl(path: string, expiresInSeconds = 300): Promise<string> {
    if (!this.supabase || path.startsWith('sandbox://')) {
      return `https://sandbox-kyc.rosher.local/signed?path=${encodeURIComponent(path)}&exp=${expiresInSeconds}`;
    }

    const { data, error } = await this.supabase.storage
      .from(this.privateBucket)
      .createSignedUrl(path, expiresInSeconds);
    if (error || !data) {
      throw new BadRequestException(`Could not generate signed URL: ${error?.message ?? 'unknown'}`);
    }
    return data.signedUrl;
  }

  private validateFile(file: Express.Multer.File, allowedTypes: string[], maxBytes: number): void {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(`Unsupported file type: ${file.mimetype}`);
    }
    if (file.size > maxBytes) {
      throw new BadRequestException(`File exceeds maximum size of ${Math.round(maxBytes / 1024 / 1024)}MB`);
    }
  }
}

import { MediaController } from './media.controller';

@Module({
  controllers: [MediaController],
  providers: [MediaService],
  exports: [MediaService],
})
export class MediaModule {}
