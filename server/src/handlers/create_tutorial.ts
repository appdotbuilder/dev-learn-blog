import { db } from '../db';
import { tutorialsTable } from '../db/schema';
import { type CreateTutorialInput, type Tutorial } from '../schema';
import { eq } from 'drizzle-orm';

export const createTutorial = async (input: CreateTutorialInput): Promise<Tutorial> => {
  try {
    // Validate that the slug is unique
    const existingTutorial = await db.select()
      .from(tutorialsTable)
      .where(eq(tutorialsTable.slug, input.slug))
      .limit(1)
      .execute();

    if (existingTutorial.length > 0) {
      throw new Error(`Tutorial with slug '${input.slug}' already exists`);
    }

    // Insert tutorial record
    const result = await db.insert(tutorialsTable)
      .values({
        title: input.title,
        description: input.description,
        slug: input.slug
        // created_at and updated_at will be set automatically by defaultNow()
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Tutorial creation failed:', error);
    throw error;
  }
};