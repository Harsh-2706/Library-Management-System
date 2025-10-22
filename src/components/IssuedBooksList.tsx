import { IssuedBook } from '../lib/supabase';
import { BookMarked, Calendar, User, AlertCircle } from 'lucide-react';

interface IssuedBooksListProps {
  issuedBooks: IssuedBook[];
  onReturnBook: (issuedBookId: string) => void;
}

export default function IssuedBooksList({ issuedBooks, onReturnBook }: IssuedBooksListProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const isOverdue = (dueDate: string, status: string) => {
    if (status === 'returned') return false;
    return new Date(dueDate) < new Date();
  };

  const activeBooks = issuedBooks.filter((book) => book.status === 'issued');
  const returnedBooks = issuedBooks.filter((book) => book.status === 'returned');

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <BookMarked className="w-5 h-5 text-blue-600" />
          Currently Issued ({activeBooks.length})
        </h3>
        {activeBooks.length === 0 ? (
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <p className="text-gray-500">No books currently issued</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {activeBooks.map((issued) => (
              <div
                key={issued.id}
                className={`bg-white rounded-xl shadow-sm border p-5 hover:shadow-md transition-shadow ${
                  isOverdue(issued.due_date, issued.status)
                    ? 'border-red-200 bg-red-50'
                    : 'border-gray-100'
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 mb-1">
                      {issued.books?.title}
                    </h4>
                    <p className="text-sm text-gray-600 mb-3">
                      by {issued.books?.author}
                    </p>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-700">{issued.members?.name}</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-600">{issued.members?.email}</span>
                      </div>

                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">
                            Issued: {formatDate(issued.issue_date)}
                          </span>
                        </div>
                        <div
                          className={`flex items-center gap-2 ${
                            isOverdue(issued.due_date, issued.status)
                              ? 'text-red-600 font-semibold'
                              : 'text-gray-600'
                          }`}
                        >
                          {isOverdue(issued.due_date, issued.status) && (
                            <AlertCircle className="w-4 h-4" />
                          )}
                          <span>Due: {formatDate(issued.due_date)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onReturnBook(issued.id)}
                    className="px-5 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap"
                  >
                    Return Book
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {returnedBooks.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Recently Returned ({returnedBooks.length})
          </h3>
          <div className="grid gap-4">
            {returnedBooks.slice(0, 5).map((issued) => (
              <div
                key={issued.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 opacity-75"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-1">
                      {issued.books?.title}
                    </h4>
                    <p className="text-sm text-gray-600 mb-3">
                      by {issued.books?.author}
                    </p>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-700">{issued.members?.name}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>Returned: {formatDate(issued.return_date!)}</span>
                      </div>
                    </div>
                  </div>

                  <span className="px-3 py-1.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                    Returned
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
