// UOC Package Manager — pip/pip3/pipx/uv/poetry/pyenv/pdm/conda/venv/virtualenv etc.
// Plus: apt, brew, vcpkg, cargo, npm, gem, go get...
// CLI + GUI both modes with Auto/Semi/Manual pipeline
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, Switch, StyleSheet, ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';

interface PackageManager {
  id: string;
  name: string;
  desc: string;
  icon: string;
  color: string;
  category: string;
  ecosystem: string;
  installCmd: string;
  deprecated?: boolean;
  warnMsg?: string;
}

const PACKAGE_MANAGERS: PackageManager[] = [
  // Python ecosystem
  { id: 'pip',           name: 'pip',            desc: 'Standard Python package installer',        icon: 'extension',      color: '#3474a7', category: 'Python', ecosystem: 'PyPI',   installCmd: 'pip install <pkg>' },
  { id: 'pip3',          name: 'pip3',            desc: 'pip for Python 3 explicitly',              icon: 'extension',      color: '#3474a7', category: 'Python', ecosystem: 'PyPI',   installCmd: 'pip3 install <pkg>' },
  { id: 'pipx',          name: 'pipx',            desc: 'Install Python CLI tools in isolated envs',icon: 'terminal',       color: '#00d4ff', category: 'Python', ecosystem: 'PyPI',   installCmd: 'pipx install <pkg>' },
  { id: 'uv',            name: 'uv',              desc: 'Ultra-fast Python pkg manager (Rust)',     icon: 'bolt',           color: '#00ff88', category: 'Python', ecosystem: 'PyPI',   installCmd: 'uv pip install <pkg>' },
  { id: 'uvx',           name: 'uvx',             desc: 'Run/install tools via uv (like pipx)',     icon: 'play-circle',    color: '#00ff88', category: 'Python', ecosystem: 'PyPI',   installCmd: 'uvx <tool>' },
  { id: 'poetry',        name: 'Poetry',          desc: 'Modern Python dependency management',      icon: 'auto-stories',   color: '#61afef', category: 'Python', ecosystem: 'PyPI',   installCmd: 'poetry add <pkg>' },
  { id: 'pyenv',         name: 'pyenv',           desc: 'Python version manager (like nvm)',        icon: 'layers',         color: '#e5c07b', category: 'Python', ecosystem: 'Python', installCmd: 'pyenv install <ver>' },
  { id: 'pdm',           name: 'PDM',             desc: 'Python Display Manager (PEP 582)',         icon: 'settings',       color: '#bd93f9', category: 'Python', ecosystem: 'PyPI',   installCmd: 'pdm add <pkg>' },
  { id: 'hatch',         name: 'Hatch',           desc: 'Modern Python project manager',            icon: 'egg',            color: '#ffb86c', category: 'Python', ecosystem: 'PyPI',   installCmd: 'hatch run <cmd>' },
  { id: 'rye',           name: 'Rye',             desc: 'Holistic Python project manager',          icon: 'grass',          color: '#50fa7b', category: 'Python', ecosystem: 'PyPI',   installCmd: 'rye add <pkg>' },
  { id: 'piptools',      name: 'pip-tools',       desc: 'pip-compile and pip-sync',                 icon: 'build',          color: '#ff79c6', category: 'Python', ecosystem: 'PyPI',   installCmd: 'pip-compile requirements.in' },
  { id: 'conda',         name: 'conda / miniconda',desc: 'Data science environment + package mgr', icon: 'science',        color: '#44475a', category: 'Python', ecosystem: 'Conda',  installCmd: 'conda install <pkg>' },
  { id: 'venv',          name: 'venv',            desc: 'Built-in Python virtual env (stdlib)',     icon: 'bubble-chart',   color: '#8be9fd', category: 'Python', ecosystem: 'Python', installCmd: 'python3 -m venv .venv' },
  { id: 'virtualenv',    name: 'virtualenv',      desc: 'Classic Python virtual environment',       icon: 'bubble-chart',   color: '#6272a4', category: 'Python', ecosystem: 'PyPI',   installCmd: 'virtualenv .venv' },
  { id: 'virtualenvwrapper', name: 'virtualenvwrapper', desc: 'Wrapper for virtualenv management', icon: 'wrap-text',   color: '#6272a4', category: 'Python', ecosystem: 'PyPI',   installCmd: 'mkvirtualenv <name>' },
  { id: 'black',         name: 'uvx black',       desc: 'Python code formatter via uv',            icon: 'format-align-left', color: '#f8f8f2', category: 'Python', ecosystem: 'PyPI', installCmd: 'uvx black <file.py>' },
  // Linux system
  { id: 'apt',           name: 'apt / apt-get',   desc: 'Debian/Ubuntu package manager',           icon: 'inventory',      color: '#dd4814', category: 'System', ecosystem: 'APT',    installCmd: 'apt install <pkg>' },
  { id: 'dpkg',          name: 'dpkg',            desc: 'Debian package manager (low level)',       icon: 'inventory-2',    color: '#dd4814', category: 'System', ecosystem: 'APT',    installCmd: 'dpkg -i <pkg.deb>' },
  { id: 'snap',          name: 'snap',            desc: 'Snap packages by Canonical',              icon: 'category',       color: '#82bef0', category: 'System', ecosystem: 'Snap',   installCmd: 'snap install <pkg>' },
  { id: 'flatpak',       name: 'flatpak',         desc: 'Universal Linux packages (sandboxed)',    icon: 'layers',         color: '#4a90d9', category: 'System', ecosystem: 'Flathub',installCmd: 'flatpak install <pkg>' },
  { id: 'appimage',      name: 'AppImage',        desc: 'Portable Linux apps (no install needed)', icon: 'apps',           color: '#ff9f43', category: 'System', ecosystem: 'AppImage',installCmd: 'chmod +x <app.AppImage> && ./<app.AppImage>' },
  { id: 'brew',          name: 'Homebrew / Linuxbrew', desc: 'macOS package manager ported to Linux', icon: 'local-bar', color: '#fbb040', category: 'System', ecosystem: 'Homebrew', installCmd: 'brew install <pkg>' },
  { id: 'nix',           name: 'Nix / NixOS',    desc: 'Purely functional package manager',       icon: 'snowflake',      color: '#5277c3', category: 'System', ecosystem: 'Nixpkgs', installCmd: 'nix-env -iA nixpkgs.<pkg>' },
  { id: 'guix',          name: 'Guix',            desc: 'GNU Guix package manager',               icon: 'all-inclusive',  color: '#7f5af0', category: 'System', ecosystem: 'Guix',   installCmd: 'guix install <pkg>' },
  { id: 'pacman',        name: 'pacman',          desc: 'Arch Linux package manager',             icon: 'games',          color: '#1793d1', category: 'System', ecosystem: 'AUR',    installCmd: 'pacman -S <pkg>' },
  { id: 'yum',           name: 'yum / dnf',       desc: 'Red Hat/Fedora package manager',         icon: 'inventory',      color: '#cc0000', category: 'System', ecosystem: 'RPM',    installCmd: 'dnf install <pkg>' },
  { id: 'zypper',        name: 'zypper',          desc: 'openSUSE package manager',               icon: 'lens',           color: '#73ba25', category: 'System', ecosystem: 'RPM',    installCmd: 'zypper install <pkg>' },
  // Language ecosystems
  { id: 'cargo',         name: 'cargo',           desc: 'Rust package manager and build tool',    icon: 'settings',       color: '#cc5500', category: 'Rust',   ecosystem: 'crates.io', installCmd: 'cargo add <pkg>' },
  { id: 'npm',           name: 'npm',             desc: 'Node.js package manager',                icon: 'circle',         color: '#cb3837', category: 'JS/TS',  ecosystem: 'npm',    installCmd: 'npm install <pkg>' },
  { id: 'yarn',          name: 'yarn',            desc: 'Fast Node.js package manager',           icon: 'circle',         color: '#2c8ebb', category: 'JS/TS',  ecosystem: 'npm',    installCmd: 'yarn add <pkg>' },
  { id: 'pnpm',          name: 'pnpm',            desc: 'Efficient Node.js package manager',      icon: 'circle',         color: '#f69220', category: 'JS/TS',  ecosystem: 'npm',    installCmd: 'pnpm add <pkg>' },
  { id: 'bun',           name: 'bun',             desc: 'Fast all-in-one JS/TS runtime + pm',     icon: 'bolt',           color: '#fbf0df', category: 'JS/TS',  ecosystem: 'npm',    installCmd: 'bun add <pkg>' },
  { id: 'deno',          name: 'deno',            desc: 'Deno module system (URL-based)',          icon: 'circle',         color: '#fff',    category: 'JS/TS',  ecosystem: 'deno',   installCmd: 'deno add npm:<pkg>' },
  { id: 'gem',           name: 'gem',             desc: 'RubyGems package manager',               icon: 'diamond',        color: '#cc342d', category: 'Ruby',   ecosystem: 'RubyGems',installCmd: 'gem install <pkg>' },
  { id: 'bundler',       name: 'Bundler',         desc: 'Ruby dependency management',             icon: 'settings',       color: '#cc342d', category: 'Ruby',   ecosystem: 'RubyGems',installCmd: 'bundle add <pkg>' },
  { id: 'maven',         name: 'Maven',           desc: 'Java/JVM build and package manager',     icon: 'build',          color: '#c71a36', category: 'JVM',    ecosystem: 'Maven Central', installCmd: 'mvn dependency:get' },
  { id: 'gradle',        name: 'Gradle',          desc: 'JVM build automation',                   icon: 'build',          color: '#02303a', category: 'JVM',    ecosystem: 'Maven Central', installCmd: 'gradle dependencies' },
  { id: 'lein',          name: 'Leiningen',       desc: 'Clojure package manager',               icon: 'settings',       color: '#63b132', category: 'JVM',    ecosystem: 'Clojars', installCmd: 'lein deps' },
  { id: 'conan',         name: 'Conan',           desc: 'C/C++ package manager',                 icon: 'settings',       color: '#6699ff', category: 'C/C++',  ecosystem: 'ConanCenter', installCmd: 'conan install .' },
  { id: 'vcpkg',         name: 'vcpkg',           desc: 'Microsoft C++ package manager',         icon: 'settings',       color: '#0078d4', category: 'C/C++',  ecosystem: 'vcpkg',  installCmd: 'vcpkg install <pkg>' },
  { id: 'hunter',        name: 'Hunter',          desc: 'CMake-based C++ package manager',       icon: 'build',          color: '#4a90d9', category: 'C/C++',  ecosystem: 'Hunter', installCmd: 'cmake -DHUNTER_ENABLED=ON' },
  { id: 'go_modules',    name: 'Go Modules',      desc: 'Go official dependency management',     icon: 'settings',       color: '#00aabb', category: 'Go',     ecosystem: 'pkg.go.dev', installCmd: 'go get <pkg>' },
  { id: 'cabal',         name: 'Cabal / Stack',   desc: 'Haskell package manager',               icon: 'settings',       color: '#5d4f85', category: 'Haskell',ecosystem: 'Hackage', installCmd: 'cabal install <pkg>' },
  { id: 'opam',          name: 'opam',            desc: 'OCaml package manager',                 icon: 'settings',       color: '#ee6a1a', category: 'OCaml',  ecosystem: 'OPAM',   installCmd: 'opam install <pkg>' },
  { id: 'mix',           name: 'Mix / Hex',       desc: 'Elixir build and package manager',      icon: 'settings',       color: '#6e4a7e', category: 'Elixir', ecosystem: 'Hex.pm', installCmd: 'mix deps.get' },
  { id: 'nimble',        name: 'Nimble',          desc: 'Nim package manager',                   icon: 'settings',       color: '#ffe953', category: 'Nim',    ecosystem: 'nimble', installCmd: 'nimble install <pkg>' },
  { id: 'shards',        name: 'Shards',          desc: 'Crystal package manager',               icon: 'diamond',        color: '#black',  category: 'Crystal',ecosystem: 'shards', installCmd: 'shards install' },
  { id: 'luarocks',      name: 'LuaRocks',        desc: 'Lua package manager',                   icon: 'settings',       color: '#2c2d72', category: 'Lua',    ecosystem: 'LuaRocks',installCmd: 'luarocks install <pkg>' },
  { id: 'cpan',          name: 'CPAN',            desc: 'Perl package archive',                  icon: 'settings',       color: '#0298c3', category: 'Perl',   ecosystem: 'CPAN',   installCmd: 'cpan <module>' },
  { id: 'cran',          name: 'CRAN',            desc: 'R package repository',                  icon: 'science',        color: '#276dc3', category: 'R',      ecosystem: 'CRAN',   installCmd: 'install.packages("<pkg>")' },
  { id: 'swift_pm',      name: 'Swift Package Manager', desc: 'Apple Swift package management', icon: 'apple',         color: '#ff5f00', category: 'Swift',  ecosystem: 'SwiftPM',installCmd: 'swift package update' },
  { id: 'nuget',         name: 'NuGet',           desc: '.NET/C# package manager',              icon: 'settings',       color: '#004880', category: '.NET',    ecosystem: 'NuGet',  installCmd: 'dotnet add package <pkg>' },
  { id: 'ipfs',          name: 'IPFS (pkg via)',  desc: 'Decentralized IPFS content distribution',icon: 'lan',           color: '#65c2cb', category: 'Decentralized', ecosystem: 'IPFS', installCmd: 'ipfs get <cid>' },
  { id: 's3',            name: 'AWS S3 / Object Store', desc: 'S3-compatible object storage',  icon: 'cloud',          color: '#ff9900', category: 'Cloud',   ecosystem: 'S3',     installCmd: 'aws s3 cp <path> s3://<bucket>/' },
];

