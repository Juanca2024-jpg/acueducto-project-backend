import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { ENV } from './config/env.service';

async function bootstrap(): Promise<void> {

  // 🌐 Servidor HTTP principal (Fastify)
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter(), {
    bufferLogs: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  );


  app.enableCors({
    origin: ENV.CORS_ORIGIN ?? '*',
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  await app.listen(ENV.PORT ?? 8001, '0.0.0.0');
  await app.getHttpAdapter().getInstance().ready();

  console.info(`🚀 Auth-service corriendo en http://localhost:${ENV.PORT ?? 8001}`);
}

bootstrap().catch((error) => {
  console.error('❌ Error arrancando la aplicación:', error);
  process.exit(1);
});