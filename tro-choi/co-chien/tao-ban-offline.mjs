// Bundler deliberately limited to Cổ Chiến's own JS modules. No dependencies.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const root = dirname(fileURLToPath(import.meta.url));
const modules = ['rules', 'ai', 'sim', 'rooms', 'art', 'local', 'client'];
const names = /^[A-Za-z_$][\w$]*$/;
const importLine = /^import\s*\{([^}]+)\}\s*from\s+(['"])\.\/([a-z-]+)\.js\2\s*;[ \t]*\n?/gm;
const exportLine = /^export (const|let|function|class|async function) ([A-Za-z_$][\w$]*)\b/gm;
const takeLocal = /\bimport\(\s*(['"])\.\/local\.js\1\s*\)/g;
const suspicious = /^\s*(?:import|export)(?=[\s{*"])|\bimport\s*\(/m;
const ident = n => n.replaceAll('-', '_');

export function taoBanOffline(dir = root) {
  const files = new Map();
  const get = base => readFileSync(join(dir, base + '.js'), 'utf8').replace(/\r\n/g, '\n');
  const server = get('may-chu');
  if (!/^import\s+(['"])\.\.\/may-chu-phong\.js\1\s*;/m.test(server) || !/^export const SERVER\s*=/m.test(server)) {
    throw new Error('may-chu.js: wire-up changed; review the offline SERVER stub');
  }
  files.set('may-chu', { values: ['SERVER'] });

  for (const base of modules) {
    const imports = [], values = [], reads = new Set();
    let source = get(base).replace(importLine, (_line, raw, _quote, from) => {
      const list = raw.split(',').map(t => t.trim()).filter(Boolean);
      const fromModule = files.get(from);
      if (!fromModule || from === 'local') throw new Error(base + ': unexpected static import of ' + from);
      const mapped = list.map(field => {
        const [value, alias = value, ...rest] = field.split(/\s+as\s+/);
        if (rest.length || !names.test(value) || !names.test(alias) || !fromModule.values.includes(value) || reads.has(alias)) {
          throw new Error(base + ': unsupported or missing import ' + field + ' from ' + from);
        }
        reads.add(alias);
        if (from === 'rules' && value === 'N') {
          if (alias !== 'N') throw new Error(base + ': N is a live lexical binding and cannot be aliased');
          return null;
        }
        return value === alias ? value : value + ': ' + alias;
      }).filter(Boolean);
      if (mapped.length) imports.push(`const { ${mapped.join(', ')} } = __cc_${ident(from)};`);
      return '';
    }).replace(exportLine, (_line, kind, name) => {
      if (kind === 'let' && (base !== 'rules' || name !== 'N')) throw new Error(base + ': unsupported extra mutable export ' + name);
      if (values.includes(name)) throw new Error(base + ': duplicate export ' + name);
      values.push(name);
      return `${kind} ${name}`;
    });
    if (base === 'client') {
      let uses = 0;
      source = source.replace(takeLocal, () => { uses++; return '__cc_openLocal()'; });
      if (uses !== 1) throw new Error(base + ': expected exactly one lazy import of local.js');
    }
    if (suspicious.test(source)) throw new Error(base + ': unsupported module syntax; update generator explicitly');
    files.set(base, { imports, values, source: source.trimEnd() });
  }
  if (!files.get('rules').values.includes('N') || !files.get('local').values.includes('localSocket')) {
    throw new Error('Expected rules.N and local.localSocket; review offline compatibility');
  }
  const { values: ruleNames, source: ruleSource } = files.get('rules');
  const body = base => {
    const m = files.get(base), lead = m.imports.length ? m.imports.join('\n') + '\n' : '';
    return `// ${base}.js\n${lead}${m.source}\n${m.values.length ? 'return { ' + m.values.join(', ') + ' };\n' : ''}`;
  };
  const out = [
    '// Tạo bằng tao-ban-offline.mjs. Không sửa tệp sinh tự động này.',
    '(async () => {',
    "'use strict';",
    '// rules.js: giữ kích thước bản đồ N là liên kết sống dùng chung.',
    ruleSource,
    `const __cc_rules = { ${ruleNames.filter(n => n !== 'N').join(', ')} };`,
    "const __cc_may_chu = { SERVER: '' }; // Bản file:// chỉ chơi với máy.",
    ...['ai','sim','rooms','art'].map(base => `const __cc_${base} = (() => {\n${body(base)}})();`),
    `let __cc_localPromise;\nconst __cc_openLocal = () => __cc_localPromise ??= (async () => {\n${body('local')}})();`,
    `(() => {\n${body('client')}})();`,
    '})();',
    '',
  ].join('\n');
  new Script(out, { filename: 'mot-file.js' }); // decline syntax regressions before writing the package
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== '--check')) {
    console.error('Dùng: node tro-choi/co-chien/tao-ban-offline.mjs [--check]');
    process.exitCode = 2;
  } else {
    const output = join(root, 'mot-file.js'), out = taoBanOffline();
    if (args[0] === '--check') {
      if (readFileSync(output, 'utf8') !== out) {
        console.error('mot-file.js chưa đồng bộ. Chạy lại tao-ban-offline.mjs sau khi sửa các mô-đun.');
        process.exitCode = 1;
      } else console.log('mot-file.js đã đồng bộ.');
    } else {
      writeFileSync(output, out, 'utf8');
      console.log('Đã tạo mot-file.js từ các mô-đun hiện tại.');
    }
  }
}
