/*
  # Library Management System Schema

  1. New Tables
    - `books`
      - `id` (uuid, primary key) - Unique identifier for each book
      - `title` (text) - Book title
      - `author` (text) - Book author
      - `isbn` (text, unique) - International Standard Book Number
      - `category` (text) - Book category/genre
      - `total_copies` (integer) - Total number of copies available
      - `available_copies` (integer) - Number of copies currently available
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Record update timestamp
    
    - `members`
      - `id` (uuid, primary key) - Unique identifier for each member
      - `name` (text) - Member name
      - `email` (text, unique) - Member email address
      - `phone` (text) - Member phone number
      - `membership_date` (timestamptz) - Date of membership registration
      - `created_at` (timestamptz) - Record creation timestamp
    
    - `issued_books`
      - `id` (uuid, primary key) - Unique identifier for each issue record
      - `book_id` (uuid, foreign key) - References books table
      - `member_id` (uuid, foreign key) - References members table
      - `issue_date` (timestamptz) - Date when book was issued
      - `due_date` (timestamptz) - Date when book should be returned
      - `return_date` (timestamptz, nullable) - Actual return date (null if not returned)
      - `status` (text) - Status: 'issued' or 'returned'
      - `created_at` (timestamptz) - Record creation timestamp

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access (for demo purposes)
    - Add policies for insert, update operations
  
  3. Notes
    - Books track both total and available copies for inventory management
    - Issued books maintain complete history with issue and return dates
    - Foreign key constraints ensure data integrity
    - Indexes added for frequently queried fields
*/

-- Create books table
CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  isbn text UNIQUE NOT NULL,
  category text NOT NULL,
  total_copies integer NOT NULL DEFAULT 1,
  available_copies integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT available_copies_check CHECK (available_copies >= 0 AND available_copies <= total_copies)
);

-- Create members table
CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text NOT NULL,
  membership_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create issued_books table
CREATE TABLE IF NOT EXISTS issued_books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  issue_date timestamptz DEFAULT now(),
  due_date timestamptz NOT NULL,
  return_date timestamptz,
  status text NOT NULL DEFAULT 'issued',
  created_at timestamptz DEFAULT now(),
  CONSTRAINT status_check CHECK (status IN ('issued', 'returned'))
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_books_title ON books(title);
CREATE INDEX IF NOT EXISTS idx_books_author ON books(author);
CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);
CREATE INDEX IF NOT EXISTS idx_members_email ON members(email);
CREATE INDEX IF NOT EXISTS idx_issued_books_status ON issued_books(status);
CREATE INDEX IF NOT EXISTS idx_issued_books_book_id ON issued_books(book_id);
CREATE INDEX IF NOT EXISTS idx_issued_books_member_id ON issued_books(member_id);

-- Enable Row Level Security
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE issued_books ENABLE ROW LEVEL SECURITY;

-- Create policies for books table
CREATE POLICY "Allow public read access to books"
  ON books FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to books"
  ON books FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to books"
  ON books FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to books"
  ON books FOR DELETE
  TO public
  USING (true);

-- Create policies for members table
CREATE POLICY "Allow public read access to members"
  ON members FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to members"
  ON members FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to members"
  ON members FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to members"
  ON members FOR DELETE
  TO public
  USING (true);

-- Create policies for issued_books table
CREATE POLICY "Allow public read access to issued_books"
  ON issued_books FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to issued_books"
  ON issued_books FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to issued_books"
  ON issued_books FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to issued_books"
  ON issued_books FOR DELETE
  TO public
  USING (true);

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at on books table
CREATE TRIGGER update_books_updated_at
  BEFORE UPDATE ON books
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();