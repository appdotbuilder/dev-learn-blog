import { db } from '../db';
import { contentBlocksTable, tutorialSubsectionsTable, blogArticlesTable } from '../db/schema';
import { type CreateContentBlockInput, type ContentBlock } from '../schema';
import { randomUUID } from 'crypto';
import { eq } from 'drizzle-orm';

export async function createContentBlock(input: CreateContentBlockInput): Promise<ContentBlock> {
  try {
    // Validate that the parent exists based on parent_type
    if (input.parent_type === 'tutorial_subsection') {
      const subsection = await db.select()
        .from(tutorialSubsectionsTable)
        .where(eq(tutorialSubsectionsTable.id, input.parent_id))
        .execute();
      
      if (subsection.length === 0) {
        throw new Error(`Tutorial subsection with id ${input.parent_id} not found`);
      }
    } else if (input.parent_type === 'blog_article') {
      const article = await db.select()
        .from(blogArticlesTable)
        .where(eq(blogArticlesTable.id, input.parent_id))
        .execute();
      
      if (article.length === 0) {
        throw new Error(`Blog article with id ${input.parent_id} not found`);
      }
    }

    // Generate UUID for the content block
    const contentBlockId = randomUUID();

    // Insert content block record
    const result = await db.insert(contentBlocksTable)
      .values({
        id: contentBlockId,
        parent_type: input.parent_type,
        parent_id: input.parent_id,
        type: input.type,
        content: input.content,
        language: input.language || null,
        alt_text: input.alt_text || null,
        order: input.order
      })
      .returning()
      .execute();

    // Return only the fields that match the ContentBlock schema
    const contentBlock = result[0];
    return {
      id: contentBlock.id,
      type: contentBlock.type,
      content: contentBlock.content,
      language: contentBlock.language,
      alt_text: contentBlock.alt_text,
      order: contentBlock.order
    };
  } catch (error) {
    console.error('Content block creation failed:', error);
    throw error;
  }
}