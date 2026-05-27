/**
 * noteStorage.ts
 * Handles persistent storage of file notes using VS Code's globalState.
 * Notes survive workspace changes and VS Code restarts.
 */

import * as vscode from 'vscode';
import { NotesMap } from './types';

/** Storage key used in globalState. */
const STORAGE_KEY = 'quickFileNotes.notesMap';

export class NoteStorageService {
  constructor(private readonly context: vscode.ExtensionContext) {}

  /**
   * Retrieve all saved notes as a key-value map.
   * Key = absolute file path, Value = note text.
   */
  getAllNotes(): NotesMap {
    return this.context.globalState.get<NotesMap>(STORAGE_KEY, {});
  }

  /**
   * Get the note for a specific file/folder path.
   * Returns undefined if no note exists.
   */
  getNote(filePath: string): string | undefined {
    const notes = this.getAllNotes();
    return notes[filePath];
  }

  /**
   * Save or update a note for a specific file/folder path.
   * Persists immediately to globalState.
   */
  async saveNote(filePath: string, text: string): Promise<void> {
    const notes = this.getAllNotes();
    notes[filePath] = text;
    await this.context.globalState.update(STORAGE_KEY, notes);
  }

  /**
   * Delete the note for a specific file/folder path.
   * No-op if the note doesn't exist.
   */
  async deleteNote(filePath: string): Promise<void> {
    const notes = this.getAllNotes();
    if (notes[filePath] !== undefined) {
      delete notes[filePath];
      await this.context.globalState.update(STORAGE_KEY, notes);
    }
  }

  /**
   * Check whether a note exists for a given path.
   */
  hasNote(filePath: string): boolean {
    return this.getNote(filePath) !== undefined;
  }

  /**
   * Returns all file paths that currently have notes.
   */
  getAnnotatedPaths(): string[] {
    return Object.keys(this.getAllNotes());
  }

  /**
   * Remove all saved notes (for the "Clear All" command).
   */
  async clearAllNotes(): Promise<void> {
    await this.context.globalState.update(STORAGE_KEY, {});
  }
}
