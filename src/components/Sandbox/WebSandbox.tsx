/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Making the digital world a better place 🌐
 */

import { defineStudioThemes, studioTheme } from '@/studio/monacoTheme';
import { useState, useEffect, useRef, useCallback, useEffectEvent } from 'react';
import { Link } from 'react-router-dom';
import Editor, { type OnMount } from '@monaco-editor/react';
import { useThemeStore } from '@/stores/themeStore';
import { useWalletStore } from '@/stores/walletStore';
import ShareModal from './ShareModal';
import WalletConnect from '@/components/WalletConnect';
import TemplatesPanel from './TemplatesPanel';
import {
  Play,
  Download,
  Share2,
  Settings,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  PanelBottomClose,
  PanelBottomOpen,
  Plus,
  X,
  FileCode,
  FileJson,
  FileType,
  File,
  Smartphone,
  Tablet,
  Monitor,
  Code2,
  Terminal,
  Zap,
  Trash2,
  Sparkles,
  Braces,
  Layout,
  SplitSquareHorizontal,
  GripVertical,
  AlertTriangle,
  AlertCircle,
  Info,
  XCircle,
  CheckCircle,
  ArrowLeft,
  WifiOff
} from 'lucide-react';
import { cn } from '@/utils/helpers';
import type { MonacoEditor } from '@/types/monaco';

// =============================================================================
// TYPES
// =============================================================================

interface SandboxFile {
  id: string;
  name: string;
  language: string;
  content: string;
  isEntry?: boolean;
}

interface ConsoleMessage {
  id: string;
  type: 'log' | 'warn' | 'error' | 'info' | 'clear';
  content: string;
  timestamp: Date;
  count?: number;
}

interface DevicePreset {
  name: string;
  width: number;
  height: number;
  icon: React.ReactNode;
}

interface EditorSettings {
  theme: string;
  fontSize: number;
  tabSize: number;
  wordWrap: 'on' | 'off';
  minimap: boolean;
  lineNumbers: 'on' | 'off';
  formatOnSave: boolean;
  vimMode: boolean;
  autoSave: boolean;
  ligatures: boolean;
}

interface SandboxProps {
  initialFiles?: SandboxFile[];
  title?: string;
  description?: string;
  readOnly?: boolean;
  showHeader?: boolean;
  defaultLayout?: 'horizontal' | 'vertical' | 'preview-only' | 'editor-only';
}

// =============================================================================
// CONSTANTS
// =============================================================================

const DEVICE_PRESETS: DevicePreset[] = [
  { name: 'Desktop', width: 1280, height: 800, icon: <Monitor className="w-4 h-4" /> },
  { name: 'Tablet', width: 768, height: 1024, icon: <Tablet className="w-4 h-4" /> },
  { name: 'Mobile', width: 375, height: 667, icon: <Smartphone className="w-4 h-4" /> },
];

const EDITOR_THEMES = [
  { id: 'studio-dark', name: 'Dark' },
  { id: 'studio-light', name: 'Light' },
  { id: 'hc-black', name: 'High Contrast' },
];

const FILE_ICONS: Record<string, React.ReactNode> = {
  html: <FileCode className="w-4 h-4 text-s-warn" />,
  css: <FileType className="w-4 h-4 text-s-accent" />,
  js: <Braces className="w-4 h-4 text-s-warn" />,
  javascript: <Braces className="w-4 h-4 text-s-warn" />,
  ts: <Braces className="w-4 h-4 text-s-accent" />,
  typescript: <Braces className="w-4 h-4 text-s-accent" />,
  json: <FileJson className="w-4 h-4 text-s-ok" />,
  sol: <Code2 className="w-4 h-4 text-s-accent" />,
  solidity: <Code2 className="w-4 h-4 text-s-accent" />,
  md: <FileType className="w-4 h-4 text-s-muted" />,
  default: <File className="w-4 h-4 text-s-faint" />,
};

const DEFAULT_FILES: SandboxFile[] = [
  {
    id: 'html',
    name: 'index.html',
    language: 'html',
    isEntry: true,
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DeFi Dashboard - Live Analytics</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div id="app">
    <!-- Header -->
    <header class="header">
      <div class="logo">
        <span class="logo-icon">📊</span>
        <span class="logo-text">DeFi Dashboard</span>
      </div>
      <div class="header-stats">
        <div class="stat">
          <span class="stat-label">Total TVL</span>
          <span class="stat-value" id="total-tvl">Loading...</span>
        </div>
      </div>
    </header>

    <!-- Main Dashboard Grid -->
    <main class="dashboard">
      <!-- Top Protocols -->
      <section class="card">
        <div class="card-header">
          <h2>🏦 Top DeFi Protocols</h2>
          <span class="badge">Live</span>
        </div>
        <div class="card-content" id="protocols-list">
          <div class="skeleton"></div>
          <div class="skeleton"></div>
          <div class="skeleton"></div>
        </div>
      </section>

      <!-- Top Yields -->
      <section class="card">
        <div class="card-header">
          <h2>📈 Top Yield Opportunities</h2>
          <span class="badge badge-green">APY</span>
        </div>
        <div class="card-content" id="yields-list">
          <div class="skeleton"></div>
          <div class="skeleton"></div>
          <div class="skeleton"></div>
        </div>
      </section>

      <!-- Top Chains -->
      <section class="card">
        <div class="card-header">
          <h2>⛓️ Top Chains by TVL</h2>
          <span class="badge badge-purple">Networks</span>
        </div>
        <div class="card-content" id="chains-list">
          <div class="skeleton"></div>
          <div class="skeleton"></div>
          <div class="skeleton"></div>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="footer">
      <p>Data from <a href="https://defillama.com" target="_blank">DeFiLlama API</a> • Built with ❤️</p>
    </footer>
  </div>
  <script src="app.js"></script>
</body>
</html>`
  },
  {
    id: 'css',
    name: 'styles.css',
    language: 'css',
    content: `/* DeFi Dashboard Styles */
*, *::before, *::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --bg-primary: #0f0f1a;
  --bg-secondary: #1a1a2e;
  --bg-card: #16213e;
  --text-primary: #ffffff;
  --text-secondary: #a0a0b0;
  --accent: #6366f1;
  --green: #10b981;
  --red: #ef4444;
  --purple: #8b5cf6;
  --border: #2a2a4a;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  min-height: 100vh;
  line-height: 1.5;
}

#app {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* Header */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: var(--bg-secondary);
  border-radius: 16px;
  margin-bottom: 24px;
  border: 1px solid var(--border);
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon { font-size: 28px; }

.logo-text {
  font-size: 1.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.header-stats { display: flex; gap: 24px; }

.stat {
  text-align: right;
}

.stat-label {
  display: block;
  font-size: 0.75rem;
  color: var(--text-secondary);
  text-transform: uppercase;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--green);
}

/* Dashboard Grid */
.dashboard {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

/* Cards */
.card {
  background: var(--bg-card);
  border-radius: 16px;
  border: 1px solid var(--border);
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
}

.card-header h2 {
  font-size: 1rem;
  font-weight: 600;
}

.badge {
  font-size: 0.7rem;
  padding: 4px 10px;
  border-radius: 20px;
  background: var(--accent);
  color: white;
  font-weight: 600;
  animation: pulse 2s infinite;
}

.badge-green { background: var(--green); }
.badge-purple { background: var(--purple); }

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.card-content {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Protocol/Yield/Chain Items */
.item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255,255,255,0.03);
  border-radius: 10px;
  transition: all 0.2s;
}

.item:hover {
  background: rgba(255,255,255,0.06);
  transform: translateX(4px);
}

.item-rank {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-secondary);
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.item-logo {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--bg-secondary);
}

