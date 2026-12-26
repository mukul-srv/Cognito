import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { LibraryBackupPayload } from '../types';
import { isTopicStats } from '../analyzer';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const hasDate = (value: unknown) => typeof value === 'string' && !Number.isNaN(Date.parse(value));

const isLibraryBackup = (value: unknown): value is LibraryBackupPayload => {
  if (!isRecord(value) || value.version !== 1 || !hasDate(value.exportedAt) || !isRecord(value.data)) return false;
  const { messages, analysisResults, videoRecommendations, videoSummaries, focusSessions } = value.data;
  return Array.isArray(messages) && messages.every((item) => isRecord(item) && typeof item.id === 'string' &&
      typeof item.content === 'string' && (item.role === 'user' || item.role === 'assistant') && hasDate(item.timestamp) &&
      (item.attachment === undefined || (isRecord(item.attachment) && typeof item.attachment.url === 'string' &&
        typeof item.attachment.name === 'string' && (item.attachment.type === 'image' || item.attachment.type === 'file') &&
        (item.attachment.textContent === undefined || typeof item.attachment.textContent === 'string')))) &&
    Array.isArray(analysisResults) && analysisResults.every((item) => isRecord(item) && typeof item.id === 'string' &&
      typeof item.fileName === 'string' && typeof item.fileType === 'string' && typeof item.fileSize === 'string' &&
      Array.isArray(item.analysisData) && item.analysisData.every((topic) => typeof topic === 'string') && hasDate(item.timestamp) &&
      (item.topicStats === undefined || isTopicStats(item.topicStats))) &&
    Array.isArray(videoRecommendations) && videoRecommendations.every((item) => isRecord(item) && typeof item.topic === 'string' &&
      typeof item.subtopic === 'string' && Array.isArray(item.videos) && item.videos.every((video) => isRecord(video) &&
        typeof video.title === 'string' && typeof video.url === 'string' && typeof video.thumbnail === 'string' && typeof video.description === 'string')) &&
    Array.isArray(videoSummaries) && videoSummaries.every((item) => isRecord(item) && typeof item.id === 'string' &&
      typeof item.videoUrl === 'string' && typeof item.summary === 'string' && hasDate(item.timestamp)) &&
    Array.isArray(focusSessions) && focusSessions.every((item) => isRecord(item) && typeof item.id === 'string' &&
      typeof item.task === 'string' && Number.isFinite(item.focusMinutes) && Number.isFinite(item.breakMinutes) && hasDate(item.completedAt));
};

const LibrarySync: React.FC = () => {
  const {
    messages,
    analysisResults,
    videoRecommendations,
    videoSummaries,
    focusSessions,
    lastLibrarySyncAt,
    setLastLibrarySyncAt,
    restoreFromLibraryBackup,
  } = useApp();
  const { addToast } = useToast();
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [syncing, setSyncing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totals = useMemo(() => {
    const recommendationItems = videoRecommendations.reduce((total, rec) => total + rec.videos.length, 0);
    return {
      messages: messages.length,
      analysisResults: analysisResults.length,
      recommendationItems,
      summaries: videoSummaries.length,
      focusSessions: focusSessions.length,
    };
  }, [messages, analysisResults, videoRecommendations, videoSummaries, focusSessions]);

  const handleExport = () => {
    const payload: LibraryBackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        messages,
        analysisResults,
        videoRecommendations,
        videoSummaries,
        focusSessions,
      },
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cognito-library-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 0);

    setLastLibrarySyncAt(new Date());
    addToast('Library backup exported successfully.', 'success');
  };

  const handleImportFile = async (file: File) => {
    setSyncing(true);
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error('Backup files must be 20 MB or smaller.');
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (!isLibraryBackup(parsed)) {
        throw new Error('Invalid backup format.');
      }

      restoreFromLibraryBackup(parsed, importMode);
      setLastLibrarySyncAt(new Date());
      addToast(importMode === 'merge' ? 'Library merged from backup.' : 'Library replaced from backup.', 'success');
    } catch (error: unknown) {
      addToast(error instanceof Error ? error.message : 'Failed to import backup.', 'error');
    } finally {
      setSyncing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="library-tool-page library-sync-page sync-tool-page">
      <header className="tool-workspace-heading"><div><p className="tool-eyebrow">METHOD / PORTABLE ARCHIVE</p><h2>Backup &amp; Restore</h2><p>Keep a portable copy of your conversations, reports, lessons, notes, and focus sessions.</p></div><span className="tool-heading-mark material-symbols-outlined" aria-hidden="true">inventory_2</span></header>
      <section className="vault-overview" aria-label="Study vault overview"><div className="vault-overview-heading"><div><p className="tool-eyebrow">THE STUDY VAULT</p><h3>Your library, in one file.</h3></div><div className="vault-last-backup"><span className="tool-eyebrow">LAST BACKUP ACTIVITY</span><strong>{lastLibrarySyncAt ? lastLibrarySyncAt.toLocaleString() : 'No backup yet'}</strong></div></div><div className="vault-metrics">{[{label:'Tutor messages',value:totals.messages},{label:'CSV analyses',value:totals.analysisResults},{label:'Video lessons',value:totals.recommendationItems},{label:'Video summaries',value:totals.summaries},{label:'Focus sessions',value:totals.focusSessions}].map((metric,index)=><div key={metric.label}><span className="vault-metric-index">{String(index+1).padStart(2,'0')}</span><strong>{String(metric.value).padStart(2,'0')}</strong><span>{metric.label}</span></div>)}</div></section>
      <div className="sync-actions-grid">
        <section className="sync-action-card sync-export-card"><div className="sync-action-topline"><span className="tool-section-number">01</span><span className="material-symbols-outlined" aria-hidden="true">download</span></div><p className="tool-eyebrow">TAKE YOUR WORK WITH YOU</p><h3>Export a backup</h3><p>Download a complete JSON copy of your Cognito learning data.</p><button type="button" onClick={handleExport} className="swiss-btn-primary">Export library <span className="material-symbols-outlined" aria-hidden="true">arrow_downward</span></button><span className="sync-file-type">COGNITO LIBRARY / JSON</span></section>
        <section className="sync-action-card sync-import-card"><div className="sync-action-topline"><span className="tool-section-number">02</span><span className="material-symbols-outlined" aria-hidden="true">upload_file</span></div><p className="tool-eyebrow">PICK UP WHERE YOU LEFT OFF</p><h3>Restore a backup</h3><p>Choose how the imported file should fit into your current library.</p><div className="sync-mode-select" role="group" aria-label="Import mode"><button type="button" aria-pressed={importMode==='merge'} onClick={()=>setImportMode('merge')} className={importMode==='merge'?'is-selected':''}><span>Merge</span><small>Add to current library</small></button><button type="button" aria-pressed={importMode==='replace'} onClick={()=>setImportMode('replace')} className={importMode==='replace'?'is-selected is-replace':''}><span>Replace</span><small>Overwrite current library</small></button></div><input ref={fileInputRef} type="file" accept="application/json,.json" aria-label="Choose a Cognito library backup file" className="hidden" onChange={(event)=>{const file=event.target.files?.[0];if(file)void handleImportFile(file);}}/><button type="button" onClick={()=>fileInputRef.current?.click()} disabled={syncing} className="swiss-btn sync-import-button">{syncing?<><span className="tool-spinner"/>Importing backup…</>:<>Choose backup file <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></>}</button><span className="sync-file-type">JSON BACKUP / MAX 20 MB</span></section>
      </div>
    </div>
  );
};

export default LibrarySync;
