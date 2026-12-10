// markdown-it 15 ships no types: the few members the examples use
declare module 'markdown-it' {
  export interface MarkdownIt {
    use(plugin: (md: MarkdownIt) => void): MarkdownIt;
    render(source: string): string;
  }
  interface MarkdownItConstructor {
    new (options?: { html?: boolean; linkify?: boolean; typographer?: boolean }): MarkdownIt;
    (options?: { html?: boolean; linkify?: boolean; typographer?: boolean }): MarkdownIt;
  }
  const MarkdownIt: MarkdownItConstructor;
  export default MarkdownIt;
}
