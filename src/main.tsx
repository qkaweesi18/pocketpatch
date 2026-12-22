import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

type ProjectFile = {
  path: string;
  language: string;
  content: string;
};

type ActivityItem = {
  id: number;
  time: string;
  kind: 'read' | 'edit' | 'test' | 'command' | 'agent';
  title: string;
  detail: string;
  status: 'done' | 'running' | 'waiting';
};

type IconName =
  | 'files'
  | 'search'
  | 'branch'
  | 'agent'
  | 'settings'
  | 'chevron'
  | 'folder'
  | 'file'
  | 'close'
  | 'plus'
  | 'play'
  | 'spark'
  | 'terminal'
  | 'panel'
  | 'check'
  | 'x'
  | 'undo'
  | 'send'
  | 'more'
  | 'cloud'
  | 'command'
  | 'copy'
  | 'refresh';

const iconPaths: Record<IconName, React.ReactNode> = {
  files: <><path d="M4 4.5h10v13H4z" /><path d="M7 2.5h9v13" /><path d="M7 8h4M7 11h4M7 14h2" /></>,
  search: <><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4 4" /></>,
  branch: <><path d="M6 3v11a3 3 0 0 0 3 3h1" /><path d="M6 7h7a3 3 0 0 1 3 3v7" /><circle cx="6" cy="3" r="2" /><circle cx="16" cy="17" r="2" /><circle cx="6" cy="7" r="2" /></>,
  agent: <><path d="M8 4h8a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z" /><path d="M10 8h.01M14 8h.01M9 12h6M11 4V2M15 4V2M2 10h3M19 10h3" /></>,
  settings: <><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /><circle cx="12" cy="12" r="4" /></>,
  chevron: <path d="m9 6 6 6-6 6" />,
  folder: <path d="M3 6.5h6l1.5 1.8H21v9.2H3z" />,
  file: <><path d="M6 2.5h8l4 4v15H6z" /><path d="M14 2.5v4h4" /></>,
  close: <><path d="m8 8 8 8M16 8l-8 8" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  play: <path d="m9 6 9 6-9 6z" />,
  spark: <><path d="m12 3 1.4 5.6L19 10l-5.6 1.4L12 17l-1.4-5.6L5 10l5.6-1.4z" /><path d="m19 16 .6 2.4L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.6z" /></>,
  terminal: <><path d="m4 6 6 6-6 6" /><path d="M12 18h8" /></>,
  panel: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M15 4v16" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  x: <><path d="m7 7 10 10M17 7 7 17" /></>,
  undo: <><path d="M9 7 4 12l5 5" /><path d="M4 12h10a6 6 0 0 1 6 6" /></>,
  send: <><path d="m4 4 17 8-17 8 3-8z" /><path d="M7 12h14" /></>,
  more: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
  cloud: <><path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.5 4.5 0 0 0 7 18Z" /></>,
  command: <><path d="M8 9a3 3 0 1 1-3-3 3 3 0 0 1 3 3v6a3 3 0 1 0 3 3H9a3 3 0 1 1 3-3V9a3 3 0 1 0-3-3h6a3 3 0 1 1 3 3v6a3 3 0 1 0-3 3 3 3 0 1-3-3V9a3 3 0 1 1 3-3" /></>,
  copy: <><rect x="8" y="8" width="11" height="11" rx="1" /><path d="M16 8V5H5v11h3" /></>,
  refresh: <><path d="M20 11a8 8 0 1 0 1 4" /><path d="M20 5v6h-6" /></>,
};

function Icon({ name, size = 16, strokeWidth = 1.7 }: { name: IconName; size?: number; strokeWidth?: number }) {
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name]}</svg>;
}

