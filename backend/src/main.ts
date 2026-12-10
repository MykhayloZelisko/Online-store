import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { NodeRequest, NodeResponse } from '@nestjs/platform-node';


async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestNodeApplication>(
    AppModule,
    new NodeAdapter(),
    {
      instrument: ObserveInstrument,
    },
  );

  if (process.env.NODE_ENV === 'production') {
    const angularServerPath = resolve(
      process.cwd(),
      process.env.ANGULAR_SERVER_ENTRY ??
        '../client/dist/client/server/server.mjs',
    );

    const { reqHandler } = await import(pathToFileURL(angularServerPath).href);

    app.use(
      (req: NodeRequest, res: NodeResponse, next: (err?: unknown) => void) => {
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
      },
    );
  }

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
