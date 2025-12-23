/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{vue,js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // 移动端深色主题
                bg: {
                    primary: '#0D0D0D',
                    secondary: '#1A1A1A',
                    card: '#242424',
                    'card-hover': '#2E2E2E',
                },
                accent: {
                    gold: '#D4A853',
                    'gold-light': '#E8C885',
                    orange: '#FF6B35',
                    warm: '#FFB347',
                    red: '#E53935',
                },
                // 主黄色系 - 保留兼容
                yellow: {
                    50: '#fefce8',
                    100: '#fef3c7',
                    200: '#fde68a',
                    300: '#fcd34d',
                    400: '#fbbf24',
                    500: '#f59e0b',
                    600: '#d97706',
                    700: '#b45309',
                    800: '#92400e',
                    900: '#78350f',
                },
                // 粉色系
                pink: {
                    50: '#fdf2f8',
                    100: '#fce7f3',
                    200: '#fbcfe8',
                    300: '#f9a8d4',
                    400: '#f472b6',
                    500: '#ec4899',
                    600: '#db2777',
                    700: '#be185d',
                    800: '#9d174d',
                    900: '#831843',
                },
                // 黑色系
                dark: {
                    50: '#f8fafc',
                    100: '#f1f5f9',
                    200: '#e2e8f0',
                    300: '#cbd5e1',
                    400: '#94a3b8',
                    500: '#64748b',
                    600: '#475569',
                    700: '#334155',
                    800: '#1e293b',
                    900: '#0f172a',
                },
                // 中性色
                neutral: {
                    50: '#fafaf9',
                    100: '#f5f5f4',
                    200: '#e7e5e4',
                    300: '#d6d3d1',
                    400: '#a8a29e',
                    500: '#78716c',
                    600: '#57534e',
                    700: '#44403c',
                    800: '#292524',
                    900: '#1c1917',
                }
            },
            borderRadius: {
                'xl': '16px',
                '2xl': '24px',
            },
            boxShadow: {
                'glow': '0 0 20px rgba(212, 168, 83, 0.3)',
                'glow-lg': '0 0 35px rgba(212, 168, 83, 0.5)',
            }
        },
    },
    plugins: [],
}