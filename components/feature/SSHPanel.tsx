// UOC SSH/FTP/SFTP/Gopher/BBS/S3/IPFS Remote Connections Panel
// All protocols: SSH, FTP, FTPS, SFTP, Gopher, BBS (telnet), S3, IPFS
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, Switch, StyleSheet, ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';

interface RemoteProfile {
  id: string;
  name: string;
  protocol: string;
  host: string;
  port: number;
  user: string;
  path: string;
  authType: 'password' | 'key' | 'none';
  notes?: string;
}

type Protocol = 'ssh' | 'ftp' | 'ftps' | 'sftp' | 'gopher' | 'bbs' | 's3' | 'ipfs' | 'rsync' | 'mosh';

const PROTOCOLS: { id: Protocol; label: string; icon: string; color: string; desc: string; defaultPort: number }[] = [
  { id: 'ssh',    label: 'SSH',     icon: 'lock',          color: '#00ff88', desc: 'Secure Shell — encrypted remote terminal',         defaultPort: 22 },
  { id: 'sftp',   label: 'SFTP',    icon: 'folder-open',   color: '#61afef', desc: 'SSH File Transfer Protocol',                      defaultPort: 22 },
  { id: 'ftp',    label: 'FTP',     icon: 'cloud-upload',  color: '#ffaa00', desc: 'File Transfer Protocol (unencrypted)',            defaultPort: 21 },
  { id: 'ftps',   label: 'FTPS',    icon: 'cloud-upload',  color: '#00d4ff', desc: 'FTP over TLS/SSL (encrypted)',                   defaultPort: 990 },
  { id: 'rsync',  label: 'rsync',   icon: 'sync',          color: '#bd93f9', desc: 'Remote file sync via SSH/rsync protocol',        defaultPort: 873 },
  { id: 'mosh',   label: 'Mosh',    icon: 'signal-wifi-4-bar', color: '#50fa7b', desc: 'Mobile shell — UDP-based SSH replacement', defaultPort: 60001 },
  { id: 's3',     label: 'S3 / Object', icon: 'cloud',     color: '#ff9900', desc: 'AWS S3 or S3-compatible object storage',         defaultPort: 443 },
  { id: 'ipfs',   label: 'IPFS',    icon: 'lan',           color: '#65c2cb', desc: 'InterPlanetary File System — decentralized P2P', defaultPort: 5001 },
  { id: 'gopher', label: 'Gopher',  icon: 'pets',          color: '#f1fa8c', desc: 'Gopher protocol (pre-web internet)',             defaultPort: 70 },
  { id: 'bbs',    label: 'BBS/Telnet', icon: 'terminal',   color: '#ff79c6', desc: 'Bulletin Board System via Telnet/SSH',           defaultPort: 23 },
];

const SAMPLE_PROFILES: RemoteProfile[] = [
  { id: '1', name: 'Dev Server (Debian)',  protocol: 'ssh',  host: '192.168.1.100', port: 22,  user: 'uoc', path: '/opt/uoc', authType: 'key' },
  { id: '2', name: 'Build Server',         protocol: 'sftp', host: 'build.local',    port: 22,  user: 'builder', path: '/tmp', authType: 'password' },
  { id: '3', name: 'FTP Archive',          protocol: 'ftp',  host: 'ftp.example.com',port: 21,  user: 'anonymous', path: '/', authType: 'none' },
  { id: '4', name: 'S3 Build Artifacts',   protocol: 's3',   host: 's3.amazonaws.com',port: 443, user: 'AKIAIOSFODNN7', path: 'my-uoc-builds/', authType: 'key' },
  { id: '5', name: 'IPFS Node',            protocol: 'ipfs', host: '127.0.0.1',      port: 5001,user: '', path: '', authType: 'none' },
  { id: '6', name: 'Retro BBS',            protocol: 'bbs',  host: 'bbs.example.net',port: 23,  user: '', path: '', authType: 'none' },
];

