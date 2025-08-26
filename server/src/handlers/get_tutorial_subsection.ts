import { db } from '../db';
import { tutorialsTable, tutorialSubsectionsTable, contentBlocksTable } from '../db/schema';
import { type TutorialSubsectionWithContent } from '../schema';
import { eq, and, asc } from 'drizzle-orm';

export async function getTutorialSubsection(
    tutorialSlug: string, 
    subsectionSlug: string
): Promise<TutorialSubsectionWithContent | null> {
    try {
        // First, find the tutorial by slug
        const tutorials = await db.select()
            .from(tutorialsTable)
            .where(eq(tutorialsTable.slug, tutorialSlug))
            .execute();

        if (tutorials.length === 0) {
            return null;
        }

        const tutorial = tutorials[0];

        // Then find the subsection by tutorial_id and subsection slug
        const subsections = await db.select()
            .from(tutorialSubsectionsTable)
            .where(and(
                eq(tutorialSubsectionsTable.tutorial_id, tutorial.id),
                eq(tutorialSubsectionsTable.slug, subsectionSlug)
            ))
            .execute();

        if (subsections.length === 0) {
            return null;
        }

        const subsection = subsections[0];

        // Get all content blocks for this subsection, ordered by the 'order' field
        const contentBlocks = await db.select()
            .from(contentBlocksTable)
            .where(and(
                eq(contentBlocksTable.parent_type, 'tutorial_subsection'),
                eq(contentBlocksTable.parent_id, subsection.id)
            ))
            .orderBy(asc(contentBlocksTable.order))
            .execute();

        // Return the subsection with its content blocks
        return {
            ...subsection,
            content_blocks: contentBlocks
        };
    } catch (error) {
        console.error('Failed to get tutorial subsection:', error);
        throw error;
    }
}