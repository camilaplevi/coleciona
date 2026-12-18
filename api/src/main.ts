// Primeiro import: preenche process.env antes dos providers, que leem DATABASE_URL e
// DISCOGS_TOKEN. A CLI do Prisma carrega o .env sozinha (prisma.config.ts); o app, não.
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module.js';
import { AuthMiddleware } from './auth/auth.middleware.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: ['http://localhost:5173'],
    credentials: true,
  });

  // Precisa vir antes do AuthMiddleware: é o que preenche req.cookies.
  app.use(cookieParser());

  // Aplicado aqui, e não via configure(consumer), por causa da sintaxe de curinga do Express 5.
  const auth = app.get(AuthMiddleware);
  app.use(auth.use.bind(auth));

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.setGlobalPrefix('api');

  await app.listen(3000);
}
bootstrap();