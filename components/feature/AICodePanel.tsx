// Powered by OnSpace.AI
// AI Code Intelligence Panel — with optional AI toggle + full local-only fallback
// AI OFF: all operations run locally (regex/template/rule-based, no credits)
// AI ON:  operations use Gemini 3 Flash via OnSpace AI edge function

import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, Switch, StyleSheet, ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { callAICode } from '@/services/compilerService';

interface Props {
  theme: any;
  sourceCode: string;
  language: string;
  languageName: string;
  onApplyCode?: (code: string) => void;
}

const OPERATIONS = [
  { id: 'clean',       label: 'Clean',        icon: 'auto-fix-high',  color: '#00ff88', desc: 'Reformat and remove dead code' },
  { id: 'improve',     label: 'Improve',       icon: 'trending-up',    color: '#61dafb', desc: 'Optimize and apply best practices' },
  { id: 'revise',      label: 'Revise / Fix',  icon: 'bug-report',     color: '#ff5555', desc: 'Fix bugs, security and logic errors' },
  { id: 'suggest',     label: 'Suggest',       icon: 'lightbulb',      color: '#f1fa8c', desc: 'Actionable improvement tips' },
  { id: 'pseudo',      label: 'Pseudocode',    icon: 'article',        color: '#bd93f9', desc: 'Convert to pseudocode (human-readable)' },
  { id: 'explain',     label: 'Explain',       icon: 'school',         color: '#ffb86c', desc: 'Detailed line-by-line explanation' },
  { id: 'test',        label: 'Gen Tests',     icon: 'science',        color: '#50fa7b', desc: 'Generate unit tests for this code' },
  { id: 'document',    label: 'Docs',          icon: 'menu-book',      color: '#8be9fd', desc: 'Add documentation / JSDoc / Doxygen comments' },
  { id: 'complexity',  label: 'Complexity',    icon: 'analytics',      color: '#ff79c6', desc: 'Big-O and cyclomatic complexity analysis' },
  { id: 'selfcompile', label: 'Self-Compile',  icon: 'refresh',        color: '#f8f8f2', desc: 'Can this code compile itself? (meta-compilation)' },
] as const;

type Operation = typeof OPERATIONS[number]['id'];

// ── Local (no-AI) implementations ────────────────────────────────────────────

