import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schema types
import { 
  createTutorialInputSchema, 
  createBlogArticleInputSchema,
  createContentBlockInputSchema 
} from './schema';

// Import handlers
import { getTutorials } from './handlers/get_tutorials';
import { getTutorialBySlug } from './handlers/get_tutorial_by_slug';
import { getTutorialSubsection } from './handlers/get_tutorial_subsection';
import { getBlogArticles } from './handlers/get_blog_articles';
import { getBlogArticleBySlug } from './handlers/get_blog_article_by_slug';
import { createTutorial } from './handlers/create_tutorial';
import { createBlogArticle } from './handlers/create_blog_article';
import { createContentBlock } from './handlers/create_content_block';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  // Health check
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Tutorial endpoints
  getTutorials: publicProcedure
    .query(() => getTutorials()),

  getTutorialBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(({ input }) => getTutorialBySlug(input.slug)),

  getTutorialSubsection: publicProcedure
    .input(z.object({ 
      tutorialSlug: z.string(), 
      subsectionSlug: z.string() 
    }))
    .query(({ input }) => getTutorialSubsection(input.tutorialSlug, input.subsectionSlug)),

  createTutorial: publicProcedure
    .input(createTutorialInputSchema)
    .mutation(({ input }) => createTutorial(input)),

  // Blog article endpoints
  getBlogArticles: publicProcedure
    .query(() => getBlogArticles()),

  getBlogArticleBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(({ input }) => getBlogArticleBySlug(input.slug)),

  createBlogArticle: publicProcedure
    .input(createBlogArticleInputSchema)
    .mutation(({ input }) => createBlogArticle(input)),

  // Content block endpoints
  createContentBlock: publicProcedure
    .input(createContentBlockInputSchema)
    .mutation(({ input }) => createContentBlock(input)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();