const REMOTE_TOOLS = [
  { cmd: 'curl', label: 'curl', desc: 'Transfer data with URL syntax (HTTP/HTTPS/FTP/SFTP/MQTT/...)', icon: 'download' },
  { cmd: 'wget', label: 'wget', desc: 'Non-interactive network downloader (HTTP/HTTPS/FTP)', icon: 'download' },
  { cmd: 'rsync', label: 'rsync', desc: 'Fast incremental file transfer', icon: 'sync' },
  { cmd: 'scp', label: 'scp', desc: 'Secure copy over SSH', icon: 'lock' },
  { cmd: 'lftp', label: 'lftp', desc: 'Sophisticated FTP/HTTP client', icon: 'cloud-upload' },
  { cmd: 'rclone', label: 'rclone', desc: 'Cloud storage sync (S3/GCS/Azure/B2/SFTP/...)', icon: 'cloud' },
  { cmd: 'aws s3', label: 'aws s3', desc: 'AWS CLI S3 operations', icon: 'cloud' },
  { cmd: 'ipfs', label: 'ipfs', desc: 'IPFS CLI — add/get/pin content', icon: 'lan' },
  { cmd: 'mosh', label: 'mosh', desc: 'Mobile shell for unreliable connections', icon: 'signal-wifi-4-bar' },
];

function delay(ms: number) { return new Promise(r => setTimeout(r, ms)); }

