// A long TypeScript file with #region and MARK: headings, generated for the overview example

const SECTIONS = ['Parsing', 'Validation', 'Storage', 'Networking', 'Rendering', 'Utilities'];

/** About 1,250 lines: one region per section, each with a class of several methods. */
export function longFile(): string {
  const out: string[] = ['// MARK: Inventory service', ''];
  for (const [s, name] of SECTIONS.entries()) {
    out.push(`// #region ${name}`, `export class ${name}Service {`);
    for (let m = 1; m <= 6; m++) {
      out.push(`  /** Step ${m} of ${name.toLowerCase()}. */`, `  step${m}(input: string[]): number {`, '    let total = 0;');
      for (let k = 0; k < 9; k++) {
        out.push(`    if (input[${k}]?.startsWith('${name[0]}${k}')) {`, `      total += ${s * 10 + k};`, '    }');
      }
      out.push(`    console.log('${name}.step${m}', total);`, '    return total;', '  }', '');
    }
    out.push('}', '// #endregion', '');
    if (s === 2) out.push('// MARK: Transport', '');
  }
  return out.join('\n');
}
