// Finds promises a module keeps for the life of the page, where a failed load would stay until reload
import { parseSync, Visitor, type ESTree } from 'vite';

/** Files without any of these have nothing to find, and skip the parser. */
const CANDIDATE = /\bPromise|\bimport\s*\(|\.\s*(?:then|finally)\s*\(|\(\s*async\b|\bawait\s+\w+\s*[;,)\]}\n]|\b\w+\.catch\s*\(/;

/** Types that only say what a call returns: a variable of such a type holds a function, not a promise. */
const FUNCTION_TYPES = new Set(['TSFunctionType', 'TSConstructorType', 'TSMethodSignature', 'TSCallSignatureDeclaration']);

const isNode = (value: unknown): value is ESTree.Node =>
  typeof value === 'object' && value !== null && typeof (value as { type?: unknown }).type === 'string';

const isNamed = (node: ESTree.Node, ...names: string[]): boolean => node.type === 'Identifier' && names.includes(node.name);

/** Whether a value of this type is a promise or has one in it: `Promise<T> | null`, `Map<string, Promise<T>>`. */
function holdsPromise(type: unknown): boolean {
  if (Array.isArray(type)) return type.some(holdsPromise);
  if (!isNode(type) || FUNCTION_TYPES.has(type.type)) return false;
  if (type.type === 'TSTypeReference' && isNamed(type.typeName, 'Promise', 'PromiseLike')) return true;
  return Object.values(type).some(holdsPromise);
}

/** The method a call names on an object: `[Promise, all]` for `Promise.all()`. */
function methodOf({ callee }: ESTree.CallExpression): [ESTree.Expression, string] | undefined {
  if (callee.type !== 'MemberExpression' || callee.computed || callee.property.type !== 'Identifier') return undefined;
  return [callee.object, callee.property.name];
}

/** Whether running this expression visibly starts a promise, or makes a collection typed to hold them. */
function startsPromise(node: ESTree.Expression): boolean {
  switch (node.type) {
    case 'ImportExpression':
      return true;
    case 'ParenthesizedExpression':
    case 'TSNonNullExpression':
      return startsPromise(node.expression);
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
      return holdsPromise(node.typeAnnotation) || startsPromise(node.expression);
    case 'LogicalExpression':
      return startsPromise(node.left as ESTree.Expression) || startsPromise(node.right);
    case 'ConditionalExpression':
      return startsPromise(node.consequent) || startsPromise(node.alternate);
    case 'NewExpression':
      return isNamed(node.callee, 'Promise') || holdsPromise(node.typeArguments);
    case 'CallExpression': {
      const callee = node.callee.type === 'ParenthesizedExpression' ? node.callee.expression : node.callee;
      if (callee.type === 'ArrowFunctionExpression' || callee.type === 'FunctionExpression') return callee.async;
      const [object, method] = methodOf(node) ?? [];
      if (!object) return false;
      if (isNamed(object, 'Promise')) return /^(?:all|allSettled|any|race)$/.test(method!);
      // Other libraries have a catch() too (zod's fallback value), so that one asks what it is called on.
      return method === 'then' || method === 'finally' || (method === 'catch' && startsPromise(object));
    }
    default:
      return false;
  }
}

/** `Promise.resolve()`: the start of a queue, which later work is chained to. It has nothing to fail. */
function isSettled(node: ESTree.Expression | null): boolean {
  if (node?.type !== 'CallExpression' || node.arguments.length > 0) return false;
  const [object, method] = methodOf(node) ?? [];
  return object !== undefined && isNamed(object, 'Promise') && method === 'resolve';
}

const keeps = ({ id, init }: ESTree.VariableDeclarator): boolean =>
  (holdsPromise(id.typeAnnotation) && !isSettled(init)) || (init !== null && startsPromise(init));

/**
 * The line of every variable of the module that holds a promise or a collection of them, and of every
 * `let` in a function that `??=` fills once for all later calls. src/once.ts does both and forgets a
 * failed load. Types are read as written, so an untyped `const ready = lib.preload()` is seen only
 * when the same file waits for it: `await ready` or `ready.catch()`.
 */
export function keptPromises(file: string, src: string): number[] {
  if (file.endsWith('.css') || !CANDIDATE.test(src)) return [];
  const { program, errors } = parseSync(file, src);
  if (errors[0]) throw new Error(`cannot parse ${file}: ${errors[0].message}`);

  const ofModule = new Set<ESTree.Node>();
  for (const statement of program.body) {
    const declared = statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement;
    if (declared?.type === 'VariableDeclaration') declared.declarations.forEach((d) => ofModule.add(d));
  }

  const kept: ESTree.Node[] = [];
  const inFunctions: { name: string; node: ESTree.Node }[] = [];
  const filledOnce = new Set<string>();
  const called: { name: string; node: ESTree.Node }[] = [];
  const waitedFor = new Set<string>();
  new Visitor({
    VariableDeclarator(node) {
      if (ofModule.has(node)) {
        if (keeps(node)) kept.push(node);
        else if (node.id.type === 'Identifier' && node.init?.type === 'CallExpression' && !isSettled(node.init)) {
          called.push({ name: node.id.name, node });
        }
      } else if (node.id.type === 'Identifier' && holdsPromise(node.id.typeAnnotation)) {
        inFunctions.push({ name: node.id.name, node });
      }
    },
    AssignmentExpression({ operator, left }) {
      if (operator === '??=' && left.type === 'Identifier') filledOnce.add(left.name);
    },
    AwaitExpression({ argument }) {
      if (argument.type === 'Identifier') waitedFor.add(argument.name);
    },
    CallExpression(node) {
      const [object, method] = methodOf(node) ?? [];
      if (object?.type === 'Identifier' && /^(?:then|catch|finally)$/.test(method!)) waitedFor.add(object.name);
    },
  }).visit(program);

  kept.push(...inFunctions.filter(({ name }) => filledOnce.has(name)).map(({ node }) => node));
  kept.push(...called.filter(({ name }) => waitedFor.has(name)).map(({ node }) => node));
  return kept.map((node) => src.slice(0, node.start).split('\n').length).sort((a, b) => a - b);
}
