// client/src/components/FileUpload.js
import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import './FileUpload.css';

const FileUpload = ({ onQuizGenerated, isLoading, setIsLoading }) => {
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Check file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('File is too big! Please upload a file smaller than 5MB.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setIsLoading(true);

    try {
      // ✅ UPDATED: Use Render backend URL instead of localhost
      const response = await axios.post('https://kid-quiz-website.onrender.com/api/generate-quiz', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        onQuizGenerated(response.data.questions);
      } else {
        alert('Oops! ' + response.data.error);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Something went wrong. Please try again!');
    } finally {
      setIsLoading(false);
    }
  }, [onQuizGenerated, setIsLoading]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
    },
    multiple: false,
  });

  return (
    <div className="file-upload-container">
      <div 
        {...getRootProps()} 
        className={`dropzone ${isDragActive ? 'active' : ''}`}
      >
        <input {...getInputProps()} />
        <div className="dropzone-content">
          {isLoading ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>🧠 Creating your quiz...</p>
            </div>
          ) : (
            <>
              <div className="upload-icon">📚</div>
              <p className="dropzone-text">
                {isDragActive 
                  ? 'Drop your file here!' 
                  : 'Drop a PDF, image, or text file here'}
              </p>
              <p className="dropzone-hint">or click to browse your computer</p>
              <p className="dropzone-hint">📄 PDF  |  🖼️ Images  |  📝 Text files</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileUpload;