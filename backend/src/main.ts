import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import {
  type NestNodeApplication,
  NodeAdapter,
  type NodeRequest,
  type NodeResponse,
} from '@nestjs/platform-node';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestNodeApplication>(AppModule, new NodeAdapter(), {
    instrument: ObserveInstrument,
  });

  app.useSecurityHeaders();
  app.enableCsrfProtection({
    trustedOrigins: ['http://localhost:4200'],
  });
  app.enableCors({
    origin: ['http://localhost:4200'],
    credentials: true,
  });

  if (process.env.NODE_ENV === 'production') {
    const angularServerPath = resolve(
      process.cwd(),
      process.env.ANGULAR_SERVER_ENTRY ?? '../client/dist/client/server/server.mjs',
    );

    const { reqHandler } = await import(pathToFileURL(angularServerPath).href);

    app.use((req: NodeRequest, res: NodeResponse, next: (err?: unknown) => void) => {
      const pathname = req.url?.split('?')[0] ?? '/';

      if (
        pathname === '/api' ||
        pathname.startsWith('/api/') ||
        pathname === '/graphql' ||
        pathname.startsWith('/graphql/')
      ) {
        return next();
      }

      return reqHandler(req, res, next);
    });
  }

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
