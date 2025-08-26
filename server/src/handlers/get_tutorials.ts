import { type Tutorial } from '../schema';

export async function getTutorials(): Promise<Tutorial[]> {
    // This is a placeholder declaration! Real code should be implemented here.
    // The goal of this handler is fetching all tutorials from the database.
    // Should return tutorials ordered by creation date (newest first).
    return Promise.resolve([
        {
            id: 1,
            title: "Getting Started with TypeScript",
            description: "Learn the basics of TypeScript programming language",
            slug: "getting-started-typescript",
            created_at: new Date(),
            updated_at: new Date()
        },
        {
            id: 2,
            title: "React Hooks Deep Dive",
            description: "Master React hooks with practical examples",
            slug: "react-hooks-deep-dive",
            created_at: new Date(),
            updated_at: new Date()
        }
    ]);
}