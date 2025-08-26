import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { 
  contentBlocksTable, 
  tutorialsTable, 
  tutorialSubsectionsTable, 
  blogArticlesTable 
} from '../db/schema';
import { type CreateContentBlockInput } from '../schema';
import { createContentBlock } from '../handlers/create_content_block';
import { eq } from 'drizzle-orm';

describe('createContentBlock', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a text content block for tutorial subsection', async () => {
    // Create prerequisite tutorial and subsection
    const tutorial = await db.insert(tutorialsTable)
      .values({
        title: 'Test Tutorial',
        description: 'A tutorial for testing',
        slug: 'test-tutorial'
      })
      .returning()
      .execute();

    const subsection = await db.insert(tutorialSubsectionsTable)
      .values({
        tutorial_id: tutorial[0].id,
        title: 'Test Subsection',
        slug: 'test-subsection',
        order: 1
      })
      .returning()
      .execute();

    const input: CreateContentBlockInput = {
      parent_type: 'tutorial_subsection',
      parent_id: subsection[0].id,
      type: 'text',
      content: 'This is a test text content block.',
      order: 1
    };

    const result = await createContentBlock(input);

    // Basic field validation
    expect(result.type).toEqual('text');
    expect(result.content).toEqual('This is a test text content block.');
    expect(result.language).toBeNull();
    expect(result.alt_text).toBeNull();
    expect(result.order).toEqual(1);
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('string');
  });

  it('should create a code content block with language for tutorial subsection', async () => {
    // Create prerequisite tutorial and subsection
    const tutorial = await db.insert(tutorialsTable)
      .values({
        title: 'Code Tutorial',
        description: 'A tutorial with code examples',
        slug: 'code-tutorial'
      })
      .returning()
      .execute();

    const subsection = await db.insert(tutorialSubsectionsTable)
      .values({
        tutorial_id: tutorial[0].id,
        title: 'Code Example',
        slug: 'code-example',
        order: 1
      })
      .returning()
      .execute();

    const input: CreateContentBlockInput = {
      parent_type: 'tutorial_subsection',
      parent_id: subsection[0].id,
      type: 'code',
      content: 'console.log("Hello, World!");',
      language: 'javascript',
      order: 2
    };

    const result = await createContentBlock(input);

    expect(result.type).toEqual('code');
    expect(result.content).toEqual('console.log("Hello, World!");');
    expect(result.language).toEqual('javascript');
    expect(result.alt_text).toBeNull();
    expect(result.order).toEqual(2);
  });

  it('should create an image content block with alt text for blog article', async () => {
    // Create prerequisite blog article
    const article = await db.insert(blogArticlesTable)
      .values({
        title: 'Test Blog Article',
        author: 'Test Author',
        slug: 'test-blog-article'
      })
      .returning()
      .execute();

    const input: CreateContentBlockInput = {
      parent_type: 'blog_article',
      parent_id: article[0].id,
      type: 'image',
      content: 'https://example.com/image.jpg',
      alt_text: 'A test image',
      order: 1
    };

    const result = await createContentBlock(input);

    expect(result.type).toEqual('image');
    expect(result.content).toEqual('https://example.com/image.jpg');
    expect(result.language).toBeNull();
    expect(result.alt_text).toEqual('A test image');
    expect(result.order).toEqual(1);
  });

  it('should save content block to database', async () => {
    // Create prerequisite blog article
    const article = await db.insert(blogArticlesTable)
      .values({
        title: 'Database Test Article',
        author: 'DB Test Author',
        slug: 'db-test-article'
      })
      .returning()
      .execute();

    const input: CreateContentBlockInput = {
      parent_type: 'blog_article',
      parent_id: article[0].id,
      type: 'text',
      content: 'Content saved to database.',
      order: 3
    };

    const result = await createContentBlock(input);

    // Query database to verify content block was saved
    const contentBlocks = await db.select()
      .from(contentBlocksTable)
      .where(eq(contentBlocksTable.id, result.id))
      .execute();

    expect(contentBlocks).toHaveLength(1);
    expect(contentBlocks[0].parent_type).toEqual('blog_article');
    expect(contentBlocks[0].parent_id).toEqual(article[0].id);
    expect(contentBlocks[0].type).toEqual('text');
    expect(contentBlocks[0].content).toEqual('Content saved to database.');
    expect(contentBlocks[0].order).toEqual(3);
    
    // Also verify the returned object matches expected schema
    expect(result.id).toEqual(contentBlocks[0].id);
    expect(result.type).toEqual('text');
    expect(result.content).toEqual('Content saved to database.');
    expect(result.order).toEqual(3);
  });

  it('should throw error when tutorial subsection does not exist', async () => {
    const input: CreateContentBlockInput = {
      parent_type: 'tutorial_subsection',
      parent_id: 999999, // Non-existent ID
      type: 'text',
      content: 'This should fail.',
      order: 1
    };

    await expect(createContentBlock(input)).rejects.toThrow(/Tutorial subsection with id 999999 not found/i);
  });

  it('should throw error when blog article does not exist', async () => {
    const input: CreateContentBlockInput = {
      parent_type: 'blog_article',
      parent_id: 888888, // Non-existent ID
      type: 'text',
      content: 'This should also fail.',
      order: 1
    };

    await expect(createContentBlock(input)).rejects.toThrow(/Blog article with id 888888 not found/i);
  });

  it('should handle all content block types correctly', async () => {
    // Create prerequisite tutorial and subsection
    const tutorial = await db.insert(tutorialsTable)
      .values({
        title: 'Multi-type Tutorial',
        description: 'Tutorial with multiple content types',
        slug: 'multi-type-tutorial'
      })
      .returning()
      .execute();

    const subsection = await db.insert(tutorialSubsectionsTable)
      .values({
        tutorial_id: tutorial[0].id,
        title: 'Multi-type Section',
        slug: 'multi-type-section',
        order: 1
      })
      .returning()
      .execute();

    // Test text block
    const textInput: CreateContentBlockInput = {
      parent_type: 'tutorial_subsection',
      parent_id: subsection[0].id,
      type: 'text',
      content: 'Text content',
      order: 1
    };

    const textResult = await createContentBlock(textInput);
    expect(textResult.type).toEqual('text');

    // Test code block
    const codeInput: CreateContentBlockInput = {
      parent_type: 'tutorial_subsection',
      parent_id: subsection[0].id,
      type: 'code',
      content: 'function test() { return true; }',
      language: 'typescript',
      order: 2
    };

    const codeResult = await createContentBlock(codeInput);
    expect(codeResult.type).toEqual('code');
    expect(codeResult.language).toEqual('typescript');

    // Test image block
    const imageInput: CreateContentBlockInput = {
      parent_type: 'tutorial_subsection',
      parent_id: subsection[0].id,
      type: 'image',
      content: 'https://example.com/diagram.png',
      alt_text: 'Tutorial diagram',
      order: 3
    };

    const imageResult = await createContentBlock(imageInput);
    expect(imageResult.type).toEqual('image');
    expect(imageResult.alt_text).toEqual('Tutorial diagram');
  });
});