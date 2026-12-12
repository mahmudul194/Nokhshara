import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import helmet from 'helmet';
import { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
  });

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      hsts: { maxAge: 63072000, includeSubDomains: true, preload: true },
    }),
  );

  app.enableCors({
    origin: [clientUrl],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  });

  app.use(compression());
  app.use(cookieParser());

  // CSRF origin check for cookie-authenticated state-changing requests (excluding payment webhooks)
  app.use((req: Request, res: Response, next: NextFunction) => {
    const method = req.method.toUpperCase();
    const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
    const isWebhook = req.path.startsWith('/api/webhooks/');
    if (isMutating && !isWebhook && req.cookies?.access_token) {
      const origin = req.headers.origin;
      const referer = req.headers.referer;
      const allowed = origin ? origin === clientUrl : referer ? referer.startsWith(clientUrl) : true;
      if (!allowed) {
        res.status(403).json({
          success: false,
          statusCode: 403,
          code: 'CSRF_ORIGIN_MISMATCH',
          message: 'Origin not allowed',
        });
        return;
      }
    }
    next();
  });

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Nokshara Marketplace API')
    .setDescription('Multi-Vendor Minimalist Fashion & Apparel Marketplace REST API')
    .setVersion('1.0')
    .addCookieAuth('access_token')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT || 4000);
  await app.listen(port);
}

void bootstrap();