const seedFiles: ProjectFile[] = [
  {
    path: 'src/App.tsx',
    language: 'TSX',
    content: `import { useState } from 'react';\n\nexport function App() {\n  const [ready, setReady] = useState(false);\n\n  return (\n    <main className="workspace">\n      <header className="workspace__header">\n        <span className="eyebrow">POCKETPATCH / WORKSPACE</span>\n        <h1>Build with context, not friction.</h1>\n        <button onClick={() => setReady(true)}>\n          {ready ? 'Workspace ready' : 'Open workspace'}\n        </button>\n      </header>\n    </main>\n  );\n}`,
  },
  {
    path: 'src/agent/provider.ts',
    language: 'TS',
    content: `export type ModelProvider = {\n  id: string;\n  label: string;\n  mode: 'local' | 'remote';\n  complete(prompt: string): Promise<string>;\n};\n\n// Future adapter: point this at a local llama.cpp server.\nexport const localLlamaProvider: ModelProvider = {\n  id: 'llama.cpp',\n  label: 'Local GGUF model',\n  mode: 'local',\n  async complete(prompt) {\n    throw new Error('Provider not connected yet');\n  },\n};`,
  },
  {
    path: 'src/styles/tokens.css',
    language: 'CSS',
    content: `:root {\n  --ink: #0d1117;\n  --panel: #11161d;\n  --amber: #d6a84f;\n  --cyan: #74c3c9;\n  --muted: #78818d;\n}`,
  },
  {
    path: 'README.md',
    language: 'MD',
    content: `# PocketPatch\n\nA persistent, inspectable coding console for building with an agent from anywhere.\n\n## Current milestone\n\nThe interface is local-first. The editor, file manager, activity timeline, diff review, and approval loop are ready for the next model integration step.\n\n## Next adapter\n\nConnect a local llama.cpp server or native Android bridge through the provider contract in src/agent/provider.ts.`,
  },
  {
    path: 'package.json',
    language: 'JSON',
    content: `{\n  "name": "pocketpatch-workspace",\n  "private": true,\n  "scripts": {\n    "dev": "vite --host 0.0.0.0",\n    "build": "tsc -b && vite build"\n  }\n}`,
  },
];

const initialActivity: ActivityItem[] = [
  { id: 1, time: '19:38:42', kind: 'read', title: 'Workspace loaded', detail: '5 files restored from browser storage', status: 'done' },
  { id: 2, time: '19:38:47', kind: 'agent', title: 'Provider boundary checked', detail: 'llama.cpp adapter is ready for connection', status: 'waiting' },
  { id: 3, time: '19:39:02', kind: 'test', title: 'Interface smoke check', detail: 'Explorer, tabs, editor, and panels online', status: 'done' },
];

function formatNow() {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date());
}

