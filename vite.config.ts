const { defineConfig } = require('vite');

module.exports = defineConfig({
  publicDir: false,
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    rolldownOptions: {
      output: { codeSplitting: false },
      onwarn(warning, warn) {
        if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning);
      },
    },
    outDir: 'assets/js',
    emptyOutDir: false,
    lib: {
      entry: 'src/main.tsx',
      formats: ['es'],
      cssFileName: 'header',
      fileName: () => 'header.js',
    },
  },
});
