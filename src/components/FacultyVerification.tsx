import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { CheckCircle, XCircle, Clock, FileText, Eye, Download, X } from 'lucide-react';
import { facultyAPI, getAuthToken } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useDataStore } from '../hooks/useDataStore';

export function FacultyVerification() {
  const { user } = useAuth();
  const { submissions, updateSubmissionStatus } = useDataStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [welcome, setWelcome] = useState<string>('');

  // File viewer state
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      const token = getAuthToken();
      if (token === 'dummy') {
        setWelcome(`Welcome to verification center, ${(user?.full_name || user?.username) ?? 'Faculty'}!`);
        setLoading(false);
        return;
      }
      try {
        // Try to get dashboard data, but don't fail if it doesn't exist
        try {
          const data = await facultyAPI.getDashboard();
          setWelcome(data.message);
        } catch (apiError) {
          // If API fails, just set a welcome message
          setWelcome(`Welcome to verification center, ${(user?.full_name || user?.username) ?? 'Faculty'}!`);
        }
      } catch (err) {
        setError('Failed to load verification data.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [user]);

  const verificationStats = {
    pending: submissions.filter(s => s.status === 'Pending').length,
    approved: submissions.filter(s => s.status === 'Approved').length,
    rejected: submissions.filter(s => s.status === 'Rejected').length,
    total: submissions.length
  };

  const handleViewDocument = (submission: any) => {
    setSelectedSubmission(submission);
    setIsViewerOpen(true);
  };

  const getFileType = (filename: string) => {
    if (!filename) return 'unknown';
    const ext = filename.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return 'pdf';
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) return 'image';
    return 'unknown';
  };

  const handleDownloadFile = async (filename: string) => {
    try {
      const response = await fetch(`http://localhost:8000/files/${filename}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        console.error('Failed to download file');
      }
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const getFileUrl = (document: string) => {
    if (!document) return '';
    if (document.startsWith('http')) return document;
    return `http://localhost:8000/files/${document}`;
  };

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center">Loading verification center...</div>;
  }

  if (error) {
    return <div className="min-h-[60vh] flex items-center justify-center text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Verification Center</h1>
          <p className="text-gray-600">{welcome || 'Review and verify student submissions'}</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-600">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-900">{verificationStats.pending}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Approved</p>
                <p className="text-2xl font-bold text-green-900">{verificationStats.approved}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-600">Rejected</p>
                <p className="text-2xl font-bold text-red-900">{verificationStats.rejected}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Total Submissions</p>
                <p className="text-2xl font-bold text-blue-900">{verificationStats.total}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Submissions List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Student Submissions</span>
          </CardTitle>
          <CardDescription>Review and verify student achievement submissions</CardDescription>
        </CardHeader>
        <CardContent>
          {submissions.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No submissions to review</p>
            </div>
          ) : (
            <div className="space-y-4">
              {submissions.map((submission) => (
                <div key={submission.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">{submission.title}</h3>
                        <Badge className={`${
                          submission.status === 'Approved' ? 'bg-green-100 text-green-800' :
                          submission.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {submission.status}
                        </Badge>
                      </div>
                      <p className="text-gray-600 mb-2">{submission.description}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>Student: {submission.studentName}</span>
                        <span>Type: {submission.type}</span>
                        <span>Submitted: {new Date(submission.dateSubmitted || '').toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      {submission.document && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDocument(submission)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                      )}
                      {submission.status === 'Pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => updateSubmissionStatus(submission.id, 'Approved')}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => updateSubmissionStatus(submission.id, 'Rejected')}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* File Viewer Dialog */}
      <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Document Preview</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsViewerOpen(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </DialogTitle>
            <DialogDescription>
              {selectedSubmission?.title} - {selectedSubmission?.studentName}
            </DialogDescription>
          </DialogHeader>
          
          {selectedSubmission && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{selectedSubmission.title}</h3>
                  <p className="text-sm text-gray-600">{selectedSubmission.description}</p>
                </div>
                {selectedSubmission.document && (
                  <Button
                    onClick={() => handleDownloadFile(selectedSubmission.document)}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                )}
              </div>
              
              {selectedSubmission.document && (
                <div className="border rounded-lg p-4">
                  {getFileType(selectedSubmission.document) === 'pdf' ? (
                    <iframe
                      src={getFileUrl(selectedSubmission.document)}
                      className="w-full h-96 border-0"
                      title="PDF Preview"
                      onError={() => console.error('Failed to load PDF')}
                    />
                  ) : getFileType(selectedSubmission.document) === 'image' ? (
                    <img
                      src={getFileUrl(selectedSubmission.document)}
                      alt="Document Preview"
                      className="max-w-full h-auto mx-auto"
                      onError={() => console.error('Failed to load image')}
                    />
                  ) : (
                    <div className="text-center py-8">
                      <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">Preview not available for this file type</p>
                      <Button
                        onClick={() => handleDownloadFile(selectedSubmission.document)}
                        className="mt-4 bg-blue-600 hover:bg-blue-700"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download File
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
