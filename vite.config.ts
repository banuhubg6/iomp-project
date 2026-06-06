import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import axios from 'axios';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react(), 
      tailwindcss(),
      {
        name: 'api-proxy',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.url === '/api/prices') {
              try {
                const response = await axios.get(
                  "https://api.coingecko.com/api/v3/coins/markets",
                  {
                    params: {
                      vs_currency: "usd",
                      order: "market_cap_desc",
                      per_page: 50,
                      page: 1,
                      sparkline: true,
                      price_change_percentage: "24h",
                    },
                    timeout: 5000,
                  }
                );
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(response.data));
              } catch (error) {
                // Fallback
                const fallbackData = [
                  { id: "bitcoin", symbol: "btc", name: "Bitcoin", image: "https://assets.coingecko.com/coins/images/1/large/bitcoin.png", current_price: 64234.50, price_change_percentage_24h: 2.45, sparkline_in_7d: { price: [63000, 63500, 64000, 63800, 64234] } },
                  { id: "ethereum", symbol: "eth", name: "Ethereum", image: "https://assets.coingecko.com/coins/images/279/large/ethereum.png", current_price: 3456.20, price_change_percentage_24h: -1.20, sparkline_in_7d: { price: [3500, 3480, 3460, 3470, 3456] } },
                  { id: "solana", symbol: "sol", name: "Solana", image: "https://assets.coingecko.com/coins/images/4128/large/solana.png", current_price: 145.80, price_change_percentage_24h: 5.67, sparkline_in_7d: { price: [135, 140, 142, 144, 145] } },
                ];
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(fallbackData));
              }
              return;
            }
            next();
          });
        }
      }
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
