/**
 * extension.ts
 * Main entry point for the Quick File Notes VS Code extension.
 *
 * Registers:
 *  - NoteStorageService  (persistent note storage via globalState)
 *  - NoteDecorationProvider  (bookmark icon + hover tooltip in Explorer)
 *  - Command: quickFileNotes.addNote  (opens note editor webview)
 *  - Command: quickFileNotes.clearAllNotes  (wipes all saved notes)
 */

import * as vscode from 'vscode';
import { NoteStorageService } from './noteStorage';
import { NoteDecorationProvider } from './noteDecorationProvider';
import { openNoteWebview } from './noteWebview';

/** Called by VS Code when the extension is first activated. */
export function activate(context: vscode.ExtensionContext): void {
  console.log('[Quick File Notes] Extension activated.');

  // ── Services ─────────────────────────────────────────────────────────────
  const storage = new NoteStorageService(context);
  const decorationProvider = new NoteDecorationProvider(storage);

  // ── Register FileDecorationProvider ──────────────────────────────────────
  const decorationDisposable = vscode.window.registerFileDecorationProvider(decorationProvider);
  context.subscriptions.push(decorationDisposable, decorationProvider);

  // ── Trigger initial decoration refresh for all known noted files ──────────
  const annotatedPaths = storage.getAnnotatedPaths();
  if (annotatedPaths.length > 0) {
    const uris = annotatedPaths.map((p) => vscode.Uri.file(p));
    decorationProvider.refresh(uris);
  }

  // ── Command: Add / Edit Note ──────────────────────────────────────────────
  const addNoteCommand = vscode.commands.registerCommand(
    'quickFileNotes.addNote',
    async (contextUri?: vscode.Uri) => {
      // Resolve the target URI:
      //   1. URI passed from Explorer context menu click
      //   2. Currently active editor's document
      //   3. Ask user to pick from workspace
      let targetUri: vscode.Uri | undefined = contextUri;

      if (!targetUri) {
        const activeEditor = vscode.window.activeTextEditor;
        if (activeEditor) {
          targetUri = activeEditor.document.uri;
        }
      }

      if (!targetUri || targetUri.scheme !== 'file') {
        vscode.window.showErrorMessage(
          'Quick File Notes: Please right-click a file or folder in the Explorer.'
        );
        return;
      }

      await openNoteWebview(
        targetUri,
        storage,
        decorationProvider,
        context.extensionUri
      );
    }
  );

  // ── Command: Clear All Notes ──────────────────────────────────────────────
  const clearAllCommand = vscode.commands.registerCommand(
    'quickFileNotes.clearAllNotes',
    async () => {
      const total = storage.getAnnotatedPaths().length;
      if (total === 0) {
        vscode.window.showInformationMessage('Quick File Notes: No notes to clear.');
        return;
      }

      const answer = await vscode.window.showWarningMessage(
        `This will permanently delete all ${total} saved note(s). Continue?`,
        { modal: true },
        'Clear All'
      );

      if (answer === 'Clear All') {
        // Collect URIs before clearing so we can refresh their decorations
        const pathsToRefresh = storage.getAnnotatedPaths().map((p) =>
          vscode.Uri.file(p)
        );
        await storage.clearAllNotes();
        decorationProvider.refresh(pathsToRefresh);
        vscode.window.showInformationMessage(
          `🗑️ Cleared ${total} note(s) from Quick File Notes.`
        );
      }
    }
  );

  // ── Push all disposables ──────────────────────────────────────────────────
  context.subscriptions.push(addNoteCommand, clearAllCommand);

  // ── Watch for configuration changes ──────────────────────────────────────
  const configWatcher = vscode.workspace.onDidChangeConfiguration((e) => {
    if (
      e.affectsConfiguration('quickFileNotes.showDecorations') ||
      e.affectsConfiguration('quickFileNotes.showHoverPreview')
    ) {
      // Refresh all decorated files when settings change
      const paths = storage.getAnnotatedPaths();
      if (paths.length > 0) {
        decorationProvider.refresh(paths.map((p) => vscode.Uri.file(p)));
      }
    }
  });
  context.subscriptions.push(configWatcher);
}

/** Called by VS Code when the extension is deactivated or VS Code shuts down. */
export function deactivate(): void {
  console.log('[Quick File Notes] Extension deactivated.');
}
