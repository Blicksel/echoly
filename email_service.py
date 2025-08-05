import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
import logging

logger = logging.getLogger(__name__)

class EmailService:
    def __init__(self):
        # Email configuration - can be set via environment variables
        self.smtp_server = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
        self.smtp_port = int(os.getenv('SMTP_PORT', '587'))
        self.smtp_username = os.getenv('SMTP_USERNAME', '')
        self.smtp_password = os.getenv('SMTP_PASSWORD', '')
        self.from_email = os.getenv('FROM_EMAIL', 'noreply@echoly.live')
        
        # For development, we'll log emails instead of sending them
        self.development_mode = os.getenv('DEVELOPMENT_MODE', 'true').lower() == 'true'

    def send_otp_email(self, to_email, otp_code):
        """Send OTP code via email"""
        subject = "Your echoly.live Verification Code"
        
        # Create HTML email template
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .otp-code {{ background: #fff; border: 2px dashed #667eea; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }}
                .otp-number {{ font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px; }}
                .footer {{ text-align: center; margin-top: 20px; color: #666; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>echoly.live</h1>
                    <p>Your voice, amplified through technology</p>
                </div>
                <div class="content">
                    <h2>Verification Code</h2>
                    <p>Welcome to echoly.live! Please use the following verification code to complete your registration:</p>
                    
                    <div class="otp-code">
                        <div class="otp-number">{otp_code}</div>
                    </div>
                    
                    <p><strong>Important:</strong> This code will expire in 10 minutes for your security.</p>
                    
                    <p>If you didn't request this code, please ignore this email.</p>
                    
                    <div class="footer">
                        <p>Thank you for joining echoly.live - where creators' voices echo through innovation.</p>
                    </div>
                </div>
            </div>
        </body>
        </html>
        """
        
        text_body = f"""
        echoly.live - Verification Code
        
        Welcome to echoly.live!
        
        Your verification code is: {otp_code}
        
        This code will expire in 10 minutes.
        
        If you didn't request this code, please ignore this email.
        
        Thank you for joining echoly.live - where creators' voices echo through innovation.
        """
        
        if self.development_mode:
            # In development mode, just log the email
            logger.info(f"[DEV MODE] OTP Email to {to_email}:")
            logger.info(f"Subject: {subject}")
            logger.info(f"OTP Code: {otp_code}")
            logger.info("Email content logged instead of sent (development mode)")
            print(f"\\n=== OTP EMAIL (DEV MODE) ===")
            print(f"To: {to_email}")
            print(f"Subject: {subject}")
            print(f"OTP Code: {otp_code}")
            print("=============================\\n")
            return True
        
        try:
            # Create message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = self.from_email
            msg['To'] = to_email
            
            # Attach both text and HTML versions
            text_part = MIMEText(text_body, 'plain')
            html_part = MIMEText(html_body, 'html')
            
            msg.attach(text_part)
            msg.attach(html_part)
            
            # Send email
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                if self.smtp_username and self.smtp_password:
                    server.login(self.smtp_username, self.smtp_password)
                server.send_message(msg)
            
            logger.info(f"OTP email sent successfully to {to_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send OTP email to {to_email}: {str(e)}")
            return False

    def send_notification_email(self, to_email, subject, message):
        """Send general notification email"""
        if self.development_mode:
            logger.info(f"[DEV MODE] Notification Email to {to_email}: {subject}")
            print(f"\\n=== NOTIFICATION EMAIL (DEV MODE) ===")
            print(f"To: {to_email}")
            print(f"Subject: {subject}")
            print(f"Message: {message}")
            print("=====================================\\n")
            return True
        
        try:
            msg = MIMEText(message)
            msg['Subject'] = subject
            msg['From'] = self.from_email
            msg['To'] = to_email
            
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                if self.smtp_username and self.smtp_password:
                    server.login(self.smtp_username, self.smtp_password)
                server.send_message(msg)
            
            logger.info(f"Notification email sent successfully to {to_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send notification email to {to_email}: {str(e)}")
            return False

# Global email service instance
email_service = EmailService()

