-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  details TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  location TEXT NOT NULL,
  cover_image TEXT,
  capacity INTEGER DEFAULT 10,
  deposit_cents INTEGER DEFAULT 0,
  enroll_fee_cents INTEGER DEFAULT 0,
  price_note TEXT,
  notes TEXT,
  wechat_qr TEXT,
  status TEXT DEFAULT 'ACTIVE',
  summary TEXT,
  color_scheme TEXT DEFAULT 'lemon-sky',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create album_photos table
CREATE TABLE IF NOT EXISTS album_photos (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  content TEXT NOT NULL,
  author_name TEXT NOT NULL,
  image_url TEXT,
  status TEXT DEFAULT 'PENDING',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- Create wishes table
CREATE TABLE IF NOT EXISTS wishes (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_avatar TEXT,
  category TEXT DEFAULT 'general',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create polls table
CREATE TABLE IF NOT EXISTS polls (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  option1 TEXT NOT NULL,
  option2 TEXT NOT NULL,
  option3 TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create votes table
CREATE TABLE IF NOT EXISTS votes (
  id TEXT PRIMARY KEY,
  poll_id TEXT NOT NULL,
  selected_option INTEGER NOT NULL,
  voter_ip TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE,
  UNIQUE(poll_id, voter_ip)
);

-- Create audits table
CREATE TABLE IF NOT EXISTS audits (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE album_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;

-- Grant permissions to anon and authenticated roles
GRANT SELECT ON events TO anon;
GRANT SELECT ON album_photos TO anon;
GRANT SELECT ON comments TO anon;
GRANT SELECT ON wishes TO anon;
GRANT SELECT ON polls TO anon;
GRANT SELECT ON votes TO anon;
GRANT SELECT ON audits TO anon;

GRANT ALL PRIVILEGES ON events TO authenticated;
GRANT ALL PRIVILEGES ON album_photos TO authenticated;
GRANT ALL PRIVILEGES ON comments TO authenticated;
GRANT ALL PRIVILEGES ON wishes TO authenticated;
GRANT ALL PRIVILEGES ON polls TO authenticated;
GRANT ALL PRIVILEGES ON votes TO authenticated;
GRANT ALL PRIVILEGES ON audits TO authenticated;

-- Create policies for public read access
CREATE POLICY "Allow public read access" ON events FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON album_photos FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON comments FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON wishes FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON polls FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON votes FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON audits FOR SELECT USING (true);

-- Insert sample data
INSERT INTO events (id, title, description, start_time, location, status) VALUES
('event1', '米兰城市徒步', '探索米兰的历史街区和现代建筑', '2024-02-15 10:00:00+00', '米兰大教堂广场', 'ACTIVE'),
('event2', '意大利料理体验', '学习制作正宗的意大利面和披萨', '2024-02-20 18:00:00+00', '米兰烹饪学校', 'ACTIVE'),
('event3', '艺术博物馆之旅', '参观布雷拉美术馆和现代艺术展览', '2024-02-25 14:00:00+00', '布雷拉美术馆', 'ACTIVE');

INSERT INTO album_photos (id, event_id, image_url, caption) VALUES
('photo1', 'event1', 'https://images.unsplash.com/photo-1543832923-44667a44c804?w=800&h=600&fit=crop&crop=center', '米兰大教堂'),
('photo2', 'event1', 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=800&h=600&fit=crop&crop=center', '历史街区漫步'),
('photo3', 'event2', 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=600&fit=crop&crop=center', '意大利料理制作'),
('photo4', 'event3', 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&h=600&fit=crop&crop=center', '布雷拉美术馆');