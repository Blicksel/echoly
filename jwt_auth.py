import jwt
from datetime import datetime, timedelta
from functools import wraps
from flask import request, jsonify, current_app
from src.models.user import User

class JWTAuth:
    @staticmethod
    def generate_token(user_id, role):
        """Generate JWT token for user"""
        payload = {
            'user_id': user_id,
            'role': role,
            'exp': datetime.utcnow() + timedelta(days=7),  # Token expires in 7 days
            'iat': datetime.utcnow()
        }
        return jwt.encode(payload, current_app.config['SECRET_KEY'], algorithm='HS256')

    @staticmethod
    def decode_token(token):
        """Decode JWT token"""
        try:
            payload = jwt.decode(token, current_app.config['SECRET_KEY'], algorithms=['HS256'])
            return payload
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None

    @staticmethod
    def get_current_user():
        """Get current user from JWT token"""
        token = None
        auth_header = request.headers.get('Authorization')
        
        if auth_header:
            try:
                token = auth_header.split(' ')[1]  # Bearer <token>
            except IndexError:
                return None
        
        if not token:
            return None
        
        payload = JWTAuth.decode_token(token)
        if not payload:
            return None
        
        user = User.query.get(payload['user_id'])
        return user

def token_required(f):
    """Decorator to require valid JWT token"""
    @wraps(f)
    def decorated(*args, **kwargs):
        user = JWTAuth.get_current_user()
        if not user:
            return jsonify({'error': 'Token is missing or invalid'}), 401
        return f(current_user=user, *args, **kwargs)
    return decorated

def admin_required(f):
    """Decorator to require admin role"""
    @wraps(f)
    def decorated(*args, **kwargs):
        user = JWTAuth.get_current_user()
        if not user:
            return jsonify({'error': 'Token is missing or invalid'}), 401
        if not user.is_admin():
            return jsonify({'error': 'Admin access required'}), 403
        return f(current_user=user, *args, **kwargs)
    return decorated

def creator_required(f):
    """Decorator to require creator role"""
    @wraps(f)
    def decorated(*args, **kwargs):
        user = JWTAuth.get_current_user()
        if not user:
            return jsonify({'error': 'Token is missing or invalid'}), 401
        if not user.is_creator():
            return jsonify({'error': 'Creator access required'}), 403
        return f(current_user=user, *args, **kwargs)
    return decorated

def verified_required(f):
    """Decorator to require verified user"""
    @wraps(f)
    def decorated(*args, **kwargs):
        user = JWTAuth.get_current_user()
        if not user:
            return jsonify({'error': 'Token is missing or invalid'}), 401
        if not user.is_verified:
            return jsonify({'error': 'Email verification required'}), 403
        return f(current_user=user, *args, **kwargs)
    return decorated

