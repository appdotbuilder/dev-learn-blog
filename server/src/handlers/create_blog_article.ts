import { db } from '../db';
import { blogArticlesTable } from '../db/schema';
import { type CreateBlogArticleInput, type BlogArticle } from '../schema';
import { eq } from 'drizzle-orm';

export const createBlogArticle = async (input: CreateBlogArticleInput): Promise<BlogArticle> => {
  try {
    // Validate that the slug is unique before inserting
    const existingArticle = await db.select()
      .from(blogArticlesTable)
      .where(eq(blogArticlesTable.slug, input.slug))
      .limit(1)
      .execute();

    if (existingArticle.length > 0) {
      throw new Error(`Blog article with slug '${input.slug}' already exists`);
    }

    // Insert blog article record
    const result = await db.insert(blogArticlesTable)
      .values({
        title: input.title,
        author: input.author,
        slug: input.slug,
        published_at: input.published_at || new Date()
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Blog article creation failed:', error);
    throw error;
  }
};