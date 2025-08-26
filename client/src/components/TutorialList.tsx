import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Tutorial } from '../../../server/src/schema';

interface TutorialListProps {
  tutorials: Tutorial[];
  onTutorialSelect: (slug: string) => void;
}

export function TutorialList({ tutorials, onTutorialSelect }: TutorialListProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Interactive <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Tutorials</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl">
            Master modern development technologies with our comprehensive, hands-on tutorials. 
            Each tutorial is carefully crafted with practical examples and progressive learning.
          </p>
        </div>

        {tutorials.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-100 to-purple-100 flex items-center justify-center">
              <span className="text-4xl">📚</span>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">No tutorials yet</h3>
            <p className="text-gray-600">Check back soon for new learning content!</p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {tutorials.map((tutorial: Tutorial) => (
              <Card
                key={tutorial.id}
                className="group cursor-pointer hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-0 bg-white/70 backdrop-blur-sm overflow-hidden"
                onClick={() => onTutorialSelect(tutorial.slug)}
              >
                <div className="h-2 bg-gradient-to-r from-blue-500 to-purple-500"></div>
                <CardContent className="p-8">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
                      <span className="text-white text-xl">📖</span>
                    </div>
                    <Badge 
                      variant="secondary" 
                      className="bg-blue-100 text-blue-700 border-0"
                    >
                      Tutorial
                    </Badge>
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-200">
                    {tutorial.title}
                  </h3>
                  
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    {tutorial.description}
                  </p>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>Updated {tutorial.updated_at.toLocaleDateString()}</span>
                    <div className="flex items-center space-x-1">
                      <span>Start learning</span>
                      <span className="group-hover:translate-x-1 transition-transform duration-200">→</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}