.item-info { flex: 1; min-width: 0; }

.item-name {
  font-weight: 600;
  font-size: 0.9rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-category {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.item-value {
  text-align: right;
}

.item-tvl {
  font-weight: 600;
  font-size: 0.9rem;
}

.item-change {
  font-size: 0.75rem;
}

.item-change.positive { color: var(--green); }
.item-change.negative { color: var(--red); }

.item-apy {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--green);
}

/* Loading Skeleton */
.skeleton {
  height: 56px;
  background: linear-gradient(90deg, var(--bg-secondary) 25%, rgba(255,255,255,0.05) 50%, var(--bg-secondary) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 10px;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Footer */
.footer {
  text-align: center;
  padding: 20px;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.footer a {
  color: var(--accent);
  text-decoration: none;
}

.footer a:hover { text-decoration: underline; }

/* Error State */
.error {
  text-align: center;
  padding: 24px;
  color: var(--red);
}

/* Responsive */
@media (max-width: 640px) {
  .header { flex-direction: column; gap: 16px; }
  .dashboard { grid-template-columns: 1fr; }
}`
  },
  {
    id: 'js',
    name: 'app.js',
    language: 'javascript',
    content: `/**
 * ════════════════════════════════════════════════════════════════════════════
 * 🚀 DeFi Dashboard - Live Analytics with DeFiLlama API
 * ════════════════════════════════════════════════════════════════════════════
 * 
 * Welcome! This code teaches you how to:
 * 
 * 1. 📡 FETCH DATA - Make API calls to get real-time DeFi data
 * 2. 🔄 ASYNC/AWAIT - Handle asynchronous operations properly
 * 3. 📊 DATA PROCESSING - Sort, filter, and transform API responses
 * 4. 🎨 DOM MANIPULATION - Dynamically update the page with data
 * 5. ⚡ PERFORMANCE - Use Promise.all for parallel requests
 * 
 * API Documentation: https://defillama.com/docs/api
 * 
 * Try modifying:
 * - Change 'slice(0, 5)' to show more/fewer items
 * - Add new filters (e.g., only show Ethereum protocols)
 * - Create new render functions for different layouts
 */

// ════════════════════════════════════════════════════════════════════════════
// 📡 API ENDPOINTS
// ════════════════════════════════════════════════════════════════════════════
// DeFiLlama provides FREE APIs with no authentication required!
// These endpoints return JSON data about DeFi protocols, yields, and chains.

const API = {
  // Returns array of 500+ protocols with TVL, category, logo, etc.
  protocols: 'https://api.llama.fi/protocols',
  
  // Returns yield farming pools with APY, TVL, risk info
  yields: 'https://yields.llama.fi/pools',
  
  // Returns blockchain TVL data (Ethereum, Arbitrum, etc.)
  chains: 'https://api.llama.fi/v2/chains'
};

// ════════════════════════════════════════════════════════════════════════════
// 🛠️ UTILITY FUNCTIONS
// ════════════════════════════════════════════════════════════════════════════
// Helper functions make code reusable and easier to read.

/**
 * Format large numbers into human-readable format
 * Example: 1500000000 → "$1.50B"
 * 
 * @param {number} tvl - The TVL value in USD
 * @returns {string} Formatted string like "$1.50B"
 */
function formatTVL(tvl) {
  if (!tvl) return 'N/A';
  if (tvl >= 1e9) return '$' + (tvl / 1e9).toFixed(2) + 'B';  // Billions
  if (tvl >= 1e6) return '$' + (tvl / 1e6).toFixed(2) + 'M';  // Millions
  if (tvl >= 1e3) return '$' + (tvl / 1e3).toFixed(2) + 'K';  // Thousands
  return '$' + tvl.toFixed(2);
}

/**
 * Format percentage change with + or - sign
 * Example: 5.5 → "+5.50%", -2.3 → "-2.30%"
 */
function formatChange(change) {
  if (!change) return '+0.00%';
  const sign = change >= 0 ? '+' : '';
  return sign + change.toFixed(2) + '%';
}

// ════════════════════════════════════════════════════════════════════════════
// 🎨 RENDER FUNCTIONS
// ════════════════════════════════════════════════════════════════════════════
// These functions convert data objects into HTML strings.
// Using template literals (\\\`...\\\`) allows embedding variables with \\\${...}

/**
 * Create HTML for a single protocol card
 * 
 * @param {Object} protocol - Protocol data from API
 * @param {number} rank - Display rank (1, 2, 3...)
 * @returns {string} HTML string for the protocol item
 */
function renderProtocol(protocol, rank) {
  // Determine if 24h change is positive or negative for styling
  const changeClass = (protocol.change_1d || 0) >= 0 ? 'positive' : 'negative';
  
  // Template literal creates the HTML structure
  // The onerror handler hides broken images gracefully
  return \\\`
    <div class="item">
      <span class="item-rank">\\\${rank}</span>
      <img class="item-logo" src="\\\${protocol.logo || ''}" alt="\\\${protocol.name}" onerror="this.style.display='none'">
      <div class="item-info">
        <div class="item-name">\\\${protocol.name}</div>
        <div class="item-category">\\\${protocol.category || 'DeFi'}</div>
      </div>
      <div class="item-value">
        <div class="item-tvl">\\\${formatTVL(protocol.tvl)}</div>
        <div class="item-change \\\${changeClass}">\\\${formatChange(protocol.change_1d)}</div>
      </div>
    </div>
  \\\`;
}

/**
 * Create HTML for a yield pool card
 */
function renderYield(pool) {
  return \\\`
    <div class="item">
      <div class="item-info">
        <div class="item-name">\\\${pool.symbol}</div>
        <div class="item-category">\\\${pool.project} • \\\${pool.chain}</div>
      </div>
      <div class="item-value">
        <div class="item-apy">\\\${pool.apy?.toFixed(2) || '0'}%</div>
        <div class="item-category">TVL: \\\${formatTVL(pool.tvlUsd)}</div>
      </div>
    </div>
  \\\`;
}

/**
 * Create HTML for a chain card
 */
function renderChain(chain, rank) {
  return \\\`
    <div class="item">
      <span class="item-rank">\\\${rank}</span>
      <div class="item-info">
        <div class="item-name">\\\${chain.name}</div>
        <div class="item-category">\\\${chain.tokenSymbol || 'Native'}</div>
      </div>
      <div class="item-value">
        <div class="item-tvl">\\\${formatTVL(chain.tvl)}</div>
      </div>
    </div>
  \\\`;
}

// ════════════════════════════════════════════════════════════════════════════
// 📡 DATA FETCHING FUNCTIONS
// ════════════════════════════════════════════════════════════════════════════
// async/await makes asynchronous code read like synchronous code.
// try/catch handles errors gracefully without crashing.

/**
 * Fetch and display top DeFi protocols
 * 
 * This function demonstrates:
 * - fetch() API for HTTP requests
 * - .json() to parse response
 * - Array methods: sort(), slice(), reduce()
 * - DOM manipulation with innerHTML
 */
async function fetchProtocols() {
  try {
    console.log('📡 Fetching top protocols...');
    
    // fetch() returns a Promise that resolves to a Response object
    const res = await fetch(API.protocols);
    
    // .json() parses the response body as JSON
    const data = await res.json();
    
    // SORT: Order by TVL (Total Value Locked), highest first
    // SLICE: Take only the top 5 items
    const top = data
      .sort((a, b) => (b.tvl || 0) - (a.tvl || 0))
      .slice(0, 5);
    
    // REDUCE: Calculate sum of all protocol TVLs
    const totalTVL = data.reduce((sum, p) => sum + (p.tvl || 0), 0);
    document.getElementById('total-tvl').textContent = formatTVL(totalTVL);
    
    // MAP + JOIN: Transform array to HTML string
    document.getElementById('protocols-list').innerHTML = 
      top.map((p, i) => renderProtocol(p, i + 1)).join('');
    
    console.log('✅ Loaded', top.length, 'protocols');
  } catch (err) {
    // Error handling - show user-friendly message
    console.error('❌ Failed to fetch protocols:', err);
    document.getElementById('protocols-list').innerHTML = 
      '<div class="error">Failed to load protocols</div>';
  }
}

/**
 * Fetch and display top yield opportunities
 * 
 * This function demonstrates:
 * - Filtering data with .filter()
 * - Multiple sort criteria
 */
async function fetchYields() {
  try {
    console.log('📡 Fetching yield opportunities...');
    const res = await fetch(API.yields);
    const data = await res.json();
    
    // FILTER: Only pools with positive APY and significant TVL
    // This removes scam pools and low-liquidity pools
    const top = data.data
      .filter(p => p.apy > 0 && p.tvlUsd > 1000000)  // >$1M TVL
      .sort((a, b) => b.apy - a.apy)  // Highest APY first
      .slice(0, 5);
    
    document.getElementById('yields-list').innerHTML = 
      top.map(p => renderYield(p)).join('');
    
    console.log('✅ Loaded', top.length, 'yield pools');
  } catch (err) {
    console.error('❌ Failed to fetch yields:', err);
    document.getElementById('yields-list').innerHTML = 
      '<div class="error">Failed to load yields</div>';
  }
}

/**
 * Fetch and display top chains by TVL
 */
async function fetchChains() {
  try {
    console.log('📡 Fetching top chains...');
    const res = await fetch(API.chains);
    const data = await res.json();
    
    const top = data
      .sort((a, b) => (b.tvl || 0) - (a.tvl || 0))
      .slice(0, 5);
    
    document.getElementById('chains-list').innerHTML = 
      top.map((c, i) => renderChain(c, i + 1)).join('');
    
    console.log('✅ Loaded', top.length, 'chains');
  } catch (err) {
    console.error('❌ Failed to fetch chains:', err);
    document.getElementById('chains-list').innerHTML = 
      '<div class="error">Failed to load chains</div>';
  }
}

// ════════════════════════════════════════════════════════════════════════════
// 🚀 INITIALIZATION
// ════════════════════════════════════════════════════════════════════════════
// This code runs when the script loads

console.log('🚀 DeFi Dashboard initializing...');
console.log('📊 Using DeFiLlama API for real-time data');
console.log('💡 Open the console (F12) to see API responses!');

// Promise.all() runs multiple async functions IN PARALLEL
// This is faster than running them one after another (sequential)
Promise.all([
  fetchProtocols(),  // These three fetch functions run at the same time!
  fetchYields(),
  fetchChains()
]).then(() => {
  console.log('✨ Dashboard loaded successfully!');
  console.log('🔄 Data will auto-refresh every 60 seconds');
});

// setInterval() runs a function repeatedly at a fixed interval
// 60000ms = 60 seconds = 1 minute
setInterval(() => {
  console.log('🔄 Refreshing data...');
  fetchProtocols();
  fetchYields();
  fetchChains();
}, 60000);`
  }
];

// =============================================================================
// COMPONENT
// =============================================================================

export default function WebSandbox({
  initialFiles = DEFAULT_FILES,
  title = 'Web Sandbox',
  description,
  readOnly = false,
  showHeader = true,
  defaultLayout = 'horizontal'
}: SandboxProps) {
  // ---------------------------------------------------------------------------
  // STATE
  // ---------------------------------------------------------------------------
  
  const { mode: appTheme } = useThemeStore();
  const [files, setFiles] = useState<SandboxFile[]>(initialFiles);
  const [activeFileId, setActiveFileId] = useState(initialFiles[0]?.id || '');
  const [openTabs, setOpenTabs] = useState<string[]>([initialFiles[0]?.id || '']);
  const [consoleMessages, setConsoleMessages] = useState<ConsoleMessage[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [autoRun, setAutoRun] = useState(true);
  const [showConsole, setShowConsole] = useState(true);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [layout, setLayout] = useState<'horizontal' | 'vertical' | 'preview-only' | 'editor-only'>(defaultLayout);
  const [splitPosition, setSplitPosition] = useState(50);
  const [devicePreset, setDevicePreset] = useState<DevicePreset | null>(null);
  const [, setSearchOpen] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  
  // Network & Error State
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'rate-limited'>('idle');
  
  const { address, isConnected } = useWalletStore();
  
  const [settings, setSettings] = useState<EditorSettings>({
    theme: studioTheme(appTheme),
    fontSize: 14,
    tabSize: 2,
    wordWrap: 'on',
    minimap: true,
    lineNumbers: 'on',
    formatOnSave: true,
    vimMode: false,
    autoSave: true,
    ligatures: true,
  });
  
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const editorRef = useRef<MonacoEditor | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const runTimeoutRef = useRef<NodeJS.Timeout>(null);
  
  // ---------------------------------------------------------------------------
  // COMPUTED
  // ---------------------------------------------------------------------------
  
  const activeFile = files.find(f => f.id === activeFileId);
  
  // ---------------------------------------------------------------------------
  // HANDLERS
  // ---------------------------------------------------------------------------
  
  const getFileIcon = (language: string) => {
    return FILE_ICONS[language] || FILE_ICONS.default;
  };
  
  const runCode = useCallback(() => {
    setIsRunning(true);
    setConsoleMessages([]);
    
    const htmlFile = files.find(f => f.language === 'html');
    const cssFile = files.find(f => f.language === 'css');
    const jsFile = files.find(f => f.language === 'javascript' || f.language === 'js');
    
    // Build the preview HTML
    let htmlContent = htmlFile?.content || '<html><body></body></html>';
    
    // Inject CSS
    if (cssFile) {
      const styleTag = `<style>\n${cssFile.content}\n</style>`;
      if (htmlContent.includes('</head>')) {
        htmlContent = htmlContent.replace('</head>', `${styleTag}\n</head>`);
      } else if (htmlContent.includes('<body')) {
        htmlContent = htmlContent.replace('<body', `${styleTag}\n<body`);
      }
    }
    
    // Create console override script
    const consoleOverride = `
      <script>
        (function() {
          const originalConsole = { ...console };
          const postMessage = (type, args) => {
            parent.postMessage({
              type: 'console',
              method: type,
              args: args.map(arg => {
                try {
                  if (typeof arg === 'object') {
                    return JSON.stringify(arg, null, 2);
                  }
                  return String(arg);
                } catch (e) {
                  return String(arg);
                }
              })
            }, '*');
          };
          
          console.log = (...args) => { postMessage('log', args); originalConsole.log(...args); };
          console.warn = (...args) => { postMessage('warn', args); originalConsole.warn(...args); };
          console.error = (...args) => { postMessage('error', args); originalConsole.error(...args); };
          console.info = (...args) => { postMessage('info', args); originalConsole.info(...args); };
          console.clear = () => { postMessage('clear', []); originalConsole.clear(); };
          
          window.onerror = (msg, url, line, col, error) => {
            postMessage('error', [\`Error: \${msg} (line \${line})\`]);
            return false;
          };
          
          window.onunhandledrejection = (e) => {
            postMessage('error', [\`Unhandled Promise Rejection: \${e.reason}\`]);
          };
        })();
      </script>
    `;
    
    // Inject console override
    if (htmlContent.includes('<head>')) {
      htmlContent = htmlContent.replace('<head>', `<head>\n${consoleOverride}`);
    } else {
      htmlContent = consoleOverride + htmlContent;
    }
    
    // Inject JS (if not already linked)
    if (jsFile && !htmlContent.includes('src="app.js"') && !htmlContent.includes("src='app.js'")) {
      const scriptTag = `<script>\n${jsFile.content}\n</script>`;
      if (htmlContent.includes('</body>')) {
        htmlContent = htmlContent.replace('</body>', `${scriptTag}\n</body>`);
      } else {
        htmlContent += scriptTag;
      }
    } else if (jsFile) {
      // Replace the external script reference with inline
      htmlContent = htmlContent.replace(
        /<script\s+src=["']app\.js["']\s*><\/script>/gi,
        `<script>\n${jsFile.content}\n</script>`
      );
    }
    
    // Replace CSS link with inline
    if (cssFile) {
      htmlContent = htmlContent.replace(
        /<link\s+rel=["']stylesheet["']\s+href=["']styles\.css["']\s*\/?>/gi,
        ''
      );
    }
    
    // Write to iframe
    if (iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(htmlContent);
        doc.close();
      }
    }
    
    setTimeout(() => setIsRunning(false), 100);
  }, [files]);
  
  // The debounced auto-run fires after later edits have re-rendered, so it must call the latest runCode
  const runCodeRef = useRef(runCode);
  useEffect(() => {
    runCodeRef.current = runCode;
  }, [runCode]);

  const updateFile = useCallback((fileId: string, content: string) => {
    setFiles(prev => prev.map(f => 
      f.id === fileId ? { ...f, content } : f
    ));
    
    // Auto-run after debounce
    if (autoRun) {
      if (runTimeoutRef.current) {
        clearTimeout(runTimeoutRef.current);
      }
      runTimeoutRef.current = setTimeout(() => {
        runCodeRef.current();
      }, 500);
    }
  }, [autoRun]);
  
  const addConsoleMessage = useCallback((type: ConsoleMessage['type'], content: string) => {
    setConsoleMessages(prev => {
      // Check if last message is the same (for grouping)
      const last = prev[prev.length - 1];
      if (last && last.type === type && last.content === content) {
        return prev.map((msg, i) => 
          i === prev.length - 1 ? { ...msg, count: (msg.count || 1) + 1 } : msg
        );
      }
      
      return [...prev, {
        id: Date.now().toString() + Math.random(),
        type,
        content,
        timestamp: new Date()
      }];
    });
  }, []);
  
  const openFile = (fileId: string) => {
    setActiveFileId(fileId);
    if (!openTabs.includes(fileId)) {
      setOpenTabs(prev => [...prev, fileId]);
    }
  };
  
  const closeTab = (fileId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newTabs = openTabs.filter(id => id !== fileId);
    setOpenTabs(newTabs);
    
    if (activeFileId === fileId && newTabs.length > 0) {
      setActiveFileId(newTabs[newTabs.length - 1]);
    }
  };
  
  const createNewFile = () => {
    const name = prompt('Enter file name (e.g., utils.js):');
    if (!name) return;
    
    const ext = name.split('.').pop()?.toLowerCase() || '';
    const langMap: Record<string, string> = {
      html: 'html',
      css: 'css',
      js: 'javascript',
      ts: 'typescript',
      json: 'json',
      sol: 'solidity',
      md: 'markdown'
    };
    
    const newFile: SandboxFile = {
      id: Date.now().toString(),
      name,
      language: langMap[ext] || 'plaintext',
      content: ''
    };
    
    setFiles(prev => [...prev, newFile]);
    openFile(newFile.id);
  };
  
  const deleteFile = (fileId: string) => {
    if (files.length <= 1) {
      alert('Cannot delete the last file');
      return;
    }
    
    if (!confirm('Are you sure you want to delete this file?')) return;
    
    setFiles(prev => prev.filter(f => f.id !== fileId));
    setOpenTabs(prev => prev.filter(id => id !== fileId));
    
    if (activeFileId === fileId) {
      const remaining = files.filter(f => f.id !== fileId);
      setActiveFileId(remaining[0]?.id || '');
    }
  };
  
  const copyShareLink = async () => {
    // Open share modal for connected wallets, wallet modal for guests
    if (!isConnected || !address) {
      setShowWalletModal(true);
      return;
    }
    setShowShareModal(true);
  };
  
  const loadTemplateFiles = (templateFiles: { id: string; name: string; language: string; content: string; isEntry?: boolean }[]) => {
    setFiles(templateFiles);
    setActiveFileId(templateFiles[0]?.id || '');
    setOpenTabs([templateFiles[0]?.id || '']);
    setShowTemplates(false);
    setTimeout(() => runCode(), 100);
  };
  
  const downloadProject = () => {
    // Create a zip-like download (simplified as individual files)
    files.forEach(file => {
      const blob = new Blob([file.content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);
    });
  };
  
  const formatCode = () => {
    if (editorRef.current) {
      editorRef.current.getAction('editor.action.formatDocument')?.run();
    }
  };
  
  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Add keyboard shortcuts
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      if (settings.formatOnSave) {
        formatCode();
      }
      runCode();
    });
    
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyF, () => {
      setSearchOpen(true);
    });
  };
  
  // ---------------------------------------------------------------------------
  // EFFECTS
  // ---------------------------------------------------------------------------
  
  // Network status detection
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      addConsoleMessage('info', '🌐 Network connection restored');
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      addConsoleMessage('warn', '📡 You are offline. API calls may fail.');
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [addConsoleMessage]);
  
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Security: Only accept messages from our own iframe (same origin or blob URLs)
      if (event.origin !== window.location.origin && !event.origin.startsWith('blob:')) {
        // For sandboxed iframes, origin may be 'null' - verify source is our iframe
        if (event.origin !== 'null') return;
      }
      
      if (event.data?.type === 'console') {
        const { method, args } = event.data;
        if (method === 'clear') {
          setConsoleMessages([]);
        } else {
          const message = Array.isArray(args) ? args.join(' ') : String(args || '');
          addConsoleMessage(method || 'log', message);
          
          // Detect common API errors for better UX
          if (method === 'error') {
            if (message.includes('429') || message.includes('rate limit')) {
              setApiStatus('rate-limited');
              addConsoleMessage('warn', '⏱️ API rate limited. Please wait a moment before refreshing.');
            } else if (message.includes('fetch') || message.includes('network')) {
              setApiStatus('error');
            }
          }
          
          // Detect successful API loads
          if (method === 'log' && message.includes('Dashboard loaded')) {
            setApiStatus('success');
          }
        }
      }
    };
    
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [addConsoleMessage]);
  
  // Initial run
  const runInitially = useEffectEvent(() => {
    runCode();
  });
  useEffect(() => {
    runInitially();
  }, []);
  
  // Update theme when app theme changes
  useEffect(() => {
    setSettings(prev => ({
      ...prev,
      theme: studioTheme(appTheme)
    }));
  }, [appTheme]);
  
  // ---------------------------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------------------------
  
  const consoleIcon = (type: ConsoleMessage['type']) => {
    switch (type) {
      case 'error': return <XCircle className="w-4 h-4 text-s-err" />;
      case 'warn': return <AlertTriangle className="w-4 h-4 text-s-warn" />;
      case 'info': return <Info className="w-4 h-4 text-s-accent" />;
      default: return <CheckCircle className="w-4 h-4 text-s-faint" />;
    }
  };
  
  return (
    <div 
      ref={containerRef}
      className={cn(
        "flex h-full min-h-[480px] flex-col bg-s-sunken text-s-text overflow-hidden",
        isFullscreen && "fixed inset-0 z-50"
      )}
    >
      {/* Header */}
      {showHeader && (
        <header className="flex items-center justify-between px-4 h-12 bg-s-panel border-b border-s-line flex-shrink-0">
          <div className="flex items-center gap-3">
            <Link
              to="/ide"
              className="flex items-center gap-1.5 px-2 py-1 text-s-muted hover:text-s-text hover:bg-s-raised rounded transition-colors"
              title="All editors"
            aria-label="All editors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="w-px h-5 bg-s-line" />
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-s-accent" />
              <span className="font-semibold text-sm">{title}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Run Button */}
            <button
              onClick={runCode}
              disabled={isRunning}
              className="flex items-center gap-2 px-3 py-1.5 bg-s-accent text-s-accent-ink hover:bg-s-accent/90 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              <Play className="w-4 h-4" />
              Run
            </button>
            
            {/* Auto-run Toggle */}
            <button
              onClick={() => setAutoRun(!autoRun)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors",
                autoRun ? "bg-s-accent text-s-accent-ink" : "bg-s-raised text-s-muted hover:bg-s-line"
              )}
              title="Auto-run on change"
            >
              <Zap className="w-4 h-4" />
              Auto
            </button>
            
            {/* Templates Button */}
            <button
              onClick={() => setShowTemplates(!showTemplates)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors",
                showTemplates ? "bg-s-accent text-s-accent-ink" : "bg-s-raised text-s-muted hover:bg-s-line"
              )}
              title="Browse templates"
            >
              <Sparkles className="w-4 h-4" />
              Templates
            </button>
            
            <div className="w-px h-6 bg-s-line" />
            
            {/* Layout Controls */}
            <div className="flex items-center bg-s-raised rounded-lg p-1">
              <button
                onClick={() => setLayout('horizontal')}
                className={cn("p-1.5 rounded", layout === 'horizontal' && "bg-s-line-strong")}
                title="Horizontal split"
              >
                <SplitSquareHorizontal className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLayout('vertical')}
                className={cn("p-1.5 rounded", layout === 'vertical' && "bg-s-line-strong")}
                title="Vertical split"
              >
                <Layout className="w-4 h-4 rotate-90" />
              </button>
            </div>
            
            {/* Device Presets */}
            <div className="flex items-center bg-s-raised rounded-lg p-1">
              {DEVICE_PRESETS.map(preset => (
                <button
                  key={preset.name}
                  onClick={() => setDevicePreset(devicePreset?.name === preset.name ? null : preset)}
                  className={cn(
                    "p-1.5 rounded transition-colors",
                    devicePreset?.name === preset.name && "bg-s-line-strong"
                  )}
                  title={preset.name}
                >
                  {preset.icon}
                </button>
              ))}
            </div>
            
            <div className="w-px h-6 bg-s-line" />
            
            {/* Actions */}
            <button
              onClick={copyShareLink}
              className="p-2 hover:bg-s-raised rounded-lg transition-colors"
              title="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>
            
            <button
              onClick={downloadProject}
              className="p-2 hover:bg-s-raised rounded-lg transition-colors"
              title="Download"
            >
              <Download className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={cn(
                "p-2 rounded-lg transition-colors",
                showSettings ? "bg-s-raised" : "hover:bg-s-raised"
              )}
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 hover:bg-s-raised rounded-lg transition-colors"
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </header>
      )}
      
      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Templates Panel */}
        {showTemplates && (
          <aside className="w-80 border-r border-s-line flex-shrink-0">
            <TemplatesPanel
              onSelectTemplate={loadTemplateFiles}
              onClose={() => setShowTemplates(false)}
            />
          </aside>
        )}
        
        {/* Sidebar - File Tree */}
        {showSidebar && (
          <aside className="w-56 bg-s-panel border-r border-s-line flex flex-col flex-shrink-0">
            <div className="flex items-center justify-between px-3 py-2 border-b border-s-line">
              <span className="text-xs font-semibold text-s-muted uppercase tracking-wider">Files</span>
              <button
                onClick={createNewFile}
                className="p-1 hover:bg-s-raised rounded transition-colors"
                title="New file"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto py-2">
              {files.map(file => (
                <div
                  key={file.id}
                  className={cn(
                    "group flex items-center gap-2 px-3 py-1.5 cursor-pointer transition-colors",
                    activeFileId === file.id 
                      ? "bg-s-raised text-s-text" 
                      : "text-s-muted hover:bg-s-raised hover:text-s-text"
                  )}
                  onClick={() => openFile(file.id)}
                >
                  {getFileIcon(file.language)}
                  <span className="flex-1 text-sm truncate">{file.name}</span>
                  {file.isEntry && (
                    <span className="text-[10px] px-1.5 py-0.5 bg-s-accent-soft text-s-accent rounded">
                      entry
                    </span>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteFile(file.id); }}
                    className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-s-raised rounded transition-all"
                  >
                    <Trash2 className="w-3 h-3 text-s-err" />
                  </button>
                </div>
              ))}
            </div>
            
            <button
              onClick={() => setShowSidebar(false)}
              className="flex items-center justify-center gap-2 px-3 py-2 border-t border-s-line text-xs text-s-muted hover:text-s-text hover:bg-s-raised transition-colors"
            >
              <PanelLeftClose className="w-4 h-4" />
              Hide Sidebar
            </button>
          </aside>
        )}
        
        {/* Toggle Sidebar Button (when hidden) */}
        {!showSidebar && (
          <button
            onClick={() => setShowSidebar(true)}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-s-panel border border-s-line rounded-r-lg hover:bg-s-raised transition-colors"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}
        
        {/* Editor + Preview */}
        <div className={cn(
          "flex-1 flex overflow-hidden",
          layout === 'vertical' && "flex-col"
        )}>
          {/* Editor Panel */}
          {layout !== 'preview-only' && (
            <div 
              className={cn(
                "flex flex-col bg-s-sunken overflow-hidden",
                layout === 'horizontal' && "border-r border-s-line"
              )}
              style={{ 
                width: layout === 'horizontal' ? `${splitPosition}%` : '100%',
                height: layout === 'vertical' ? `${splitPosition}%` : '100%'
              }}
            >
              {/* Tabs */}
              <div className="flex items-center bg-s-panel border-b border-s-line overflow-x-auto">
                {openTabs.map(tabId => {
                  const file = files.find(f => f.id === tabId);
                  if (!file) return null;
                  
                  return (
                    <div
                      key={tabId}
                      className={cn(
                        "group flex items-center gap-2 px-3 py-2 border-r border-s-line cursor-pointer transition-colors",
                        activeFileId === tabId 
                          ? "bg-s-sunken text-s-text" 
                          : "bg-s-panel text-s-muted hover:text-s-text"
                      )}
                      onClick={() => setActiveFileId(tabId)}
                    >
                      {getFileIcon(file.language)}
                      <span className="text-sm whitespace-nowrap">{file.name}</span>
                      <button
                        onClick={(e) => closeTab(tabId, e)}
                        className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-s-raised rounded transition-all"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
              
              {/* Editor */}
              <div className="flex-1">
                {activeFile && (
                  <Editor
                    height="100%"
                    language={activeFile.language}
                    value={activeFile.content}
                    theme={settings.theme}
                    beforeMount={defineStudioThemes}
                    onChange={(value) => updateFile(activeFile.id, value || '')}
                    onMount={handleEditorMount}
                    options={{
                      fontSize: settings.fontSize,
                      tabSize: settings.tabSize,
                      wordWrap: settings.wordWrap,
                      minimap: { enabled: settings.minimap },
                      lineNumbers: settings.lineNumbers,
                      readOnly,
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      padding: { top: 16 },
                      fontLigatures: settings.ligatures,
                      smoothScrolling: true,
                      cursorBlinking: 'smooth',
                      cursorSmoothCaretAnimation: 'on',
                      renderWhitespace: 'selection',
                      bracketPairColorization: { enabled: true },
                    }}
                  />
                )}
              </div>
            </div>
          )}
          
          {/* Resize Handle */}
          {layout !== 'preview-only' && layout !== 'editor-only' && (
            <div
              className={cn(
                "flex items-center justify-center bg-s-raised hover:bg-s-accent transition-colors cursor-col-resize group",
                layout === 'horizontal' ? "w-1" : "h-1 cursor-row-resize"
              )}
              onMouseDown={(e) => {
                e.preventDefault();
                const container = containerRef.current;
                if (!container) return;
                
                const handleMouseMove = (e: MouseEvent) => {
                  const containerRect = container.getBoundingClientRect();
                  const containerSize = layout === 'horizontal' 
                    ? containerRect.width - (showSidebar ? 224 : 0)
                    : containerRect.height - 48; // minus header
                  const currentPos = layout === 'horizontal' ? e.clientX : e.clientY;
                  const offset = layout === 'horizontal' 
                    ? containerRect.left + (showSidebar ? 224 : 0)
                    : containerRect.top + 48;
                  const newPos = ((currentPos - offset) / containerSize) * 100;
                  setSplitPosition(Math.min(Math.max(newPos, 20), 80));
                };
                
                const handleMouseUp = () => {
                  document.removeEventListener('mousemove', handleMouseMove);
                  document.removeEventListener('mouseup', handleMouseUp);
                };
                
                document.addEventListener('mousemove', handleMouseMove);
                document.addEventListener('mouseup', handleMouseUp);
              }}
            >
              <GripVertical className={cn(
                "w-3 h-3 text-s-muted group-hover:text-s-text transition-colors",
                layout === 'vertical' && "rotate-90"
              )} />
            </div>
          )}
          
          {/* Preview Panel */}
          {layout !== 'editor-only' && (
            <div className="flex-1 flex flex-col bg-s-panel overflow-hidden">
              {/* Network Status Banner */}
              {!isOnline && (
                <div className="bg-s-warn/10 text-s-warn flex items-center gap-2 px-4 py-2">
                  <WifiOff className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm font-medium">You're offline - API calls will fail until connection is restored</span>
                </div>
              )}
              
              {/* API Rate Limit Warning */}
              {apiStatus === 'rate-limited' && isOnline && (
                <div className="flex items-center gap-2 px-4 py-2 bg-s-warn text-s-warn">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm font-medium">API rate limit reached - Data may be stale. Wait a moment before refreshing.</span>
                </div>
              )}
              
              {/* Preview Error Banner */}
              {previewError && isOnline && apiStatus !== 'rate-limited' && (
                <div className="bg-s-err/10 text-s-err flex items-center justify-between gap-2 px-4 py-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm font-medium">{previewError}</span>
                  </div>
                  <button
                    onClick={() => setPreviewError(null)}
                    className="p-1 hover:bg-s-err rounded transition-colors"
                    title="Dismiss"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              
              {/* Preview Frame */}
              <div className="flex-1 overflow-auto flex items-center justify-center bg-s-raised">
                <div
                  style={{
                    width: devicePreset ? devicePreset.width : '100%',
                    height: devicePreset ? devicePreset.height : '100%',
                    maxWidth: '100%',
                    maxHeight: '100%',
                    transition: 'all 0.3s ease'
                  }}
                  className={cn(
                    devicePreset && "rounded-lg overflow-hidden border border-s-line"
                  )}
                >
                  <iframe
                    ref={iframeRef}
                    title="Preview"
                    className="w-full h-full bg-white"
                    sandbox="allow-scripts allow-modals allow-forms allow-same-origin"
                  />
                </div>
              </div>
              
              {/* Console */}
              {showConsole && (
                <div className="h-48 bg-s-sunken border-t border-s-line flex flex-col">
                  <div className="flex items-center justify-between px-3 py-1.5 bg-s-panel border-b border-s-line">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-s-faint" />
                      <span className="text-xs font-medium text-s-muted">Console</span>
                      {consoleMessages.length > 0 && (
                        <span className="text-xs px-1.5 py-0.5 bg-s-raised rounded text-s-muted">
                          {consoleMessages.length}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setConsoleMessages([])}
                        className="p-1 hover:bg-s-raised rounded transition-colors"
                        title="Clear console"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-s-faint" />
                      </button>
                      <button
                        onClick={() => setShowConsole(false)}
                        className="p-1 hover:bg-s-raised rounded transition-colors"
                        title="Hide console"
                      >
                        <PanelBottomClose className="w-3.5 h-3.5 text-s-faint" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto font-mono text-xs">
                    {consoleMessages.length === 0 ? (
                      <div className="flex items-center justify-center h-full text-s-muted">
                        Console output will appear here
                      </div>
                    ) : (
                      consoleMessages.map(msg => (
                        <div
                          key={msg.id}
                          className={cn(
                            "flex items-start gap-2 px-3 py-1.5 border-b border-s-line",
                            msg.type === 'error' && "bg-s-err/10",
                            msg.type === 'warn' && "bg-s-warn/10"
                          )}
                        >
                          {consoleIcon(msg.type)}
                          <span className={cn(
                            "flex-1 whitespace-pre-wrap break-all",
                            msg.type === 'error' && "text-s-err",
                            msg.type === 'warn' && "text-s-warn",
                            msg.type === 'info' && "text-s-accent",
                            msg.type === 'log' && "text-s-muted"
                          )}>
                            {msg.content}
                          </span>
                          {msg.count && msg.count > 1 && (
                            <span className="px-1.5 py-0.5 bg-s-raised rounded text-s-muted text-[10px]">
                              {msg.count}
                            </span>
                          )}
                          <span className="text-s-muted text-[10px]">
                            {msg.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
              
              {/* Console Toggle (when hidden) */}
              {!showConsole && (
                <button
                  onClick={() => setShowConsole(true)}
                  className="flex items-center justify-center gap-2 px-3 py-1.5 bg-s-panel border-t border-s-line text-xs text-s-muted hover:text-s-text transition-colors"
                >
                  <PanelBottomOpen className="w-4 h-4" />
                  Show Console
                  {consoleMessages.filter(m => m.type === 'error').length > 0 && (
                    <span className="px-1.5 py-0.5 bg-s-err/10 text-s-err rounded">
                      {consoleMessages.filter(m => m.type === 'error').length} errors
                    </span>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
        
        {/* Settings Panel */}
        {showSettings && (
          <aside className="w-72 bg-s-panel border-l border-s-line flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-s-line">
              <span className="font-semibold">Settings</span>
              <button
                onClick={() => setShowSettings(false)}
                className="p-1 hover:bg-s-raised rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {/* Theme */}
              <div>
                <label className="block text-sm font-medium text-s-muted mb-2">Editor Theme</label>
                <select
                  value={settings.theme}
                  onChange={(e) => setSettings(prev => ({ ...prev, theme: e.target.value }))}
                  className="w-full bg-s-raised border border-s-line rounded-lg px-3 py-2 text-sm"
                >
                  {EDITOR_THEMES.map(theme => (
                    <option key={theme.id} value={theme.id}>{theme.name}</option>
                  ))}
                </select>
              </div>
              
              {/* Font Size */}
              <div>
                <label className="block text-sm font-medium text-s-muted mb-2">
                  Font Size: {settings.fontSize}px
                </label>
                <input
                  type="range"
                  min="10"
                  max="24"
                  value={settings.fontSize}
                  onChange={(e) => setSettings(prev => ({ ...prev, fontSize: parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>
              
              {/* Tab Size */}
              <div>
                <label className="block text-sm font-medium text-s-muted mb-2">Tab Size</label>
                <div className="flex gap-2">
                  {[2, 4].map(size => (
                    <button
                      key={size}
                      onClick={() => setSettings(prev => ({ ...prev, tabSize: size }))}
                      className={cn(
                        "flex-1 py-2 rounded-lg text-sm transition-colors",
                        settings.tabSize === size
                          ? "bg-s-accent text-s-accent-ink"
                          : "bg-s-raised text-s-muted hover:bg-s-line"
                      )}
                    >
                      {size} spaces
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Toggles */}
              <div className="space-y-3">
                {[
                  { key: 'minimap', label: 'Show Minimap' },
                  { key: 'wordWrap', label: 'Word Wrap', getValue: (v: string) => v === 'on', setValue: (v: boolean) => v ? 'on' : 'off' },
                  { key: 'formatOnSave', label: 'Format on Save' },
                  { key: 'ligatures', label: 'Font Ligatures' },
                ].map(({ key, label, getValue, setValue }) => (
                  <label key={key} className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm text-s-muted">{label}</span>
                    <button
                      onClick={() => {
                        setSettings(prev => ({
                          ...prev,
                          [key]: getValue && setValue
                            ? setValue(!getValue(prev[key as keyof EditorSettings] as string))
                            : !prev[key as keyof EditorSettings]
                        }));
                      }}
                      className={cn(
                        "w-10 h-6 rounded-full transition-colors relative",
                        (getValue 
                          ? getValue(settings[key as keyof EditorSettings] as string)
                          : settings[key as keyof EditorSettings])
                          ? "bg-s-accent"
                          : "bg-s-line-strong"
                      )}
                    >
                      <div className={cn(
                        "w-4 h-4 bg-s-panel rounded-full absolute top-1 transition-transform",
                        (getValue 
                          ? getValue(settings[key as keyof EditorSettings] as string)
                          : settings[key as keyof EditorSettings])
                          ? "translate-x-5"
                          : "translate-x-1"
                      )} />
                    </button>
                  </label>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>
      
      {/* Share Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        projectData={{
          title: 'Web Project',
          description: description ?? '',
          files: files.map(f => ({ filename: f.name, content: f.content })),
          category: 'sandbox'
        }}
      />
      
      {/* Wallet Connect Modal */}
      {showWalletModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-s-panel rounded-xl p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[15px] font-semibold text-s-text">Connect Wallet</h3>
              <button
                onClick={() => setShowWalletModal(false)}
                className="text-s-muted hover:text-s-text"
              >
                ✕
              </button>
            </div>
            <p className="text-s-muted mb-4">
              Connect your wallet to share projects and access community features.
            </p>
            <WalletConnect onConnect={() => setShowWalletModal(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
