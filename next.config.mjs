

/** @type {import('next').NextConfig} */
const nextConfig = {
 images: {
      domains: ['images.unsplash.com', 'example.com'], // ✅ added example.com

    remotePatterns: [
      {
        protocol: "https",
        hostname: "kqghelybxgclilimetoy.supabase.co",
      },
    ],
  },
};

export default nextConfig;
