import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
export default defineConfig(({ isSsrBuild }) => ({
  base: '/portfolio/',
  plugins: [react()],
  build: { copyPublicDir: !isSsrBuild, target: 'es2022' },
  test: { include: ['tests/*.test.ts'] },
}))
