import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import vue from '@vitejs/plugin-vue';
import i18n from 'laravel-vue-i18n/vite';

/**
 * Separa libs pesadas (Pixi/GSAP/Howler) para o Rollup não segurar tudo num único chunk na minificação.
 * Reduz picos de RAM em VPS pequenos.
 */
function manualChunks(id) {
    if (id.includes('node_modules/pixi.js')) {
        return 'vendor-pixi';
    }
    if (id.includes('node_modules/howler')) {
        return 'vendor-howler';
    }
    if (id.includes('node_modules/gsap')) {
        return 'vendor-gsap';
    }
    if (id.includes('/node_modules/vue/') || id.includes('/node_modules/vue-router/') || id.includes('/node_modules/pinia/') || id.includes('/node_modules/@vue/')) {
        return 'vendor-vue';
    }
    if (id.includes('vue-toastification') || id.includes('vue3-carousel') || id.includes('/node_modules/flowbite/')) {
        return 'vendor-ui';
    }
    if (id.includes('/node_modules/axios/') || id.includes('/node_modules/moment/') || id.includes('/node_modules/maska/')) {
        return 'vendor-utils';
    }
}

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.js'],
            refresh: true,
        }),
        vue({
            template: {
                base: null,
                includeAbsolute: false
            }
        }),
        i18n(),
    ],
    esbuild: {
        legalComments: 'none',
    },
    build: {
        manifest: 'manifest.json',
        outDir: 'public/build',
        sourcemap: false,
        // Evita gzip por chunk no fim do build (mais rápido, menos CPU em VPS fraco)
        reportCompressedSize: false,
        target: 'es2020',
        minify: 'esbuild',
        rollupOptions: {
            // Menos leituras em paralelo = menos pico de RAM (troca por build um pouco mais lento)
            maxParallelFileOps: 4,
            output: {
                entryFileNames: 'js/[name].js',
                chunkFileNames: 'js/[name]-[hash].js',
                assetFileNames: 'assets/[name]-[hash][extname]',
                manualChunks,
            },
        },
        chunkSizeWarningLimit: 1500,
    },
    resolve: {
        alias: {
            // Adicione os aliases necessários aqui
        }
    }
});
