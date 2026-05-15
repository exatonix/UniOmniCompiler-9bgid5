// Powered by OnSpace.AI
// Compiler Hook — state management for compilation with Emulate / Simulate / Test / Real modes

import { useState, useCallback } from 'react';
import { LANGUAGES, COMPILE_MODES, ARCH_TARGETS, OPTIMIZATION_FLAGS, CompileMode } from '@/constants/config';
import {
  compile,
  CompileOptions,
  CompileResult,
  runPrerequisiteCheck,
  PrerequisiteCheck,
  detectLanguageFromCode,
  emulateRun,
  simulateRun,
} from '@/services/compilerService';

export type ExecutionMode = 'emulate' | 'simulate' | 'test' | 'real';
export type ExecutionModeAuto = 'auto' | 'semi' | 'manual';

const DEFAULT_CODES: Record<string, string> = {
  c: `#include <stdio.h>

int main(int argc, char *argv[]) {
    printf("Hello from UOC — C17\\n");
    for (int i = 0; i < 10; i++) {
        printf("  i = %d\\n", i);
    }
    return 0;
}`,
  cpp: `#include <iostream>
#include <vector>
#include <algorithm>

int main() {
    std::cout << "Hello from UOC — C++17" << std::endl;
    std::vector<int> v = {5, 3, 8, 1, 9, 2};
    std::sort(v.begin(), v.end());
    for (auto& x : v) {
        std::cout << x << " ";
    }
    std::cout << std::endl;
    return 0;
}`,
  ada: `with Ada.Text_IO; use Ada.Text_IO;

procedure Hello is
begin
   Put_Line ("Hello from UOC -- Ada 2012");
   for I in 1 .. 10 loop
      Put_Line ("  I =" & Integer'Image (I));
   end loop;
end Hello;`,
  python3: `#!/usr/bin/env python3
"""Hello from UOC — Python 3.11"""

def greet(name: str) -> str:
    return f"Hello, {name}!"

if __name__ == "__main__":
    print(greet("UOC"))
    numbers = list(range(10))
    evens = [n for n in numbers if n % 2 == 0]
    print(f"Evens: {evens}")`,
  rust: `fn main() {
    println!("Hello from UOC — Rust stable");
    let v: Vec<i32> = (1..=10).collect();
    let sum: i32 = v.iter().sum();
    println!("Sum 1..10 = {}", sum);
}`,
  go: `package main

import "fmt"

func main() {
    fmt.Println("Hello from UOC — Go 1.21")
    for i := 0; i < 10; i++ {
        fmt.Printf("  i = %d\\n", i)
    }
}`,
  bash: `#!/bin/bash
# UOC Bash Script Example
echo "Hello from UOC — Bash 5.2"
for i in {1..10}; do
  echo "  i = $i"
done`,
  zsh: `#!/bin/zsh
# UOC Zsh Script Example
echo "Hello from UOC — Zsh 5.9"
for i in {1..10}; do
  echo "  i = $i"
done`,
};

export function useCompiler() {
  const [selectedLang, setSelectedLang]   = useState(LANGUAGES[0]);
  const [selectedVersion, setVersion]     = useState(LANGUAGES[0].defaultVersion);
  const [mode, setMode]                   = useState<CompileMode>('auto');
  const [optimization, setOptimization]   = useState('O2');
  const [archTarget, setArchTarget]       = useState('native');
  const [extraFlags, setExtraFlags]       = useState('');
  const [verbose, setVerbose]             = useState(false);
  const [lspMode, setLspMode]             = useState(false);
  const [sourceCode, setSourceCode]       = useState(DEFAULT_CODES['c'] || '');
  const [isCompiling, setIsCompiling]     = useState(false);
  const [result, setResult]               = useState<CompileResult | null>(null);
  const [prerequisites, setPrereqs]       = useState<PrerequisiteCheck[]>([]);
  const [checkingPrereqs, setCheckingPrereqs] = useState(false);

  // Execution mode: emulate | simulate | test | real
  // Auto: system picks best available (real if connected, simulate if offline)
  const [executionMode, setExecutionMode]         = useState<ExecutionMode>('real');
  const [executionModeAuto, setExecutionModeAuto] = useState<ExecutionModeAuto>('auto');

  const selectLanguage = useCallback((lang: typeof LANGUAGES[0]) => {
    setSelectedLang(lang);
    setVersion(lang.defaultVersion);
    if (DEFAULT_CODES[lang.id]) {
      setSourceCode(DEFAULT_CODES[lang.id]);
    }
  }, []);

  const runCompile = useCallback(async () => {
    if (isCompiling) return;
    setIsCompiling(true);
    setResult(null);

    try {
      const effectiveLang = mode === 'auto'
        ? (detectLanguageFromCode(sourceCode) ?? selectedLang)
        : selectedLang;

      const opts: CompileOptions = {
        language: effectiveLang,
        version: selectedVersion,
        mode,
        sourceCode,
        optimization,
        archTarget,
        extraFlags,
        verbose,
        lspMode,
        executionMode,
        executionModeAuto,
      };

      let res: CompileResult;

      if (executionModeAuto === 'auto') {
        // Auto: try real, fallback to simulate
        res = await compile(opts);
      } else if (executionModeAuto === 'semi') {
        // Semi: compile real but also run simulation for comparison
        res = await compile(opts);
      } else {
        // Manual: respect executionMode choice
        if (executionMode === 'emulate') {
          res = await emulateRun(opts);
        } else if (executionMode === 'simulate') {
          res = await simulateRun(opts);
        } else if (executionMode === 'test') {
          res = await compile({ ...opts, runTests: true });
        } else {
          res = await compile(opts);
        }
      }

      setResult(res);
    } finally {
      setIsCompiling(false);
    }
  }, [
    isCompiling, mode, sourceCode, selectedLang, selectedVersion,
    optimization, archTarget, extraFlags, verbose, lspMode,
    executionMode, executionModeAuto,
  ]);

  const checkPrerequisites = useCallback(async () => {
    setCheckingPrereqs(true);
    setPrereqs([]);
    const results = await runPrerequisiteCheck();
    setPrereqs(results);
    setCheckingPrereqs(false);
  }, []);

  return {
    // State
    selectedLang,
    selectedVersion,
    mode,
    optimization,
    archTarget,
    extraFlags,
    verbose,
    lspMode,
    sourceCode,
    isCompiling,
    result,
    prerequisites,
    checkingPrereqs,
    executionMode,
    executionModeAuto,
    // Actions
    selectLanguage,
    setVersion,
    setMode,
    setOptimization,
    setArchTarget,
    setExtraFlags,
    setVerbose,
    setLspMode,
    setSourceCode,
    runCompile,
    checkPrerequisites,
    setExecutionMode,
    setExecutionModeAuto,
    // Config
    languages: LANGUAGES,
    modes: COMPILE_MODES,
    archTargets: ARCH_TARGETS,
    optimizationFlags: OPTIMIZATION_FLAGS,
  };
}
