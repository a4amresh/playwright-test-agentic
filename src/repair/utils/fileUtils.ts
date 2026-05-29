import { promises as fs } from 'fs';
import path from 'path';

export async function ensureDirectoryExists(dirPath: string): Promise<void> {
  await fs.mkdir(dirPath, { recursive: true });
}

export async function writeFile(filePath: string, content: string): Promise<void> {
  await fs.writeFile(filePath, content, 'utf-8');
}

export async function readFile(filePath: string): Promise<string> {
  return await fs.readFile(filePath, 'utf-8');
}

export function joinPath(...segments: string[]): string {
  return path.join(...segments);
}

export function getCwd(): string {
  return process.cwd();
}
