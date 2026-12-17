import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors({
    origin: [
      'http://localhost:5173',
      'http://localhost:5174',
      'https://hkorrizzz.github.io',
    ],
  });
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

  // Раздача статики фронта (собранный React)
  const publicDir = join(__dirname, '..', 'public');
  app.useStaticAssets(publicDir);

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('BuildMart API')
    .setDescription('REST API для интернет-магазина строительных материалов')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // SPA fallback: всё, что не /api и не /api/docs — отдаём index.html
  app.use((req: any, res: any, next: any) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(join(publicDir, 'index.html'));
  });

  await app.listen(process.env.PORT || 3000);
}
bootstrap();