// Types for js-interpreter, the npm build of Neil Fraser's JS-Interpreter
//
// Only the members the Blockly docs' "Generate and run JavaScript" page uses, plus the
// ones its "Add an API" section points to in the interpreter's own source.
declare module 'js-interpreter' {
  /** A value inside the sandbox: a primitive, or an object that only the interpreter can read. */
  export type PseudoValue = unknown;
  /** The sandbox's global object, passed to `initApi`. */
  export interface PseudoObject {
    readonly __pseudo: true;
  }

  export default class Interpreter {
    /** Parses `code` and calls `initApi(interpreter, globalObject)` before the first step. */
    constructor(code: string, initApi?: (interpreter: Interpreter, globalObject: PseudoObject) => void);
    /**
     * 1: run regular expressions natively (unsafe against a catastrophic pattern but no
     * thread). The default 2 starts a Web Worker per regular expression.
     */
    REGEXP_MODE: 0 | 1 | 2;
    /** Runs one semantic unit of the program; false once it has finished. */
    step(): boolean;
    /** Runs until done or until an async function blocks; true while blocked. */
    run(): boolean;
    /** Adds more code to the end of the program. */
    appendCode(code: string): void;
    setProperty(obj: PseudoObject, name: string, value: PseudoValue): void;
    getProperty(obj: PseudoObject, name: string): PseudoValue;
    /** Wraps a native function so sandboxed code can call it. Arguments arrive as primitives. */
    createNativeFunction(fn: (...args: never[]) => unknown, isConstructor?: boolean): PseudoValue;
    /** Like createNativeFunction, but the last argument is a callback taking the result. */
    createAsyncFunction(fn: (...args: never[]) => void): PseudoValue;
    nativeToPseudo(value: unknown): PseudoValue;
    pseudoToNative(value: PseudoValue): unknown;
    /** The global object of the sandbox. */
    getGlobalScope(): { object: PseudoObject };
  }
}
