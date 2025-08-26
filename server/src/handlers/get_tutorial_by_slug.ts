import { db } from '../db';
import { tutorialsTable, tutorialSubsectionsTable } from '../db/schema';
import { type TutorialWithSubsections } from '../schema';
import { eq, asc } from 'drizzle-orm';

export async function getTutorialBySlug(slug: string): Promise<TutorialWithSubsections | null> {
  try {
    // Query tutorial with joined subsections, ordered by subsection order
    const results = await db.select()
      .from(tutorialsTable)
      .leftJoin(
        tutorialSubsectionsTable,
        eq(tutorialsTable.id, tutorialSubsectionsTable.tutorial_id)
      )
      .where(eq(tutorialsTable.slug, slug))
      .orderBy(asc(tutorialSubsectionsTable.order))
      .execute();

    if (results.length === 0) {
      return null;
    }

    // Get tutorial data from first result (all rows will have same tutorial data)
    const tutorialData = results[0].tutorials;

    // Extract subsections from results, filtering out null values from left join
    const subsections = results
      .map(result => result.tutorial_subsections)
      .filter(subsection => subsection !== null)
      .map(subsection => ({
        ...subsection!,
        // Ensure all fields are properly typed
        id: subsection!.id,
        tutorial_id: subsection!.tutorial_id,
        title: subsection!.title,
        slug: subsection!.slug,
        order: subsection!.order,
        created_at: subsection!.created_at,
        updated_at: subsection!.updated_at
      }));

    return {
      ...tutorialData,
      subsections
    };
  } catch (error) {
    console.error('Failed to get tutorial by slug:', error);
    throw error;
  }
}