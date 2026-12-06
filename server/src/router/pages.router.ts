import { Router, static as serveStatic } from 'express';
import { resolve } from 'node:path';

const privatePage = /^\/(?:login|register|profile|dashboard(?:\/(?:users|products|orders|bookings|blogs))?|orders\/[^/.]+(?:\/payment)?)$/;
const publicPage = /^\/(?:sv\/)?[a-z-]+$/;

export function createPagesRouter(root = resolve('public')) {
  const router = Router();
  router.use(serveStatic(root, { index: false, redirect: false }));

  router.get('/{*path}', (req, res, next) => {
    if (!req.accepts('html')) return next();

    const path = req.path.toLowerCase().replace(/\/+$/, '');
    if (privatePage.test(path)) {
      res.set('X-Robots-Tag', 'noindex');
      return res.sendFile('app.html', { root });
    }

    if (path && !publicPage.test(path)) return next();
    return res.sendFile(`${path.slice(1)}${path ? '/' : ''}index.html`, { root }, (error) => {
      if (error) next(error.status === 404 ? undefined : error);
    });
  });

  return router;
}
