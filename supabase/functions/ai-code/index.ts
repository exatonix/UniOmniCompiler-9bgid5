// UOC AI Code Intelligence Edge Function
// Clean, pseudo, suggest, improve, revise, explain code using OnSpace AI
import { corsHeaders } from '../_shared/cors.ts';

const OPERATIONS = {
  clean: (lang: string) =>
    `You are an expert ${lang} code reviewer. Clean and reformat the following code: fix indentation, remove dead code, fix naming conventions, remove redundant comments, ensure proper style. Return ONLY the cleaned code with no extra explanation.`,

  pseudo: (_: string) =>
    `You are a computer science teacher. Convert the following code to clear pseudocode that explains the algorithm step by step. Use plain English with structured indentation. Return ONLY the pseudocode.`,

  suggest: (lang: string) =>
    `You are an expert ${lang} developer. Analyze the following code and provide 3-7 specific, actionable improvement suggestions. Format each as: [SUGGESTION N] Title\nDetail\n\nReturn ONLY the suggestions list.`,

  improve: (lang: string) =>
    `You are an expert ${lang} developer. Rewrite the following code to be more efficient, readable, and idiomatic. Apply best practices, optimize algorithms, and improve error handling. Return ONLY the improved code.`,

  revise: (lang: string) =>
    `You are an expert ${lang} code reviewer. Carefully revise the following code to fix bugs, security issues, undefined behavior, memory leaks, and logical errors. Annotate each fix with a comment. Return ONLY the revised code.`,

  explain: (lang: string) =>
    `You are an expert ${lang} developer and teacher. Explain the following code in detail: what it does, how it works, key algorithms used, and any important patterns. Use clear, concise English.`,

  selfcompile: (lang: string) =>
    `You are an expert compiler engineer. The following is ${lang} source code for a compiler/program. Analyze whether it can compile itself (self-hosting), what dependencies it needs, and what the compilation command would be. Then provide a hypothetical compilation plan and output. Be technical and precise.`,

  complexity: (_: string) =>
    `You are an expert algorithm analyst. Analyze the following code and provide: 1) Time complexity (Big-O) for each function, 2) Space complexity, 3) Cyclomatic complexity estimate, 4) Any complexity hotspots. Format clearly with sections.`,

  test: (lang: string) =>
    `You are an expert ${lang} testing engineer. Generate comprehensive unit tests for the following code. Include edge cases, boundary conditions, and error cases. Use the appropriate testing framework for ${lang}. Return ONLY the test code.`,

  document: (lang: string) =>
    `You are an expert ${lang} developer. Generate comprehensive documentation comments (docstrings, JSDoc, Doxygen, etc. as appropriate for ${lang}) for the following code. Include parameter descriptions, return values, examples, and throws. Return ONLY the documented code.`,
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const apiKey = Deno.env.get('ONSPACE_AI_API_KEY');
    const baseUrl = Deno.env.get('ONSPACE_AI_BASE_URL');

    if (!apiKey || !baseUrl) {
      throw new Error('OnSpace AI not configured');
    }

    const { operation, sourceCode, language, languageName, userInstruction } = await req.json();

    const systemPrompt = OPERATIONS[operation as keyof typeof OPERATIONS]?.(languageName || language)
      ?? OPERATIONS.suggest(languageName || language);

    const userMessage = userInstruction
      ? `${userInstruction}\n\n\`\`\`${language}\n${sourceCode}\n\`\`\``
      : `\`\`\`${language}\n${sourceCode}\n\`\`\``;

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`AI error: ${response.status} ${errText}`);
    }

    const data = await response.json();
    const result = data.choices?.[0]?.message?.content ?? '';

    return new Response(JSON.stringify({ result, operation, success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ result: '', success: false, error: msg }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
