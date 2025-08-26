import { z } from 'zod';

// Content block schema for flexible content sections
export const contentBlockSchema = z.object({
  id: z.string(),
  type: z.enum(['text', 'code', 'image']),
  content: z.string(), // For text/code, this is the actual content. For images, this is the URL
  language: z.string().nullable(), // Programming language for code blocks
  alt_text: z.string().nullable(), // Alt text for images
  order: z.number().int() // Order within the parent content
});

export type ContentBlock = z.infer<typeof contentBlockSchema>;

// Tutorial schema
export const tutorialSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  slug: z.string(), // URL-friendly identifier
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Tutorial = z.infer<typeof tutorialSchema>;

// Tutorial subsection schema
export const tutorialSubsectionSchema = z.object({
  id: z.number(),
  tutorial_id: z.number(),
  title: z.string(),
  slug: z.string(), // URL-friendly identifier within tutorial
  order: z.number().int(), // Order within tutorial
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type TutorialSubsection = z.infer<typeof tutorialSubsectionSchema>;

// Blog article schema
export const blogArticleSchema = z.object({
  id: z.number(),
  title: z.string(),
  author: z.string(),
  slug: z.string(), // URL-friendly identifier
  published_at: z.coerce.date(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type BlogArticle = z.infer<typeof blogArticleSchema>;

// Input schemas for creating content
export const createTutorialInputSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  slug: z.string().min(1)
});

export type CreateTutorialInput = z.infer<typeof createTutorialInputSchema>;

export const createTutorialSubsectionInputSchema = z.object({
  tutorial_id: z.number(),
  title: z.string().min(1),
  slug: z.string().min(1),
  order: z.number().int().nonnegative()
});

export type CreateTutorialSubsectionInput = z.infer<typeof createTutorialSubsectionInputSchema>;

export const createBlogArticleInputSchema = z.object({
  title: z.string().min(1),
  author: z.string().min(1),
  slug: z.string().min(1),
  published_at: z.coerce.date().optional() // Optional, defaults to now
});

export type CreateBlogArticleInput = z.infer<typeof createBlogArticleInputSchema>;

export const createContentBlockInputSchema = z.object({
  parent_type: z.enum(['tutorial_subsection', 'blog_article']),
  parent_id: z.number(),
  type: z.enum(['text', 'code', 'image']),
  content: z.string().min(1),
  language: z.string().nullable().optional(),
  alt_text: z.string().nullable().optional(),
  order: z.number().int().nonnegative()
});

export type CreateContentBlockInput = z.infer<typeof createContentBlockInputSchema>;

// Extended types with relations for API responses
export const tutorialWithSubsectionsSchema = tutorialSchema.extend({
  subsections: z.array(tutorialSubsectionSchema)
});

export type TutorialWithSubsections = z.infer<typeof tutorialWithSubsectionsSchema>;

export const tutorialSubsectionWithContentSchema = tutorialSubsectionSchema.extend({
  content_blocks: z.array(contentBlockSchema)
});

export type TutorialSubsectionWithContent = z.infer<typeof tutorialSubsectionWithContentSchema>;

export const blogArticleWithContentSchema = blogArticleSchema.extend({
  content_blocks: z.array(contentBlockSchema)
});

export type BlogArticleWithContent = z.infer<typeof blogArticleWithContentSchema>;