/**
 * Linter estático determinista de Atlas Químico Argentino (`npm run atlas:lint`).
 * Convierte las reglas de AGENTS.md (§4, §5 y §7) en controles automáticos que
 * fallan en < 1 segundo antes de compilar o commitear.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

interface LintViolation {
  file: string;
  line: number;
  rule: string;
  detail: string;
}

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');

async function walkFiles(dir: string, exts: Set<string>): Promise<string[]> {
  const out: string[] = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '__tests__' || entry.name === 'node_modules') continue;
      out.push(...(await walkFiles(full, exts)));
    } else if (exts.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

function rel(filePath: string): string {
  return path.relative(ROOT, filePath).replaceAll('\\', '/');
}

function lineOfIndex(content: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (content.charCodeAt(i) === 10) line++;
  }
  return line;
}

async function main() {
  const violations: LintViolation[] = [];

  // 1) Plantilla única dinámica en src/pages/productos/ (AGENTS.md §5)
  const prodPagesDir = path.join(SRC_DIR, 'pages', 'productos');
  const prodPages = await fs.readdir(prodPagesDir);
  for (const file of prodPages) {
    if (file !== '[slug].astro') {
      violations.push({
        file: `src/pages/productos/${file}`,
        line: 1,
        rule: 'single-product-template',
        detail: 'No crear páginas .astro sueltas por producto; usar src/pages/productos/[slug].astro.',
      });
    }
  }

  const codeFiles = await walkFiles(SRC_DIR, new Set(['.ts', '.tsx', '.astro', '.css']));
  const mdxFiles = await walkFiles(path.join(SRC_DIR, 'content'), new Set(['.mdx', '.md']));

  const FORBIDDEN_STATIC_HEAVY = new Set([
    'src/layouts/BaseLayout.astro',
    'src/components/SiteHeader.tsx',
    'src/components/ProcessFlowDiagram.tsx',
  ]);

  for (const filePath of codeFiles) {
    const r = rel(filePath);
    const content = await fs.readFile(filePath, 'utf-8');
    const lines = content.split(/\r?\n/);

    // 2) Prohibido azul heredado #0A42E0 o su equivalente rgba(10, 66, 224, ...) (AGENTS.md §4)
    const legacyBlue = /#0a42e0|rgba?\(\s*10\s*,\s*66\s*,\s*224\b/gi;
    let m: RegExpExecArray | null;
    while ((m = legacyBlue.exec(content)) !== null) {
      violations.push({
        file: r,
        line: lineOfIndex(content, m.index),
        rule: 'no-legacy-blue',
        detail: 'Color heredado #0A42E0 / rgba(10,66,224) prohibido; usar celeste cerúleo #0E6BA8 / token cobalt.',
      });
    }

    // 2b) Seguridad en enlaces externos: todo target="_blank" exige rel con noopener (AGENTS.md §0)
    if (r.endsWith('.tsx') || r.endsWith('.astro')) {
      const anchorRegex = /<a\b[\s\S]*?>/g;
      while ((m = anchorRegex.exec(content)) !== null) {
        const tag = m[0];
        if (/target\s*=\s*["']_blank["']/i.test(tag)) {
          const relMatch = tag.match(/\brel\s*=\s*["']([^"']*)["']/i);
          if (!relMatch || !/\bnoopener\b/i.test(relMatch[1] ?? '')) {
            violations.push({
              file: r,
              line: lineOfIndex(content, m.index),
              rule: 'safe-blank-links',
              detail: 'Todo enlace <a target="_blank"> debe incluir rel="noopener noreferrer".',
            });
          }
        }
      }
    }

    // 3) Prohibido faux-bold sobre Geist Serif (font-display debe ser peso 400 estricto)
    const classAttrRegex = /(?:class|className)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g;
    while ((m = classAttrRegex.exec(content)) !== null) {
      const cls = m[1] ?? m[2] ?? m[3] ?? '';
      if (/\bfont-display\b/.test(cls) && /\bfont-(?:medium|semibold|bold|extrabold)\b/.test(cls)) {
        violations.push({
          file: r,
          line: lineOfIndex(content, m.index),
          rule: 'no-display-faux-bold',
          detail: `Evitar faux-bold junto a font-display ("${cls.trim().slice(0, 80)}"); usar font-normal (peso 400).`,
        });
      }
      // 4) Prohibido transition-all en UI (emil-design-eng / AGENTS.md §5)
      if (/\btransition-all\b/.test(cls)) {
        violations.push({
          file: r,
          line: lineOfIndex(content, m.index),
          rule: 'no-transition-all',
          detail: 'Reemplazar transition-all por propiedades explícitas (transition-colors, transition-transform, etc.).',
        });
      }
    }

    if (r.endsWith('.css')) {
      const cssAll = /transition\s*:\s*all\b/gi;
      while ((m = cssAll.exec(content)) !== null) {
        violations.push({
          file: r,
          line: lineOfIndex(content, m.index),
          rule: 'no-transition-all',
          detail: 'Evitar "transition: all" en CSS; listar solo propiedades específicas.',
        });
      }
    }

    // 5) Fronteras arquitectónicas: el frontend nunca consulta Supabase REST directo ni importa @supabase/supabase-js
    const supaImport = /from\s+['"]@supabase\/supabase-js['"]|supabase\.co\/rest\/v1/gi;
    while ((m = supaImport.exec(content)) !== null) {
      violations.push({
        file: r,
        line: lineOfIndex(content, m.index),
        rule: 'no-browser-supabase-rest',
        detail: 'El sitio estático Astro lee únicamente data/validated/*.json vía src/data/.',
      });
    }

    // 6) Lazy-loading obligatorio de three y @xyflow/react en páginas/chrome/contenedor PFD (AGENTS.md §7.2)
    if (r.startsWith('src/pages/') || FORBIDDEN_STATIC_HEAVY.has(r)) {
      const heavyImport = /^\s*import\s+(?!type\b)[^;\n]*\bfrom\s+['"](?:three|@xyflow\/react)['"]/gm;
      while ((m = heavyImport.exec(content)) !== null) {
        violations.push({
          file: r,
          line: lineOfIndex(content, m.index),
          rule: 'no-static-heavy-vendor',
          detail: 'No importar three ni @xyflow/react de forma estática aquí; usar React.lazy o isla client:visible.',
        });
      }
    }

    // 6b) Rendimiento WebGL 3D (AGENTS.md §5): prohibido preserveDrawingBuffer: true o backdrop-blur en visores 3D
    if (r === 'src/lib/inkworks-kit.ts' || r === 'src/components/ProcessAnatomy3DPlayer.tsx' || r === 'src/components/ArgentinaMap3DStage.tsx') {
      const pdbRx = /preserveDrawingBuffer\s*:\s*true/g;
      while ((m = pdbRx.exec(content)) !== null) {
        violations.push({
          file: r,
          line: lineOfIndex(content, m.index),
          rule: 'no-webgl-preserve-drawing-buffer',
          detail: 'Prohibido preserveDrawingBuffer: true en WebGLRenderer (bloquea swap-chain y frena toda la página). Renderizar justo antes de drawImage para exportar PNG/WebM.',
        });
      }
      const blurOver3dRx = /\bbackdrop-blur(?:-[a-z0-9\[\]]+)?\b/g;
      while ((m = blurOver3dRx.exec(content)) !== null) {
        violations.push({
          file: r,
          line: lineOfIndex(content, m.index),
          rule: 'no-backdrop-blur-over-webgl',
          detail: 'Prohibido backdrop-blur sobre canvas WebGL 3D (dispara readback completo del compositor en cada frame). Usar fondo sólido/opaco.',
        });
      }
    }

    // 7) Anti-AI-slop y lenguaje claro en textos JSX visibles de componentes y páginas
    if (r.startsWith('src/components/') || r.startsWith('src/pages/')) {
      const isTextNodeRegex = />([^<>{}]+)</g;
      const forbiddenCopy: Array<{ rx: RegExp; msg: string }> = [
        { rx: /\bSupabase\b/i, msg: 'No exponer "Supabase" en textos visibles al usuario.' },
        { rx: /\bSHA-256\b/i, msg: 'No exponer "SHA-256" en textos visibles al usuario.' },
        { rx: /\bDolarApi\b/i, msg: 'No exponer "DolarApi" en textos visibles al usuario.' },
        { rx: /\bGeoref\b/i, msg: 'No exponer código/etiqueta "Georef" en textos visibles al usuario.' },
        { rx: /\bdesde JSON\b/i, msg: 'No exponer detalle interno "desde JSON" en textos visibles al usuario.' },
        { rx: /Click para enfocar/i, msg: 'Evitar micro-etiqueta obvia ("Click para enfocar").' },
        { rx: /nunca estimamos/i, msg: 'Evitar copy de disculpa LLM ("nunca estimamos").' },
        { rx: /Cadena verificada\s*·\s*Fuentes oficiales/i, msg: 'Evitar pill decorativa fija ("Cadena verificada · Fuentes oficiales").' },
        { rx: /—/, msg: 'Evitar raya larga "—" en textos de interfaz (usar punto medio "·", ":" o paréntesis).' },
      ];

      lines.forEach((lineText, idx) => {
        const trimmed = lineText.trim();
        if (
          trimmed.startsWith('//') ||
          trimmed.startsWith('*') ||
          trimmed.startsWith('/*') ||
          trimmed.startsWith('{/*') ||
          trimmed.startsWith('<!--')
        ) {
          return;
        }
        let tm: RegExpExecArray | null;
        while ((tm = isTextNodeRegex.exec(lineText)) !== null) {
          const text = tm[1]?.trim() ?? '';
          if (!text || text.length < 2) continue;
          // Ignorar snippets de código/expresiones puras que no sean copy UI
          if (/^[=<>!&|?:+\-*/()[\].,;0-9\s]+$/.test(text)) continue;
          for (const rule of forbiddenCopy) {
            if (rule.rx.test(text)) {
              violations.push({
                file: r,
                line: idx + 1,
                rule: 'clean-ui-copy',
                detail: `${rule.msg} Encontrado: "${text.slice(0, 70)}"`,
              });
            }
          }
        }
      });
    }
  }

  // 8) Contenido editorial MDX limpio de jerga interna y em-dashes
  for (const mdxPath of mdxFiles) {
    const r = rel(mdxPath);
    const content = await fs.readFile(mdxPath, 'utf-8');
    const lines = content.split(/\r?\n/);
    lines.forEach((lineText, idx) => {
      if (/\b(?:Georef|Supabase|SHA-256|DolarApi)\b/i.test(lineText)) {
        violations.push({
          file: r,
          line: idx + 1,
          rule: 'clean-mdx-copy',
          detail: `Evitar jerga técnica interna en MDX: "${lineText.trim().slice(0, 80)}"`,
        });
      }
      if (/—/.test(lineText)) {
        violations.push({
          file: r,
          line: idx + 1,
          rule: 'no-em-dash-mdx',
          detail: `Evitar raya larga "—" en MDX: "${lineText.trim().slice(0, 80)}"`,
        });
      }
    });
  }

  if (violations.length > 0) {
    console.error(`[atlas:lint] ${violations.length} hallazgo(s) encontrado(s):`);
    for (const v of violations) {
      console.error(`  - ${v.file}:${v.line} [${v.rule}] ${v.detail}`);
    }
    process.exit(1);
  }

  console.log(
    `[atlas:lint] OK — ${codeFiles.length} archivos de código + ${mdxFiles.length} MDX verificados sin violaciones.`
  );
}

main().catch((err) => {
  console.error('[atlas:lint] FALLO:', err);
  process.exit(1);
});
