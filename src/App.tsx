import { useState, useEffect } from 'react';
import { Library, BookPlus, BookOpen, Users, Search } from 'lucide-react';
import { supabase, Book, Member, IssuedBook } from './lib/supabase';
import BookList from './components/BookList';
import AddBookForm from './components/AddBookForm';
import IssueBookForm from './components/IssueBookForm';
import IssuedBooksList from './components/IssuedBooksList';

type TabType = 'books' | 'issued' | 'members';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('books');
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [issuedBooks, setIssuedBooks] = useState<IssuedBook[]>([]);
  const [showAddBook, setShowAddBook] = useState(false);
  const [showIssueBook, setShowIssueBook] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBooks();
    fetchMembers();
    fetchIssuedBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBooks(data || []);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMembers(data || []);
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const fetchIssuedBooks = async () => {
    try {
      const { data, error } = await supabase
        .from('issued_books')
        .select(`
          *,
          books (*),
          members (*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setIssuedBooks(data || []);
    } catch (error) {
      console.error('Error fetching issued books:', error);
    }
  };

  const handleAddBook = async (bookData: {
    title: string;
    author: string;
    isbn: string;
    category: string;
    total_copies: number;
  }) => {
    try {
      const { data, error } = await supabase
        .from('books')
        .insert([
          {
            ...bookData,
            available_copies: bookData.total_copies,
          },
        ])
        .select();

      if (error) throw error;
      if (data) {
        setBooks([data[0], ...books]);
        setShowAddBook(false);
      }
    } catch (error) {
      console.error('Error adding book:', error);
      alert('Error adding book. Please check if ISBN already exists.');
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    if (!confirm('Are you sure you want to delete this book?')) return;

    try {
      const { error } = await supabase.from('books').delete().eq('id', bookId);

      if (error) throw error;
      setBooks(books.filter((book) => book.id !== bookId));
    } catch (error) {
      console.error('Error deleting book:', error);
      alert('Error deleting book.');
    }
  };

  const handleIssueBook = (book: Book) => {
    setSelectedBook(book);
    setShowIssueBook(true);
  };

  const handleIssueBookSubmit = async (memberId: string, dueDate: string) => {
    if (!selectedBook) return;

    try {
      const { error: issueError } = await supabase.from('issued_books').insert([
        {
          book_id: selectedBook.id,
          member_id: memberId,
          due_date: dueDate,
          status: 'issued',
        },
      ]);

      if (issueError) throw issueError;

      const { error: updateError } = await supabase
        .from('books')
        .update({ available_copies: selectedBook.available_copies - 1 })
        .eq('id', selectedBook.id);

      if (updateError) throw updateError;

      await fetchBooks();
      await fetchIssuedBooks();
      setShowIssueBook(false);
      setSelectedBook(null);
    } catch (error) {
      console.error('Error issuing book:', error);
      alert('Error issuing book.');
    }
  };

  const handleReturnBook = async (issuedBookId: string) => {
    try {
      const issuedBook = issuedBooks.find((ib) => ib.id === issuedBookId);
      if (!issuedBook) return;

      const { error: updateIssueError } = await supabase
        .from('issued_books')
        .update({
          status: 'returned',
          return_date: new Date().toISOString(),
        })
        .eq('id', issuedBookId);

      if (updateIssueError) throw updateIssueError;

      const book = books.find((b) => b.id === issuedBook.book_id);
      if (book) {
        const { error: updateBookError } = await supabase
          .from('books')
          .update({ available_copies: book.available_copies + 1 })
          .eq('id', book.id);

        if (updateBookError) throw updateBookError;
      }

      await fetchBooks();
      await fetchIssuedBooks();
    } catch (error) {
      console.error('Error returning book:', error);
      alert('Error returning book.');
    }
  };

  const handleAddMember = async (memberData: {
    name: string;
    email: string;
    phone: string;
  }) => {
    try {
      const { data, error } = await supabase
        .from('members')
        .insert([memberData])
        .select();

      if (error) throw error;
      if (data) {
        setMembers([data[0], ...members]);
      }
    } catch (error) {
      console.error('Error adding member:', error);
      alert('Error adding member. Email might already exist.');
    }
  };

  const handleDeleteMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to delete this member?')) return;

    try {
      const { error } = await supabase.from('members').delete().eq('id', memberId);

      if (error) throw error;
      setMembers(members.filter((member) => member.id !== memberId));
    } catch (error) {
      console.error('Error deleting member:', error);
      alert('Error deleting member.');
    }
  };

  const filteredBooks = books.filter(
    (book) =>
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.isbn.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.phone.includes(searchQuery)
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Library className="w-16 h-16 text-blue-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600 font-medium">Loading library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                <Library className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">LibraryHub</h1>
                <p className="text-sm text-gray-600">Management System</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-6 text-sm">
                <div className="text-center">
                  <p className="font-bold text-xl text-blue-600">{books.length}</p>
                  <p className="text-gray-600">Books</p>
                </div>
                <div className="w-px h-10 bg-gray-200"></div>
                <div className="text-center">
                  <p className="font-bold text-xl text-green-600">{members.length}</p>
                  <p className="text-gray-600">Members</p>
                </div>
                <div className="w-px h-10 bg-gray-200"></div>
                <div className="text-center">
                  <p className="font-bold text-xl text-orange-600">
                    {issuedBooks.filter((ib) => ib.status === 'issued').length}
                  </p>
                  <p className="text-gray-600">Issued</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200 sticky top-20 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 py-2">
            <button
              onClick={() => setActiveTab('books')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === 'books'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              Books
            </button>
            <button
              onClick={() => setActiveTab('issued')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === 'issued'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <BookPlus className="w-5 h-5" />
              Issued Books
            </button>
            <button
              onClick={() => setActiveTab('members')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === 'members'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Users className="w-5 h-5" />
              Members
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {(activeTab === 'books' || activeTab === 'members') && (
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow bg-white"
              />
            </div>
            {activeTab === 'books' && (
              <button
                onClick={() => setShowAddBook(true)}
                className="flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30"
              >
                <BookPlus className="w-5 h-5" />
                Add Book
              </button>
            )}
          </div>
        )}

        {activeTab === 'books' && (
          <BookList
            books={filteredBooks}
            onIssueBook={handleIssueBook}
            onDeleteBook={handleDeleteBook}
          />
        )}

        {activeTab === 'issued' && (
          <IssuedBooksList issuedBooks={issuedBooks} onReturnBook={handleReturnBook} />
        )}

        {activeTab === 'members' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMembers.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {member.name}
                    </h3>
                    <p className="text-sm text-gray-600">{member.email}</p>
                    <p className="text-sm text-gray-600 mt-1">{member.phone}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Member Since:</span>
                    <span className="font-medium text-gray-900">
                      {new Date(member.membership_date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Books Issued:</span>
                    <span className="font-semibold text-blue-600">
                      {
                        issuedBooks.filter(
                          (ib) => ib.member_id === member.id && ib.status === 'issued'
                        ).length
                      }
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteMember(member.id)}
                  className="w-full mt-4 py-2.5 rounded-lg font-medium text-sm bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                >
                  Delete Member
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {showAddBook && (
        <AddBookForm onSubmit={handleAddBook} onClose={() => setShowAddBook(false)} />
      )}

      {showIssueBook && selectedBook && (
        <IssueBookForm
          book={selectedBook}
          members={members}
          onSubmit={handleIssueBookSubmit}
          onClose={() => {
            setShowIssueBook(false);
            setSelectedBook(null);
          }}
          onAddMember={handleAddMember}
        />
      )}
    </div>
  );
}

export default App;
