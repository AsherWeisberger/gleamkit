import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import type { Line, Token } from "../types";
import { FOG, PAPER, SAND } from "../types";

/** Motion-palette TextMate theme. Sand keywords, fog comments, paper body. */
const GLEAM_THEME = {
  name: "gleamkit",
  type: "dark" as const,
  fg: PAPER,
  bg: "#00000000",
  settings: [
    { settings: { foreground: PAPER, background: "#00000000" } },
    { scope: ["comment", "punctuation.definition.comment", "string.comment"], settings: { foreground: FOG, fontStyle: "italic" } },
    { scope: ["keyword", "keyword.control", "keyword.operator.new", "keyword.operator.expression", "storage", "storage.type", "storage.modifier"], settings: { foreground: SAND } },
    { scope: ["string", "string.quoted", "string.template", "punctuation.definition.string"], settings: { foreground: PAPER } },
    { scope: ["constant.numeric", "constant.language", "constant.character", "constant.other"], settings: { foreground: SAND } },
    { scope: ["entity.name.function", "support.function", "meta.function-call"], settings: { foreground: PAPER } },
    { scope: ["entity.name.type", "entity.name.class", "support.type", "support.class"], settings: { foreground: SAND, fontStyle: "italic" } },
    { scope: ["variable", "variable.other", "variable.parameter"], settings: { foreground: PAPER } },
    { scope: ["punctuation", "meta.brace"], settings: { foreground: FOG } },
    { scope: ["entity.name.tag", "punctuation.definition.tag"], settings: { foreground: SAND } },
    { scope: ["entity.other.attribute-name"], settings: { foreground: FOG } },
    { scope: ["support.type.property-name", "meta.object-literal.key"], settings: { foreground: SAND } },
    { scope: ["invalid"], settings: { foreground: PAPER } },
  ],
};

const LANG_FILES: Record<string, () => Promise<{ default: unknown }>> = {
  javascript: () => import("shiki/langs/javascript.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  go: () => import("shiki/langs/go.mjs"),
  rust: () => import("shiki/langs/rust.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  bash: () => import("shiki/langs/bash.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
  toml: () => import("shiki/langs/toml.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  java: () => import("shiki/langs/java.mjs"),
  kotlin: () => import("shiki/langs/kotlin.mjs"),
  swift: () => import("shiki/langs/swift.mjs"),
  c: () => import("shiki/langs/c.mjs"),
  cpp: () => import("shiki/langs/cpp.mjs"),
  csharp: () => import("shiki/langs/csharp.mjs"),
  php: () => import("shiki/langs/php.mjs"),
  ruby: () => import("shiki/langs/ruby.mjs"),
  graphql: () => import("shiki/langs/graphql.mjs"),
  docker: () => import("shiki/langs/docker.mjs"),
  scss: () => import("shiki/langs/scss.mjs"),
  xml: () => import("shiki/langs/xml.mjs"),
  lua: () => import("shiki/langs/lua.mjs"),
  elixir: () => import("shiki/langs/elixir.mjs"),
  zig: () => import("shiki/langs/zig.mjs"),
};

let core: HighlighterCore | null = null;
let boot: Promise<HighlighterCore> | null = null;

export function bundledLangIds() {
  return Object.keys(LANG_FILES);
}

const CORE = ["javascript", "typescript", "tsx", "jsx", "python", "json", "html", "css", "bash"];

export async function bootHighlighter(): Promise<HighlighterCore> {
  if (core) return core;
  if (boot) return boot;
  boot = (async () => {
    const loadOne = async (id: string) => {
      try {
        const mod = await LANG_FILES[id]();
        return mod.default;
      } catch (err) {
        console.warn("lang skip", id, err);
        return null;
      }
    };
    const first = (await Promise.all(CORE.map(loadOne))).filter(Boolean) as never[];
    const hl = await createHighlighterCore({
      langs: first,
      themes: [GLEAM_THEME as never],
      engine: createJavaScriptRegexEngine(),
    });
    core = hl;
    void (async () => {
      for (const id of Object.keys(LANG_FILES)) {
        if (CORE.includes(id)) continue;
        const lang = await loadOne(id);
        if (lang) {
          try {
            await hl.loadLanguage(lang as never);
          } catch {
            /* skip */
          }
        }
      }
    })();
    return hl;
  })();
  return boot;
}

const cache = new Map<string, Line[]>();

function plainLines(code: string): Line[] {
  return code.split("\n").map((raw) => ({
    raw,
    tokens: raw.length ? [{ text: raw, color: PAPER }] : [],
  }));
}

export async function tokenize(code: string, lang: string): Promise<Line[]> {
  const key = lang + "\u0000" + code;
  const hit = cache.get(key);
  if (hit) return hit;
  try {
    const hl = await bootHighlighter();
    const use = hl.getLoadedLanguages().includes(lang as never) ? lang : "javascript";
    const result = hl.codeToTokens(code, { lang: use as never, theme: "gleamkit" });
    const lines: Line[] = result.tokens.map((row, i) => ({
      raw: code.split("\n")[i] ?? "",
      tokens: row.map((t) => {
        const token: Token = { text: t.content, color: t.color || PAPER };
        const style = String(t.fontStyle || "");
        if (style.includes("italic") && style.includes("bold")) token.fontStyle = "italic-bold";
        else if (style.includes("italic")) token.fontStyle = "italic";
        else if (style.includes("bold")) token.fontStyle = "bold";
        return token;
      }),
    }));
    if (cache.size > 48) cache.clear();
    cache.set(key, lines);
    return lines;
  } catch {
    return plainLines(code);
  }
}

export function tokenizeSyncFallback(code: string): Line[] {
  return plainLines(code);
}
