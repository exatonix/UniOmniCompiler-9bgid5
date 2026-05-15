// Powered by OnSpace.AI
// CodeEditor — WebView-based syntax-highlighted editor using CodeMirror 6
import React, { useRef, useCallback, useEffect } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { TerminalTheme } from '@/constants/theme';

interface Props {
  value: string;
  language: string;
  theme: TerminalTheme;
  fontSize: number;
  fontFamily: string;
  onChange?: (code: string) => void;
  readOnly?: boolean;
  height?: number;
}

function getLangMode(lang: string): string {
  const map: Record<string, string> = {
    c:       'c',
    cpp:     'cpp',
    ada:     'text/x-ada',
    python3: 'python',
    rust:    'rust',
    go:      'go',
    java:    'text/x-java',
    bash:    'shell',
    zsh:     'shell',
  };
  return map[lang] ?? 'text/plain';
}

function buildHTML(value: string, lang: string, theme: TerminalTheme, fontSize: number, fontFamily: string, readOnly: boolean): string {
  const escaped = value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; background: ${theme.bg}; }
  body { overflow: hidden; }
  #editor { height: 100vh; position: relative; }
  .CodeMirror {
    height: 100vh !important;
    background: ${theme.bg} !important;
    color: ${theme.text} !important;
    font-family: ${fontFamily}, 'Courier New', monospace !important;
    font-size: ${fontSize}px !important;
    line-height: 1.6 !important;
    border: none !important;
  }
  .CodeMirror-scroll { height: 100vh; }
  .CodeMirror-gutters { background: ${theme.bgSecondary} !important; border-right: 1px solid ${theme.border} !important; }
  .CodeMirror-linenumber { color: ${theme.textMuted} !important; }
  .CodeMirror-cursor { border-left: 2px solid ${theme.primary} !important; }
  .CodeMirror-selected { background: ${theme.primary}22 !important; }
  .cm-keyword  { color: ${theme.keyword} !important; font-weight: bold; }
  .cm-string   { color: ${theme.string} !important; }
  .cm-comment  { color: ${theme.comment} !important; font-style: italic; }
  .cm-number   { color: ${theme.number} !important; }
  .cm-def      { color: ${theme.primary} !important; }
  .cm-variable { color: ${theme.text} !important; }
  .cm-operator { color: ${theme.secondary} !important; }
  .cm-type     { color: ${theme.secondary} !important; }
  .cm-builtin  { color: ${theme.warning} !important; }
  .cm-atom     { color: ${theme.number} !important; }
  .cm-meta     { color: ${theme.textMuted} !important; }
  .cm-tag      { color: ${theme.error} !important; }
  .cm-activeline { background: ${theme.bgElevated} !important; }
  .CodeMirror-matchingbracket { background: ${theme.primary}33 !important; color: ${theme.primary} !important; font-weight: bold; }
</style>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/mode/clike/clike.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/mode/python/python.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/mode/rust/rust.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/mode/go/go.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/mode/shell/shell.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/addon/edit/matchbrackets.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/addon/edit/closebrackets.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/addon/selection/active-line.min.js"></script>
</head>
<body>
<div id="editor"></div>
<script>
  var mode = "${getLangMode(lang)}";
  var editor = CodeMirror(document.getElementById('editor'), {
    value: ${JSON.stringify(value)},
    mode: mode,
    lineNumbers: true,
    matchBrackets: true,
    autoCloseBrackets: true,
    styleActiveLine: true,
    indentUnit: 2,
    tabSize: 2,
    indentWithTabs: false,
    readOnly: ${readOnly ? 'true' : 'false'},
    lineWrapping: false,
    extraKeys: {
      "Tab": function(cm) { cm.replaceSelection("  "); }
    }
  });
  editor.on('change', function(cm) {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'change', value: cm.getValue() }));
    }
  });
  window.setCode = function(code) { editor.setValue(code); };
  window.getCode = function() { return editor.getValue(); };
</script>
</body>
</html>`;
}

export function CodeEditor({ value, language, theme, fontSize, fontFamily, onChange, readOnly = false, height = 320 }: Props) {
  const webRef = useRef<WebView>(null);

  const onMessage = useCallback((event: any) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'change' && onChange) {
        onChange(msg.value);
      }
    } catch { /* ignore */ }
  }, [onChange]);

  const html = buildHTML(value, language, theme, fontSize, fontFamily, readOnly);

  return (
    <View style={[styles.root, { height }]}>
      <WebView
        ref={webRef}
        source={{ html }}
        onMessage={onMessage}
        style={styles.web}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="always"
        allowFileAccess
        keyboardDisplayRequiresUserAction={false}
        automaticallyAdjustContentInsets={false}
        overScrollMode="never"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1e2a38',
  },
  web: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
