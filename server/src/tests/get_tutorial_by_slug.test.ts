import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { tutorialsTable, tutorialSubsectionsTable } from '../db/schema';
import { getTutorialBySlug } from '../handlers/get_tutorial_by_slug';

describe('getTutorialBySlug', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return null for non-existent tutorial', async () => {
    const result = await getTutorialBySlug('non-existent-slug');
    expect(result).toBeNull();
  });

  it('should return tutorial with empty subsections array when no subsections exist', async () => {
    // Create tutorial without subsections
    const tutorialResult = await db.insert(tutorialsTable)
      .values({
        title: 'Solo Tutorial',
        description: 'A tutorial without subsections',
        slug: 'solo-tutorial'
      })
      .returning()
      .execute();

    const result = await getTutorialBySlug('solo-tutorial');

    expect(result).toBeDefined();
    expect(result!.id).toEqual(tutorialResult[0].id);
    expect(result!.title).toEqual('Solo Tutorial');
    expect(result!.description).toEqual('A tutorial without subsections');
    expect(result!.slug).toEqual('solo-tutorial');
    expect(result!.subsections).toEqual([]);
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
  });

  it('should return tutorial with subsections ordered correctly', async () => {
    // Create tutorial
    const tutorialResult = await db.insert(tutorialsTable)
      .values({
        title: 'Complete Tutorial',
        description: 'A tutorial with multiple subsections',
        slug: 'complete-tutorial'
      })
      .returning()
      .execute();

    const tutorialId = tutorialResult[0].id;

    // Create subsections in non-sequential order to test ordering
    await db.insert(tutorialSubsectionsTable)
      .values([
        {
          tutorial_id: tutorialId,
          title: 'Advanced Topics',
          slug: 'advanced-topics',
          order: 3
        },
        {
          tutorial_id: tutorialId,
          title: 'Introduction',
          slug: 'introduction',
          order: 1
        },
        {
          tutorial_id: tutorialId,
          title: 'Getting Started',
          slug: 'getting-started',
          order: 2
        }
      ])
      .execute();

    const result = await getTutorialBySlug('complete-tutorial');

    expect(result).toBeDefined();
    expect(result!.title).toEqual('Complete Tutorial');
    expect(result!.subsections).toHaveLength(3);

    // Verify subsections are ordered correctly by 'order' field
    expect(result!.subsections[0].title).toEqual('Introduction');
    expect(result!.subsections[0].order).toEqual(1);
    expect(result!.subsections[1].title).toEqual('Getting Started');
    expect(result!.subsections[1].order).toEqual(2);
    expect(result!.subsections[2].title).toEqual('Advanced Topics');
    expect(result!.subsections[2].order).toEqual(3);

    // Verify all subsection fields are present
    result!.subsections.forEach(subsection => {
      expect(subsection.id).toBeDefined();
      expect(subsection.tutorial_id).toEqual(tutorialId);
      expect(subsection.title).toBeDefined();
      expect(subsection.slug).toBeDefined();
      expect(subsection.order).toBeDefined();
      expect(subsection.created_at).toBeInstanceOf(Date);
      expect(subsection.updated_at).toBeInstanceOf(Date);
    });
  });

  it('should handle tutorial with single subsection', async () => {
    // Create tutorial
    const tutorialResult = await db.insert(tutorialsTable)
      .values({
        title: 'Simple Tutorial',
        description: 'A tutorial with one subsection',
        slug: 'simple-tutorial'
      })
      .returning()
      .execute();

    // Create single subsection
    await db.insert(tutorialSubsectionsTable)
      .values({
        tutorial_id: tutorialResult[0].id,
        title: 'Only Chapter',
        slug: 'only-chapter',
        order: 1
      })
      .execute();

    const result = await getTutorialBySlug('simple-tutorial');

    expect(result).toBeDefined();
    expect(result!.title).toEqual('Simple Tutorial');
    expect(result!.subsections).toHaveLength(1);
    expect(result!.subsections[0].title).toEqual('Only Chapter');
    expect(result!.subsections[0].slug).toEqual('only-chapter');
    expect(result!.subsections[0].order).toEqual(1);
  });

  it('should not return subsections from other tutorials', async () => {
    // Create two tutorials
    const tutorial1Result = await db.insert(tutorialsTable)
      .values({
        title: 'Tutorial One',
        description: 'First tutorial',
        slug: 'tutorial-one'
      })
      .returning()
      .execute();

    const tutorial2Result = await db.insert(tutorialsTable)
      .values({
        title: 'Tutorial Two',
        description: 'Second tutorial',
        slug: 'tutorial-two'
      })
      .returning()
      .execute();

    // Create subsections for both tutorials
    await db.insert(tutorialSubsectionsTable)
      .values([
        {
          tutorial_id: tutorial1Result[0].id,
          title: 'Tutorial One Section',
          slug: 'tutorial-one-section',
          order: 1
        },
        {
          tutorial_id: tutorial2Result[0].id,
          title: 'Tutorial Two Section',
          slug: 'tutorial-two-section',
          order: 1
        }
      ])
      .execute();

    const result = await getTutorialBySlug('tutorial-one');

    expect(result).toBeDefined();
    expect(result!.title).toEqual('Tutorial One');
    expect(result!.subsections).toHaveLength(1);
    expect(result!.subsections[0].title).toEqual('Tutorial One Section');
    
    // Verify it doesn't include subsections from tutorial-two
    expect(result!.subsections.some(s => s.title === 'Tutorial Two Section')).toBe(false);
  });
});