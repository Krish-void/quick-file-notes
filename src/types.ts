/**
 * types.ts
 * Shared type definitions for Quick File Notes extension.
 */

/** Maps file/folder absolute paths to their note text. */
export interface NotesMap {
  [filePath: string]: string;
}

/** Message types sent from Webview to Extension host. */
export type WebviewMessage =
  | { command: 'save'; text: string }
  | { command: 'delete' }
  | { command: 'ready' };

/** Message types sent from Extension host to Webview. */
export type ExtensionMessage =
  | { command: 'loadNote'; text: string; filePath: string }
  | { command: 'saved' }
  | { command: 'deleted' };