function App() {
  const [files, setFiles] = useState<ProjectFile[]>(() => {
    try {
      const stored = localStorage.getItem('pocketpatch-files');
      return stored ? JSON.parse(stored) : seedFiles;
    } catch {
      return seedFiles;
    }
  });
  const [openTabs, setOpenTabs] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('pocketpatch-tabs');
      return stored ? JSON.parse(stored) : ['src/App.tsx', 'src/agent/provider.ts'];
    } catch {
      return ['src/App.tsx', 'src/agent/provider.ts'];
    }
  });
  const [activePath, setActivePath] = useState('src/App.tsx');
  const [activeRail, setActiveRail] = useState<'files' | 'search' | 'branch' | 'agent'>('files');
  const [rightPanel, setRightPanel] = useState<'agent' | 'activity' | 'diff'>('agent');
  const [search, setSearch] = useState('');
  const [task, setTask] = useState('Review this workspace and propose a small quality improvement');
  const [agentRunning, setAgentRunning] = useState(false);
  const [agentStatus, setAgentStatus] = useState<'READY' | 'PLANNING' | 'AWAITING APPROVAL' | 'COMPLETE'>('READY');
  const [activity, setActivity] = useState<ActivityItem[]>(initialActivity);
  const [pendingDiff, setPendingDiff] = useState<{ path: string; before: string; after: string } | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<{ path: string; content: string } | null>(null);
  const [terminalOpen, setTerminalOpen] = useState(true);
  const [terminalLines, setTerminalLines] = useState<string[]>(['$ pocketpatch status', 'workspace: ready', 'provider: local adapter available / not connected']);
  const [commandPalette, setCommandPalette] = useState(false);
  const [toast, setToast] = useState('');
  const editorRef = useRef<HTMLTextAreaElement>(null);

  const activeFile = files.find((file) => file.path === activePath) ?? files[0];
  const groupedFiles = useMemo(() => {
    const folders = new Map<string, ProjectFile[]>();
    const root: ProjectFile[] = [];
    files.forEach((file) => {
      const parts = file.path.split('/');
      if (parts.length === 1) root.push(file);
      else {
        const folder = parts[0];
        folders.set(folder, [...(folders.get(folder) ?? []), file]);
      }
    });
    return { folders, root };
  }, [files]);
  const filteredFiles = files.filter((file) => file.path.toLowerCase().includes(search.toLowerCase()));

  useEffect(() => {
    localStorage.setItem('pocketpatch-files', JSON.stringify(files));
    localStorage.setItem('pocketpatch-tabs', JSON.stringify(openTabs));
  }, [files, openTabs]);

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandPalette((open) => !open);
      }
      if (event.key === 'Escape') setCommandPalette(false);
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  }

  function openFile(path: string) {
    setActivePath(path);
    setOpenTabs((tabs) => tabs.includes(path) ? tabs : [...tabs, path]);
  }

  function closeTab(path: string) {
    setOpenTabs((tabs) => {
      const next = tabs.filter((tab) => tab !== path);
      if (path === activePath && next.length) setActivePath(next[next.length - 1]);
      return next;
    });
  }

  function updateActiveFile(content: string) {
    setFiles((current) => current.map((file) => file.path === activePath ? { ...file, content } : file));
  }

  function createFile() {
    const path = `src/untitled-${files.length + 1}.ts`;
    setFiles((current) => [...current, { path, language: 'TS', content: '// New PocketPatch file\n' }]);
    openFile(path);
    notify(`Created ${path}`);
  }

  function resetWorkspace() {
    setFiles(seedFiles);
    setOpenTabs(['src/App.tsx', 'src/agent/provider.ts']);
    setActivePath('src/App.tsx');
    setPendingDiff(null);
    setAgentStatus('READY');
    localStorage.removeItem('pocketpatch-files');
    localStorage.removeItem('pocketpatch-tabs');
    notify('Workspace reset to starter files');
  }

  function addActivity(item: Omit<ActivityItem, 'id' | 'time'>) {
    setActivity((current) => [{ ...item, id: Date.now(), time: formatNow() }, ...current].slice(0, 8));
  }

  function runAgent() {
    if (agentRunning || !task.trim()) return;
    setAgentRunning(true);
    setAgentStatus('PLANNING');
    setRightPanel('activity');
    addActivity({ kind: 'agent', title: 'Agent planning started', detail: task.trim(), status: 'running' });
    setTerminalLines((lines) => [...lines, `$ agent plan --workspace`, `> ${task.trim()}`, '... inspecting project graph']);
    window.setTimeout(() => {
      const target = files.find((file) => file.path === 'README.md') ?? files[0];
      const after = `${target.content}\n\n> Agent note\n> Keep proposed changes reviewable and reversible.`;
      setPendingDiff({ path: target.path, before: target.content, after });
      setAgentRunning(false);
      setAgentStatus('AWAITING APPROVAL');
      setRightPanel('diff');
      addActivity({ kind: 'edit', title: 'Proposal ready for review', detail: `1 suggested patch in ${target.path}`, status: 'waiting' });
      setTerminalLines((lines) => [...lines, `proposal: ${target.path}`, 'status: awaiting approval']);
    }, 850);
  }

  function approveDiff() {
    if (!pendingDiff) return;
    setUndoSnapshot({ path: pendingDiff.path, content: pendingDiff.before });
    setFiles((current) => current.map((file) => file.path === pendingDiff.path ? { ...file, content: pendingDiff.after } : file));
    setAgentStatus('COMPLETE');
    addActivity({ kind: 'edit', title: 'Patch applied', detail: pendingDiff.path, status: 'done' });
    setTerminalLines((lines) => [...lines, `applied: ${pendingDiff.path}`, 'status: complete']);
    setPendingDiff(null);
    notify('Patch applied — undo is available');
  }

  function rejectDiff() {
    if (!pendingDiff) return;
    addActivity({ kind: 'edit', title: 'Patch rejected', detail: pendingDiff.path, status: 'done' });
    setPendingDiff(null);
    setAgentStatus('READY');
    notify('Proposal rejected without changing files');
  }

  function undoLastChange() {
    if (!undoSnapshot) return;
    setFiles((current) => current.map((file) => file.path === undoSnapshot.path ? { ...file, content: undoSnapshot.content } : file));
    setUndoSnapshot(null);
    setAgentStatus('READY');
    addActivity({ kind: 'edit', title: 'Last patch undone', detail: undoSnapshot.path, status: 'done' });
    notify('Last patch undone');
  }

  function runTerminalCommand() {
    setTerminalLines((lines) => [...lines, '$ npm run check', '✓ editor surface compiled', '✓ workspace state serializable']);
    addActivity({ kind: 'test', title: 'Workspace check passed', detail: 'editor surface + local persistence', status: 'done' });
    notify('Workspace check passed');
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <div className="brand-mark"><span>PP</span><i /></div>
          <div><strong>POCKETPATCH</strong><small>AGENT WORKSPACE</small></div>
        </div>
        <div className="topbar-center"><span className="status-dot online" /> <span>LOCAL WORKSPACE</span><span className="slash">/</span><span className="muted">main</span><span className="branch-pill"><Icon name="branch" size={13} /> clean</span></div>
        <div className="topbar-actions"><button className="icon-button" title="Command palette" onClick={() => setCommandPalette(true)}><Icon name="command" size={16} /></button><button className="icon-button"><Icon name="cloud" size={16} /></button><span className="topbar-divider" /><button className="avatar">FK</button></div>
      </header>

      <div className="workspace-grid">
        <nav className="activity-rail" aria-label="Workspace navigation">
          <button className={`rail-button ${activeRail === 'files' ? 'selected' : ''}`} onClick={() => setActiveRail('files')} title="Explorer"><Icon name="files" size={20} /><span>01</span></button>
          <button className={`rail-button ${activeRail === 'search' ? 'selected' : ''}`} onClick={() => setActiveRail('search')} title="Search"><Icon name="search" size={20} /><span>02</span></button>
          <button className={`rail-button ${activeRail === 'branch' ? 'selected' : ''}`} onClick={() => setActiveRail('branch')} title="Source control"><Icon name="branch" size={20} /><span>03</span><b>1</b></button>
          <button className={`rail-button ${activeRail === 'agent' ? 'selected' : ''}`} onClick={() => { setActiveRail('agent'); setRightPanel('agent'); }} title="Agent"><Icon name="agent" size={20} /><span>04</span><b className="amber-badge">AI</b></button>
          <div className="rail-spacer" />
          <button className="rail-button" title="Settings"><Icon name="settings" size={19} /></button>
        </nav>

        <aside className="explorer-panel">
          <div className="panel-heading"><div><span className="micro-label">PROJECT</span><h2>pocketpatch</h2></div><button className="icon-button small" onClick={createFile} title="New file"><Icon name="plus" size={15} /></button></div>
          <div className="explorer-toolbar"><div className="search-box"><Icon name="search" size={14} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filter files" /><kbd>⌘P</kbd></div></div>
          <div className="tree-scroll">
            {search ? <div className="search-results"><span className="tree-caption">MATCHES / {filteredFiles.length}</span>{filteredFiles.map((file) => <FileRow key={file.path} file={file} active={activePath === file.path} onClick={() => openFile(file.path)} />)}</div> : <>
              <div className="tree-root"><Icon name="chevron" size={13} /><Icon name="folder" size={15} /><span>POCKETPATCH</span></div>
              {[...groupedFiles.folders.entries()].map(([folder, folderFiles]) => <div className="folder-group" key={folder}><div className="tree-folder"><Icon name="chevron" size={13} /><Icon name="folder" size={15} /><span>{folder}</span><em>{folderFiles.length}</em></div>{folderFiles.map((file) => <FileRow key={file.path} file={file} active={activePath === file.path} onClick={() => openFile(file.path)} />)}</div>)}
              <div className="root-files">{groupedFiles.root.map((file) => <FileRow key={file.path} file={file} active={activePath === file.path} onClick={() => openFile(file.path)} />)}</div>
            </>}
          </div>
          <div className="explorer-footer"><span className="status-dot online" /> <span>Browser persistence active</span><button onClick={resetWorkspace}><Icon name="refresh" size={13} /></button></div>
        </aside>

        <main className="editor-area">
          <div className="tabs-bar">{openTabs.map((tab) => { const file = files.find((item) => item.path === tab); return <button key={tab} className={`editor-tab ${activePath === tab ? 'active' : ''}`} onClick={() => setActivePath(tab)}><span className={`file-dot ${file?.language.toLowerCase()}`} />{tab.split('/').pop()}<span className="tab-close" onClick={(event) => { event.stopPropagation(); closeTab(tab); }}><Icon name="close" size={13} /></span></button>; })}<button className="new-tab" onClick={createFile}><Icon name="plus" size={15} /></button><div className="tabs-spacer" /><button className="editor-action" title="Toggle terminal" onClick={() => setTerminalOpen((open) => !open)}><Icon name="terminal" size={16} /></button><button className="editor-action" title="Split panel"><Icon name="panel" size={16} /></button></div>
          <div className="editor-meta"><div><span className="crumb muted">pocketpatch</span><span className="crumb-sep">/</span><span className="crumb">{activeFile?.path ?? 'No file'}</span></div><div className="editor-meta-right"><span className="saved-state"><span className="status-dot online" /> All changes saved</span><span className="language-pill">{activeFile?.language ?? 'TXT'}</span><button className="icon-button tiny"><Icon name="more" size={16} /></button></div></div>
          <div className="code-editor-wrap"><div className="line-numbers">{(activeFile?.content ?? '').split('\n').map((_, index) => <span key={index}>{String(index + 1).padStart(2, '0')}</span>)}</div><textarea ref={editorRef} className="code-editor" spellCheck={false} value={activeFile?.content ?? ''} onChange={(event) => updateActiveFile(event.target.value)} aria-label="Code editor" /></div>
          {terminalOpen && <section className="terminal-panel"><div className="terminal-heading"><div className="terminal-tabs"><button className="active">TERMINAL</button><button>OUTPUT</button><button>PROBLEMS <span className="count">0</span></button></div><div className="terminal-actions"><button onClick={runTerminalCommand}><Icon name="play" size={13} /> RUN CHECK</button><button><Icon name="more" size={14} /></button></div></div><div className="terminal-body">{terminalLines.map((line, index) => <div key={`${line}-${index}`} className={line.startsWith('✓') ? 'success-line' : line.startsWith('$') ? 'command-line' : ''}><span className="terminal-gutter">{String(index + 1).padStart(2, '0')}</span>{line}</div>)}<span className="terminal-cursor">▊</span></div></section>}
          <footer className="statusbar"><span><span className="status-dot online" /> 0 errors</span><span>UTF-8</span><span>LF</span><span>TypeScript React</span><span className="statusbar-spacer" /><span>Ln {Math.max(1, (activeFile?.content ?? '').split('\n').length)}, Col 1</span><span className="status-branch"><Icon name="branch" size={12} /> main*</span></footer>
        </main>

        <aside className="agent-panel">
          <div className="agent-heading"><div><span className="micro-label">CONTROL ROOM</span><h2>Agent workspace</h2></div><span className={`agent-status ${agentStatus.toLowerCase().replace(' ', '-')}`}><i />{agentStatus}</span></div>
          <div className="right-tabs"><button className={rightPanel === 'agent' ? 'active' : ''} onClick={() => setRightPanel('agent')}><Icon name="spark" size={14} /> Agent</button><button className={rightPanel === 'activity' ? 'active' : ''} onClick={() => setRightPanel('activity')}><Icon name="branch" size={14} /> Activity <span>3</span></button><button className={rightPanel === 'diff' ? 'active' : ''} onClick={() => setRightPanel('diff')}><Icon name="copy" size={14} /> Diff {pendingDiff && <span className="amber-count">1</span>}</button></div>
          {rightPanel === 'agent' && <div className="agent-content"><div className="model-card"><div className="model-icon"><Icon name="agent" size={17} /></div><div><span className="micro-label">MODEL PROVIDER</span><strong>llama.cpp bridge</strong><small>Local endpoint not connected</small></div><span className="provider-dot" /></div><div className="agent-intro"><span className="step-index">01</span><div><strong>Describe the work</strong><p>Run a local-first task now. Proposed file edits pause for your review.</p></div></div><div className="task-composer"><textarea value={task} onChange={(event) => setTask(event.target.value)} aria-label="Agent task" /><div className="composer-footer"><span><Icon name="files" size={13} /> workspace context · {files.length} files</span><button className="send-button" onClick={runAgent} disabled={agentRunning}><Icon name={agentRunning ? 'refresh' : 'send'} size={14} /> {agentRunning ? 'PLANNING' : 'RUN AGENT'}</button></div></div><div className="agent-note"><Icon name="cloud" size={15} /><div><strong>Local model slot is ready</strong><p>Attach a llama.cpp server later through the provider contract. No API key needed for the local path.</p></div></div><div className="quick-actions"><button onClick={() => setTask('Find the highest-value cleanup in this workspace')}><span>⌁</span> Find cleanup</button><button onClick={() => setTask('Explain how this workspace is structured')}><span>?</span> Explain project</button></div></div>}
          {rightPanel === 'activity' && <ActivityPanel activity={activity} />}
          {rightPanel === 'diff' && <DiffPanel pendingDiff={pendingDiff} onApprove={approveDiff} onReject={rejectDiff} onUndo={undoLastChange} undoAvailable={Boolean(undoSnapshot)} />}
        </aside>
      </div>

      {commandPalette && <div className="palette-backdrop" onClick={() => setCommandPalette(false)}><div className="command-palette" onClick={(event) => event.stopPropagation()}><div className="palette-input"><Icon name="command" size={16} /><input autoFocus placeholder="Type a command…" /><kbd>ESC</kbd></div><div className="palette-section"><span>RECENT ACTIONS</span><button onClick={() => { setRightPanel('agent'); setCommandPalette(false); }}><Icon name="spark" size={15} /> Run agent task <kbd>↵</kbd></button><button onClick={() => { createFile(); setCommandPalette(false); }}><Icon name="plus" size={15} /> Create new file <kbd>⌘N</kbd></button><button onClick={() => { runTerminalCommand(); setCommandPalette(false); }}><Icon name="terminal" size={15} /> Run workspace check</button></div></div></div>}
      {toast && <div className="toast"><Icon name="check" size={15} />{toast}</div>}
    </div>
  );
}

