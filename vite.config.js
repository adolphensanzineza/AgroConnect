const path = require("path");
const { defineConfig } = require("vite");

module.exports = defineConfig({
    root: path.resolve(__dirname, "client"),
    server: {
        host: "0.0.0.0",
        port: 5173,
        proxy: {
            "/api": "http://localhost:3101"
        }
    },
    build: {
        outDir: path.resolve(__dirname, "client/dist"),
        emptyOutDir: true,
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes("node_modules/recharts") || id.includes("node_modules/d3-")) {
                        return "charts";
                    }
                    if (id.includes("node_modules/react/") || id.includes("node_modules/react-dom/") || id.includes("node_modules/react-router")) {
                        return "react-vendor";
                    }
                    if (id.includes("node_modules/bootstrap")) {
                        return "bootstrap";
                    }
                    return undefined;
                }
            }
        }
    }
});
