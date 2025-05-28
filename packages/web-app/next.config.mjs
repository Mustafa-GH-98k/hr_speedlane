/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack(config) {
    // Add a rule to handle SVGs as React components
    config.module.rules.push({
      test: /\.svg$/,
      use: [
        {
          loader: '@svgr/webpack',
          options: {
            svgProps: { width: '1em', height: '1em' },
          },
        },
      ],
    });

    return config;
  },
};

export default nextConfig;
