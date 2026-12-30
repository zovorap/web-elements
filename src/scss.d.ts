/** An SCSS file that a script imports: its CSS as text. */
declare module '*.scss?inline' {
  const css: string;
  export default css;
}
