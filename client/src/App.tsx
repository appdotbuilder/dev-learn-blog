import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { trpc } from '@/utils/trpc';
import { TutorialList } from './components/TutorialList';
import { TutorialView } from './components/TutorialView';
import { BlogList } from './components/BlogList';
import { BlogView } from './components/BlogView';
import type { Tutorial, BlogArticle, TutorialWithSubsections, BlogArticleWithContent } from '../../server/src/schema';

type ViewState = 
  | { type: 'home' }
  | { type: 'tutorials' }
  | { type: 'blog' }
  | { type: 'tutorial'; tutorial: TutorialWithSubsections }
  | { type: 'blog-article'; article: BlogArticleWithContent };

function App() {
  const [viewState, setViewState] = useState<ViewState>({ type: 'home' });
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [blogArticles, setBlogArticles] = useState<BlogArticle[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [tutorialsData, blogData] = await Promise.all([
        trpc.getTutorials.query(),
        trpc.getBlogArticles.query()
      ]);
      setTutorials(tutorialsData);
      setBlogArticles(blogData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleTutorialSelect = useCallback(async (slug: string) => {
    try {
      setIsLoading(true);
      const tutorial = await trpc.getTutorialBySlug.query({ slug });
      if (tutorial) {
        setViewState({ type: 'tutorial', tutorial });
      }
    } catch (error) {
      console.error('Failed to load tutorial:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleBlogArticleSelect = useCallback(async (slug: string) => {
    try {
      setIsLoading(true);
      const article = await trpc.getBlogArticleBySlug.query({ slug });
      if (article) {
        setViewState({ type: 'blog-article', article });
      }
    } catch (error) {
      console.error('Failed to load blog article:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const renderNavigation = () => (
    <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <button
              onClick={() => setViewState({ type: 'home' })}
              className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent hover:from-blue-700 hover:to-purple-700 transition-all duration-300"
            >
              DevLearn
            </button>
            <div className="flex space-x-6">
              <Button
                variant={viewState.type === 'tutorials' ? 'default' : 'ghost'}
                onClick={() => setViewState({ type: 'tutorials' })}
                className="text-sm font-medium"
              >
                Tutorials
              </Button>
              <Button
                variant={viewState.type === 'blog' ? 'default' : 'ghost'}
                onClick={() => setViewState({ type: 'blog' })}
                className="text-sm font-medium"
              >
                Blog
              </Button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );

  const renderHome = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-gray-900 mb-6">
            Learn. Build. 
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {' '}Innovate.
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Modern development tutorials and insights for the next generation of developers. 
            Master cutting-edge technologies with our comprehensive guides and expert articles.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 mb-20">
          <Card className="p-8 hover:shadow-2xl transition-all duration-300 border-0 bg-white/60 backdrop-blur-sm">
            <CardContent className="p-0">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center mr-4">
                  <span className="text-white text-xl">📚</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Interactive Tutorials</h3>
              </div>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Step-by-step guides with code examples, explanations, and hands-on exercises. 
                Perfect for learning new technologies or deepening your expertise.
              </p>
              <Button
                onClick={() => setViewState({ type: 'tutorials' })}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
              >
                Explore Tutorials
              </Button>
            </CardContent>
          </Card>

          <Card className="p-8 hover:shadow-2xl transition-all duration-300 border-0 bg-white/60 backdrop-blur-sm">
            <CardContent className="p-0">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center mr-4">
                  <span className="text-white text-xl">✍️</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Expert Insights</h3>
              </div>
              <p className="text-gray-600 mb-6 leading-relaxed">
                In-depth articles from industry experts covering trends, best practices, 
                and advanced techniques in modern software development.
              </p>
              <Button
                onClick={() => setViewState({ type: 'blog' })}
                className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
              >
                Read Articles
              </Button>
            </CardContent>
          </Card>
        </div>

        {!isLoading && (
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Latest Tutorials</h3>
              <div className="space-y-4">
                {tutorials.slice(0, 3).map((tutorial: Tutorial) => (
                  <Card
                    key={tutorial.id}
                    className="p-4 hover:shadow-lg transition-all duration-200 cursor-pointer border-0 bg-white/40 backdrop-blur-sm"
                    onClick={() => handleTutorialSelect(tutorial.slug)}
                  >
                    <CardContent className="p-0">
                      <h4 className="font-semibold text-gray-900 mb-2">{tutorial.title}</h4>
                      <p className="text-sm text-gray-600 mb-3">{tutorial.description}</p>
                      <Badge variant="secondary" className="text-xs">
                        Tutorial
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Recent Articles</h3>
              <div className="space-y-4">
                {blogArticles.slice(0, 3).map((article: BlogArticle) => (
                  <Card
                    key={article.id}
                    className="p-4 hover:shadow-lg transition-all duration-200 cursor-pointer border-0 bg-white/40 backdrop-blur-sm"
                    onClick={() => handleBlogArticleSelect(article.slug)}
                  >
                    <CardContent className="p-0">
                      <h4 className="font-semibold text-gray-900 mb-2">{article.title}</h4>
                      <p className="text-sm text-gray-600 mb-3">By {article.author}</p>
                      <Badge variant="outline" className="text-xs">
                        {article.published_at.toLocaleDateString()}
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {renderNavigation()}
      
      {isLoading && (
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      )}

      {!isLoading && (
        <>
          {viewState.type === 'home' && renderHome()}
          
          {viewState.type === 'tutorials' && (
            <TutorialList
              tutorials={tutorials}
              onTutorialSelect={handleTutorialSelect}
            />
          )}
          
          {viewState.type === 'blog' && (
            <BlogList
              articles={blogArticles}
              onArticleSelect={handleBlogArticleSelect}
            />
          )}
          
          {viewState.type === 'tutorial' && (
            <TutorialView
              tutorial={viewState.tutorial}
              onBack={() => setViewState({ type: 'tutorials' })}
            />
          )}
          
          {viewState.type === 'blog-article' && (
            <BlogView
              article={viewState.article}
              onBack={() => setViewState({ type: 'blog' })}
            />
          )}
        </>
      )}
    </div>
  );
}

export default App;