import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { tutorialsTable } from '../db/schema';
import { type CreateTutorialInput } from '../schema';
import { getTutorials } from '../handlers/get_tutorials';

// Test data
const testTutorial1: CreateTutorialInput = {
  title: 'Getting Started with TypeScript',
  description: 'Learn the basics of TypeScript programming language',
  slug: 'getting-started-typescript'
};

const testTutorial2: CreateTutorialInput = {
  title: 'React Hooks Deep Dive',
  description: 'Master React hooks with practical examples',
  slug: 'react-hooks-deep-dive'
};

const testTutorial3: CreateTutorialInput = {
  title: 'Advanced Node.js',
  description: 'Building scalable backend applications',
  slug: 'advanced-nodejs'
};

describe('getTutorials', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no tutorials exist', async () => {
    const result = await getTutorials();

    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should fetch all tutorials from database', async () => {
    // Create test tutorials
    await db.insert(tutorialsTable)
      .values([testTutorial1, testTutorial2, testTutorial3])
      .execute();

    const result = await getTutorials();

    expect(result).toHaveLength(3);
    expect(result.every(tutorial => tutorial.id !== undefined)).toBe(true);
    expect(result.every(tutorial => tutorial.created_at instanceof Date)).toBe(true);
    expect(result.every(tutorial => tutorial.updated_at instanceof Date)).toBe(true);

    // Check that all tutorials are included
    const titles = result.map(t => t.title);
    expect(titles).toContain('Getting Started with TypeScript');
    expect(titles).toContain('React Hooks Deep Dive');
    expect(titles).toContain('Advanced Node.js');
  });

  it('should return tutorials ordered by creation date (newest first)', async () => {
    // Create tutorials with slight delays to ensure different timestamps
    await db.insert(tutorialsTable)
      .values(testTutorial1)
      .execute();

    // Small delay to ensure different timestamps
    await new Promise(resolve => setTimeout(resolve, 10));

    await db.insert(tutorialsTable)
      .values(testTutorial2)
      .execute();

    await new Promise(resolve => setTimeout(resolve, 10));

    await db.insert(tutorialsTable)
      .values(testTutorial3)
      .execute();

    const result = await getTutorials();

    expect(result).toHaveLength(3);

    // Verify order - newest first
    expect(result[0].title).toBe('Advanced Node.js'); // Created last
    expect(result[1].title).toBe('React Hooks Deep Dive'); // Created second
    expect(result[2].title).toBe('Getting Started with TypeScript'); // Created first

    // Verify created_at dates are in descending order
    for (let i = 0; i < result.length - 1; i++) {
      expect(result[i].created_at.getTime()).toBeGreaterThanOrEqual(
        result[i + 1].created_at.getTime()
      );
    }
  });

  it('should return complete tutorial objects with all required fields', async () => {
    await db.insert(tutorialsTable)
      .values(testTutorial1)
      .execute();

    const result = await getTutorials();

    expect(result).toHaveLength(1);
    const tutorial = result[0];

    // Verify all required fields are present
    expect(tutorial.id).toBeDefined();
    expect(typeof tutorial.id).toBe('number');
    expect(tutorial.title).toBe('Getting Started with TypeScript');
    expect(tutorial.description).toBe('Learn the basics of TypeScript programming language');
    expect(tutorial.slug).toBe('getting-started-typescript');
    expect(tutorial.created_at).toBeInstanceOf(Date);
    expect(tutorial.updated_at).toBeInstanceOf(Date);
  });

  it('should handle single tutorial correctly', async () => {
    await db.insert(tutorialsTable)
      .values(testTutorial1)
      .execute();

    const result = await getTutorials();

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Getting Started with TypeScript');
    expect(result[0].description).toBe('Learn the basics of TypeScript programming language');
    expect(result[0].slug).toBe('getting-started-typescript');
  });

  it('should maintain data integrity for multiple tutorials', async () => {
    // Insert tutorials in bulk
    await db.insert(tutorialsTable)
      .values([testTutorial1, testTutorial2])
      .execute();

    const result = await getTutorials();

    expect(result).toHaveLength(2);

    // Verify each tutorial has unique id
    const ids = result.map(t => t.id);
    expect(new Set(ids).size).toBe(2);

    // Verify each tutorial has unique slug
    const slugs = result.map(t => t.slug);
    expect(new Set(slugs).size).toBe(2);

    // Verify data integrity
    result.forEach(tutorial => {
      expect(tutorial.title).toBeTruthy();
      expect(tutorial.description).toBeTruthy();
      expect(tutorial.slug).toBeTruthy();
      expect(tutorial.created_at).toBeInstanceOf(Date);
      expect(tutorial.updated_at).toBeInstanceOf(Date);
    });
  });
});