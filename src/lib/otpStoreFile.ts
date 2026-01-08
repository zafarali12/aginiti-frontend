// src/lib/otpStoreFile.ts
import fs from 'fs';
import path from 'path';

const filePath = path.resolve(process.cwd(), 'otp-store.json');

export function saveOtp(email: string, data: { otp: string; expiresAt: Date; verified: boolean }) {
  let store: Record<string, any> = {};
  if (fs.existsSync(filePath)) {
    store = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }
  store[email] = data;
  fs.writeFileSync(filePath, JSON.stringify(store, null, 2));
}

export function getOtp(email: string) {
  if (!fs.existsSync(filePath)) return undefined;
  const store = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return store[email];
}

export function clearOtp(email: string) {
  if (!fs.existsSync(filePath)) return;
  const store = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  delete store[email];
  fs.writeFileSync(filePath, JSON.stringify(store, null, 2));
}
