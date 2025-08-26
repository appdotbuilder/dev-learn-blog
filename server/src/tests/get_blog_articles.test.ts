import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { blogArticlesTable } from '../db/schema';
import { getBlogArticles } from '../handlers/get_blog_articles';

describe('getBlogArticles', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no blog articles exist', async () => {
    const result = await getBlogArticles();
    
    expect(result).toEqual([]);
  });

  it('should return all blog articles', async () => {
    // Create test blog articles
    await db.insert(blogArticlesTable)
      .values([
        {
          title: 'First Article',
          author: 'John Doe',
          slug: 'first-article',
          published_at: new Date('2024-01-01T12:00:00Z')
        },
        {
          title: 'Second Article', 
          author: 'Jane Smith',
          slug: 'second-article',
          published_at: new Date('2024-01-02T12:00:00Z')
        }
      ])
      .execute();

    const result = await getBlogArticles();

    expect(result).toHaveLength(2);
    
    // Verify all fields are present
    expect(result[0].id).toBeDefined();
    expect(result[0].title).toBeDefined();
    expect(result[0].author).toBeDefined();
    expect(result[0].slug).toBeDefined();
    expect(result[0].published_at).toBeInstanceOf(Date);
    expect(result[0].created_at).toBeInstanceOf(Date);
    expect(result[0].updated_at).toBeInstanceOf(Date);
  });

  it('should return articles ordered by publication date (newest first)', async () => {
    // Create articles with different publication dates
    await db.insert(blogArticlesTable)
      .values([
        {
          title: 'Oldest Article',
          author: 'Author One',
          slug: 'oldest-article',
          published_at: new Date('2024-01-01T12:00:00Z')
        },
        {
          title: 'Newest Article',
          author: 'Author Two', 
          slug: 'newest-article',
          published_at: new Date('2024-01-03T12:00:00Z')
        },
        {
          title: 'Middle Article',
          author: 'Author Three',
          slug: 'middle-article',
          published_at: new Date('2024-01-02T12:00:00Z')
        }
      ])
      .execute();

    const result = await getBlogArticles();

    expect(result).toHaveLength(3);
    
    // Verify ordering - newest first
    expect(result[0].title).toEqual('Newest Article');
    expect(result[1].title).toEqual('Middle Article');
    expect(result[2].title).toEqual('Oldest Article');
    
    // Verify dates are in descending order
    expect(result[0].published_at >= result[1].published_at).toBe(true);
    expect(result[1].published_at >= result[2].published_at).toBe(true);
  });

  it('should handle articles with same publication date', async () => {
    const sameDate = new Date('2024-01-01T12:00:00Z');
    
    await db.insert(blogArticlesTable)
      .values([
        {
          title: 'Article A',
          author: 'Author One',
          slug: 'article-a',
          published_at: sameDate
        },
        {
          title: 'Article B',
          author: 'Author Two',
          slug: 'article-b', 
          published_at: sameDate
        }
      ])
      .execute();

    const result = await getBlogArticles();

    expect(result).toHaveLength(2);
    
    // Both articles should have the same publication date
    expect(result[0].published_at).toEqual(sameDate);
    expect(result[1].published_at).toEqual(sameDate);
  });

  it('should return articles with correct data types', async () => {
    await db.insert(blogArticlesTable)
      .values({
        title: 'Test Article',
        author: 'Test Author',
        slug: 'test-article',
        published_at: new Date('2024-01-01T12:00:00Z')
      })
      .execute();

    const result = await getBlogArticles();
    const article = result[0];

    // Verify data types
    expect(typeof article.id).toBe('number');
    expect(typeof article.title).toBe('string');
    expect(typeof article.author).toBe('string');
    expect(typeof article.slug).toBe('string');
    expect(article.published_at).toBeInstanceOf(Date);
    expect(article.created_at).toBeInstanceOf(Date);
    expect(article.updated_at).toBeInstanceOf(Date);
  });
});