export const basePrompt = `<artifact id="next-project" title="Next.js Project"><action type="file" filePath="package.json">{
  "name": "nextjs-starter",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "@tailwindcss/postcss": "^4.3.3",
    "next": "^15.5.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "tailwindcss": "^4.3.3"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "typescript": "^5.0.0"
  }
}
</action><action type="file" filePath="tsconfig.json">{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }]
  },
  "include": ["next-env.d.ts", ".next/types/**/*.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
</action><action type="file" filePath="next-env.d.ts">/// <reference types="next" />
/// <reference types="next/image-types/global" />
</action><action type="file" filePath="next.config.ts">import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
</action><action type="file" filePath="postcss.config.mjs">const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
</action><action type="file" filePath="app/layout.tsx">import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Next.js App",
  description: "Generated with Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
</action><action type="file" filePath="app/page.tsx">export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <h1 className="text-3xl font-bold">Start prompting to build your app</h1>
    </main>
  );
}
</action><action type="file" filePath="app/globals.css">@import "tailwindcss";
</action></artifact>`;
