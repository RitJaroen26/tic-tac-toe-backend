import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join, resolve } from 'path';
import * as express from 'express';
dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  // const uploadPath = resolve(__dirname, '..', 'uploads');
  // app.use('/uploads', express.static(uploadPath));

  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  app.enableCors({ origin: 'http://localhost:3000', credentials: true });

  await app.listen(process.env.PORT ?? 5000);
  console.log(`Server listening on http://localhost:${process.env.PORT}`);
}
bootstrap();
