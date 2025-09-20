/** @type {import('next').NextConfig} */
const nextConfig = {
  // This is all you need for pdf-parse to work
  serverExternalPackages: ['pdf-parse'],
}

module.exports = nextConfig