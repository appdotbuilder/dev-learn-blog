import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { blogArticlesTable } from '../db/schema';
import { type CreateBlogArticleInput } from '../schema';
import { createBlogArticle } from '../handlers/create_blog_article';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateBlogArticleInput = {
  title: 'Test Blog Article',
  author: 'Test Author',
  slug: 'test-blog-article'
};

// Test input with optional published_at field
const testInputWithDate: CreateBlogArticleInput = {
  title: 'Another Test Article',
  author: 'Another Author',
  slug: 'another-test-article',
  published_at: new Date('2024-01-15T10:00:00Z')
};

describe('createBlogArticle', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a blog article', async () => {
    const result = await createBlogArticle(testInput);

    // Basic field validation
    expect(result.title).toEqual('Test Blog Article');
    expect(result.author).toEqual('Test Author');
    expect(result.slug).toEqual('test-blog-article');
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('number');
    expect(result.published_at).toBeInstanceOf(Date);
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save blog article to database', async () => {
    const result = await createBlogArticle(testInput);

    // Query using proper drizzle syntax
    const articles = await db.select()
      .from(blogArticlesTable)
      .where(eq(blogArticlesTable.id, result.id))
      .execute();

    expect(articles).toHaveLength(1);
    expect(articles[0].title).toEqual('Test Blog Article');
    expect(articles[0].author).toEqual('Test Author');
    expect(articles[0].slug).toEqual('test-blog-article');
    expect(articles[0].published_at).toBeInstanceOf(Date);
    expect(articles[0].created_at).toBeInstanceOf(Date);
    expect(articles[0].updated_at).toBeInstanceOf(Date);
  });

  it('should use provided published_at date when specified', async () => {
    const result = await createBlogArticle(testInputWithDate);

    expect(result.published_at).toEqual(new Date('2024-01-15T10:00:00Z'));
    expect(result.title).toEqual('Another Test Article');
    expect(result.author).toEqual('Another Author');
    expect(result.slug).toEqual('another-test-article');
  });

  it('should use current date for published_at when not provided', async () => {
    const beforeCreation = new Date();
    const result = await createBlogArticle(testInput);
    const afterCreation = new Date();

    expect(result.published_at).toBeInstanceOf(Date);
    expect(result.published_at >= beforeCreation).toBe(true);
    expect(result.published_at <= afterCreation).toBe(true);
  });

  it('should throw error for duplicate slug', async () => {
    // Create first article
    await createBlogArticle(testInput);

    // Attempt to create second article with same slug
    const duplicateInput: CreateBlogArticleInput = {
      title: 'Different Title',
      author: 'Different Author',
      slug: 'test-blog-article' // Same slug as first article
    };

    await expect(createBlogArticle(duplicateInput)).rejects.toThrow(/slug.*already exists/i);
  });

  it('should allow different slugs for different articles', async () => {
    // Create first article
    const firstResult = await createBlogArticle(testInput);

    // Create second article with different slug
    const secondInput: CreateBlogArticleInput = {
      title: 'Second Article',
      author: 'Second Author',
      slug: 'second-article'
    };

    const secondResult = await createBlogArticle(secondInput);

    expect(firstResult.id).not.toEqual(secondResult.id);
    expect(firstResult.slug).toEqual('test-blog-article');
    expect(secondResult.slug).toEqual('second-article');

    // Verify both articles exist in database
    const allArticles = await db.select()
      .from(blogArticlesTable)
      .execute();

    expect(allArticles).toHaveLength(2);
  });

  it('should handle special characters in title and author', async () => {
    const specialInput: CreateBlogArticleInput = {
      title: 'Title with "quotes" & <tags>',
      author: 'Author O\'Brien',
      slug: 'special-chars-article'
    };

    const result = await createBlogArticle(specialInput);

    expect(result.title).toEqual('Title with "quotes" & <tags>');
    expect(result.author).toEqual('Author O\'Brien');
    expect(result.slug).toEqual('special-chars-article');
  });
});