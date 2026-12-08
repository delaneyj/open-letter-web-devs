// Attributes @kitajs/html's element types don't know yet.
declare namespace JSX {
  interface HtmlTag {
    /** Interest invokers (popover="hint" tooltips). */
    interestfor?: string;
  }
  interface HtmlMetaTag {
    /** <meta name="theme-color" media="(prefers-color-scheme: dark)"> */
    media?: string;
  }
}
