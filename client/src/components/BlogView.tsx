import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ContentBlock } from './ContentBlock';
import type { BlogArticleWithContent } from '../../../server/src/schema';

interface BlogViewProps {
  article: BlogArticleWithContent;
  onBack: () => void;
}

export function BlogView({ article, onBack }: BlogViewProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-6 hover:bg-white/50"
          >
            ← Back to Articles
          </Button>
        </div>

        {/* Article Content */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500"></div>
          <CardContent className="p-12">
            {/* Article Header */}
            <div className="mb-12">
              <div className="flex items-center space-x-3 mb-6">
                <Badge className="bg-purple-100 text-purple-700 border-0">
                  Article
                </Badge>
                <span className="text-sm text-gray-500">
                  {article.published_at.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
              
              <h1 className="text-4xl font-bold text-gray-900 mb-6 leading-tight">
                {article.title}
              </h1>
              
              <div className="flex items-center space-x-4 mb-8">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                  <span className="text-white font-bold">
                    {article.author.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">By {article.author}</p>
                  <p className="text-sm text-gray-500">Software Engineer & Tech Writer</p>
                </div>
              </div>
              
              <Separator className="bg-gradient-to-r from-purple-500 to-pink-500 h-1 border-0" />
            </div>

            {/* Content Blocks */}
            <div className="prose prose-lg max-w-none">
              <div className="space-y-8">
                {article.content_blocks.map((block) => (
                  <ContentBlock key={block.id} block={block} />
                ))}
              </div>
            </div>

            {/* Article Footer */}
            <div className="mt-16 pt-8 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Last updated: {article.updated_at.toLocaleDateString()}
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-500">Share this article:</span>
                  <div className="flex space-x-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center cursor-pointer hover:shadow-lg transition-all duration-200">
                      <span className="text-white text-xs">📧</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center cursor-pointer hover:shadow-lg transition-all duration-200">
                      <span className="text-white text-xs">🔗</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Back to top */}
        <div className="text-center mt-8">
          <Button
            variant="outline"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="hover:bg-white/80"
          >
            ↑ Back to top
          </Button>
        </div>
      </div>
    </div>
  );
}