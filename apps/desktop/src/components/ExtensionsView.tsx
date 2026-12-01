import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Globe, Pin, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { fetchRepoExtensions, generateExtensionFromUrl, useAppStore, type MediaType } from '@unified/core';

export const ExtensionsView: React.FC = () => {
  const {
    settings,
    extensions,
    repos,
    toggleExtension,
    togglePinExtension,
    moveExtensionPriority,
    installExtension,
    addRepo,
    removeRepo,
  } = useAppStore();

  const [filterMode, setFilterMode] = useState<'active' | 'all'>('active');
  const [siteUrl, setSiteUrl] = useState('');
  const [siteType, setSiteType] = useState<MediaType>(settings.activeMode);
  const [siteMsg, setSiteMsg] = useState<string | null>(null);
  const [repoUrl, setRepoUrl] = useState('');
  const [pluginName, setPluginName] = useState('');
  const [pluginType, setPluginType] = useState<MediaType>(settings.activeMode);
  const [pluginCode, setPluginCode] = useState(
    `exports.search = async (q) => [{ id: 'js-' + Date.now(), title: q + ' (JS Plugin)', coverUrl: 'https://placehold.co/400x600/182238/9ecaff?text=JS+Plugin', synopsis: 'Loaded via Phase 2 Unified JS Sandbox', genres: ['Custom'], status: 'Released' }];`,
  );

  const visible = extensions
    .filter((e) => (filterMode === 'all' ? true : e.mediaType === settings.activeMode))
    .sort((a, b) => a.priority - b.priority);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button type="button" className={`pill ${filterMode === 'active' ? 'active' : ''}`} onClick={() => setFilterMode('active')}>
          Current Mode ({settings.activeMode})
        </button>
        <button type="button" className={`pill ${filterMode === 'all' ? 'active' : ''}`} onClick={() => setFilterMode('all')}>
          All Extensions
        </button>
      </div>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16, borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--outline)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Globe size={16} />
          <h3 style={{ fontSize: 15, fontWeight: 700 }}>Add Any Website Automatically (URL → Extension)</h3>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ flex: '1 1 260px' }}
            placeholder="Paste website URL (e.g. https://example-cinema.com)"
            value={siteUrl}
            onChange={(e) => setSiteUrl(e.target.value)}
          />
          <select className="input" style={{ width: 140 }} value={siteType} onChange={(e) => setSiteType(e.target.value as MediaType)}>
            <option value="movie">Movie</option>
            <option value="anime">Anime</option>
            <option value="manga">Manga</option>
          </select>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              try {
                const ext = generateExtensionFromUrl(siteUrl, siteType);
                installExtension(ext);
                setSiteMsg(`Installed "${ext.name}" (${ext.mediaType.toUpperCase()}) automatically.`);
                setSiteUrl('');
              } catch (err) {
                setSiteMsg(err instanceof Error ? err.message : 'Invalid URL.');
              }
            }}
          >
            <Plus size={14} /> Auto-Generate & Install
          </button>
        </div>
        {siteMsg && <div style={{ fontSize: 12, color: 'var(--primary)' }}>{siteMsg}</div>}
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700 }}>Installed Extensions</h3>
        {visible.map((ext) => (
          <div
            key={ext.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: 12,
              background: 'var(--surface)',
              border: '1px solid var(--outline)',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'var(--primary-container)',
                  color: 'var(--on-primary-container)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: 13,
                }}
              >
                {ext.iconText}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  {ext.name}{' '}
                  <span className="pill" style={{ padding: '1px 7px', fontSize: 10, marginLeft: 4 }}>
                    {ext.mediaType.toUpperCase()}
                  </span>
                  <span className="pill" style={{ padding: '1px 7px', fontSize: 10, marginLeft: 4 }}>
                    {ext.runtime}
                  </span>
                </div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>
                  v{ext.version} • {ext.lang} • Priority #{ext.priority}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button type="button" className="btn-secondary" onClick={() => moveExtensionPriority(ext.id, -1)} title="Move up">
                <ArrowUp size={14} />
              </button>
              <button type="button" className="btn-secondary" onClick={() => moveExtensionPriority(ext.id, 1)} title="Move down">
                <ArrowDown size={14} />
              </button>
              <button
                type="button"
                className={`pill ${ext.pinned ? 'active' : ''}`}
                onClick={() => togglePinExtension(ext.id)}
                title="Pin"
              >
                <Pin size={13} />
              </button>
              <button
                type="button"
                className={ext.enabled ? 'btn-primary' : 'btn-secondary'}
                onClick={() => toggleExtension(ext.id)}
              >
                {ext.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        ))}
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16, borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--outline)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Globe size={16} />
          <h3 style={{ fontSize: 15, fontWeight: 700 }}>Add Any Website Automatically (URL → Extension)</h3>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ flex: '1 1 260px' }}
            placeholder="Paste website URL (e.g. https://example-cinema.com)"
            value={siteUrl}
            onChange={(e) => setSiteUrl(e.target.value)}
          />
          <select className="input" style={{ width: 140 }} value={siteType} onChange={(e) => setSiteType(e.target.value as MediaType)}>
            <option value="movie">Movie</option>
            <option value="anime">Anime</option>
            <option value="manga">Manga</option>
          </select>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              try {
                const ext = generateExtensionFromUrl(siteUrl, siteType);
                installExtension(ext);
                setSiteMsg(`Installed "${ext.name}" (${ext.mediaType.toUpperCase()}) automatically.`);
                setSiteUrl('');
              } catch (err) {
                setSiteMsg(err instanceof Error ? err.message : 'Invalid URL.');
              }
            }}
          >
            <Plus size={14} /> Auto-Generate & Install
          </button>
        </div>
        {siteMsg && <div style={{ fontSize: 12, color: 'var(--primary)' }}>{siteMsg}</div>}
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700 }}>Extension Repositories (Mihon + Vega Manifests)</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            className="input"
            placeholder="https://raw.githubusercontent.com/.../manifest.json"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
          />
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              const raw = repoUrl.trim();
              if (!raw) return;
              try {
                const parsed = new URL(raw);
                if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return;
                addRepo({
                  id: `repo-${Date.now()}`,
                  name: parsed.hostname,
                  url: raw,
                  mediaTypes: ['movie', 'anime', 'manga'],
                  enabled: true,
                });
                setRepoUrl('');
              } catch {
                // Ignore invalid URL input
              }
            }}
          >
            <Plus size={14} /> Add Repo
          </button>
        </div>
        {repos.map((r) => (
          <div
            key={r.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 14px',
              borderRadius: 10,
              background: 'var(--surface)',
              border: '1px solid var(--outline)',
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{r.name}</div>
              <div style={{ fontSize: 11, opacity: 0.7 }}>{r.url}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn-secondary"
                title="Sync extensions from repo"
                onClick={async () => {
                  try {
                    const list = await fetchRepoExtensions(r.url);
                    list.forEach((ext) => installExtension(ext));
                    setSiteMsg(`Synced ${list.length} extension(s) from ${r.name}.`);
                  } catch (err) {
                    setSiteMsg(err instanceof Error ? err.message : 'Repo sync failed.');
                  }
                }}
              >
                <RefreshCw size={14} />
              </button>
              <button type="button" className="btn-secondary" onClick={() => removeRepo(r.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16, borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--outline)' }}>
        <h3 style={{ fontSize: 15, fontWeight: 700 }}>Phase 2: Install Sandboxed JS/TS Plugin</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="input" placeholder="Plugin name" value={pluginName} onChange={(e) => setPluginName(e.target.value)} />
          <select className="input" style={{ width: 150 }} value={pluginType} onChange={(e) => setPluginType(e.target.value as MediaType)}>
            <option value="movie">Movie</option>
            <option value="anime">Anime</option>
            <option value="manga">Manga</option>
          </select>
        </div>
        <textarea
          className="input"
          rows={3}
          style={{ fontFamily: 'monospace', fontSize: 12 }}
          value={pluginCode}
          onChange={(e) => setPluginCode(e.target.value)}
        />
        <button
          type="button"
          className="btn-primary"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => {
            if (!pluginName.trim()) return;
            installExtension({
              id: `js-${Date.now()}`,
              name: pluginName.trim(),
              mediaType: pluginType,
              lang: 'EN',
              version: '1.0.0',
              iconText: pluginName.trim().slice(0, 2).toUpperCase(),
              enabled: true,
              pinned: true,
              priority: 1,
              runtime: 'js-sandbox',
              scriptCode: pluginCode,
            });
            setPluginName('');
          }}
        >
          <Plus size={14} /> Install JS Plugin
        </button>
      </section>
    </div>
  );
};
