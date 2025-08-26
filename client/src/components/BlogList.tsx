import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { BlogArticle } from '../../../server/src/schema';

interface BlogListProps {
  articles: BlogArticle[];
  onArticleSelect: (slug: string) => void;
}

export function BlogList({ articles, onArticleSelect }: BlogListProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Expert <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Insights</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl">
            In-depth articles from industry experts covering the latest trends, best practices, 
            and advanced techniques in modern software development.
          </p>
        </div>

        {articles.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 flex items-center justify-center">
              <span className="text-4xl">✍️</span>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">No articles yet</h3>
            <p className="text-gray-600">Check back soon for expert insights!</p>
          </div>
        ) : (
          <div className="space-y-8">
            {articles.map((article: BlogArticle, index: number) => (
              <Card
                key={article.id}
                className={`group cursor-pointer hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border-0 overflow-hidden ${
                  index % 2 === 0 
                    ? 'bg-white/70 backdrop-blur-sm' 
                    : 'bg-gradient-to-r from-white/70 to-purple-50/70 backdrop-blur-sm'
                }`}
                onClick={() => onArticleSelect(article.slug)}
              >
                <div className="h-1 bg-gradient-to-r from-purple-500 to-pink-500"></div>
                <CardContent className="p-8">
                  <div className="grid lg:grid-cols-4 gap-6 items-start">
                    <div className="lg:col-span-3">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                          <span className="text-white text-sm font-bold">
                            {article.author.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{article.author}</p>
                          <p className="text-sm text-gray-500">
                            {article.published_at.toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                      
                      <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors duration-200">
                        {article.title}
                      </h3>
                    </div>
                    
                    <div className="lg:col-span-1 flex lg:justify-end">
                      <Badge 
                        variant="outline" 
                        className="border-purple-200 text-purple-700 bg-purple-50/50"
                      >
                        Article
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex items-center justify-between">
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <span>Read more</span>
                      <span className="group-hover:translate-x-1 transition-transform duration-200">→</span>
                    </div>
                    <div className="text-xs text-gray-400">
                      Updated {article.updated_at.toLocaleDateString()}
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