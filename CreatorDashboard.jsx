import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, Upload, FileText, Clock, CheckCircle, XCircle, Calendar, Bell, User, LogOut } from 'lucide-react';

const CreatorDashboard = () => {
  const { user, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const data = await apiService.getCreatorDashboard();
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      case 'scheduled': return <Calendar className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="echoly-pulse">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-accent/5">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold echoly-gradient-text">echoly.live</h1>
              <Badge variant="secondary" className="text-xs">Creator</Badge>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <Bell className="w-4 h-4" />
                {dashboardData?.notifications?.length > 0 && (
                  <span className="ml-1 bg-red-500 text-white text-xs rounded-full px-1">
                    {dashboardData.notifications.length}
                  </span>
                )}
              </Button>
              <Button variant="ghost" size="sm">
                <User className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Emotional Welcome Section */}
        <div className="mb-12">
          <div className="echoly-card p-8 text-center echoly-fade-in">
            <div className="echoly-float mb-6">
              <Heart className="w-16 h-16 mx-auto text-accent echoly-pulse" />
            </div>
            <h2 className="text-4xl font-bold mb-4">
              Welcome back, <span className="echoly-gradient-text">{user?.username}</span>! 
            </h2>
            <p className="text-xl text-muted-foreground mb-6 max-w-2xl mx-auto">
              Your creative journey continues here. Every story you share, every voice you amplify, 
              creates ripples of inspiration across our community. You're not just creating content – 
              you're crafting connections that matter.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => setShowSubmissionForm(true)}
                className="echoly-button px-8 py-4 text-lg"
              >
                <Upload className="w-5 h-5 mr-2" />
                Submit New Content
              </Button>
              <Button variant="outline" className="px-8 py-4 text-lg">
                <FileText className="w-5 h-5 mr-2" />
                View My Submissions
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="echoly-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Submissions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{dashboardData?.stats?.total_submissions || 0}</div>
            </CardContent>
          </Card>
          
          <Card className="echoly-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Review</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-600">{dashboardData?.stats?.pending || 0}</div>
            </CardContent>
          </Card>
          
          <Card className="echoly-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Approved</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{dashboardData?.stats?.approved || 0}</div>
            </CardContent>
          </Card>
          
          <Card className="echoly-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Published</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{dashboardData?.stats?.scheduled || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Submissions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="echoly-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Recent Submissions
              </CardTitle>
              <CardDescription>
                Your latest content submissions and their status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {dashboardData?.recent_submissions?.length > 0 ? (
                <div className="space-y-4">
                  {dashboardData.recent_submissions.map((submission) => (
                    <div key={submission.id} className="flex items-center justify-between p-4 border border-border/50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-semibold">{submission.title}</h4>
                        <p className="text-sm text-muted-foreground">{submission.category}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(submission.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge className={`${getStatusColor(submission.status)} flex items-center gap-1`}>
                        {getStatusIcon(submission.status)}
                        {submission.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No submissions yet</p>
                  <p className="text-sm text-muted-foreground">Start by submitting your first piece of content!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card className="echoly-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="w-5 h-5 mr-2" />
                Recent Notifications
              </CardTitle>
              <CardDescription>
                Updates about your submissions and account
              </CardDescription>
            </CardHeader>
            <CardContent>
              {dashboardData?.notifications?.length > 0 ? (
                <div className="space-y-4">
                  {dashboardData.notifications.slice(0, 5).map((notification) => (
                    <div key={notification.id} className="p-4 border border-border/50 rounded-lg">
                      <h4 className="font-semibold text-sm">{notification.title}</h4>
                      <p className="text-sm text-muted-foreground">{notification.message}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(notification.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No notifications</p>
                  <p className="text-sm text-muted-foreground">You're all caught up!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Content Submission Modal */}
      {showSubmissionForm && (
        <ContentSubmissionModal 
          onClose={() => setShowSubmissionForm(false)}
          onSubmit={loadDashboardData}
        />
      )}
    </div>
  );
};

// Content Submission Modal Component
const ContentSubmissionModal = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    creator_message: '',
    terms_accepted: false
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('category', formData.category);
      submitData.append('creator_message', formData.creator_message);
      submitData.append('terms_accepted', formData.terms_accepted);
      
      if (file) {
        submitData.append('file', file);
      }

      await apiService.submitContent(submitData);
      onSubmit(); // Refresh dashboard
      onClose(); // Close modal
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="echoly-card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Submit New Content</h2>
            <Button variant="ghost" onClick={onClose}>×</Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">Title *</label>
              <input
                type="text"
                required
                className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Give your content a compelling title..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                rows={4}
                className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Describe your content and what makes it special..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              >
                <option value="">Select a category</option>
                <option value="art">Art & Design</option>
                <option value="music">Music</option>
                <option value="video">Video</option>
                <option value="writing">Writing</option>
                <option value="photography">Photography</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Upload File</label>
              <input
                type="file"
                accept="image/*,video/*"
                className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                onChange={(e) => setFile(e.target.files[0])}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Supported formats: Images (PNG, JPG, GIF) and Videos (MP4, MOV, AVI, WebM)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Message to Admin (Optional)</label>
              <textarea
                rows={3}
                className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                value={formData.creator_message}
                onChange={(e) => setFormData({...formData, creator_message: e.target.value})}
                placeholder="Any additional context or notes for the review team..."
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="terms"
                required
                checked={formData.terms_accepted}
                onChange={(e) => setFormData({...formData, terms_accepted: e.target.checked})}
                className="w-4 h-4 text-primary focus:ring-primary border-border rounded"
              />
              <label htmlFor="terms" className="text-sm">
                I accept the terms and conditions and confirm that this content is original *
              </label>
            </div>

            <div className="flex gap-4">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="echoly-button flex-1">
                {loading ? 'Submitting...' : 'Submit Content'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreatorDashboard;

