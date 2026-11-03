import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useApp } from '../context/AppContext';

export interface CodeBlockProps {
  code: string;
  filename?: string;
  lang?: string;
}

type TokenType =
  | 'keyword'
  | 'decorator'
  | 'string'
  | 'number'
  | 'literal'
  | 'type'
  | 'function'
  | 'comment'
  | 'punct'
  | 'operator'
  | 'bash-cmd'
  | 'bash-flag'
  | 'text';

interface Token {
  type: TokenType;
  text: string;
}

const TS_KEYWORDS = new Set([
  'import', 'export', 'from', 'as', 'default', 'class', 'interface', 'type', 'enum',
  'implements', 'extends', 'constructor', 'function', 'const', 'let', 'var', 'return',
  'if', 'else', 'switch', 'case', 'break', 'try', 'catch', 'finally', 'throw', 'new',
  'typeof', 'instanceof', 'await', 'async', 'yield', 'public', 'private', 'protected',
  'readonly', 'static', 'abstract', 'override', 'get', 'set', 'this', 'super', 'in', 'of'
]);

const LITERALS = new Set(['true', 'false', 'null', 'undefined']);

const BUILTIN_TYPES = new Set([
  'string', 'number', 'boolean', 'any', 'unknown', 'never', 'void', 'symbol', 'bigint',
  'Promise', 'Observable', 'Array', 'Record', 'Partial', 'Required', 'Readonly', 'Pick',
  'Omit', 'Date', 'RegExp', 'Map', 'Set', 'Buffer', 'INestApplication', 'NestFastifyApplication'
]);

const BASH_COMMANDS = new Set([
  'npm', 'npx', 'nest', 'yarn', 'pnpm', 'git', 'cd', 'curl', 'node', 'docker', 'docker-compose',
  'cat', 'mkdir', 'rm', 'mv', 'cp', 'echo', 'touch', 'brew', 'sudo'
]);

// Official docs.nestjs.com syntax highlight color palette
const SYNTAX_COLORS: Record<TokenType, string> = {
  keyword: '#93d7f1',    // NestJS light cyan blue
  decorator: '#f23551',  // NestJS signature ruby red
  string: '#ffc093',     // Warm peach
  number: '#ffc093',     // Warm peach
  literal: '#ffc093',    // Warm peach
  type: '#7ee787',       // Mint green
  function: '#ffda98',   // Golden yellow
  comment: '#7a8186',    // Muted steel gray
  punct: '#c6bfc0',      // Soft light gray
  operator: '#93d7f1',   // Cyan
  'bash-cmd': '#93d7f1', // Cyan for commands
  'bash-flag': '#ffda98',// Gold for flags
  text: '#f2eff0',       // Crisp text
};

function tokenizeTypeScript(code: string): Token[] {
  const tokens: Token[] = [];
  const regex = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(@[a-zA-Z0-9_$]+)|(\b\d+(?:\.\d+)?\b)|([a-zA-Z_$][a-zA-Z0-9_$]*)|([\r\n]+|[ \t]+)|([^\s\w$]+)/g;

  let match: RegExpExecArray | null;
  while ((match = regex.exec(code)) !== null) {
    const [, comment, str, decorator, number, word, whitespace, punct] = match;

    if (comment) {
      tokens.push({ type: 'comment', text: comment });
    } else if (str) {
      tokens.push({ type: 'string', text: str });
    } else if (decorator) {
      tokens.push({ type: 'decorator', text: decorator });
    } else if (number) {
      tokens.push({ type: 'number', text: number });
    } else if (word) {
      if (TS_KEYWORDS.has(word)) {
        tokens.push({ type: 'keyword', text: word });
      } else if (LITERALS.has(word)) {
        tokens.push({ type: 'literal', text: word });
      } else if (BUILTIN_TYPES.has(word) || /^[A-Z][a-zA-Z0-9_$]*$/.test(word)) {
        tokens.push({ type: 'type', text: word });
      } else {
        const nextIdx = regex.lastIndex;
        const rest = code.slice(nextIdx).match(/^\s*\(/);
        if (rest) {
          tokens.push({ type: 'function', text: word });
        } else {
          tokens.push({ type: 'text', text: word });
        }
      }
    } else if (whitespace) {
      tokens.push({ type: 'text', text: whitespace });
    } else if (punct) {
      if (punct === '=' || punct === '=>' || punct === ':' || punct === '?' || punct === '||' || punct === '&&') {
        tokens.push({ type: 'operator', text: punct });
      } else {
        tokens.push({ type: 'punct', text: punct });
      }
    }
  }
  return tokens;
}

function tokenizeBash(code: string): Token[] {
  const tokens: Token[] = [];
  const lines = code.split('\n');

  lines.forEach((line, lineIdx) => {
    if (lineIdx > 0) {
      tokens.push({ type: 'text', text: '\n' });
    }

    const trimmed = line.trim();
    if (trimmed.startsWith('#')) {
      tokens.push({ type: 'comment', text: line });
      return;
    }

    const parts = line.split(/(\s+)/);
    parts.forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        tokens.push({ type: 'text', text: part });
      } else if (part === '$') {
        tokens.push({ type: 'comment', text: part });
      } else if (BASH_COMMANDS.has(part)) {
        tokens.push({ type: 'bash-cmd', text: part });
      } else if (part.startsWith('-')) {
        tokens.push({ type: 'bash-flag', text: part });
      } else if (part.startsWith('"') || part.startsWith("'")) {
        tokens.push({ type: 'string', text: part });
      } else {
        tokens.push({ type: 'string', text: part });
      }
    });
  });

  return tokens;
}

