import { db } from '../db';
import { blogArticlesTable, contentBlocksTable } from '../db/schema';
import { type BlogArticleWithContent } from '../schema';
import { eq, asc } from 'drizzle-orm';

export async function getBlogArticleBySlug(slug: string): Promise<BlogArticleWithContent | null> {
  try {
    // First, find the blog article by slug
    const articles = await db.select()
      .from(blogArticlesTable)
      .where(eq(blogArticlesTable.slug, slug))
      .execute();

    if (articles.length === 0) {
      return null;
    }

    const article = articles[0];

    // Then, fetch all content blocks for this blog article, ordered by the 'order' field
    const contentBlocksData = await db.select()
      .from(contentBlocksTable)
      .where(eq(contentBlocksTable.parent_id, article.id))
      .orderBy(asc(contentBlocksTable.order))
      .execute();

    // Map content blocks to match the ContentBlock schema (excluding parent_type and parent_id)
    const contentBlocks = contentBlocksData.map(block => ({
      id: block.id,
      type: block.type,
      content: block.content,
      language: block.language,
      alt_text: block.alt_text,
      order: block.order
    }));

    // Return the blog article with its content blocks
    return {
      ...article,
      content_blocks: contentBlocks
    };
  } catch (error) {
    console.error('Failed to fetch blog article by slug:', error);
    throw error;
  }
}