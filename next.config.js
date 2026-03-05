/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone', // Necesario para Docker: genera un servidor autocontenido
};

module.exports = nextConfig;
