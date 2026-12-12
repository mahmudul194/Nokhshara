import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy, VerifyCallback } from 'passport-google-oauth20';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor() {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID || 'sandbox-google-client-id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'sandbox-google-client-secret',
      callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:4000/api/auth/google/callback',
      scope: ['email', 'profile'],
    });
  }

  validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): void {
    const emailObj = profile.emails?.[0];
    const email = emailObj?.value;
    const isVerified = emailObj?.verified !== false;
    done(null, {
      providerAccountId: profile.id,
      email,
      emailVerified: isVerified,
      fullName: profile.displayName || email?.split('@')[0] || 'Rosher User',
      avatarUrl: profile.photos?.[0]?.value ?? null,
    });
  }
}
