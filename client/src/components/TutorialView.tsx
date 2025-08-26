import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { trpc } from '@/utils/trpc';
import { ContentBlock } from './ContentBlock';
import type { TutorialWithSubsections, TutorialSubsectionWithContent, TutorialSubsection } from '../../../server/src/schema';

interface TutorialViewProps {
  tutorial: TutorialWithSubsections;
  onBack: () => void;
}

export function TutorialView({ tutorial, onBack }: TutorialViewProps) {
  const [currentSubsection, setCurrentSubsection] = useState<TutorialSubsectionWithContent | null>(null);
  const [selectedSubsectionSlug, setSelectedSubsectionSlug] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const loadSubsection = useCallback(async (subsectionSlug: string) => {
    try {
      setIsLoading(true);
      const subsection = await trpc.getTutorialSubsection.query({
        tutorialSlug: tutorial.slug,
        subsectionSlug
      });
      
      if (subsection) {
        setCurrentSubsection(subsection);
        setSelectedSubsectionSlug(subsectionSlug);
      }
    } catch (error) {
      console.error('Failed to load subsection:', error);
    } finally {
      setIsLoading(false);
    }
  }, [tutorial.slug]);

  // Load first subsection by default
  useEffect(() => {
    if (tutorial.subsections.length > 0 && !currentSubsection) {
      const firstSubsection = tutorial.subsections[0];
      if (firstSubsection) {
        loadSubsection(firstSubsection.slug);
      }
    }
  }, [tutorial.subsections, currentSubsection, loadSubsection]);

  const getCurrentSubsectionIndex = () => {
    return tutorial.subsections.findIndex((sub: TutorialSubsection) => sub.slug === selectedSubsectionSlug);
  };

  const goToNextSubsection = () => {
    const currentIndex = getCurrentSubsectionIndex();
    if (currentIndex < tutorial.subsections.length - 1) {
      const nextSubsection = tutorial.subsections[currentIndex + 1];
      if (nextSubsection) {
        loadSubsection(nextSubsection.slug);
      }
    }
  };

  const goToPreviousSubsection = () => {
    const currentIndex = getCurrentSubsectionIndex();
    if (currentIndex > 0) {
      const prevSubsection = tutorial.subsections[currentIndex - 1];
      if (prevSubsection) {
        loadSubsection(prevSubsection.slug);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4 hover:bg-white/50"
          >
            ← Back to Tutorials
          </Button>
          
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border-0 shadow-lg">
            <div className="flex items-center mb-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center mr-6">
                <span className="text-white text-2xl">📖</span>
              </div>
              <div>
                <Badge className="mb-2 bg-blue-100 text-blue-700 border-0">Tutorial</Badge>
                <h1 className="text-3xl font-bold text-gray-900">{tutorial.title}</h1>
              </div>
            </div>
            <p className="text-lg text-gray-600">{tutorial.description}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar - Subsection Navigation */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Contents</h3>
                <nav className="space-y-2">
                  {tutorial.subsections.map((subsection: TutorialSubsection, index: number) => (
                    <button
                      key={subsection.id}
                      onClick={() => loadSubsection(subsection.slug)}
                      className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${
                        selectedSubsectionSlug === subsection.slug
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                          : 'hover:bg-white/80 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className={`text-sm font-medium ${
                          selectedSubsectionSlug === subsection.slug ? 'text-white' : 'text-gray-400'
                        }`}>
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="text-sm font-medium">{subsection.title}</span>
                      </div>
                    </button>
                  ))}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : currentSubsection ? (
              <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-8">
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                      {currentSubsection.title}
                    </h2>
                    <Separator className="bg-gradient-to-r from-blue-500 to-purple-500 h-1 border-0" />
                  </div>

                  {/* Content Blocks */}
                  <div className="space-y-8 mb-12">
                    {currentSubsection.content_blocks.map((block) => (
                      <ContentBlock key={block.id} block={block} />
                    ))}
                  </div>

                  {/* Navigation */}
                  <div className="flex items-center justify-between pt-8 border-t border-gray-200">
                    <Button
                      variant="outline"
                      onClick={goToPreviousSubsection}
                      disabled={getCurrentSubsectionIndex() === 0}
                      className="hover:bg-white/80"
                    >
                      ← Previous
                    </Button>
                    
                    <span className="text-sm text-gray-500">
                      {getCurrentSubsectionIndex() + 1} of {tutorial.subsections.length}
                    </span>
                    
                    <Button
                      onClick={goToNextSubsection}
                      disabled={getCurrentSubsectionIndex() === tutorial.subsections.length - 1}
                      className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                    >
                      Next →
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="text-center py-20">
                <p className="text-gray-600">Select a subsection to begin learning</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}