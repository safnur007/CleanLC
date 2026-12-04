import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => mode === 'prototype' ? {
  root: 'round-one',
  plugins: [react(), tailwindcss()],
  build: { outDir: '../dist-prototype', emptyOutDir: true },
} : { plugins: [react()] });
