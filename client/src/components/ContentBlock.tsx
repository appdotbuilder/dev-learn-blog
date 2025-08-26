import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { ContentBlock as ContentBlockType } from '../../../server/src/schema';

interface ContentBlockProps {
  block: ContentBlockType;
}

export function ContentBlock({ block }: ContentBlockProps) {
  const renderTextBlock = () => (
    <div className="prose prose-lg max-w-none">
      <p className="text-gray-700 leading-relaxed text-base">
        {block.content}
      </p>
    </div>
  );

  const renderCodeBlock = () => (
    <Card className="bg-gray-900 border-0 overflow-hidden shadow-lg">
      <CardContent className="p-0">
        <div className="flex items-center justify-between px-6 py-3 bg-gray-800 border-b border-gray-700">
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
          </div>
          {block.language && (
            <Badge 
              variant="secondary" 
              className="bg-gray-700 text-gray-200 border-0 text-xs"
            >
              {block.language}
            </Badge>
          )}
        </div>
        <div className="p-6 overflow-x-auto">
          <pre className="text-gray-100 text-sm leading-relaxed">
            <code>{block.content}</code>
          </pre>
        </div>
      </CardContent>
    </Card>
  );

  const renderImageBlock = () => (
    <Card className="border-0 overflow-hidden shadow-lg bg-white/50 backdrop-blur-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg p-12">
          {/* Placeholder for image since we're using demo data */}
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
              <span className="text-white text-2xl">🖼️</span>
            </div>
            <p className="text-sm text-gray-600 mb-2">Image placeholder</p>
            {block.alt_text && (
              <p className="text-xs text-gray-500 italic">
                {block.alt_text}
              </p>
            )}
            <p className="text-xs text-gray-400 mt-2">
              Source: {block.content}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  switch (block.type) {
    case 'text':
      return renderTextBlock();
    case 'code':
      return renderCodeBlock();
    case 'image':
      return renderImageBlock();
    default:
      return (
        <div className="p-4 bg-gray-100 rounded-lg">
          <p className="text-gray-600 text-sm">Unknown content type: {block.type}</p>
        </div>
      );
  }
}