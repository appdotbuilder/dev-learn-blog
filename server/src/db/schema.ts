import { serial, text, pgTable, timestamp, integer, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enum for content block types
export const contentBlockTypeEnum = pgEnum('content_block_type', ['text', 'code', 'image']);

// Enum for content parent types
export const contentParentTypeEnum = pgEnum('content_parent_type', ['tutorial_subsection', 'blog_article']);

// Tutorials table
export const tutorialsTable = pgTable('tutorials', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  slug: text('slug').notNull().unique(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// Tutorial subsections table
export const tutorialSubsectionsTable = pgTable('tutorial_subsections', {
  id: serial('id').primaryKey(),
  tutorial_id: integer('tutorial_id').notNull().references(() => tutorialsTable.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  order: integer('order').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// Blog articles table
export const blogArticlesTable = pgTable('blog_articles', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  author: text('author').notNull(),
  slug: text('slug').notNull().unique(),
  published_at: timestamp('published_at').defaultNow().notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// Content blocks table - stores rich content for both tutorials and blog articles
export const contentBlocksTable = pgTable('content_blocks', {
  id: text('id').primaryKey(), // UUID string
  parent_type: contentParentTypeEnum('parent_type').notNull(),
  parent_id: integer('parent_id').notNull(),
  type: contentBlockTypeEnum('type').notNull(),
  content: text('content').notNull(),
  language: text('language'), // Programming language for code blocks
  alt_text: text('alt_text'), // Alt text for images
  order: integer('order').notNull(),
});

// Relations
export const tutorialsRelations = relations(tutorialsTable, ({ many }) => ({
  subsections: many(tutorialSubsectionsTable),
}));

export const tutorialSubsectionsRelations = relations(tutorialSubsectionsTable, ({ one, many }) => ({
  tutorial: one(tutorialsTable, {
    fields: [tutorialSubsectionsTable.tutorial_id],
    references: [tutorialsTable.id],
  }),
  contentBlocks: many(contentBlocksTable),
}));

export const blogArticlesRelations = relations(blogArticlesTable, ({ many }) => ({
  contentBlocks: many(contentBlocksTable),
}));

export const contentBlocksRelations = relations(contentBlocksTable, ({ one }) => ({
  tutorialSubsection: one(tutorialSubsectionsTable, {
    fields: [contentBlocksTable.parent_id],
    references: [tutorialSubsectionsTable.id],
  }),
  blogArticle: one(blogArticlesTable, {
    fields: [contentBlocksTable.parent_id],
    references: [blogArticlesTable.id],
  }),
}));

// TypeScript types for the tables
export type Tutorial = typeof tutorialsTable.$inferSelect;
export type NewTutorial = typeof tutorialsTable.$inferInsert;

export type TutorialSubsection = typeof tutorialSubsectionsTable.$inferSelect;
export type NewTutorialSubsection = typeof tutorialSubsectionsTable.$inferInsert;

export type BlogArticle = typeof blogArticlesTable.$inferSelect;
export type NewBlogArticle = typeof blogArticlesTable.$inferInsert;

export type ContentBlock = typeof contentBlocksTable.$inferSelect;
export type NewContentBlock = typeof contentBlocksTable.$inferInsert;

// Export all tables for proper query building
export const tables = {
  tutorials: tutorialsTable,
  tutorialSubsections: tutorialSubsectionsTable,
  blogArticles: blogArticlesTable,
  contentBlocks: contentBlocksTable,
};