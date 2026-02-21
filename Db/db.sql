-- Projects Table
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    project_url VARCHAR(500),
    technologies VARCHAR(500),
    status VARCHAR(20) CHECK (status IN ('completed', 'in-progress', 'planned')) DEFAULT 'completed',
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Requests Table
CREATE TABLE requests (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    message TEXT NOT NULL,
    request_type VARCHAR(20) CHECK (request_type IN ('commission', 'inquiry', 'collaboration', 'other')) DEFAULT 'inquiry',
    status VARCHAR(30) CHECK (status IN ('pending', 'approved', 'under-negotiation', 'rejected')) DEFAULT 'pending',
    priority VARCHAR(10) CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
    deadline DATE,
    offered_price DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample data for projects
INSERT INTO projects (title, description, image_url, project_url, technologies, status, featured) VALUES
('Journey - Java Adventure Game', 'Java game I made during first year, the premise was to collect all the missing relics', './assets/img/Journey.png', 'https://drive.google.com/drive/folders/1xNh17cJrbGrUVt2EEx1Mi6_AztZXTpj2?usp=drive_link', 'Java, Game Development', 'completed', TRUE),
('Coffee Lounge Website', 'Coffee lounge website made for my first semester project during first year', './assets/img/webproject2.png', 'https://drive.google.com/drive/folders/1xNh17cJrbGrUVt2EEx1Mi6_AztZXTpj2?usp=drive_link', 'HTML, CSS, JavaScript', 'completed', TRUE),
('First Portfolio Website', 'My first ever online website that I used up till now', './assets/img/FirstPorfolio.png', 'https://karlfloresca.github.io/Karl-Portfolio/', 'HTML, CSS, JavaScript', 'completed', TRUE),
('Order System - Visual Basic', 'First project that I made in Visual Basic', './assets/img/orderSystem.png', 'https://drive.google.com/drive/folders/1xNh17cJrbGrUVt2EEx1Mi6_AztZXTpj2?usp=drive_link', 'Visual Basic', 'completed', FALSE),
('Bookstore Prototype', 'This is a prototype that I made for HCI, but I will be using it to make a website', './assets/img/Bookstore.png', 'https://drive.google.com/drive/folders/1xNh17cJrbGrUVt2EEx1Mi6_AztZXTpj2?usp=drive_link', 'Figma, UI/UX Design', 'in-progress', FALSE),
('New Portfolio Website', 'The current website you are seeing right now', './assets/img/NewPorfolio.png', 'https://drive.google.com/drive/folders/1xNh17cJrbGrUVt2EEx1Mi6_AztZXTpj2?usp=drive_link', 'HTML, CSS, JavaScript, Supabase', 'completed', TRUE);
