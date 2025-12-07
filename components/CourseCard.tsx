import React from 'react';
import { ContentItem } from '../types';
import { BookOpen, Video, Link as LinkIcon, FileText, Trash2, Edit2 } from 'lucide-react';

interface CourseCardProps {
  item: ContentItem;
  onDelete?: (id: string) => void;
  onEdit?: (id: string, currentTitle: string) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ item, onDelete, onEdit }) => {
  const getIcon = () => {
    switch (item.type) {
      case 'video': return <Video className="w-6 h-6 text-red-500" />;
      case 'book': return <BookOpen className="w-6 h-6 text-blue-500" />;
      case 'pdf': return <FileText className="w-6 h-6 text-orange-500" />;
      case 'link': return <LinkIcon className="w-6 h-6 text-green-500" />;
      default: return <FileText className="w-6 h-6 text-gray-500" />;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow flex items-center space-x-4">
      <div className="p-3 bg-gray-50 rounded-lg shrink-0">
        {getIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-800 truncate">{item.title}</h3>
        <div className="flex items-center text-xs text-gray-500 mt-1 space-x-2">
          <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-[10px] uppercase font-bold">{item.type}</span>
          <span className="truncate max-w-[100px] hidden sm:inline">• {item.university}</span>
        </div>
      </div>
      <div className="flex items-center space-x-1">
        {onEdit && (
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onEdit(item.id, item.title);
            }}
            className="p-2 text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 rounded-full transition-all cursor-pointer relative z-10"
            title="Edit"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}
        {onDelete && (
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDelete(item.id);
            }}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all cursor-pointer relative z-10"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default CourseCard;