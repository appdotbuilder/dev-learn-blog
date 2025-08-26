import { db } from '../db';
import { tutorialsTable } from '../db/schema';
import { type Tutorial } from '../schema';
import { desc } from 'drizzle-orm';

export const getTutorials = async (): Promise<Tutorial[]> => {
  try {
    // Fetch all tutorials ordered by creation date (newest first)
    const results = await db.select()
      .from(tutorialsTable)
      .orderBy(desc(tutorialsTable.created_at))
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to fetch tutorials:', error);
    throw error;
  }
};