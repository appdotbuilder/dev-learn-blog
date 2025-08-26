import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { blogArticlesTable, contentBlocksTable } from '../db/schema';
import { getBlogArticleBySlug } from '../handlers/get_blog_article_by_slug';

describe('getBlogArticleBySlug', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return null for non-existent slug', async () => {
    const result = await getBlogArticleBySlug('non-existent-slug');
    expect(result).toBeNull();
  });

  it('should fetch blog article with content blocks', async () => {
    // Create a blog article
    const articleResult = await db.insert(blogArticlesTable)
      .values({
        title: 'Test Article',
        author: 'John Doe',
        slug: 'test-article',
        published_at: new Date('2024-01-15'),
      })
      .returning()
      .execute();

    const article = articleResult[0];

    // Create content blocks for the article
    await db.insert(contentBlocksTable)
      .values([
        {
          id: 'block-1',
          parent_type: 'blog_article',
          parent_id: article.id,
          type: 'text',
          content: 'This is the introduction paragraph.',
          language: null,
          alt_text: null,
          order: 1
        },
        {
          id: 'block-3',
          parent_type: 'blog_article',
          parent_id: article.id,
          type: 'image',
          content: 'https://example.com/image.jpg',
          language: null,
          alt_text: 'Example image',
          order: 3
        },
        {
          id: 'block-2',
          parent_type: 'blog_article',
          parent_id: article.id,
          type: 'code',
          content: 'console.log("Hello World");',
          language: 'javascript',
          alt_text: null,
          order: 2
        }
      ])
      .execute();

    const result = await getBlogArticleBySlug('test-article');

    // Verify the blog article fields
    expect(result).not.toBeNull();
    expect(result!.id).toBe(article.id);
    expect(result!.title).toBe('Test Article');
    expect(result!.author).toBe('John Doe');
    expect(result!.slug).toBe('test-article');
    expect(result!.published_at).toBeInstanceOf(Date);
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);

    // Verify content blocks are included and ordered correctly
    expect(result!.content_blocks).toHaveLength(3);
    
    // Check that blocks are ordered by the 'order' field
    expect(result!.content_blocks[0].order).toBe(1);
    expect(result!.content_blocks[1].order).toBe(2);
    expect(result!.content_blocks[2].order).toBe(3);

    // Verify the content of each block
    expect(result!.content_blocks[0]).toEqual({
      id: 'block-1',
      type: 'text',
      content: 'This is the introduction paragraph.',
      language: null,
      alt_text: null,
      order: 1
    });

    expect(result!.content_blocks[1]).toEqual({
      id: 'block-2',
      type: 'code',
      content: 'console.log("Hello World");',
      language: 'javascript',
      alt_text: null,
      order: 2
    });

    expect(result!.content_blocks[2]).toEqual({
      id: 'block-3',
      type: 'image',
      content: 'https://example.com/image.jpg',
      language: null,
      alt_text: 'Example image',
      order: 3
    });
  });

  it('should return blog article without content blocks if none exist', async () => {
    // Create a blog article without content blocks
    const articleResult = await db.insert(blogArticlesTable)
      .values({
        title: 'Empty Article',
        author: 'Jane Smith',
        slug: 'empty-article',
        published_at: new Date('2024-02-01'),
      })
      .returning()
      .execute();

    const result = await getBlogArticleBySlug('empty-article');

    expect(result).not.toBeNull();
    expect(result!.title).toBe('Empty Article');
    expect(result!.author).toBe('Jane Smith');
    expect(result!.slug).toBe('empty-article');
    expect(result!.content_blocks).toHaveLength(0);
  });

  it('should only return content blocks for the specific blog article', async () => {
    // Create two blog articles
    const article1Result = await db.insert(blogArticlesTable)
      .values({
        title: 'Article 1',
        author: 'Author 1',
        slug: 'article-1',
      })
      .returning()
      .execute();

    const article2Result = await db.insert(blogArticlesTable)
      .values({
        title: 'Article 2',
        author: 'Author 2',
        slug: 'article-2',
      })
      .returning()
      .execute();

    const article1 = article1Result[0];
    const article2 = article2Result[0];

    // Create content blocks for both articles
    await db.insert(contentBlocksTable)
      .values([
        {
          id: 'article1-block1',
          parent_type: 'blog_article',
          parent_id: article1.id,
          type: 'text',
          content: 'Content for article 1',
          language: null,
          alt_text: null,
          order: 1
        },
        {
          id: 'article2-block1',
          parent_type: 'blog_article',
          parent_id: article2.id,
          type: 'text',
          content: 'Content for article 2',
          language: null,
          alt_text: null,
          order: 1
        },
        {
          id: 'article1-block2',
          parent_type: 'blog_article',
          parent_id: article1.id,
          type: 'text',
          content: 'More content for article 1',
          language: null,
          alt_text: null,
          order: 2
        }
      ])
      .execute();

    const result = await getBlogArticleBySlug('article-1');

    expect(result).not.toBeNull();
    expect(result!.title).toBe('Article 1');
    expect(result!.content_blocks).toHaveLength(2);
    
    // Verify only article 1's content blocks are returned
    expect(result!.content_blocks[0].content).toBe('Content for article 1');
    expect(result!.content_blocks[1].content).toBe('More content for article 1');
    
    // Ensure no content blocks from article 2 are included
    const contentTexts = result!.content_blocks.map(block => block.content);
    expect(contentTexts).not.toContain('Content for article 2');
  });

  it('should handle different content block types correctly', async () => {
    // Create a blog article
    const articleResult = await db.insert(blogArticlesTable)
      .values({
        title: 'Multi-type Content Article',
        author: 'Content Creator',
        slug: 'multi-type-content',
      })
      .returning()
      .execute();

    const article = articleResult[0];

    // Create content blocks of all three types
    await db.insert(contentBlocksTable)
      .values([
        {
          id: 'text-block',
          parent_type: 'blog_article',
          parent_id: article.id,
          type: 'text',
          content: 'This is a text block with rich content.',
          language: null,
          alt_text: null,
          order: 1
        },
        {
          id: 'code-block',
          parent_type: 'blog_article',
          parent_id: article.id,
          type: 'code',
          content: 'function example() {\n  return "Hello, World!";\n}',
          language: 'javascript',
          alt_text: null,
          order: 2
        },
        {
          id: 'image-block',
          parent_type: 'blog_article',
          parent_id: article.id,
          type: 'image',
          content: 'https://example.com/featured-image.png',
          language: null,
          alt_text: 'A featured image for the article',
          order: 3
        }
      ])
      .execute();

    const result = await getBlogArticleBySlug('multi-type-content');

    expect(result).not.toBeNull();
    expect(result!.content_blocks).toHaveLength(3);

    // Verify text block
    const textBlock = result!.content_blocks.find(block => block.type === 'text');
    expect(textBlock).toBeDefined();
    expect(textBlock!.content).toBe('This is a text block with rich content.');
    expect(textBlock!.language).toBeNull();
    expect(textBlock!.alt_text).toBeNull();

    // Verify code block
    const codeBlock = result!.content_blocks.find(block => block.type === 'code');
    expect(codeBlock).toBeDefined();
    expect(codeBlock!.content).toBe('function example() {\n  return "Hello, World!";\n}');
    expect(codeBlock!.language).toBe('javascript');
    expect(codeBlock!.alt_text).toBeNull();

    // Verify image block
    const imageBlock = result!.content_blocks.find(block => block.type === 'image');
    expect(imageBlock).toBeDefined();
    expect(imageBlock!.content).toBe('https://example.com/featured-image.png');
    expect(imageBlock!.language).toBeNull();
    expect(imageBlock!.alt_text).toBe('A featured image for the article');
  });
});