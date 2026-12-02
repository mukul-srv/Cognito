import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { API_BASE_URL } from '../config';
import { useApiAuthHeaders } from '../auth/ApiAuthContext';
import { useToast } from '../context/ToastContext';
import { AnalysisResult } from '../types';

const FileAnalyzer: React.FC = () => {
  const getApiAuthHeaders = useApiAuthHeaders();
  const { setActiveTool, analysisResults, addAnalysisResult, setPrefilledTopic } = useApp();
  const { addToast } = useToast();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    setError('');
    if (!file.name.toLowerCase().endsWith('.csv')) {
      const msg = 'Only CSV files are supported. Please upload a .csv file.';
      setError(msg);
      addToast(msg, 'warning');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      const msg = 'CSV files must be 10 MB or smaller.';
      setError(msg);
      addToast(msg, 'warning');
      return;
    }
    setSelectedFile(file);
    addToast('File selected successfully', 'success');
  };

  const removeFile = () => {
    setSelectedFile(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' bytes';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setAnalyzing(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const backendRes = await fetch(`${API_BASE_URL}/api/analyze/upload`, {
        method: 'POST',
        headers: await getApiAuthHeaders(),
        body: formData,
      });

      if (!backendRes.ok) {
        const errorData = await backendRes.json().catch(() => null);
        throw new Error(errorData?.error || `Analysis failed (${backendRes.status}).`);
      }

      const analysis = await backendRes.json();

      addAnalysisResult(
        selectedFile.name,
        analysis.fileType || selectedFile.type,
        formatFileSize(selectedFile.size),
        Array.isArray(analysis.analysis1) ? analysis.analysis1 : []
      );

      addToast('Analysis complete!', 'success');
      removeFile();
    } catch (err: unknown) {
      console.error('Analysis failed:', err);
      const msg = err instanceof Error ? err.message : 'Analysis failed. Please try again.';
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const navigateToVideoRecommender = (topic: string) => {
    setPrefilledTopic(topic);
    setActiveTool('video-recommender');
  };

  return (
    <div className="library-tool-page library-analyzer-page analyzer-tool-page">
      <header className="tool-workspace-heading"><div><p className="tool-eyebrow">METHOD / PERFORMANCE REVIEW</p><h2>File Analyzer</h2><p>Read a CSV report, find the topics that need attention, and choose what to review next.</p></div><span className="tool-heading-mark" aria-hidden="true">CSV<i /></span></header>
      <div className="analyzer-layout">
        <section className="analyzer-intake-column" aria-label="Upload a performance CSV">
          <div className={`analyzer-dropzone ${dragActive ? 'is-drag-active' : ''}`} onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop}>
            <input ref={fileInputRef} type="file" accept=".csv" aria-label="Choose a performance CSV file" className="hidden" onChange={handleFileChange} />
            <span className="analyzer-upload-icon material-symbols-outlined" aria-hidden="true">upload_file</span>
            <p className="tool-eyebrow">DROP YOUR DATA HERE</p><h3>Bring in a CSV</h3>
            <p className="analyzer-drop-copy">Drag a file into this area, or browse your device. CSV files up to 10 MB are supported.</p>
            <button type="button" aria-label="Browse for CSV file" className="swiss-btn-primary" onClick={() => fileInputRef.current?.click()}>Browse files</button>
            <span className="analyzer-file-note">.CSV <i>·</i> MAX 10 MB</span>
          </div>
          {error && <div className="tool-error-banner" role="alert"><span className="material-symbols-outlined" aria-hidden="true">error</span><p>{error}</p></div>}
          {selectedFile && <div className="analyzer-selected-file"><div className="analyzer-file-meta"><span className="material-symbols-outlined" aria-hidden="true">description</span><div><span className="tool-eyebrow">READY TO ANALYZE</span><strong title={selectedFile.name}>{selectedFile.name}</strong><small>{formatFileSize(selectedFile.size)}</small></div></div><button type="button" aria-label="Remove selected file" className="analyzer-remove-file" onClick={removeFile}><span className="material-symbols-outlined">close</span></button><button type="button" className="swiss-btn-primary analyzer-run" onClick={handleAnalyze} disabled={analyzing}>{analyzing ? <><span className="tool-spinner" />Analyzing file…</> : 'Analyze file'}</button></div>}
          <div className="analyzer-guidance"><span className="tool-eyebrow">WHAT YOU’LL GET</span><p>Topic level insights from your results, ready to turn into a targeted video search.</p></div>
        </section>
        <section className="analyzer-results-column" aria-label="Analysis results">
          <div className="tool-section-heading"><span className="tool-section-number">{String(analysisResults.length).padStart(2, '0')}</span><div><p className="tool-eyebrow">SAVED IN YOUR INDEX</p><h3>Analysis notes</h3></div></div>
          {analysisResults.length === 0 ? <div className="tool-empty-card analyzer-empty-card"><span className="material-symbols-outlined" aria-hidden="true">query_stats</span><div><h4>Your next insight starts here</h4><p>Upload a performance CSV to see the topics that deserve another look. Results stay in this workspace.</p></div></div> : <div className="analyzer-result-list">{[...analysisResults].reverse().map((result: AnalysisResult, resultIndex) => <article key={result.id} className="analyzer-result-card"><header><span className="analyzer-result-index">{String(analysisResults.length - resultIndex).padStart(2, '0')}</span><div className="analyzer-result-file"><strong title={result.fileName}>{result.fileName}</strong><span>{result.fileType} <i>·</i> {result.fileSize}</span></div><time>{result.timestamp.toLocaleDateString()}</time></header><div className="analyzer-topic-heading"><span>TOPICS TO REVIEW</span><span>{String(result.analysisData.length).padStart(2, '0')}</span></div>{result.analysisData.length ? <ul>{result.analysisData.map((topic: string, index: number) => <li key={`${topic}-${index}`}><span className="analyzer-topic-name"><i />{topic}</span><button type="button" onClick={() => navigateToVideoRecommender(topic)} aria-label={`Recommend videos for ${topic}`}>Find a lesson <span className="material-symbols-outlined" aria-hidden="true">arrow_outward</span></button></li>)}</ul> : <p className="analyzer-no-topics">No weak topics found. Great job!</p>}</article>)}</div>}
        </section>
      </div>
    </div>
  );
};

export default FileAnalyzer;
