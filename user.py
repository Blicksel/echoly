from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import secrets

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default='creator')  # 'creator' or 'admin'
    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime)

    # Relationships
    submissions = db.relationship('ContentSubmission', backref='creator', lazy=True)
    notifications = db.relationship('Notification', backref='user', lazy=True)

    def __repr__(self):
        return f'<User {self.username}>'

    def set_password(self, password):
        """Set password hash"""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        """Check password against hash"""
        return check_password_hash(self.password_hash, password)

    def is_admin(self):
        """Check if user is admin"""
        return self.role == 'admin'

    def is_creator(self):
        """Check if user is creator"""
        return self.role == 'creator'

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'is_verified': self.is_verified,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None
        }

class OTPCode(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), nullable=False)
    code = db.Column(db.String(6), nullable=False)
    expires_at = db.Column(db.DateTime, nullable=False)
    is_used = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f'<OTPCode {self.email}>'

    @staticmethod
    def generate_code():
        """Generate a 6-digit OTP code"""
        return str(secrets.randbelow(900000) + 100000)

    @classmethod
    def create_otp(cls, email, validity_minutes=10):
        """Create a new OTP code for email"""
        code = cls.generate_code()
        expires_at = datetime.utcnow() + timedelta(minutes=validity_minutes)
        
        otp = cls(
            email=email,
            code=code,
            expires_at=expires_at
        )
        return otp

    def is_valid(self):
        """Check if OTP is still valid"""
        return not self.is_used and datetime.utcnow() < self.expires_at

    def mark_used(self):
        """Mark OTP as used"""
        self.is_used = True

class ContentSubmission(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    creator_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    category = db.Column(db.String(100))
    file_path = db.Column(db.String(500))
    file_type = db.Column(db.String(50))  # 'image' or 'video'
    status = db.Column(db.String(20), default='pending')  # 'pending', 'approved', 'rejected', 'scheduled'
    admin_notes = db.Column(db.Text)
    creator_message = db.Column(db.Text)
    terms_accepted = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    scheduled_date = db.Column(db.DateTime)

    def __repr__(self):
        return f'<ContentSubmission {self.title}>'

    def to_dict(self):
        return {
            'id': self.id,
            'creator_id': self.creator_id,
            'creator_username': self.creator.username if self.creator else None,
            'title': self.title,
            'description': self.description,
            'category': self.category,
            'file_path': self.file_path,
            'file_type': self.file_type,
            'status': self.status,
            'admin_notes': self.admin_notes,
            'creator_message': self.creator_message,
            'terms_accepted': self.terms_accepted,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'scheduled_date': self.scheduled_date.isoformat() if self.scheduled_date else None
        }

class Notification(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text, nullable=False)
    type = db.Column(db.String(50), default='info')  # 'info', 'success', 'warning', 'error'
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f'<Notification {self.title}>'

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'message': self.message,
            'type': self.type,
            'is_read': self.is_read,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class CMSContent(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    page_identifier = db.Column(db.String(100), nullable=False)
    section_identifier = db.Column(db.String(100), nullable=False)
    content_type = db.Column(db.String(50), nullable=False)  # 'text', 'html', 'image', 'json'
    content = db.Column(db.Text, nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f'<CMSContent {self.page_identifier}.{self.section_identifier}>'

    def to_dict(self):
        return {
            'id': self.id,
            'page_identifier': self.page_identifier,
            'section_identifier': self.section_identifier,
            'content_type': self.content_type,
            'content': self.content,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

