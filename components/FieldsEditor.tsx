"use client";
import React from 'react';

export type FieldConfig = {
  name: string;
  pattern: string; // regex string
  flags?: string; // e.g. "i", "m", "gi"
};

export function defaultFields38(): FieldConfig[] {
  return Array.from({ length: 38 }).map((_, i) => ({ name: `field${i + 1}`, pattern: "", flags: "i" }));
}

export default function FieldsEditor({ value, onChange }: { value: FieldConfig[]; onChange: (v: FieldConfig[]) => void }) {
  const [jsonText, setJsonText] = React.useState<string>(JSON.stringify(value, null, 2));

  React.useEffect(() => {
    setJsonText(JSON.stringify(value, null, 2));
  }, [value]);

  const handleApply = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed)) throw new Error('Must be an array');
      const normalized = parsed.map((f: any) => ({ name: String(f.name || ''), pattern: String(f.pattern || ''), flags: String(f.flags || 'i') }));
      onChange(normalized);
    } catch (e: any) {
      alert('Invalid JSON: ' + e.message);
    }
  };

  const handleReset = () => {
    const d = defaultFields38();
    onChange(d);
    setJsonText(JSON.stringify(d, null, 2));
  };

  return (
    <div className="section card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>Fields (38) configuration</h3>
        <span className="badge">Regex-based extraction</span>
      </div>
      <p className="help">Provide an array of objects: {`[{ name, pattern, flags }]`}. Leave pattern empty to skip.</p>
      <textarea className="textarea" value={jsonText} onChange={(e) => setJsonText(e.target.value)} />
      <div className="row" style={{ marginTop: 8 }}>
        <button className="button" onClick={handleApply}>Apply</button>
        <button className="button" style={{ background: '#64748b' }} onClick={handleReset}>Reset to 38 defaults</button>
      </div>
    </div>
  );
}