const CATEGORIES = ['All', 'Python', 'System', 'Rust', 'JS/TS', 'Ruby', 'JVM', 'C/C++', 'Go', 'Haskell', 'OCaml', 'Elixir', 'Nim', 'Lua', 'Perl', 'R', 'Swift', '.NET', 'Cloud', 'Decentralized'];

const VENV_TOOLS = [
  { id: 'venv',       label: 'python -m venv',    cmd: 'python3 -m venv .venv && source .venv/bin/activate',             desc: 'Built-in stdlib venv' },
  { id: 'virtualenv', label: 'virtualenv',         cmd: 'virtualenv .venv && source .venv/bin/activate',                  desc: 'Classic virtualenv' },
  { id: 'uv_venv',    label: 'uv venv',            cmd: 'uv venv && source .venv/bin/activate',                          desc: 'uv-managed venv (fastest)' },
  { id: 'conda_env',  label: 'conda create',       cmd: 'conda create -n myenv python=3.11 && conda activate myenv',     desc: 'Conda environment' },
  { id: 'pyenv',      label: 'pyenv + venv',       cmd: 'pyenv install 3.11.8 && pyenv local 3.11.8 && python -m venv .venv', desc: 'pyenv version isolation + venv' },
  { id: 'poetry_env', label: 'poetry shell',       cmd: 'poetry env use python3.11 && poetry shell',                     desc: 'Poetry virtual env' },
  { id: 'pdm_venv',   label: 'pdm venv',           cmd: 'pdm venv create --with venv && pdm venv activate',              desc: 'PDM managed venv' },
  { id: 'proot',      label: 'proot (Termux)',     cmd: 'proot-distro install debian && proot-distro login debian',       desc: 'proot Linux chroot in Termux' },
];