function FileRow({ file, active, onClick }: { file: ProjectFile; active: boolean; onClick: () => void }) {
  return <button className={`file-row ${active ? 'active' : ''}`} onClick={onClick}><Icon name="file" size={14} /><span>{file.path.split('/').pop()}</span><em>{file.language.toLowerCase()}</em></button>;
}

function ActivityPanel({ activity }: { activity: ActivityItem[] }) {
  return <div className="activity-panel"><div className="activity-summary"><span><b>{activity.length}</b> events captured</span><button><Icon name="refresh" size={13} /> refresh</button></div><div className="activity-list">{activity.map((item) => <div className={`activity-item ${item.status}`} key={item.id}><div className={`activity-icon ${item.kind}`}><Icon name={item.kind === 'read' ? 'files' : item.kind === 'edit' ? 'copy' : item.kind === 'test' ? 'check' : item.kind === 'command' ? 'terminal' : 'spark'} size={14} /></div><div className="activity-copy"><div><strong>{item.title}</strong><time>{item.time}</time></div><p>{item.detail}</p><span className="activity-tag">{item.status}</span></div></div>)}</div></div>;
}

function DiffPanel({ pendingDiff, onApprove, onReject, onUndo, undoAvailable }: { pendingDiff: { path: string; before: string; after: string } | null; onApprove: () => void; onReject: () => void; onUndo: () => void; undoAvailable: boolean }) {
  if (!pendingDiff && !undoAvailable) return <div className="empty-panel"><div className="empty-icon"><Icon name="copy" size={22} /></div><h3>No pending patch</h3><p>Agent proposals will appear here before they change workspace files.</p></div>;
  return <div className="diff-panel">{pendingDiff ? <><div className="diff-summary"><span className="diff-file"><Icon name="file" size={15} /> {pendingDiff.path}</span><span className="diff-count">+2 lines</span></div><div className="diff-explanation"><span className="step-index">02</span><div><strong>Review proposed patch</strong><p>The agent wants to append a small handoff note. Nothing is applied until you approve it.</p></div></div><div className="diff-code"><div className="diff-line context"><span>+</span><code> </code></div><div className="diff-line add"><span>+</span><code>&gt; Agent note</code></div><div className="diff-line add"><span>+</span><code>&gt; Keep proposed changes reviewable and reversible.</code></div></div><div className="approval-actions"><button className="approve" onClick={onApprove}><Icon name="check" size={14} /> APPROVE PATCH</button><button className="reject" onClick={onReject}><Icon name="x" size={14} /> REJECT</button></div></> : <div className="undo-card"><div className="diff-explanation"><span className="step-index">03</span><div><strong>Patch applied</strong><p>Your last approved change can still be rolled back.</p></div></div><button className="undo-button" onClick={onUndo}><Icon name="undo" size={14} /> UNDO LAST CHANGE</button></div>}</div>;
}

createRoot(document.getElementById('root')!).render(<App />);
