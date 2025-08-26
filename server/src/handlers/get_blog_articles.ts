import { db } from '../db';
import { blogArticlesTable } from '../db/schema';
import { type BlogArticle } from '../schema';
import { desc } from 'drizzle-orm';

export const getBlogArticles = async (): Promise<BlogArticle[]> => {
  try {
    // Fetch all blog articles ordered by publication date (newest first)
    const results = await db.select()
      .from(blogArticlesTable)
      .orderBy(desc(blogArticlesTable.published_at))
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to fetch blog articles:', error);
    throw error;
  }
};