function tokenizeJson(code: string): Token[] {
  const tokens: Token[] = [];
  const regex = /("(?:\\.|[^"\\])*")|(\b\d+(?:\.\d+)?\b)|(\b(?:true|false|null)\b)|([\r\n]+|[ \t]+)|([^\s\w$]+)/g;

  let match: RegExpExecArray | null;
  while ((match = regex.exec(code)) !== null) {
    const [, str, number, literal, whitespace, punct] = match;
    if (str) {
      // If followed by :, it's a property key
      const nextIdx = regex.lastIndex;
      const isKey = code.slice(nextIdx).match(/^\s*:/);
      tokens.push({ type: isKey ? 'keyword' : 'string', text: str });
    } else if (number) {
      tokens.push({ type: 'number', text: number });
    } else if (literal) {
      tokens.push({ type: 'literal', text: literal });
    } else if (whitespace) {
      tokens.push({ type: 'text', text: whitespace });
    } else if (punct) {
      tokens.push({ type: 'punct', text: punct });
    }
  }
  return tokens;
}

function tokenizeCode(code: string, lang = 'typescript'): Token[] {
  const normalizedLang = (lang || '').toLowerCase().trim();
  if (normalizedLang === 'bash' || normalizedLang === 'sh' || normalizedLang === 'shell' || code.trim().startsWith('$')) {
    return tokenizeBash(code);
  }
  if (normalizedLang === 'json') {
    return tokenizeJson(code);
  }
  return tokenizeTypeScript(code);
}

export const CodeBlock = React.memo(function CodeBlock({ code, filename, lang }: CodeBlockProps) {
  const { c, fs } = useApp();
  const [copied, setCopied] = useState(false);

  const tokens = useMemo(() => tokenizeCode(code, lang), [code, lang]);

  const monoFont = Platform.select({ ios: 'Menlo', default: 'monospace' });
  const displayLang = (filename?.endsWith('.json') ? 'json' : lang || 'typescript').toUpperCase();

  return (
    <View
      style={{
        backgroundColor: '#151112',
        borderRadius: 12,
        marginVertical: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      {/* Code Header Bar with Filename / Language & Copy button */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 14,
          paddingVertical: 9,
          backgroundColor: '#1c1819',
          borderBottomWidth: 1,
          borderBottomColor: 'rgba(255, 255, 255, 0.08)',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, paddingRight: 8 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.red }} />
          <Text
            numberOfLines={1}
            style={{
              color: '#FFFFFF',
              fontSize: fs(12),
              fontWeight: '700',
              fontFamily: monoFont,
              letterSpacing: 0.3,
            }}
          >
            {filename || displayLang}
          </Text>
        </View>

        <Pressable
          hitSlop={10}
          onPress={async () => {
            await Clipboard.setStringAsync(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            backgroundColor: copied ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255, 255, 255, 0.08)',
            paddingHorizontal: 9,
            paddingVertical: 4,
            borderRadius: 6,
            borderWidth: 1,
            borderColor: copied ? '#22C55E' : 'rgba(255, 255, 255, 0.12)',
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Ionicons
            name={copied ? 'checkmark' : 'copy-outline'}
            size={13}
            color={copied ? '#22C55E' : '#C6BFC0'}
          />
          <Text
            style={{
              color: copied ? '#22C55E' : '#C6BFC0',
              fontSize: fs(11),
              fontWeight: '700',
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </Text>
        </Pressable>
      </View>

      {/* Code Text Content */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: 14 }}>
        <Text
          style={{
            fontFamily: monoFont,
            fontSize: fs(13),
            lineHeight: fs(21),
            letterSpacing: 0.2,
          }}
        >
          {tokens.map((tok, index) => (
            <Text
              key={index}
              style={{
                color: SYNTAX_COLORS[tok.type] || SYNTAX_COLORS.text,
                fontStyle: tok.type === 'comment' ? 'italic' : 'normal',
                fontWeight: tok.type === 'decorator' || tok.type === 'keyword' ? '700' : '400',
              }}
            >
              {tok.text}
            </Text>
          ))}
        </Text>
      </ScrollView>
    </View>
  );
});
