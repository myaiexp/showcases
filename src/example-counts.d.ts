// The module scripts/vite/package-modules.ts makes: each package's example counts
declare module 'virtual:example-counts' {
  const counts: Readonly<Record<string, { readonly reference: number; readonly showcase: number }>>;
  export default counts;
}
