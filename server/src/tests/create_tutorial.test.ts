import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { tutorialsTable } from '../db/schema';
import { type CreateTutorialInput } from '../schema';
import { createTutorial } from '../handlers/create_tutorial';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateTutorialInput = {
  title: 'Getting Started with TypeScript',
  description: 'A comprehensive tutorial covering TypeScript fundamentals',
  slug: 'getting-started-typescript'
};

describe('createTutorial', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a tutorial', async () => {
    const result = await createTutorial(testInput);

    // Validate all fields
    expect(result.title).toEqual('Getting Started with TypeScript');
    expect(result.description).toEqual('A comprehensive tutorial covering TypeScript fundamentals');
    expect(result.slug).toEqual('getting-started-typescript');
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('number');
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save tutorial to database', async () => {
    const result = await createTutorial(testInput);

    // Query the database to verify the tutorial was saved
    const tutorials = await db.select()
      .from(tutorialsTable)
      .where(eq(tutorialsTable.id, result.id))
      .execute();

    expect(tutorials).toHaveLength(1);
    expect(tutorials[0].title).toEqual('Getting Started with TypeScript');
    expect(tutorials[0].description).toEqual('A comprehensive tutorial covering TypeScript fundamentals');
    expect(tutorials[0].slug).toEqual('getting-started-typescript');
    expect(tutorials[0].created_at).toBeInstanceOf(Date);
    expect(tutorials[0].updated_at).toBeInstanceOf(Date);
  });

  it('should reject duplicate slugs', async () => {
    // Create first tutorial
    await createTutorial(testInput);

    // Attempt to create second tutorial with same slug
    const duplicateInput: CreateTutorialInput = {
      title: 'Advanced TypeScript',
      description: 'Advanced TypeScript concepts',
      slug: 'getting-started-typescript' // Same slug as first tutorial
    };

    await expect(createTutorial(duplicateInput)).rejects.toThrow(/already exists/i);
  });

  it('should handle different tutorial data correctly', async () => {
    const alternativeInput: CreateTutorialInput = {
      title: 'React Hooks Deep Dive',
      description: 'Everything you need to know about React Hooks',
      slug: 'react-hooks-deep-dive'
    };

    const result = await createTutorial(alternativeInput);

    expect(result.title).toEqual('React Hooks Deep Dive');
    expect(result.description).toEqual('Everything you need to know about React Hooks');
    expect(result.slug).toEqual('react-hooks-deep-dive');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);

    // Verify it's stored in database
    const storedTutorial = await db.select()
      .from(tutorialsTable)
      .where(eq(tutorialsTable.slug, 'react-hooks-deep-dive'))
      .execute();

    expect(storedTutorial).toHaveLength(1);
    expect(storedTutorial[0].title).toEqual('React Hooks Deep Dive');
  });

  it('should allow creation of multiple tutorials with unique slugs', async () => {
    const tutorial1: CreateTutorialInput = {
      title: 'Tutorial One',
      description: 'First tutorial description',
      slug: 'tutorial-one'
    };

    const tutorial2: CreateTutorialInput = {
      title: 'Tutorial Two', 
      description: 'Second tutorial description',
      slug: 'tutorial-two'
    };

    const result1 = await createTutorial(tutorial1);
    const result2 = await createTutorial(tutorial2);

    // Both should be created successfully
    expect(result1.slug).toEqual('tutorial-one');
    expect(result2.slug).toEqual('tutorial-two');
    expect(result1.id).not.toEqual(result2.id);

    // Verify both exist in database
    const allTutorials = await db.select()
      .from(tutorialsTable)
      .execute();

    expect(allTutorials).toHaveLength(2);
    const slugs = allTutorials.map(t => t.slug).sort();
    expect(slugs).toEqual(['tutorial-one', 'tutorial-two']);
  });
});