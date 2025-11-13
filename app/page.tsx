"use client";
import React from 'react';
import FieldsEditor, { defaultFields38, FieldConfig } from '@components/FieldsEditor';

export default function Page() {
  const [fields, setFields] = React.useState<FieldConfig[]>(defaultFields38());
  const [numResults, setNumResults] = React.useState<number>(5);
  const [file, setFile] = React.useState<File | null>(null);
  const [running, setRunning] = React.useState<boolean>(false);
  const [message, setMessage] = React.useState<string>('');

  const handleSubmit = async () => {
    if (!file) { alert('Please choose an Excel file'); return; }
    setRunning(true);
    setMessage('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('provider', 'serpapi');
      fd.append('numResults', String(numResults));
      fd.append('fields', JSON.stringify(fields));

      const resp = await fetch('/api/process', { method: 'POST', body: fd });
      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        throw new Error(data.error || `Request failed: ${resp.status}`);
      }
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'filled.xlsx'; a.click();
      URL.revokeObjectURL(url);
      setMessage('Done. Download should start automatically.');
    } catch (e: any) {
      setMessage(e.message || 'Unknown error');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="container">
      <div className="section">
        <h1 style={{ marginBottom: 8 }}>Agentic Excel Filler</h1>
        <p className="help">Upload an Excel with a <code>query</code> column. Configure 38 fields with regex to extract.
          Use the template if unsure.</p>
        <div className="row" style={{ gap: 8 }}>
          <a className="button" href="/api/template">Download template</a>
          <span className="badge">Search: SerpAPI</span>
        </div>
      </div>

      <div className="card section">
        <label className="label">Excel file (.xlsx)</label>
        <input className="input" type="file" accept=".xlsx" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <div className="row" style={{ marginTop: 12 }}>
          <div style={{ flex: 1 }}>
            <label className="label">Number of search results to scan</label>
            <input className="input" type="number" min={1} max={10} value={numResults}
                   onChange={(e) => setNumResults(parseInt(e.target.value || '5', 10))} />
            <p className="help">More results = slower, but better coverage.</p>
          </div>
        </div>
      </div>

      <FieldsEditor value={fields} onChange={setFields} />

      <div className="section card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <button className="button" onClick={handleSubmit} disabled={running}>Run agent and fill Excel</button>
          {running && <span className="badge">Processing...</span>}
        </div>
        {message && <p className="help" style={{ marginTop: 12 }}>{message}</p>}
      </div>

      <hr />
      <p className="help">Set environment variable <code>SERPAPI_KEY</code> on the server for search.</p>
    </div>
  );
}
