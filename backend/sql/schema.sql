CREATE TABLE IF NOT EXISTS books (
 id serial PRIMARY KEY,
 title text NOT NULL CHECK (trim(title)<>''),
 author text NOT NULL CHECK (trim(author)<>''),
 genre text NOT NULL CHECK (trim(genre)<>''),
 published_year integer NOT NULL CHECK (published_year BETWEEN 1 AND extract(year from current_date)),
 is_available boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE books ADD COLUMN IF NOT EXISTS due_date date,
 ADD COLUMN IF NOT EXISTS loan_id uuid;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM books) AND NOT (SELECT is_called FROM books_id_seq) THEN
 INSERT INTO books(title,author,genre,published_year,is_available) VALUES
('The Psychology of Money','Morgan Housel','Finance',2020,true),
('Project Hail Mary','Andy Weir','Science Fiction',2021,true),
('The Old Man and the Sea','Ernest Hemingway','Classics',1952,false),
('Exit West','Mohsin Hamid','Fiction',2017,true),
('Emma','Jane Austen','Classics',1815,true),
('The Return of the King','J.R.R. Tolkien','Fantasy',1955,true),
('The Two Towers','J.R.R. Tolkien','Fantasy',1954,false),
('The Fellowship of the Ring','J.R.R. Tolkien','Fantasy',1954,true),
('The Hunger Games','Suzanne Collins','Dystopian',2008,true),
('Clean Code','Robert C. Martin','Technology',2008,true),
('The Pragmatic Programmer','Andrew Hunt & David Thomas','Technology',1999,false),
('The Selfish Gene','Richard Dawkins','Science',1976,true),
('Gone Girl','Gillian Flynn','Mystery',2012,true),
('Beloved','Toni Morrison','Fiction',1987,true),
('The Goldfinch','Donna Tartt','Fiction',2013,false),
('The Road','Cormac McCarthy','Dystopian',2006,true),
('Dracula','Bram Stoker','Horror',1897,true),
('The Shining','Stephen King','Horror',1977,true),
('The Name of the Wind','Patrick Rothfuss','Fantasy',2007,false),
('The Bell Jar','Sylvia Plath','Fiction',1963,true),
('The Reluctant Fundamentalist','Mohsin Hamid','Fiction',2007,true),
('The Little Prince','Antoine de Saint-Exupéry','Fantasy',1943,true),
('Deep Work','Cal Newport','Self Help',2016,false),
('The Stranger','Albert Camus','Fiction',1942,true),
('A Thousand Splendid Suns','Khaled Hosseini','Fiction',2007,true),
('Cosmos','Carl Sagan','Science',1980,true),
('The Trial','Franz Kafka','Classics',1925,false),
('Frankenstein','Mary Shelley','Classics',1818,true),
('The Secret History','Donna Tartt','Mystery',1992,true),
('Animal Farm','George Orwell','Classics',1945,true),
('The Martian','Andy Weir','Science Fiction',2011,false),
('A Brief History of Time','Stephen Hawking','Science',1988,true),
('Jane Eyre','Charlotte Brontë','Classics',1847,true),
('Moby-Dick','Herman Melville','Classics',1851,true),
('The Book Thief','Markus Zusak','Fiction',2005,false),
('Foundation','Isaac Asimov','Science Fiction',1951,true),
('Educated','Tara Westover','Memoir',2018,true),
('The Silent Patient','Alex Michaelides','Mystery',2019,true),
('The Kite Runner','Khaled Hosseini','Fiction',2003,false),
('Sapiens','Yuval Noah Harari','History',2011,true),
('The Midnight Library','Matt Haig','Fantasy',2020,true),
('Pride and Prejudice','Jane Austen','Classics',1813,true),
('The Alchemist','Paulo Coelho','Fiction',1988,false),
('1984','George Orwell','Dystopian',1949,true),
('The Hobbit','J.R.R. Tolkien','Fantasy',1937,true),
('Atomic Habits','James Clear','Self Help',2018,true),
('The Great Gatsby','F. Scott Fitzgerald','Classics',1925,false),
('Dune','Frank Herbert','Science Fiction',1965,true);
 END IF;
END $$;
SELECT count(*) AS total_books FROM books;
