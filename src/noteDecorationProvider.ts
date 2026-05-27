/**
 * noteDecorationProvider.ts
 * Implements FileDecorationProvider to show a bookmark icon (📌)
 * on files/folders that have an attached note.
 * Also provides hover tooltips showing a note preview.
 */

import * as vscode from 'vscode';
import { NoteStorageService } from './noteStorage';

export class NoteDecorationProvider
  implements vscode.FileDecorationProvider, vscode.Disposable
{
  /** Event emitter to trigger decoration refreshes. */
  private readonly _onDidChangeFileDecorations =
    new vscode.EventEmitter<vscode.Uri | vscode.Uri[] | undefined>();

  /** Public event that VS Code listens to for decoration updates. */
  readonly onDidChangeFileDecorations = this._onDidChangeFileDecorations.event;

  private readonly disposables: vscode.Disposable[] = [];

  constructor(private readonly storage: NoteStorageService) {}

  /**
   * Called by VS Code for each visible file/folder URI.
   * Returns a FileDecoration when the file has a note.
   */
  provideFileDecoration(
    uri: vscode.Uri
  ): vscode.FileDecoration | undefined {
    const config = vscode.workspace.getConfiguration('quickFileNotes');
    if (!config.get<boolean>('showDecorations', true)) {
      return undefined;
    }

    const filePath = uri.fsPath;
    if (!this.storage.hasNote(filePath)) {
      return undefined;
    }

    const note = this.storage.getNote(filePath) ?? '';

    // Preview: first 80 characters of the note
    const preview =
      note.length > 80 ? note.slice(0, 77).trimEnd() + '…' : note;

    const config2 = vscode.workspace.getConfiguration('quickFileNotes');
    const showHover = config2.get<boolean>('showHoverPreview', true);

    return {
      // Bookmark badge character shown in Explorer
      badge: '📌',
      // Tooltip shown on hover (note preview)
      tooltip: showHover ? `📝 Note: ${preview}` : '📝 Has a note',
      // Subtle color tint to highlight noted files
      color: new vscode.ThemeColor('charts.yellow'),
    };
  }

  /**
   * Notify VS Code that decorations need to be refreshed.
   * Pass specific URIs to refresh only those, or undefined for all.
   */
  refresh(uris?: vscode.Uri | vscode.Uri[]): void {
    this._onDidChangeFileDecorations.fire(uris);
  }

  dispose(): void {
    this._onDidChangeFileDecorations.dispose();
    this.disposables.forEach((d) => d.dispose());
  }
}