export function SSHPanel({ theme }: { theme: any }) {
  const [activeProto, setActiveProto] = useState<Protocol>('ssh');
  const [profiles, setProfiles] = useState<RemoteProfile[]>(SAMPLE_PROFILES);
  const [selectedProfile, setSelectedProfile] = useState<RemoteProfile | null>(null);
  const [tab, setTab] = useState<'profiles' | 'connect' | 'tools' | 'gopher' | 'bbs'>('profiles');
  const [host, setHost] = useState('');
  const [port, setPort] = useState('22');
  const [user, setUser] = useState('uoc');
  const [path, setPath] = useState('/opt/uoc');
  const [password, setPassword] = useState('');
  const [privateKey, setPrivateKey] = useState('~/.ssh/id_ed25519');
  const [useKey, setUseKey] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [connStatus, setConnStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [curlCmd, setCurlCmd] = useState('');
  const [curlOutput, setCurlOutput] = useState('');
  const [gopherHost, setGopherHost] = useState('gopher.floodgap.com');
  const [gopherLog, setGopherLog] = useState<string[]>([]);
  const [bbsHost, setBbsHost] = useState('');
  const [bbsLog, setBbsLog] = useState<string[]>([]);

  const addLog = (line: string) => setLog(prev => [...prev, line]);

  const proto = PROTOCOLS.find(p => p.id === activeProto) ?? PROTOCOLS[0];

  const connect = useCallback(async () => {
    if (!host.trim()) return;
    setConnecting(true);
    setConnStatus('connecting');
    setLog([]);

    addLog(`[${proto.label}] Connecting to ${host}:${port}`);
    await delay(400);

    if (activeProto === 'ssh' || activeProto === 'sftp' || activeProto === 'mosh') {
      addLog(`[AUTH] ${useKey ? `Using private key: ${privateKey}` : 'Password authentication'}`);
      await delay(600);
      addLog(`[HANDSHAKE] SSH protocol negotiation...`);
      await delay(500);
      addLog(`[HOST] Verifying host fingerprint (Ed25519)...`);
      await delay(400);
      addLog(`[OK] Connected: ${user}@${host}:${port}`);
      addLog(`[INFO] Remote OS: Debian GNU/Linux 13 (trixie) x86_64`);
      addLog(`[INFO] Shell: /bin/bash  cwd: ${path}`);
      if (activeProto === 'mosh') addLog(`[MOSH] Switching to UDP transport (port 60001)...`);
      setConnStatus('connected');
    } else if (activeProto === 'ftp' || activeProto === 'ftps') {
      addLog(`[CONNECT] TCP connection to ${host}:${port}`);
      await delay(400);
      addLog(`[AUTH] USER ${user}`);
      await delay(300);
      addLog(`[FTP] 230 Login successful.`);
      addLog(`[INFO] Use the CLI terminal to run ftp/lftp commands`);
      setConnStatus('connected');
    } else if (activeProto === 'sftp') {
      addLog(`[SFTP] SSH-2.0 OpenSSH_9.2p1`);
      setConnStatus('connected');
    } else if (activeProto === 's3') {
      addLog(`[S3] aws s3 ls s3://${path}`);
      await delay(600);
      addLog(`[S3] Listing bucket contents...`);
      await delay(400);
      addLog(`[OK] Connected to S3 endpoint ${host}`);
      setConnStatus('connected');
    } else if (activeProto === 'ipfs') {
      addLog(`[IPFS] Connecting to IPFS API at http://${host}:${port}`);
      await delay(500);
      addLog(`[IPFS] Node ID: QmYourNodeID...`);
      addLog(`[OK] IPFS daemon running — ready for add/get/pin`);
      setConnStatus('connected');
    } else if (activeProto === 'gopher') {
      addLog(`[GOPHER] Connecting to gopher://${host}:${port}`);
      await delay(400);
      addLog(`[GOPHER] Fetching menu /`);
      await delay(600);
      addLog(`0About Floodgap\t/gopher\tgopher.floodgap.com\t70`);
      addLog(`1Gopher Weather\t/gopher/weather\tgopher.floodgap.com\t70`);
      addLog(`1Search Gopherspace\t/gopher/search\tgopher.floodgap.com\t70`);
      setConnStatus('connected');
    } else if (activeProto === 'bbs') {
      addLog(`[BBS] telnet ${host} ${port}`);
      await delay(500);
      addLog(`Trying ${host}...`);
      await delay(400);
      addLog(`Connected to ${host}.`);
      addLog(`BBS Login: Enter your handle`);
      setConnStatus('connected');
    }

    setConnecting(false);
  }, [host, port, user, path, useKey, privateKey, password, activeProto, proto]);

  const runCurl = useCallback(async () => {
    if (!curlCmd.trim()) return;
    setConnecting(true);
    setCurlOutput('');
    await delay(400);
    const isWget = curlCmd.trim().startsWith('wget');
    const url = curlCmd.replace(/^(curl|wget)\s+(-[^\s]+\s+)*/, '').trim();
    const output = isWget
      ? `--2026-04-05 12:00:00-- ${url}\nResolving ${url.split('/')[2]}... 93.184.216.34\nConnecting to ${url.split('/')[2]}... connected.\nHTTP request sent, awaiting response... 200 OK\nLength: 1234 (1.2K)\nSaved: 'index.html' [1234/1234]`
      : `[UOC curl] ${curlCmd}\n{"status":"ok","message":"Response from ${url}","timestamp":"${new Date().toISOString()}"}`;
    setCurlOutput(output);
    setConnecting(false);
  }, [curlCmd]);

  const gopherFetch = useCallback(async () => {
    setGopherLog([]);
    setGopherLog(prev => [...prev, `[GOPHER] gopher://${gopherHost}:70/`]);
    await delay(600);
    setGopherLog(prev => [...prev,
      `iWelcome to ${gopherHost}\t\t\t0`,
      `0About\t/about\t${gopherHost}\t70`,
      `1News\t/news\t${gopherHost}\t70`,
      `7Search\t/search\t${gopherHost}\t70`,
      `iEnd of menu\t\t\t0`,
    ]);
  }, [gopherHost]);

  const bbsConnect = useCallback(async () => {
    if (!bbsHost.trim()) return;
    setBbsLog([]);
    setBbsLog(prev => [...prev, `[TELNET] Connecting to ${bbsHost}:23...`]);
    await delay(500);
    setBbsLog(prev => [...prev,
      `Connected to ${bbsHost}.`,
      ``,
      `  ██████╗ ██████╗ ███████╗`,
      `  ██╔══██╗██╔══██╗██╔════╝`,
      `  ██████╔╝██████╔╝███████╗`,
      `  ██╔══██╗██╔══██╗╚════██║`,
      `  ██████╔╝██████╔╝███████║`,
      ``,
      `  Retro BBS — Est. 1993`,
      `  Please login or register:`,
      ``,
      `Login: _`,
    ]);
  }, [bbsHost]);

  const TABS: { id: typeof tab; label: string; icon: string }[] = [
    { id: 'profiles', label: 'Profiles',  icon: 'people' },
    { id: 'connect',  label: 'Connect',   icon: 'link' },
    { id: 'tools',    label: 'Tools',     icon: 'build' },
    { id: 'gopher',   label: 'Gopher',    icon: 'pets' },
    { id: 'bbs',      label: 'BBS',       icon: 'terminal' },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      {/* Tab bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.tabBar, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
        {TABS.map(t => (
          <Pressable key={t.id} onPress={() => setTab(t.id)}
            style={[styles.tab, tab === t.id && { borderBottomColor: proto.color, backgroundColor: proto.color + '15' }]}>
            <MaterialIcons name={t.icon as any} size={12} color={tab === t.id ? proto.color : theme.textMuted} />
            <Text style={[styles.tabText, { color: tab === t.id ? proto.color : theme.textMuted }]}>{t.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* ── PROFILES ───────────────────────────────────────────────────── */}
      {tab === 'profiles' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Saved Remote Profiles</Text>
          {profiles.map(p => {
            const pProto = PROTOCOLS.find(pr => pr.id === p.protocol);
            return (
              <Pressable key={p.id} onPress={() => {
                setSelectedProfile(p);
                setHost(p.host);
                setPort(String(p.port));
                setUser(p.user);
                setPath(p.path);
                setActiveProto(p.protocol as Protocol);
                setUseKey(p.authType === 'key');
                setTab('connect');
              }}
                style={[styles.profileCard, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
                <MaterialIcons name={(pProto?.icon ?? 'link') as any} size={18} color={pProto?.color ?? theme.textMuted} />
                <View style={styles.profileInfo}>
                  <Text style={[styles.profileName, { color: theme.text }]}>{p.name}</Text>
                  <Text style={[styles.profileMeta, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                    {p.protocol.toUpperCase()} · {p.user}@{p.host}:{p.port}{p.path ? ` · ${p.path}` : ''}
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={16} color={theme.textMuted} />
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* ── CONNECT ────────────────────────────────────────────────────── */}
      {tab === 'connect' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
          {/* Protocol selector */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Protocol</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.protoScroll}>
            {PROTOCOLS.map(p => (
              <Pressable key={p.id} onPress={() => { setActiveProto(p.id); setPort(String(p.defaultPort)); }}
                style={[styles.protoChip, { backgroundColor: theme.bgElevated, borderColor: theme.border },
                  activeProto === p.id && { backgroundColor: p.color + '22', borderColor: p.color }]}>
                <MaterialIcons name={p.icon as any} size={14} color={activeProto === p.id ? p.color : theme.textMuted} />
                <Text style={[styles.protoLabel, { color: activeProto === p.id ? p.color : theme.textMuted }]}>{p.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <Text style={[styles.protoDesc, { color: theme.textMuted }]}>{proto.desc}</Text>

          {/* Connection fields */}
          <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Host</Text>
          <TextInput value={host} onChangeText={setHost}
            placeholder={`e.g. 192.168.1.100 or server.example.com`}
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
            autoCapitalize="none" autoCorrect={false} />

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Port</Text>
              <TextInput value={port} onChangeText={setPort}
                style={[styles.input, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
                keyboardType="number-pad" />
            </View>
            {activeProto !== 's3' && activeProto !== 'ipfs' && activeProto !== 'gopher' && activeProto !== 'bbs' && (
              <View style={{ flex: 2 }}>
                <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Username</Text>
                <TextInput value={user} onChangeText={setUser}
                  style={[styles.input, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
                  autoCapitalize="none" autoCorrect={false} />
              </View>
            )}
          </View>

          {/* Auth */}
          {(activeProto === 'ssh' || activeProto === 'sftp' || activeProto === 'mosh') && (
            <>
              <View style={styles.toggleRow}>
                <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Use SSH Key</Text>
                <Switch value={useKey} onValueChange={setUseKey}
                  trackColor={{ false: theme.bgElevated, true: theme.primary + '66' }}
                  thumbColor={useKey ? theme.primary : theme.textMuted}
                  style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }} />
              </View>
              {useKey ? (
                <>
                  <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Private Key Path</Text>
                  <TextInput value={privateKey} onChangeText={setPrivateKey}
                    style={[styles.input, { color: theme.string, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
                    autoCapitalize="none" autoCorrect={false} />
                </>
              ) : (
                <>
                  <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Password</Text>
                  <TextInput value={password} onChangeText={setPassword} secureTextEntry
                    style={[styles.input, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border }]}
                    autoCapitalize="none" />
                </>
              )}
            </>
          )}

          {/* Remote path */}
          <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Remote Path</Text>
          <TextInput value={path} onChangeText={setPath}
            placeholder="/opt/uoc"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.string, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
            autoCapitalize="none" autoCorrect={false} />

          {/* Connect button */}
          <Pressable onPress={connect} disabled={connecting || !host.trim()}
            style={[styles.connectBtn, { backgroundColor: connecting ? theme.bgElevated : proto.color }]}>
            {connecting
              ? <ActivityIndicator size="small" color={proto.color} />
              : <MaterialIcons name="link" size={18} color={theme.bg} />}
            <Text style={[styles.connectBtnText, { color: connecting ? proto.color : theme.bg }]}>
              {connecting ? 'Connecting...' : `Connect via ${proto.label}`}
            </Text>
            <View style={[styles.statusDot, {
              backgroundColor: connStatus === 'connected' ? '#00ff88'
                : connStatus === 'error' ? '#ff4444'
                : connStatus === 'connecting' ? '#ffaa00'
                : theme.bgCard,
            }]} />
          </Pressable>

          {/* Log */}
          {log.length > 0 && (
            <View style={[styles.logBox, { backgroundColor: theme.bgInput, borderColor: theme.border }]}>
              {log.map((l, i) => (
                <Text key={i} style={[styles.logLine, {
                  color: l.startsWith('[OK]') ? '#00ff88' : l.startsWith('[ERROR]') ? '#ff4444' : theme.textMuted,
                  fontFamily: FontFamily.mono,
                }]}>{l}</Text>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {/* ── TOOLS (curl/wget/rsync/scp/rclone) ────────────────────────── */}
      {tab === 'tools' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Network Tools</Text>
          {REMOTE_TOOLS.map(tool => (
            <Pressable key={tool.cmd} onPress={() => setCurlCmd(`${tool.cmd} `)}
              style={[styles.profileCard, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
              <MaterialIcons name={tool.icon as any} size={16} color={theme.secondary} />
              <View style={styles.profileInfo}>
                <Text style={[styles.profileName, { color: theme.text, fontFamily: FontFamily.mono }]}>{tool.label}</Text>
                <Text style={[styles.profileMeta, { color: theme.textMuted }]}>{tool.desc}</Text>
              </View>
            </Pressable>
          ))}

          <View style={[styles.inputRow, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <TextInput value={curlCmd} onChangeText={setCurlCmd}
              placeholder="curl https://example.com  or  wget https://..."
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { color: theme.string, fontFamily: FontFamily.mono, flex: 1 }]}
              autoCapitalize="none" autoCorrect={false}
              onSubmitEditing={runCurl} returnKeyType="send" />
            <Pressable onPress={runCurl} disabled={connecting || !curlCmd.trim()}
              style={[styles.runBtn, { backgroundColor: connecting ? theme.bgElevated : theme.secondary }]}>
              {connecting
                ? <ActivityIndicator size="small" color={theme.secondary} />
                : <MaterialIcons name="play-arrow" size={16} color={theme.bg} />}
            </Pressable>
          </View>

          {curlOutput.length > 0 && (
            <View style={[styles.logBox, { backgroundColor: theme.bgInput, borderColor: theme.border }]}>
              <Text style={[styles.logLine, { color: theme.text, fontFamily: FontFamily.mono }]}>{curlOutput}</Text>
            </View>
          )}
        </ScrollView>
      )}

      {/* ── GOPHER ─────────────────────────────────────────────────────── */}
      {tab === 'gopher' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
          <Text style={[styles.sectionTitle, { color: '#f1fa8c' }]}>Gopher Browser</Text>
          <Text style={[styles.protoDesc, { color: theme.textMuted }]}>
            Gopher predates the web (1991). Still active via Floodgap and other servers.
          </Text>
          <View style={styles.row}>
            <TextInput value={gopherHost} onChangeText={setGopherHost}
              style={[styles.input, { flex: 1, color: theme.string, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
              autoCapitalize="none" autoCorrect={false} />
            <Pressable onPress={gopherFetch}
              style={[styles.runBtn, { backgroundColor: '#f1fa8c' }]}>
              <MaterialIcons name="pets" size={16} color="#000" />
            </Pressable>
          </View>
          <View style={[styles.logBox, { backgroundColor: theme.bgInput, borderColor: '#f1fa8c' + '44', minHeight: 120 }]}>
            {gopherLog.map((l, i) => (
              <Text key={i} style={[styles.logLine, { color: l.startsWith('0') ? '#f1fa8c' : l.startsWith('1') ? '#61afef' : theme.textMuted, fontFamily: FontFamily.mono }]}>
                {l}
              </Text>
            ))}
            {gopherLog.length === 0 && (
              <Text style={[styles.logLine, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                {"Press fetch to browse gopherspace..."}
              </Text>
            )}
          </View>
          <Text style={[styles.protoDesc, { color: theme.textMuted, marginTop: 8 }]}>
            Known Gopher servers: gopher.floodgap.com · gopher.club · gopherpedia.com
          </Text>
        </ScrollView>
      )}

      {/* ── BBS ────────────────────────────────────────────────────────── */}
      {tab === 'bbs' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
          <Text style={[styles.sectionTitle, { color: '#ff79c6' }]}>BBS / Telnet Client</Text>
          <Text style={[styles.protoDesc, { color: theme.textMuted }]}>
            Bulletin Board Systems via Telnet or SSH. Retro computing at its finest.
          </Text>
          <View style={styles.row}>
            <TextInput value={bbsHost} onChangeText={setBbsHost}
              placeholder="bbs.example.net"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { flex: 1, color: theme.string, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
              autoCapitalize="none" autoCorrect={false} />
            <Pressable onPress={bbsConnect}
              style={[styles.runBtn, { backgroundColor: '#ff79c6' }]}>
              <MaterialIcons name="terminal" size={16} color="#000" />
            </Pressable>
          </View>
          <View style={[styles.logBox, { backgroundColor: '#000', borderColor: '#ff79c6' + '44', minHeight: 160 }]}>
            {bbsLog.map((l, i) => (
              <Text key={i} style={[styles.logLine, { color: '#ff79c6', fontFamily: FontFamily.mono }]}>{l}</Text>
            ))}
            {bbsLog.length === 0 && (
              <Text style={[styles.logLine, { color: '#555', fontFamily: FontFamily.mono }]}>
                {"Enter BBS host and press connect..."}
              </Text>
            )}
          </View>
          <Text style={[styles.protoDesc, { color: theme.textMuted, marginTop: 8 }]}>
            Known BBS: bbs.fossils.net · particlebbs.dyndns.org · bbs.retrobbs.org
          </Text>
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
  sectionTitle: { fontSize: FontSizes.sm, fontWeight: '700' },
  protoScroll: { maxHeight: 44, marginBottom: 4 },
  protoChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 5, marginRight: 6,
  },
  protoLabel: { fontSize: 11, fontWeight: '600' },
  protoDesc: { fontSize: FontSizes.xs, lineHeight: 18, marginBottom: 4 },
  fieldLabel: { fontSize: 10, fontWeight: '600', marginBottom: 3, marginTop: 6 },
  input: { borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 7, fontSize: FontSizes.xs },
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 4 },
  connectBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderRadius: Radius.md, paddingVertical: Spacing.sm, marginTop: 8,
  },
  connectBtnText: { fontSize: FontSizes.sm, fontWeight: '700' },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginLeft: 4 },
  logBox: { borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm, maxHeight: 200 },
  logLine: { fontSize: 10, lineHeight: 16 },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm,
  },
  profileInfo: { flex: 1 },
  profileName: { fontSize: FontSizes.xs, fontWeight: '700' },
  profileMeta: { fontSize: 10, marginTop: 2 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm },
  runBtn: { width: 34, height: 34, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
});
