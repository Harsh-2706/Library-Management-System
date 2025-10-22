import { Book } from '../lib/supabase';
import { BookOpen, User, Package } from 'lucide-react';

interface BookListProps {
  books: Book[];
  onIssueBook: (book: Book) => void;
  onDeleteBook: (bookId: string) => void;
}

export default function BookList({ books, onIssueBook, onDeleteBook }: BookListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {books.map((book) => (
        <div
          key={book.id}
          className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden border border-gray-100"
        >
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
                  {book.title}
                </h3>
                <div className="flex items-center text-sm text-gray-600 mb-2">
                  <User className="w-4 h-4 mr-1.5" />
                  {book.author}
                </div>
              </div>
              <div className="ml-3">
                <BookOpen className="w-8 h-8 text-blue-500" />
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Category:</span>
                <span className="font-medium text-gray-900">{book.category}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">ISBN:</span>
                <span className="font-mono text-xs text-gray-700">{book.isbn}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 flex items-center">
                  <Package className="w-3.5 h-3.5 mr-1" />
                  Available:
                </span>
                <span className={`font-semibold ${book.available_copies > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {book.available_copies} / {book.total_copies}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onIssueBook(book)}
                disabled={book.available_copies === 0}
                className={`flex-1 py-2.5 px-4 rounded-lg font-medium text-sm transition-colors duration-200 ${
                  book.available_copies > 0
                    ? 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                Issue Book
              </button>
              <button
                onClick={() => onDeleteBook(book.id)}
                className="px-4 py-2.5 rounded-lg font-medium text-sm bg-red-50 text-red-600 hover:bg-red-100 transition-colors duration-200"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
