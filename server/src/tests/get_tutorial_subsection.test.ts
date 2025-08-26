import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { tutorialsTable, tutorialSubsectionsTable, contentBlocksTable } from '../db/schema';
import { getTutorialSubsection } from '../handlers/get_tutorial_subsection';
// Generate simple unique IDs for testing
const generateId = () => `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

describe('getTutorialSubsection', () => {
    beforeEach(createDB);
    afterEach(resetDB);

    it('should return tutorial subsection with content blocks', async () => {
        // Create a tutorial
        const tutorialResult = await db.insert(tutorialsTable)
            .values({
                title: 'Getting Started with TypeScript',
                description: 'Learn TypeScript basics',
                slug: 'getting-started-typescript'
            })
            .returning()
            .execute();

        const tutorial = tutorialResult[0];

        // Create a subsection
        const subsectionResult = await db.insert(tutorialSubsectionsTable)
            .values({
                tutorial_id: tutorial.id,
                title: 'Introduction',
                slug: 'introduction',
                order: 1
            })
            .returning()
            .execute();

        const subsection = subsectionResult[0];

        // Create content blocks
        const contentBlock1Id = generateId();
        const contentBlock2Id = generateId();

        await db.insert(contentBlocksTable)
            .values([
                {
                    id: contentBlock1Id,
                    parent_type: 'tutorial_subsection',
                    parent_id: subsection.id,
                    type: 'text',
                    content: 'TypeScript is a strongly typed programming language.',
                    language: null,
                    alt_text: null,
                    order: 1
                },
                {
                    id: contentBlock2Id,
                    parent_type: 'tutorial_subsection',
                    parent_id: subsection.id,
                    type: 'code',
                    content: 'const message: string = "Hello, TypeScript!";',
                    language: 'typescript',
                    alt_text: null,
                    order: 2
                }
            ])
            .execute();

        // Test the handler
        const result = await getTutorialSubsection('getting-started-typescript', 'introduction');

        // Verify the result
        expect(result).toBeDefined();
        expect(result!.id).toEqual(subsection.id);
        expect(result!.tutorial_id).toEqual(tutorial.id);
        expect(result!.title).toEqual('Introduction');
        expect(result!.slug).toEqual('introduction');
        expect(result!.order).toEqual(1);
        expect(result!.created_at).toBeInstanceOf(Date);
        expect(result!.updated_at).toBeInstanceOf(Date);

        // Verify content blocks
        expect(result!.content_blocks).toHaveLength(2);
        
        const block1 = result!.content_blocks[0];
        expect(block1.id).toEqual(contentBlock1Id);
        expect(block1.type).toEqual('text');
        expect(block1.content).toEqual('TypeScript is a strongly typed programming language.');
        expect(block1.language).toBeNull();
        expect(block1.alt_text).toBeNull();
        expect(block1.order).toEqual(1);

        const block2 = result!.content_blocks[1];
        expect(block2.id).toEqual(contentBlock2Id);
        expect(block2.type).toEqual('code');
        expect(block2.content).toEqual('const message: string = "Hello, TypeScript!";');
        expect(block2.language).toEqual('typescript');
        expect(block2.alt_text).toBeNull();
        expect(block2.order).toEqual(2);
    });

    it('should return null when tutorial does not exist', async () => {
        const result = await getTutorialSubsection('nonexistent-tutorial', 'some-subsection');
        expect(result).toBeNull();
    });

    it('should return null when subsection does not exist', async () => {
        // Create a tutorial
        await db.insert(tutorialsTable)
            .values({
                title: 'Getting Started with TypeScript',
                description: 'Learn TypeScript basics',
                slug: 'getting-started-typescript'
            })
            .execute();

        const result = await getTutorialSubsection('getting-started-typescript', 'nonexistent-subsection');
        expect(result).toBeNull();
    });

    it('should return subsection with empty content blocks array when no content exists', async () => {
        // Create a tutorial
        const tutorialResult = await db.insert(tutorialsTable)
            .values({
                title: 'Getting Started with TypeScript',
                description: 'Learn TypeScript basics',
                slug: 'getting-started-typescript'
            })
            .returning()
            .execute();

        const tutorial = tutorialResult[0];

        // Create a subsection without content blocks
        const subsectionResult = await db.insert(tutorialSubsectionsTable)
            .values({
                tutorial_id: tutorial.id,
                title: 'Empty Section',
                slug: 'empty-section',
                order: 1
            })
            .returning()
            .execute();

        const subsection = subsectionResult[0];

        const result = await getTutorialSubsection('getting-started-typescript', 'empty-section');

        expect(result).toBeDefined();
        expect(result!.id).toEqual(subsection.id);
        expect(result!.title).toEqual('Empty Section');
        expect(result!.slug).toEqual('empty-section');
        expect(result!.content_blocks).toHaveLength(0);
    });

    it('should order content blocks correctly by order field', async () => {
        // Create a tutorial
        const tutorialResult = await db.insert(tutorialsTable)
            .values({
                title: 'Getting Started with TypeScript',
                description: 'Learn TypeScript basics',
                slug: 'getting-started-typescript'
            })
            .returning()
            .execute();

        const tutorial = tutorialResult[0];

        // Create a subsection
        const subsectionResult = await db.insert(tutorialSubsectionsTable)
            .values({
                tutorial_id: tutorial.id,
                title: 'Ordered Content',
                slug: 'ordered-content',
                order: 1
            })
            .returning()
            .execute();

        const subsection = subsectionResult[0];

        // Create content blocks with different orders (insert in random order)
        const block1Id = generateId();
        const block2Id = generateId();
        const block3Id = generateId();

        await db.insert(contentBlocksTable)
            .values([
                {
                    id: block2Id,
                    parent_type: 'tutorial_subsection',
                    parent_id: subsection.id,
                    type: 'text',
                    content: 'Second block',
                    language: null,
                    alt_text: null,
                    order: 2
                },
                {
                    id: block1Id,
                    parent_type: 'tutorial_subsection',
                    parent_id: subsection.id,
                    type: 'text',
                    content: 'First block',
                    language: null,
                    alt_text: null,
                    order: 1
                },
                {
                    id: block3Id,
                    parent_type: 'tutorial_subsection',
                    parent_id: subsection.id,
                    type: 'text',
                    content: 'Third block',
                    language: null,
                    alt_text: null,
                    order: 3
                }
            ])
            .execute();

        const result = await getTutorialSubsection('getting-started-typescript', 'ordered-content');

        expect(result).toBeDefined();
        expect(result!.content_blocks).toHaveLength(3);

        // Verify blocks are in correct order
        expect(result!.content_blocks[0].content).toEqual('First block');
        expect(result!.content_blocks[0].order).toEqual(1);
        expect(result!.content_blocks[1].content).toEqual('Second block');
        expect(result!.content_blocks[1].order).toEqual(2);
        expect(result!.content_blocks[2].content).toEqual('Third block');
        expect(result!.content_blocks[2].order).toEqual(3);
    });

    it('should handle different content block types correctly', async () => {
        // Create a tutorial
        const tutorialResult = await db.insert(tutorialsTable)
            .values({
                title: 'Mixed Content Tutorial',
                description: 'Tutorial with mixed content types',
                slug: 'mixed-content'
            })
            .returning()
            .execute();

        const tutorial = tutorialResult[0];

        // Create a subsection
        const subsectionResult = await db.insert(tutorialSubsectionsTable)
            .values({
                tutorial_id: tutorial.id,
                title: 'Mixed Content Section',
                slug: 'mixed-section',
                order: 1
            })
            .returning()
            .execute();

        const subsection = subsectionResult[0];

        // Create content blocks of different types
        const textBlockId = generateId();
        const codeBlockId = generateId();
        const imageBlockId = generateId();

        await db.insert(contentBlocksTable)
            .values([
                {
                    id: textBlockId,
                    parent_type: 'tutorial_subsection',
                    parent_id: subsection.id,
                    type: 'text',
                    content: 'This is a text block.',
                    language: null,
                    alt_text: null,
                    order: 1
                },
                {
                    id: codeBlockId,
                    parent_type: 'tutorial_subsection',
                    parent_id: subsection.id,
                    type: 'code',
                    content: 'console.log("Hello World");',
                    language: 'javascript',
                    alt_text: null,
                    order: 2
                },
                {
                    id: imageBlockId,
                    parent_type: 'tutorial_subsection',
                    parent_id: subsection.id,
                    type: 'image',
                    content: 'https://example.com/image.png',
                    language: null,
                    alt_text: 'Example image',
                    order: 3
                }
            ])
            .execute();

        const result = await getTutorialSubsection('mixed-content', 'mixed-section');

        expect(result).toBeDefined();
        expect(result!.content_blocks).toHaveLength(3);

        // Verify text block
        const textBlock = result!.content_blocks[0];
        expect(textBlock.type).toEqual('text');
        expect(textBlock.content).toEqual('This is a text block.');
        expect(textBlock.language).toBeNull();
        expect(textBlock.alt_text).toBeNull();

        // Verify code block
        const codeBlock = result!.content_blocks[1];
        expect(codeBlock.type).toEqual('code');
        expect(codeBlock.content).toEqual('console.log("Hello World");');
        expect(codeBlock.language).toEqual('javascript');
        expect(codeBlock.alt_text).toBeNull();

        // Verify image block
        const imageBlock = result!.content_blocks[2];
        expect(imageBlock.type).toEqual('image');
        expect(imageBlock.content).toEqual('https://example.com/image.png');
        expect(imageBlock.language).toBeNull();
        expect(imageBlock.alt_text).toEqual('Example image');
    });
});