/** Tailwind build config (development only).
 *  Rebuild tailwind.css after adding/removing utility classes:
 *  npx tailwindcss@3.4.17 -c tailwind.config.js -i tailwind.input.css -o tailwind.css --minify
 */
module.exports = {
    darkMode: 'class',
    content: ['./index.html'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            colors: {
                dark: {
                    900: '#06080C',
                    800: '#0A0D12',
                    700: '#0E1318',
                    600: '#141A22',
                    500: '#1A222D',
                }
            }
        }
    }
};