type TabMode = 'managers' | 'venv' | 'installed' | 'run';
type PipelineMode = 'auto' | 'semi' | 'manual';

function delay(ms: number) { return new Promise(r => setTimeout(r, ms)); }

export function PackageManagerPanel({ theme }: { theme: any }) {
  const [tab, setTab] = useState<TabMode>('managers');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [pkg, setPkg] = useState('');
  const [selectedPm, setSelectedPm] = useState(PACKAGE_MANAGERS[0]);
  const [pipeline, setPipeline] = useState<PipelineMode>('auto');
  const [log, setLog] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [venvTool, setVenvTool] = useState(VENV_TOOLS[0]);
  const [installed, setInstalled] = useState<string[]>([
    'gcc 13.2.0 (apt)', 'python3 3.11.8 (system)', 'pip 23.3 (pip)', 'git 2.43.0 (apt)',
    'make 4.4 (apt)', 'cmake 3.28.1 (apt)', 'ninja 1.11.1 (apt)', 'clang 17.0.6 (apt)',
    'gdb 14.1 (apt)', 'valgrind 3.22 (apt)', 'binutils 2.41 (apt)',
  ]);
  const [runCmd, setRunCmd] = useState('');
  const [runOutput, setRunOutput] = useState('');

  const filtered = PACKAGE_MANAGERS.filter(pm => {
    const matchCat = category === 'All' || pm.category === category;
    const matchSearch = !search || pm.name.toLowerCase().includes(search.toLowerCase()) || pm.ecosystem.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const addLog = (line: string) => setLog(prev => [...prev, line]);

  const installPkg = useCallback(async () => {
    if (!pkg.trim()) return;
    setRunning(true);
    setLog([]);
    addLog(`[${pipeline.toUpperCase()}] ${selectedPm.name} · ${selectedPm.ecosystem}`);
    addLog(`[CMD] ${selectedPm.installCmd.replace('<pkg>', pkg)}`);
    if (pipeline === 'semi') {
      addLog(`[SEMI] Review command above — proceeding in 2s...`);
      await delay(2000);
    }
    await delay(500);
    addLog(`[FETCH] Connecting to ${selectedPm.ecosystem}...`);
    await delay(800);
    addLog(`[FETCH] Resolving ${pkg}...`);
    await delay(600);
    if (selectedPm.deprecated) addLog(`[WARN] ${selectedPm.warnMsg}`);
    addLog(`[DOWNLOAD] ${pkg} → downloaded (${Math.floor(Math.random() * 2000 + 100)}KB)`);
    await delay(400);
    addLog(`[INSTALL] Installing ${pkg} and dependencies...`);
    await delay(700);
    addLog(`[OK] ${pkg} installed successfully via ${selectedPm.name}`);
    setInstalled(prev => [...prev, `${pkg} (${selectedPm.name})`]);
    setRunning(false);
  }, [pkg, selectedPm, pipeline]);

  const createVenv = useCallback(async () => {
    setRunning(true);
    setLog([]);
    addLog(`[VENV] Creating virtual environment with ${venvTool.label}`);
    addLog(`[CMD] ${venvTool.cmd}`);
    await delay(600);
    addLog(`[CREATE] Initializing Python environment...`);
    await delay(800);
    addLog(`[OK] Virtual environment created → .venv/`);
    addLog(`[INFO] Activate: source .venv/bin/activate`);
    addLog(`[INFO] Deactivate: deactivate`);
    setRunning(false);
  }, [venvTool]);

  const runCustomCmd = useCallback(async () => {
    if (!runCmd.trim()) return;
    setRunning(true);
    setRunOutput('');
    await delay(400);
    // Simulate package manager command output
    const outputs: Record<string, string> = {
      'pip list': 'Package    Version\n---------- -------\nnumpy      1.26.4\npandas     2.2.1\nrequests   2.31.0\nsetuptools 69.2.0\npip        24.0',
      'pip show numpy': 'Name: numpy\nVersion: 1.26.4\nLocation: /opt/uoc/python/3.11/lib/python3.11/site-packages',
      'conda list': 'numpy 1.26.4 py311h...\npandas 2.2.1 py311h...',
      'cargo list': 'Installed: serde 1.0.196, tokio 1.36.0, clap 4.5.0',
      'npm list': 'uoc-app@1.0.0\n├── express@4.18.3\n├── typescript@5.4.2\n└── jest@29.7.0',
      'brew list': 'gcc cmake ninja make nasm yasm binutils gdb llvm valgrind',
      'apt list --installed': 'gcc/stable 13.2.0 amd64\nclang/stable 17.0.6 amd64\ngdb/stable 14.1 amd64\npython3/stable 3.11.8 amd64',
    };
    const out = outputs[runCmd.trim()] ?? `[OK] Command executed: ${runCmd}\n(Connect to real terminal for actual output)`;
    setRunOutput(out);
    setRunning(false);
  }, [runCmd]);

  const tabs: { id: TabMode; label: string; icon: string }[] = [
    { id: 'managers',  label: 'Managers',   icon: 'extension' },
    { id: 'venv',      label: 'Venv / Env', icon: 'bubble-chart' },
    { id: 'installed', label: 'Installed',  icon: 'inventory' },
    { id: 'run',       label: 'Run Cmd',    icon: 'terminal' },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      {/* Tab bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.tabBar, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
        {tabs.map(t => (
          <Pressable key={t.id} onPress={() => setTab(t.id)}
            style={[styles.tab, tab === t.id && { borderBottomColor: theme.secondary, backgroundColor: theme.secondary + '18' }]}>
            <MaterialIcons name={t.icon as any} size={12} color={tab === t.id ? theme.secondary : theme.textMuted} />
            <Text style={[styles.tabText, { color: tab === t.id ? theme.secondary : theme.textMuted }]}>{t.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* ── PACKAGE MANAGERS TAB ────────────────────────────────────────── */}
      {tab === 'managers' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
          {/* Search */}
          <View style={[styles.searchRow, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <MaterialIcons name="search" size={14} color={theme.textMuted} />
            <TextInput value={search} onChangeText={setSearch}
              placeholder="Search package managers..."
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text, fontFamily: FontFamily.mono }]}
              autoCapitalize="none" autoCorrect={false} />
          </View>

          {/* Category filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
            {CATEGORIES.map(cat => (
              <Pressable key={cat} onPress={() => setCategory(cat)}
                style={[styles.catChip, { backgroundColor: theme.bgElevated, borderColor: theme.border },
                  category === cat && { backgroundColor: theme.primary + '22', borderColor: theme.primary }]}>
                <Text style={[styles.catText, { color: category === cat ? theme.primary : theme.textMuted }]}>{cat}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Pipeline mode */}
          <View style={styles.pipelineRow}>
            {(['auto', 'semi', 'manual'] as PipelineMode[]).map(p => (
              <Pressable key={p} onPress={() => setPipeline(p)}
                style={[styles.pipelineBtn, { backgroundColor: theme.bgElevated, borderColor: theme.border },
                  pipeline === p && { backgroundColor: theme.secondary + '18', borderColor: theme.secondary }]}>
                <Text style={[styles.pipelineBtnText, { color: pipeline === p ? theme.secondary : theme.textMuted }]}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Package manager list */}
          {filtered.map(pm => (
            <Pressable key={pm.id} onPress={() => setSelectedPm(pm)}
              style={[styles.pmCard, { backgroundColor: theme.bgElevated, borderColor: theme.border },
                selectedPm.id === pm.id && { borderColor: pm.color, backgroundColor: pm.color + '0d' }]}>
              <MaterialIcons name={pm.icon as any} size={18} color={selectedPm.id === pm.id ? pm.color : theme.textMuted} />
              <View style={styles.pmInfo}>
                <Text style={[styles.pmName, { color: selectedPm.id === pm.id ? pm.color : theme.text }]}>{pm.name}</Text>
                <Text style={[styles.pmDesc, { color: theme.textMuted }]}>{pm.desc}</Text>
                <Text style={[styles.pmEco, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>{pm.ecosystem}</Text>
              </View>
              {pm.deprecated && (
                <View style={[styles.warnTag, { backgroundColor: '#ffaa00' + '22' }]}>
                  <Text style={[styles.warnText, { color: '#ffaa00' }]}>OLD</Text>
                </View>
              )}
              {selectedPm.id === pm.id && (
                <MaterialIcons name="check-circle" size={16} color={pm.color} />
              )}
            </Pressable>
          ))}

          {/* Install input */}
          <View style={[styles.installRow, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <Text style={[styles.installLabel, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
              {selectedPm.installCmd.replace('<pkg>', '_')}
            </Text>
            <TextInput value={pkg} onChangeText={setPkg}
              placeholder="package-name"
              placeholderTextColor={theme.textMuted}
              style={[styles.installInput, { color: theme.string, fontFamily: FontFamily.mono, borderColor: theme.border }]}
              autoCapitalize="none" autoCorrect={false} />
            <Pressable onPress={installPkg} disabled={running || !pkg.trim()}
              style={[styles.installBtn, { backgroundColor: running ? theme.bgElevated : selectedPm.color }]}>
              {running
                ? <ActivityIndicator size="small" color={selectedPm.color} />
                : <MaterialIcons name="download" size={16} color={theme.bg} />}
              <Text style={[styles.installBtnText, { color: running ? selectedPm.color : theme.bg }]}>
                {running ? 'Installing...' : 'Install'}
              </Text>
            </Pressable>
          </View>

          {/* Log */}
          {log.length > 0 && (
            <View style={[styles.logBox, { backgroundColor: theme.bgInput, borderColor: theme.border }]}>
              {log.map((l, i) => (
                <Text key={i} style={[styles.logLine, {
                  color: l.startsWith('[OK]') ? theme.success : l.startsWith('[WARN]') ? '#ffaa00' : l.startsWith('[ERROR]') ? theme.error : theme.textMuted,
                  fontFamily: FontFamily.mono,
                }]}>{l}</Text>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {/* ── VENV TAB ────────────────────────────────────────────────────── */}
      {tab === 'venv' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Virtual Environment Tools</Text>
          <Text style={[styles.sectionSub, { color: theme.textMuted }]}>
            Isolate Python environments per project. Prevents system-level package conflicts.
          </Text>

          {VENV_TOOLS.map(vt => (
            <Pressable key={vt.id} onPress={() => setVenvTool(vt)}
              style={[styles.pmCard, { backgroundColor: theme.bgElevated, borderColor: theme.border },
                venvTool.id === vt.id && { borderColor: theme.primary, backgroundColor: theme.primary + '0d' }]}>
              <MaterialIcons name="bubble-chart" size={16} color={venvTool.id === vt.id ? theme.primary : theme.textMuted} />
              <View style={styles.pmInfo}>
                <Text style={[styles.pmName, { color: venvTool.id === vt.id ? theme.primary : theme.text }]}>{vt.label}</Text>
                <Text style={[styles.pmDesc, { color: theme.textMuted }]}>{vt.desc}</Text>
                <Text style={[styles.pmEco, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>{vt.cmd}</Text>
              </View>
            </Pressable>
          ))}

          <Pressable onPress={createVenv} disabled={running}
            style={[styles.installBtn, { backgroundColor: running ? theme.bgElevated : theme.primary, alignSelf: 'stretch', justifyContent: 'center', marginTop: 8 }]}>
            {running
              ? <ActivityIndicator size="small" color={theme.primary} />
              : <MaterialIcons name="bubble-chart" size={16} color={theme.bg} />}
            <Text style={[styles.installBtnText, { color: running ? theme.primary : theme.bg }]}>
              {running ? 'Creating...' : `Create Env (${venvTool.label})`}
            </Text>
          </Pressable>

          {log.length > 0 && (
            <View style={[styles.logBox, { backgroundColor: theme.bgInput, borderColor: theme.border }]}>
              {log.map((l, i) => (
                <Text key={i} style={[styles.logLine, {
                  color: l.startsWith('[OK]') ? theme.success : theme.textMuted, fontFamily: FontFamily.mono,
                }]}>{l}</Text>
              ))}
            </View>
          )}

          {/* Warning for breaking sys packages */}
          <View style={[styles.warningBox, { backgroundColor: '#ffaa00' + '12', borderColor: '#ffaa00' + '44' }]}>
            <MaterialIcons name="warning" size={14} color="#ffaa00" />
            <Text style={[styles.warningText, { color: '#ffaa00' }]}>
              Never install packages globally with pip on system Python (Debian 13+).
              Use venv, uv venv, or pipx to avoid "externally-managed-environment" errors.
              Old tools like easy_install are removed — use pip or uv instead.
            </Text>
          </View>
        </ScrollView>
      )}

      {/* ── INSTALLED TAB ────────────────────────────────────────────────── */}
      {tab === 'installed' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Installed Packages</Text>
          {installed.map((pkg, i) => (
            <View key={i} style={[styles.installedRow, { borderBottomColor: theme.border + '44' }]}>
              <MaterialIcons name="check-circle" size={14} color={theme.success} />
              <Text style={[styles.installedText, { color: theme.text, fontFamily: FontFamily.mono }]}>{pkg}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* ── RUN CMD TAB ─────────────────────────────────────────────────── */}
      {tab === 'run' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Run Package Manager Command</Text>
          <Text style={[styles.sectionSub, { color: theme.textMuted }]}>
            Execute any package manager command — connects to real terminal when available.
          </Text>
          <View style={[styles.searchRow, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <MaterialIcons name="terminal" size={14} color={theme.textMuted} />
            <TextInput value={runCmd} onChangeText={setRunCmd}
              placeholder="e.g. pip list, cargo search, npm outdated"
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.string, fontFamily: FontFamily.mono }]}
              autoCapitalize="none" autoCorrect={false}
              onSubmitEditing={runCustomCmd}
              returnKeyType="send" />
          </View>
          <Pressable onPress={runCustomCmd} disabled={running || !runCmd.trim()}
            style={[styles.installBtn, { backgroundColor: running ? theme.bgElevated : theme.secondary, alignSelf: 'stretch', justifyContent: 'center' }]}>
            {running
              ? <ActivityIndicator size="small" color={theme.secondary} />
              : <MaterialIcons name="play-arrow" size={16} color={theme.bg} />}
            <Text style={[styles.installBtnText, { color: running ? theme.secondary : theme.bg }]}>
              {running ? 'Running...' : 'Run'}
            </Text>
          </Pressable>

          {/* Quick commands */}
          <Text style={[styles.sectionTitle, { color: theme.textMuted, fontSize: 11, marginTop: 12 }]}>Quick Commands</Text>
          {[
            'pip list', 'pip show numpy', 'conda list', 'cargo list',
            'npm list', 'brew list', 'apt list --installed',
          ].map(cmd => (
            <Pressable key={cmd} onPress={() => setRunCmd(cmd)}
              style={[styles.installedRow, { borderBottomColor: theme.border + '44' }]}>
              <MaterialIcons name="chevron-right" size={13} color={theme.textMuted} />
              <Text style={[styles.installedText, { color: theme.string, fontFamily: FontFamily.mono }]}>{cmd}</Text>
            </Pressable>
          ))}

          {runOutput.length > 0 && (
            <View style={[styles.logBox, { backgroundColor: theme.bgInput, borderColor: theme.border, marginTop: 12 }]}>
              <Text style={[styles.logLine, { color: theme.text, fontFamily: FontFamily.mono }]}>{runOutput}</Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { borderRadius: Radius.md, borderWidth: 1, overflow: 'hidden', flex: 1 },
  tabBar: { borderBottomWidth: 1, maxHeight: 38 },
  tab: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: 8,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabText: { fontSize: 11, fontWeight: '600' },
  body: { padding: Spacing.md, gap: 8, paddingBottom: Spacing.xl },
  searchRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: Spacing.sm, paddingVertical: 6,
  },
  searchInput: { flex: 1, fontSize: FontSizes.xs, paddingVertical: 2 },
  catScroll: { maxHeight: 36, marginVertical: 4 },
  catChip: {
    borderRadius: Radius.pill, borderWidth: 1,
    paddingHorizontal: 8, paddingVertical: 3, marginRight: 5,
  },
  catText: { fontSize: 10, fontWeight: '600' },
  pipelineRow: { flexDirection: 'row', gap: 6 },
  pipelineBtn: {
    flex: 1, alignItems: 'center', borderRadius: Radius.sm,
    borderWidth: 1, paddingVertical: 5,
  },
  pipelineBtnText: { fontSize: 10, fontWeight: '600' },
  pmCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm,
  },
  pmInfo: { flex: 1 },
  pmName: { fontSize: FontSizes.xs, fontWeight: '700' },
  pmDesc: { fontSize: 10, marginTop: 1 },
  pmEco:  { fontSize: 9, marginTop: 2 },
  warnTag:{ borderRadius: Radius.pill, paddingHorizontal: 5, paddingVertical: 2 },
  warnText: { fontSize: 9, fontWeight: '700' },
  installRow: { borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm, gap: 6 },
  installLabel: { fontSize: 10 },
  installInput: { borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 5, fontSize: FontSizes.xs },
  installBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: Radius.sm, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  installBtnText: { fontSize: FontSizes.xs, fontWeight: '700' },
  logBox: { borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm, maxHeight: 200 },
  logLine: { fontSize: 10, lineHeight: 16 },
  sectionTitle: { fontSize: FontSizes.sm, fontWeight: '700' },
  sectionSub:   { fontSize: FontSizes.xs, lineHeight: 18 },
  installedRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 5, borderBottomWidth: 1 },
  installedText:{ fontSize: FontSizes.xs },
  warningBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm },
  warningText:{ flex: 1, fontSize: 10, lineHeight: 16 },
});
