import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'

export interface FlashNote {
  id: string
  text: string
  timestamp: number
}

const DATA_DIR = join(app.getPath('userData'), 'data')
const NOTES_FILE = join(DATA_DIR, 'flash-notes.json')

function ensureDir(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true })
  }
}

export function loadNotes(): FlashNote[] {
  ensureDir()
  if (!existsSync(NOTES_FILE)) return []
  try {
    return JSON.parse(readFileSync(NOTES_FILE, 'utf-8'))
  } catch {
    return []
  }
}

export function saveNote(text: string): FlashNote {
  const notes = loadNotes()
  const note: FlashNote = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text,
    timestamp: Date.now()
  }
  notes.push(note)
  writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2), 'utf-8')
  return note
}
