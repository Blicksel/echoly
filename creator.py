from flask import Blueprint, request, jsonify
from datetime import datetime
import os
from werkzeug.utils import secure_filename
from src.models.user import db, ContentSubmission, Notification
from src.auth.jwt_auth import token_required, creator_required, verified_required

creator_bp = Blueprint('creator', __name__)

# File upload configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'mp4', 'mov', 'avi', 'webm'}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def get_file_type(filename):
    """Determine if file is image or video"""
    ext = filename.rsplit('.', 1)[1].lower()
    if ext in {'png', 'jpg', 'jpeg', 'gif'}:
        return 'image'
    elif ext in {'mp4', 'mov', 'avi', 'webm'}:
        return 'video'
    return 'unknown'

@creator_bp.route('/dashboard', methods=['GET'])
@creator_required
@verified_required
def get_dashboard(current_user):
    """Get creator dashboard data"""
    try:
        # Get recent submissions
        recent_submissions = ContentSubmission.query.filter_by(
            creator_id=current_user.id
        ).order_by(ContentSubmission.created_at.desc()).limit(5).all()
        
        # Get submission statistics
        total_submissions = ContentSubmission.query.filter_by(creator_id=current_user.id).count()
        pending_count = ContentSubmission.query.filter_by(
            creator_id=current_user.id, status='pending'
        ).count()
        approved_count = ContentSubmission.query.filter_by(
            creator_id=current_user.id, status='approved'
        ).count()
        rejected_count = ContentSubmission.query.filter_by(
            creator_id=current_user.id, status='rejected'
        ).count()
        
        # Get unread notifications
        unread_notifications = Notification.query.filter_by(
            user_id=current_user.id, is_read=False
        ).order_by(Notification.created_at.desc()).limit(10).all()
        
        return jsonify({
            'user': current_user.to_dict(),
            'stats': {
                'total_submissions': total_submissions,
                'pending': pending_count,
                'approved': approved_count,
                'rejected': rejected_count
            },
            'recent_submissions': [submission.to_dict() for submission in recent_submissions],
            'notifications': [notification.to_dict() for notification in unread_notifications]
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to load dashboard', 'details': str(e)}), 500

@creator_bp.route('/submit-content', methods=['POST'])
@creator_required
@verified_required
def submit_content(current_user):
    """Submit new content for review"""
    try:
        # Handle file upload
        file = request.files.get('file')
        title = request.form.get('title', '').strip()
        description = request.form.get('description', '').strip()
        category = request.form.get('category', '').strip()
        creator_message = request.form.get('creator_message', '').strip()
        terms_accepted = request.form.get('terms_accepted') == 'true'
        
        # Validate required fields
        if not title:
            return jsonify({'error': 'Title is required'}), 400
        
        if not terms_accepted:
            return jsonify({'error': 'You must accept the terms and conditions'}), 400
        
        file_path = None
        file_type = None
        
        # Handle file upload if provided
        if file and file.filename:
            if not allowed_file(file.filename):
                return jsonify({'error': 'File type not allowed'}), 400
            
            # Create upload directory if it doesn't exist
            upload_dir = os.path.join(os.path.dirname(__file__), '..', 'static', UPLOAD_FOLDER)
            os.makedirs(upload_dir, exist_ok=True)
            
            # Generate secure filename
            filename = secure_filename(file.filename)
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            filename = f"{current_user.id}_{timestamp}_{filename}"
            file_path = os.path.join(UPLOAD_FOLDER, filename)
            full_path = os.path.join(upload_dir, filename)
            
            # Save file
            file.save(full_path)
            file_type = get_file_type(filename)
        
        # Create content submission
        submission = ContentSubmission(
            creator_id=current_user.id,
            title=title,
            description=description,
            category=category,
            file_path=file_path,
            file_type=file_type,
            creator_message=creator_message,
            terms_accepted=terms_accepted
        )
        
        db.session.add(submission)
        db.session.commit()
        
        # Create notification for creator
        notification = Notification(
            user_id=current_user.id,
            title="Content Submitted Successfully",
            message=f"Your content '{title}' has been submitted for review.",
            type="success"
        )
        db.session.add(notification)
        db.session.commit()
        
        return jsonify({
            'message': 'Content submitted successfully',
            'submission': submission.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to submit content', 'details': str(e)}), 500

@creator_bp.route('/submissions', methods=['GET'])
@creator_required
@verified_required
def get_submissions(current_user):
    """Get creator's submissions with optional filtering"""
    try:
        # Get query parameters
        status = request.args.get('status')
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 10))
        
        # Build query
        query = ContentSubmission.query.filter_by(creator_id=current_user.id)
        
        if status:
            query = query.filter_by(status=status)
        
        # Order by creation date (newest first)
        query = query.order_by(ContentSubmission.created_at.desc())
        
        # Paginate results
        submissions = query.paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'submissions': [submission.to_dict() for submission in submissions.items],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': submissions.total,
                'pages': submissions.pages,
                'has_next': submissions.has_next,
                'has_prev': submissions.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to load submissions', 'details': str(e)}), 500

@creator_bp.route('/notifications', methods=['GET'])
@creator_required
@verified_required
def get_notifications(current_user):
    """Get creator's notifications"""
    try:
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 20))
        
        notifications = Notification.query.filter_by(
            user_id=current_user.id
        ).order_by(Notification.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'notifications': [notification.to_dict() for notification in notifications.items],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': notifications.total,
                'pages': notifications.pages,
                'has_next': notifications.has_next,
                'has_prev': notifications.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to load notifications', 'details': str(e)}), 500

@creator_bp.route('/notifications/<int:notification_id>/read', methods=['PUT'])
@creator_required
@verified_required
def mark_notification_read(current_user, notification_id):
    """Mark notification as read"""
    try:
        notification = Notification.query.filter_by(
            id=notification_id, user_id=current_user.id
        ).first()
        
        if not notification:
            return jsonify({'error': 'Notification not found'}), 404
        
        notification.is_read = True
        db.session.commit()
        
        return jsonify({'message': 'Notification marked as read'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to update notification', 'details': str(e)}), 500

@creator_bp.route('/profile', methods=['GET'])
@creator_required
@verified_required
def get_profile(current_user):
    """Get creator profile"""
    return jsonify({'user': current_user.to_dict()}), 200

@creator_bp.route('/profile', methods=['PUT'])
@creator_required
@verified_required
def update_profile(current_user):
    """Update creator profile"""
    try:
        data = request.get_json()
        username = data.get('username', '').strip()
        
        if username and username != current_user.username:
            # Check if username is already taken
            existing_user = User.query.filter_by(username=username).first()
            if existing_user and existing_user.id != current_user.id:
                return jsonify({'error': 'Username already taken'}), 400
            
            current_user.username = username
        
        db.session.commit()
        
        return jsonify({
            'message': 'Profile updated successfully',
            'user': current_user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to update profile', 'details': str(e)}), 500