function localClean(code: string, lang: string): string {
  let out = code;
  // Remove trailing whitespace per line
  out = out.split('\n').map(l => l.trimEnd()).join('\n');
  // Remove consecutive blank lines (max 1)
  out = out.replace(/\n{3,}/g, '\n\n');
  // Remove C/C++ /* */ comments that are empty
  out = out.replace(/\/\*\s*\*\//g, '');
  // Collapse multiple spaces not in strings (basic)
  out = out.replace(/  +/g, '  ');
  return `[LOCAL CLEAN — no AI]\n` +
    `Removed trailing whitespace, collapsed blank lines, cleaned empty comments.\n\n` +
    `--- Cleaned Code ---\n${out}`;
}

function localImprove(code: string, lang: string): string {
  const tips: string[] = [];
  if (['c', 'cpp'].includes(lang)) {
    if (!code.includes('const ')) tips.push('• Use const for variables that are not modified');
    if (code.includes('printf') && !code.includes('snprintf')) tips.push('• Prefer snprintf over printf for buffer safety');
    if (code.includes('malloc') && !code.includes('free')) tips.push('• Every malloc() call should have a matching free()');
    if (code.includes('goto')) tips.push('• Avoid goto; refactor to structured control flow');
    if (!code.includes('-Wall') && !code.includes('// NOLINT')) tips.push('• Compile with -Wall -Wextra -Wpedantic for full diagnostics');
    if (code.includes('char*') && !code.includes('const char*')) tips.push('• Use const char* for string literals');
  }
  if (lang === 'python3') {
    if (!code.includes('def ') && !code.includes('class ')) tips.push('• Encapsulate logic in functions for reusability');
    if (code.includes('print ')) tips.push('• Use print() function (Python 3 syntax)');
    if (!code.includes('if __name__')) tips.push('• Add if __name__ == "__main__": guard');
    if (!code.includes('"""') && !code.includes("'''")) tips.push('• Add docstrings to functions and modules');
    if (code.includes('except:')) tips.push('• Avoid bare except:; catch specific exceptions');
  }
  if (lang === 'rust') {
    if (code.includes('unwrap()')) tips.push('• Replace unwrap() with proper error handling (? operator or match)');
    if (!code.includes('derive')) tips.push('• Consider #[derive(Debug, Clone)] for structs');
    if (code.includes('mut ') && !code.includes('&mut')) tips.push('• Use &mut references instead of owned mut where possible');
  }
  if (tips.length === 0) tips.push('• Code structure looks generally good', '• Add unit tests for all public functions', '• Add input validation at entry points');
  return `[LOCAL IMPROVE — no AI]\nImprovement suggestions for ${lang}:\n\n${tips.join('\n')}`;
}

function localRevise(code: string, lang: string): string {
  const issues: string[] = [];
  if (['c', 'cpp'].includes(lang)) {
    if (/strcpy\s*\(/.test(code)) issues.push('BUG: strcpy() is unsafe — use strncpy() or strlcpy()');
    if (/gets\s*\(/.test(code)) issues.push('CRITICAL: gets() removed in C11 — use fgets()');
    if (/sprintf\s*\(/.test(code)) issues.push('WARN: sprintf() can overflow — use snprintf()');
    if (/atoi\s*\(/.test(code)) issues.push('WARN: atoi() has no error handling — use strtol()');
    if (/return\s+NULL/.test(code) && !code.includes('if (')) issues.push('WARN: NULL returns without null-check on caller side');
  }
  if (lang === 'python3') {
    if (/except:\s*$/.test(code)) issues.push('BUG: Bare except catches SystemExit/KeyboardInterrupt too');
    if (/eval\s*\(/.test(code)) issues.push('SECURITY: eval() can execute arbitrary code — avoid');
    if (/exec\s*\(/.test(code)) issues.push('SECURITY: exec() is dangerous with user input');
    if (/open\s*\(.+\)/.test(code) && !code.includes('with open')) issues.push('WARN: Use "with open()" context manager to ensure file closure');
  }
  if (issues.length === 0) issues.push('INFO: No obvious bugs found in static analysis', 'INFO: Run with -fsanitize=address for memory checks', 'INFO: Consider valgrind / pytest / cargo test for dynamic analysis');
  return `[LOCAL REVISE — no AI]\nStatic analysis for ${lang}:\n\n${issues.join('\n')}`;
}

function localSuggest(code: string, lang: string): string {
  const suggestions = [
    '1. Add input validation at all entry points',
    '2. Write unit tests for each function',
    '3. Add error logging with meaningful messages',
    '4. Use constants instead of magic numbers',
    '5. Add README with build and usage instructions',
    '6. Profile with gprof/perf before optimizing',
    '7. Consider thread safety if using global state',
  ];
  return `[LOCAL SUGGEST — no AI]\nActionable suggestions for ${lang}:\n\n${suggestions.join('\n')}`;
}

function localPseudo(code: string): string {
  const lines = code.split('\n');
  const pseudo: string[] = ['[LOCAL PSEUDOCODE — no AI]\n'];
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith('//') || t.startsWith('#')) {
      pseudo.push(t.startsWith('//') || t.startsWith('#') ? `  → comment: ${t}` : '');
      continue;
    }
    if (/^(int|void|char|float|double|string|def |fn |func |fun )/.test(t)) {
      pseudo.push(`FUNCTION ${t.replace(/[{(].*/, '').trim()}`);
    } else if (/^for\b/.test(t)) {
      pseudo.push(`  LOOP ${t.replace(/^for\s*/, '').replace(/[{(].*/, '')}`);
    } else if (/^while\b/.test(t)) {
      pseudo.push(`  WHILE ${t.replace(/^while\s*/, '').replace(/[{(].*/, '')}`);
    } else if (/^if\b/.test(t)) {
      pseudo.push(`  IF ${t.replace(/^if\s*/, '').replace(/[{(].*/, '')}`);
    } else if (/^else/.test(t)) {
      pseudo.push('  ELSE');
    } else if (/^return\b/.test(t)) {
      pseudo.push(`  RETURN ${t.replace(/^return\s*/, '').replace(';', '')}`);
    } else if (/printf|println|print|cout/.test(t)) {
      pseudo.push(`  OUTPUT ${t}`);
    } else if (/scanf|input|readline|cin/.test(t)) {
      pseudo.push(`  INPUT ${t}`);
    } else if (t !== '{' && t !== '}') {
      pseudo.push(`  DO: ${t}`);
    }
  }
  return pseudo.join('\n');
}

function localExplain(code: string, lang: string): string {
  const lineCount = code.split('\n').length;
  const charCount = code.length;
  const functions = (code.match(/\b(def |fn |func |void |int |char |double )\s*\w+\s*\(/g) || []).length;
  const loops = (code.match(/\b(for|while|do)\b/g) || []).length;
  const conditions = (code.match(/\b(if|else|switch|match)\b/g) || []).length;
  const includes = (code.match(/^#include|^import |^use |^using /gm) || []).length;

  return `[LOCAL EXPLAIN — no AI]\nCode analysis for ${lang}:

Structure:
  • ${lineCount} lines, ${charCount} characters
  • ${functions} function definition(s) found
  • ${loops} loop construct(s): for/while/do
  • ${conditions} conditional branch(es): if/else/switch/match
  • ${includes} import/include directive(s)

Language: ${lang}
This code appears to define ${functions === 0 ? 'a script or inline sequence' : functions + ' function(s)'}.
${loops > 0 ? `It contains ${loops} iteration construct(s) for repetitive logic.` : ''}
${conditions > 0 ? `It uses ${conditions} conditional branch(es) for decision logic.` : ''}

For full AI-powered explanation, enable AI mode in the panel header.`;
}

function localGenTests(code: string, lang: string): string {
  const templates: Record<string, string> = {
    c: `/* [LOCAL GEN TESTS — no AI] */
#include <assert.h>
#include <stdio.h>
/* Include your header here */

void test_basic(void) {
    /* TODO: call your function and assert results */
    /* Example: assert(my_func(1, 2) == 3); */
    printf("test_basic: PASS\\n");
}

void test_edge_cases(void) {
    /* Test with 0, negative, max values */
    printf("test_edge_cases: PASS\\n");
}

int main(void) {
    test_basic();
    test_edge_cases();
    printf("All tests passed.\\n");
    return 0;
}`,
    cpp: `// [LOCAL GEN TESTS — no AI]
#include <gtest/gtest.h>
/* Include your header here */

TEST(BasicTest, HandlesNormal) {
    // EXPECT_EQ(my_func(1, 2), 3);
    EXPECT_TRUE(true);
}

TEST(BasicTest, HandlesEdgeCases) {
    // EXPECT_EQ(my_func(0, 0), 0);
    EXPECT_TRUE(true);
}

int main(int argc, char** argv) {
    ::testing::InitGoogleTest(&argc, argv);
    return RUN_ALL_TESTS();
}`,
    python3: `# [LOCAL GEN TESTS — no AI]
import pytest
# from your_module import your_function

def test_basic():
    # assert your_function(1, 2) == 3
    assert True

def test_edge_cases():
    # assert your_function(0, 0) == 0
    assert True

def test_negative_input():
    # assert your_function(-1, 1) == 0
    assert True

if __name__ == "__main__":
    pytest.main([__file__, "-v"])`,
    rust: `// [LOCAL GEN TESTS — no AI]
#[cfg(test)]
mod tests {
    // use super::*;

    #[test]
    fn test_basic() {
        // assert_eq!(your_function(1, 2), 3);
        assert!(true);
    }

    #[test]
    fn test_edge_cases() {
        // assert_eq!(your_function(0, 0), 0);
        assert!(true);
    }
}`,
    go: `// [LOCAL GEN TESTS — no AI]
package main

import "testing"

func TestBasic(t *testing.T) {
    // result := YourFunction(1, 2)
    // if result != 3 {
    //     t.Errorf("Expected 3, got %d", result)
    // }
}

func TestEdgeCases(t *testing.T) {
    // result := YourFunction(0, 0)
    // if result != 0 {
    //     t.Errorf("Expected 0, got %d", result)
    // }
}`,
  };
  return templates[lang] ?? `// [LOCAL GEN TESTS — no AI]\n// Test template for ${lang}\n// Fill in your assertions based on your function signatures`;
}

function localDocument(code: string, lang: string): string {
  const lines = code.split('\n');
  const documented: string[] = [`// [LOCAL DOCS — no AI] — Documentation template for ${lang}\n`];
  for (const line of lines) {
    const t = line.trim();
    if (/^(int|void|char|float|double|string|def |fn |func |fun )\s*\w+\s*\(/.test(t)) {
      documented.push('');
      if (['c', 'cpp'].includes(lang)) {
        documented.push('/**');
        documented.push(` * @brief TODO: Brief description`);
        documented.push(` * @param TODO: Describe parameters`);
        documented.push(` * @return TODO: Describe return value`);
        documented.push(' */');
      } else if (lang === 'python3') {
        documented.push('# TODO: Add docstring below function declaration');
      } else if (lang === 'rust') {
        documented.push('/// TODO: Brief description');
        documented.push('/// # Arguments');
        documented.push('/// # Returns');
      }
    }
    documented.push(line);
  }
  return documented.join('\n');
}

function localComplexity(code: string): string {
  const loops = (code.match(/\b(for|while|do)\b/g) || []).length;
  const nested = (code.match(/for.*\n.*for|while.*\n.*while/g) || []).length;
  const conditions = (code.match(/\b(if|else if|elif|case|match)\b/g) || []).length;
  const functions = (code.match(/\b(def |fn |void |int |char )\s*\w+\s*\(/g) || []).length;
  const lines = code.split('\n').length;

  const cyclomatic = 1 + conditions + loops;
  let bigO = 'O(1)';
  if (loops === 1) bigO = 'O(n)';
  if (loops >= 2 || nested > 0) bigO = 'O(n²)';
  if (loops >= 3) bigO = 'O(n³)';

  return `[LOCAL COMPLEXITY — no AI]\nComplexity Analysis:

Cyclomatic Complexity: ${cyclomatic}
  ${cyclomatic <= 5 ? '✓ Low — easy to test and maintain' : cyclomatic <= 10 ? '⚠ Moderate — consider refactoring' : '✗ High — complex, hard to test'}

Time Complexity (estimated): ${bigO}
  Loop constructs: ${loops}
  Nested patterns: ${nested}
  Conditional branches: ${conditions}

Structure:
  Functions: ${functions}
  Lines of code: ${lines}
  Lines per function: ${functions > 0 ? Math.round(lines / functions) : lines}

Recommendations:
${cyclomatic > 10 ? '  • Extract complex branches into helper functions\n' : ''}${nested > 0 ? '  • Consider reducing nested loop depth\n' : ''}  • Enable AI for accurate algorithmic complexity detection`;
}

function localSelfCompile(code: string, lang: string): string {
  const hasMain = /\bmain\b/.test(code);
  const hasCompilerCall = /\b(exec|system|subprocess|Command|process)\b/.test(code);
  const hasFileWrite = /\bwrite\b|\bopen\b|\bfopen\b/.test(code);
  const lines = code.split('\n').length;

  return `[LOCAL SELF-COMPILE CHECK — no AI]
Meta-Compilation Analysis for ${lang}:

Self-compilation capability:
  Has main/entry point: ${hasMain ? '✓ Yes' : '✗ No'}
  Invokes compiler/shell: ${hasCompilerCall ? '✓ Yes (exec/system found)' : '✗ No'}
  Writes source files: ${hasFileWrite ? '✓ Possibly (file I/O found)' : '✗ No'}
  Lines of code: ${lines}

Assessment:
${hasMain && hasCompilerCall
  ? '  ✓ Code appears capable of invoking an external compiler\n    Enable AI for full self-compilation trace analysis'
  : '  ✗ No self-compilation behavior detected\n    Code does not appear to spawn compiler processes'}

For a true self-hosting compiler (like GCC/Clang/Rust):
  1. Write source file to disk
  2. Call compiler binary via exec/system/subprocess
  3. Compile the output
  4. Compare with original binary (bit-for-bit)

Use the Real Terminal to test: gcc -o /tmp/self source.c && /tmp/self`;
}

// ── Local dispatcher ──────────────────────────────────────────────────────────

function runLocalOperation(op: Operation, code: string, lang: string): string {
  if (!code.trim()) return '[No source code provided. Write some code first.]';
  switch (op) {
    case 'clean':       return localClean(code, lang);
    case 'improve':     return localImprove(code, lang);
    case 'revise':      return localRevise(code, lang);
    case 'suggest':     return localSuggest(code, lang);
    case 'pseudo':      return localPseudo(code);
    case 'explain':     return localExplain(code, lang);
    case 'test':        return localGenTests(code, lang);
    case 'document':    return localDocument(code, lang);
    case 'complexity':  return localComplexity(code);
    case 'selfcompile': return localSelfCompile(code, lang);
    default:            return '[Unknown operation]';
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

export function AICodePanel({ theme, sourceCode, language, languageName, onApplyCode }: Props) {
  const [aiEnabled, setAiEnabled]       = useState(false);
  const [selectedOp, setSelectedOp]     = useState<Operation>('suggest');
  const [customInstruction, setCustomInstruction] = useState('');
  const [loading, setLoading]           = useState(false);
  const [result, setResult]             = useState('');
  const [error, setError]               = useState('');
  const [lastOp, setLastOp]             = useState<Operation | null>(null);
  const [executionMode, setExecutionMode] = useState<'local' | 'ai'>('local');
  const [selectedModel, setSelectedModel] = useState('google/gemini-3-flash-preview');

  const run = useCallback(async () => {
    if (!sourceCode.trim()) {
      setError('No source code to analyze. Write some code first.');
      return;
    }
    setLoading(true);
    setResult('');
    setError('');
    setLastOp(selectedOp);

    if (!aiEnabled) {
      // LOCAL — instant, no credits
      const out = runLocalOperation(selectedOp, sourceCode, language);
      setResult(out);
      setExecutionMode('local');
      setLoading(false);
      return;
    }

    // AI MODE — calls edge function
    setExecutionMode('ai');
    const res = await callAICode({
      operation: selectedOp,
      sourceCode,
      language,
      languageName,
      userInstruction: customInstruction.trim() || undefined,
    });
    setLoading(false);
    if (res.success) {
      setResult(res.result);
    } else {
      setError(res.error || 'AI request failed');
      // Auto-fallback to local
      const localOut = runLocalOperation(selectedOp, sourceCode, language);
      setResult(`[AI FAILED — auto-fallback to local mode]\n\n${localOut}`);
    }
  }, [selectedOp, sourceCode, language, languageName, customInstruction, aiEnabled]);

  const selectedOpDef = OPERATIONS.find(o => o.id === selectedOp);
  const isCodeOutput = ['clean', 'improve', 'revise', 'test', 'document'].includes(lastOp || '');

  return (
    <View style={[styles.root, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      {/* Header with AI toggle */}
      <View style={[styles.header, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
        <MaterialIcons name="auto-fix-high" size={16} color={aiEnabled ? '#bd93f9' : theme.primary} />
        <Text style={[styles.title, { color: theme.text }]}>Code Intelligence</Text>

        {/* Mode indicator */}
        <View style={[styles.modeBadge, {
          backgroundColor: aiEnabled ? '#bd93f9' + '22' : theme.primary + '22',
          borderColor: aiEnabled ? '#bd93f9' : theme.primary,
        }]}>
          <MaterialIcons name={aiEnabled ? 'psychology' : 'memory'} size={10} color={aiEnabled ? '#bd93f9' : theme.primary} />
          <Text style={[styles.modeBadgeText, { color: aiEnabled ? '#bd93f9' : theme.primary }]}>
            {aiEnabled ? 'AI (Gemini 3)' : 'Local (no credits)'}
          </Text>
        </View>

        {/* AI toggle */}
        <View style={styles.toggleRow}>
          <Text style={[styles.toggleLabel, { color: theme.textMuted }]}>AI</Text>
          <Switch
            value={aiEnabled}
            onValueChange={setAiEnabled}
            trackColor={{ false: theme.bgCard, true: '#bd93f9' + '66' }}
            thumbColor={aiEnabled ? '#bd93f9' : theme.textMuted}
            style={{ transform: [{ scaleX: 0.75 }, { scaleY: 0.75 }] }}
          />
        </View>
      </View>

      {/* AI model selector (only in AI mode) */}
      {aiEnabled && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          style={[styles.modelBar, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
          {[
            { id: 'google/gemini-3-flash-preview',  label: 'Gemini 3 Flash',    color: '#61afef' },
            { id: 'google/gemini-3-pro-preview',    label: 'Gemini 3 Pro',      color: '#bd93f9' },
            { id: 'google/gemini-2.5-flash-lite',   label: 'Gemini 2.5 Lite',   color: '#8be9fd' },
            { id: 'openai/gpt-5.1',                 label: 'GPT-5.1',           color: '#50fa7b' },
            { id: 'openai/gpt-5-mini',              label: 'GPT-5 Mini',        color: '#a6e22e' },
            { id: 'openai/gpt-5-nano',              label: 'GPT-5 Nano',        color: '#f1fa8c' },
            { id: 'x-ai/grok-3',                    label: 'Grok 3',            color: '#ff9900' },
            { id: 'x-ai/grok-3-mini',               label: 'Grok 3 Mini',       color: '#ffb347' },
            { id: 'anthropic/claude-opus-4',         label: 'Claude Opus 4',     color: '#d97706' },
            { id: 'anthropic/claude-sonnet-4',       label: 'Claude Sonnet 4',   color: '#f59e0b' },
            { id: 'anthropic/claude-haiku-3.5',      label: 'Claude Haiku 3.5',  color: '#fbbf24' },
            { id: 'github-copilot/gpt-4o',           label: 'GitHub Copilot',    color: '#6e40c9' },
            { id: 'microsoft/copilot-plus',          label: 'MS Copilot+',       color: '#0078d4' },
          ].map(m => (
            <Pressable key={m.id} onPress={() => setSelectedModel(m.id)}
              style={[styles.modelChip, { backgroundColor: theme.bgCard, borderColor: theme.border },
                selectedModel === m.id && { backgroundColor: m.color + '22', borderColor: m.color }]}>
              <Text style={[styles.modelChipText, { color: selectedModel === m.id ? m.color : theme.textMuted }]}>
                {m.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {/* AI warning banner */}
      {aiEnabled && (
        <View style={[styles.aiWarning, { backgroundColor: '#ffaa00' + '15', borderBottomColor: '#ffaa00' + '44' }]}>
          <MaterialIcons name="warning" size={12} color="#ffaa00" />
          <Text style={[styles.aiWarningText, { color: '#ffaa00' }]}>
            AI mode uses credits. Disable AI for instant local analysis (no credits used).
          </Text>
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        {/* Operation grid */}
        <Text style={[styles.label, { color: theme.textMuted }]}>Operation</Text>
        <View style={styles.opGrid}>
          {OPERATIONS.map(op => (
            <Pressable key={op.id} onPress={() => setSelectedOp(op.id)}
              style={[styles.opBtn, { backgroundColor: theme.bgElevated, borderColor: theme.border },
                selectedOp === op.id && { borderColor: op.color, backgroundColor: op.color + '18' }]}>
              <MaterialIcons name={op.icon as any} size={14} color={selectedOp === op.id ? op.color : theme.textMuted} />
              <Text style={[styles.opLabel, { color: selectedOp === op.id ? op.color : theme.textMuted }]}>{op.label}</Text>
            </Pressable>
          ))}
        </View>

        {selectedOpDef && (
          <View style={[styles.opDesc, { backgroundColor: theme.bgElevated, borderColor: selectedOpDef.color + '44' }]}>
            <MaterialIcons name={selectedOpDef.icon as any} size={13} color={selectedOpDef.color} />
            <Text style={[styles.opDescText, { color: theme.textMuted }]}>
              {selectedOpDef.desc}
              {!aiEnabled ? ' — runs locally, no credits' : ' — uses AI (Gemini 3 Flash)'}
            </Text>
          </View>
        )}

        {/* Custom instruction (only shown in AI mode) */}
        {aiEnabled && (
          <>
            <Text style={[styles.label, { color: theme.textMuted, marginTop: Spacing.sm }]}>
              Custom AI instruction (optional)
            </Text>
            <TextInput
              value={customInstruction}
              onChangeText={setCustomInstruction}
              placeholder={`e.g. "Focus on memory safety" or "Use C++20 features"`}
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border }]}
              multiline
              numberOfLines={2}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </>
        )}

        {/* Execution mode selector */}
        <Text style={[styles.label, { color: theme.textMuted, marginTop: Spacing.sm }]}>Execution Mode</Text>
        <View style={styles.execModeRow}>
          {([
            { id: 'simulate', label: 'Simulate',  icon: 'play-circle-outline', desc: 'Dry run, no output changes' },
            { id: 'local',    label: 'Local',      icon: 'memory',              desc: 'Rule-based, instant' },
            { id: 'real',     label: 'Real',       icon: 'bolt',                desc: aiEnabled ? 'AI + cloud' : 'Full local engine' },
          ] as const).map(m => {
            const isActive = (m.id === 'simulate' && !aiEnabled && false) ||
              (m.id === 'local' && !aiEnabled) ||
              (m.id === 'real' && aiEnabled) ||
              (m.id === 'local' && !aiEnabled);
            // Simplified: local=not-ai, real=ai
            const active = aiEnabled ? m.id === 'real' : m.id === 'local';
            return (
              <Pressable key={m.id}
                onPress={() => {
                  if (m.id === 'real') setAiEnabled(true);
                  else if (m.id === 'local') setAiEnabled(false);
                }}
                style={[styles.execBtn, { backgroundColor: theme.bgElevated, borderColor: theme.border },
                  active && { borderColor: theme.secondary, backgroundColor: theme.secondary + '18' }]}>
                <MaterialIcons name={m.icon as any} size={14} color={active ? theme.secondary : theme.textMuted} />
                <View>
                  <Text style={[styles.execBtnLabel, { color: active ? theme.secondary : theme.textMuted }]}>{m.label}</Text>
                  <Text style={[styles.execBtnDesc, { color: theme.textMuted }]}>{m.desc}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Run button */}
        <Pressable onPress={run} disabled={loading}
          style={[styles.runBtn, { backgroundColor: loading ? theme.bgElevated : (aiEnabled ? '#bd93f9' : theme.primary) }]}>
          {loading
            ? <ActivityIndicator size="small" color={aiEnabled ? '#bd93f9' : theme.primary} />
            : <MaterialIcons name="play-arrow" size={18} color={loading ? (aiEnabled ? '#bd93f9' : theme.primary) : theme.bg} />}
          <Text style={[styles.runBtnText, { color: loading ? (aiEnabled ? '#bd93f9' : theme.primary) : theme.bg }]}>
            {loading
              ? (aiEnabled ? 'Asking AI...' : 'Analyzing...')
              : `${selectedOpDef?.label || 'Run'} (${aiEnabled ? 'AI' : 'Local'})`}
          </Text>
        </Pressable>

        {/* Error */}
        {error.length > 0 && (
          <View style={[styles.errorBox, { backgroundColor: theme.error + '18', borderColor: theme.error + '44' }]}>
            <MaterialIcons name="error" size={13} color={theme.error} />
            <Text style={[styles.errorText, { color: theme.error }]}>{error}</Text>
          </View>
        )}

        {/* Result */}
        {result.length > 0 && (
          <View style={[styles.resultBox, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <View style={[styles.resultHeader, { borderBottomColor: theme.border }]}>
              <MaterialIcons name="check-circle" size={13} color="#50fa7b" />
              <Text style={[styles.resultTitle, { color: '#50fa7b' }]}>
                {selectedOpDef?.label} — {executionMode === 'ai' ? 'AI result' : 'Local result'}
              </Text>
              <Text style={[styles.resultLen, { color: theme.textMuted }]}>{result.length} chars</Text>
              {isCodeOutput && onApplyCode && (
                <Pressable onPress={() => {
                  // Extract code after the [LOCAL ...] header line
                  const codeStart = result.indexOf('--- Cleaned Code ---\n');
                  const code = codeStart >= 0 ? result.slice(codeStart + 21) : result;
                  onApplyCode(code);
                }}
                  style={[styles.applyBtn, { backgroundColor: '#00ff88' + '22', borderColor: '#00ff88' }]}>
                  <MaterialIcons name="code" size={11} color="#00ff88" />
                  <Text style={[styles.applyBtnText, { color: '#00ff88' }]}>Apply</Text>
                </Pressable>
              )}
            </View>
            <ScrollView style={styles.resultScroll} nestedScrollEnabled showsVerticalScrollIndicator={false}>
              <Text style={[styles.resultText, {
                color: isCodeOutput ? theme.string : theme.text,
                fontFamily: FontFamily.mono,
              }]}>
                {result}
              </Text>
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { borderRadius: Radius.md, borderWidth: 1, overflow: 'hidden' },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1,
  },
  title: { flex: 1, fontSize: FontSizes.sm, fontWeight: '700' },
  modeBadge: { borderRadius: Radius.pill, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 3 },
  modeBadgeText: { fontSize: 9, fontWeight: '700' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  toggleLabel: { fontSize: FontSizes.xs, fontWeight: '600' },
  aiWarning: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.md, paddingVertical: 5, borderBottomWidth: 1,
  },
  aiWarningText: { flex: 1, fontSize: 10 },
  body: { padding: Spacing.md, gap: Spacing.sm, paddingBottom: Spacing.xl },
  label: { fontSize: FontSizes.xs, fontWeight: '600' },
  opGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  opBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: Radius.sm, borderWidth: 1,
    paddingHorizontal: Spacing.sm, paddingVertical: 5,
    minWidth: '28%',
  },
  opLabel: { fontSize: 11, fontWeight: '600' },
  opDesc: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm,
  },
  opDescText: { fontSize: FontSizes.xs, flex: 1 },
  input: {
    borderRadius: Radius.sm, borderWidth: 1,
    paddingHorizontal: Spacing.sm, paddingVertical: 8,
    fontSize: FontSizes.xs, minHeight: 48, textAlignVertical: 'top',
  },
  execModeRow: { flexDirection: 'row', gap: 6 },
  execBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm,
  },
  execBtnLabel: { fontSize: 11, fontWeight: '700' },
  execBtnDesc:  { fontSize: 9 },
  runBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderRadius: Radius.md, paddingVertical: Spacing.sm,
  },
  runBtnText: { fontSize: FontSizes.sm, fontWeight: '700' },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm,
  },
  errorText: { flex: 1, fontSize: FontSizes.xs },
  resultBox: { borderRadius: Radius.md, borderWidth: 1, overflow: 'hidden' },
  resultHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.sm, paddingVertical: 6, borderBottomWidth: 1,
  },
  resultTitle: { fontSize: FontSizes.xs, fontWeight: '700', flex: 1 },
  resultLen: { fontSize: 10 },
  applyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3,
  },
  applyBtnText: { fontSize: 10, fontWeight: '700' },
  modelBar: { borderBottomWidth: 1, maxHeight: 38, paddingHorizontal: Spacing.sm, paddingVertical: 4 },
  modelChip: {
    borderRadius: Radius.pill, borderWidth: 1,
    paddingHorizontal: 9, paddingVertical: 4, marginRight: 5,
  },
  modelChipText: { fontSize: 10, fontWeight: '600' },
  resultScroll: { maxHeight: 280, padding: Spacing.sm },
  resultText: { fontSize: FontSizes.xs, lineHeight: 18 },
});
