# echoly.live Platform Architecture

## Project Overview
echoly.live is a human-centered platform that echoes creators' voices through technology. It features role-based access control with two distinct user types: Creators and Admins, each with their own specialized dashboards.

## Project Structure
```
echoly-live/
├── echoly-backend/          # Flask backend API
│   ├── src/
│   │   ├── models/          # Database models
│   │   ├── routes/          # API endpoints
│   │   ├── static/          # Frontend build files (deployment)
│   │   ├── utils/           # Utility functions
│   │   ├── auth/            # Authentication logic
│   │   └── main.py          # Flask app entry point
│   └── requirements.txt
├── echoly-frontend/         # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom hooks
│   │   ├── lib/             # Utilities
│   │   └── assets/          # Static assets
│   └── package.json
└── ARCHITECTURE.md          # This file
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email VARCHAR(120) UNIQUE NOT NULL,
    username VARCHAR(80) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'creator',  -- 'creator' or 'admin'
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);
```

### OTP Table
```sql
CREATE TABLE otp_codes (
    id INTEGER PRIMARY KEY,
    email VARCHAR(120) NOT NULL,
    code VARCHAR(6) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Content Submissions Table
```sql
CREATE TABLE content_submissions (
    id INTEGER PRIMARY KEY,
    creator_id INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    file_path VARCHAR(500),  -- Path to uploaded file
    file_type VARCHAR(50),   -- 'image' or 'video'
    status VARCHAR(20) DEFAULT 'pending',  -- 'pending', 'approved', 'rejected', 'scheduled'
    admin_notes TEXT,
    creator_message TEXT,    -- Optional message from creator to admin
    terms_accepted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    scheduled_date TIMESTAMP,
    FOREIGN KEY (creator_id) REFERENCES users (id)
);
```

### CMS Content Table
```sql
CREATE TABLE cms_content (
    id INTEGER PRIMARY KEY,
    page_identifier VARCHAR(100) NOT NULL,  -- e.g., 'homepage', 'about', 'footer'
    section_identifier VARCHAR(100) NOT NULL,  -- e.g., 'hero', 'features', 'contact'
    content_type VARCHAR(50) NOT NULL,  -- 'text', 'html', 'image', 'json'
    content TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Notifications Table
```sql
CREATE TABLE notifications (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info',  -- 'info', 'success', 'warning', 'error'
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
);
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/send-otp` - Send OTP for verification
- `POST /api/auth/verify-otp` - Verify OTP code
- `GET /api/auth/me` - Get current user info

### Creator Endpoints
- `GET /api/creator/dashboard` - Get creator dashboard data
- `POST /api/creator/submit-content` - Submit new content
- `GET /api/creator/submissions` - Get creator's submissions
- `GET /api/creator/notifications` - Get creator notifications
- `PUT /api/creator/notifications/:id/read` - Mark notification as read

### Admin Endpoints
- `GET /api/admin/dashboard` - Get admin dashboard data
- `GET /api/admin/submissions` - Get all submissions with filters
- `PUT /api/admin/submissions/:id/status` - Update submission status
- `PUT /api/admin/submissions/:id/notes` - Add/update admin notes
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id/role` - Update user role

### CMS Endpoints
- `GET /api/cms/content/:page/:section` - Get specific content
- `PUT /api/cms/content/:page/:section` - Update content (admin only)
- `GET /api/cms/pages` - Get all pages structure
- `POST /api/cms/sections` - Add new section (admin only)
- `DELETE /api/cms/sections/:id` - Remove section (admin only)

### File Upload
- `POST /api/upload/content` - Upload content files (images/videos)
- `GET /api/files/:filename` - Serve uploaded files

## Frontend Routes

### Public Routes
- `/` - Landing page
- `/login` - Login page
- `/register` - Registration page
- `/verify-otp` - OTP verification page

### Creator Routes (Protected)
- `/creator/dashboard` - Creator dashboard
- `/creator/submit` - Content submission form
- `/creator/submissions` - My submissions list
- `/creator/profile` - Profile settings

### Admin Routes (Protected)
- `/admin/dashboard` - Admin dashboard
- `/admin/submissions` - All submissions management
- `/admin/users` - User management
- `/admin/cms` - Content management system
- `/admin/settings` - Platform settings

## Key Features

### Role-Based Access Control
- JWT-based authentication
- Role verification middleware
- Separate routing for creators and admins
- No UI overlap between roles

### Content Submission Flow
1. Creator submits content via form
2. Content stored with "pending" status
3. Admin receives notification
4. Admin reviews and updates status
5. Creator receives notification of status change

### CMS Flexibility
- Dynamic content editing for any page section
- Rich text editor support
- Image upload and management
- Section add/remove functionality
- Content versioning (future enhancement)

### Emotional UX Design
- Warm color palette with futuristic minimalist design
- Smooth animations and transitions
- Encouraging messaging and micro-interactions
- Mobile-first responsive design
- Accessibility considerations

## Security Considerations
- Password hashing with bcrypt
- JWT token expiration and refresh
- File upload validation and sanitization
- CORS configuration for frontend-backend communication
- Rate limiting for API endpoints
- Input validation and sanitization

## Deployment Strategy
- Frontend built and served from Flask static directory
- Single deployment unit for full-stack application
- Environment-based configuration
- Database migrations support
- File storage with proper permissions

## Future Enhancements
- Stripe/PayPal payment integration
- Real-time notifications with WebSocket
- Content scheduling system
- Advanced analytics dashboard
- Multi-language support
- Content versioning and rollback

