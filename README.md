# 🎬 Siddu Platform - Entertainment Discovery & Social Platform

> A modern, AI-friendly, cloud-agnostic platform for discovering movies, connecting talent, and engaging with the entertainment community.

---

## 🚀 Quick Start

### Prerequisites

- [Bun](https://bun.sh) v1.0.0 or higher
- PostgreSQL (or use Supabase)
- Git

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd siddu-verse-final-u3-main

# Install dependencies
bun install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Run development server
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📚 Documentation

### For Beginners
- **[Bun Setup Guide](./docs/guides/BUN_SETUP_GUIDE.md)** - How to install and use Bun (Explain Like I'm 5)
- **[Long-Term Memory](./docs/guides/LONG_TERM_MEMORY.md)** - Complete project knowledge base for AI agents

### For Developers
- **[Architecture Guide](./docs/guides/MICROSERVICES_ARCHITECTURE_GUIDE.md)** - Domain-driven design and microservices roadmap
- **[Cloud Migration Guide](./docs/guides/CLOUD_MIGRATION_GUIDE.md)** - How to migrate from managed to self-hosted
- **[Domains README](./src/lib/domains/README.md)** - How to work with domain-driven structure
- **[All Documentation](./docs/README.md)** - Complete documentation index

---

## 🏗️ Architecture

### Technology Stack

**Frontend:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Framer Motion

**Backend:**
- Next.js API Routes
- TypeScript
- Bun Runtime

**Database (Configurable):**
- Supabase PostgreSQL (default)
- Self-hosted PostgreSQL (alternative)

**Storage (Configurable):**
- Vercel Blob (default)
- Supabase Storage / AWS S3 / MinIO (alternatives)

**Authentication (Configurable):**
- Supabase Auth (default)
- Custom JWT / NextAuth.js (alternatives)

### Cloud-Agnostic Design

The platform uses **adapter patterns** to avoid vendor lock-in:

```typescript
// Database Adapter - switch databases without changing code
import { createDatabaseAdapter } from '@/lib/adapters/database.adapter'
const db = createDatabaseAdapter() // Works with Supabase, PostgreSQL, etc.

// Storage Adapter - switch storage providers without changing code
import { createStorageAdapter } from '@/lib/adapters/storage.adapter'
const storage = createStorageAdapter() // Works with Vercel Blob, S3, etc.

// Auth Adapter - switch auth providers without changing code
import { createAuthAdapter } from '@/lib/adapters/auth.adapter'
const auth = createAuthAdapter() // Works with Supabase Auth, JWT, etc.
```

**Benefits:**
- ✅ No vendor lock-in
- ✅ Easy migration between providers
- ✅ Future-proof architecture
- ✅ Cost optimization flexibility

---

## 📁 Project Structure

```
siddu-verse-final-u3-main/
├── src/                          # All source code
│   ├── app/                      # Next.js App Router pages
│   │   ├── api/                  # API routes
│   │   ├── movies/               # Movie pages
│   │   ├── pulse/                # Social feed pages
│   │   ├── talent-hub/           # Talent marketplace pages
│   │   └── ...
│   ├── components/               # React components
│   │   ├── ui/                   # shadcn/ui components
│   │   ├── movies/               # Movie-specific components
│   │   ├── pulse/                # Social components
│   │   └── ...
│   ├── lib/                      # Core libraries
│   │   ├── adapters/             # Cloud-agnostic adapters
│   │   │   ├── database.adapter.ts   # Database abstraction
│   │   │   ├── storage.adapter.ts    # Storage abstraction
│   │   │   └── auth.adapter.ts       # Auth abstraction
│   │   ├── domains/              # Domain-driven design
│   │   │   ├── movies/           # Movies domain
│   │   │   ├── pulse/            # Social domain
│   │   │   ├── talent/           # Talent domain
│   │   │   └── ...
│   │   └── utils.ts              # Utility functions
│   ├── hooks/                    # Custom React hooks
│   ├── styles/                   # Global styles
│   └── types.tsx                 # Type definitions
├── docs/                         # All documentation
│   ├── guides/                   # Setup and how-to guides
│   ├── completed/                # Completed transformation docs
│   └── README.md                 # Documentation index
├── public/                       # Static assets
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
└── README.md                     # This file
```

---

## 🎯 Key Features

### ✅ Implemented

- **Movie Discovery**: Browse, search, and discover movies
- **Social Feed (Pulse)**: Share thoughts, comment, and like posts
- **Talent Hub**: Connect talent with casting opportunities
- **Awards Tracking**: Follow award ceremonies and nominations
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Mode**: Beautiful dark theme
- **Animations**: Smooth transitions with Framer Motion

### 🚧 In Progress

- Backend API integration
- Real-time notifications
- User authentication
- File uploads
- Search functionality

### 📋 Planned

- Critics profiles
- Prediction contests
- Recommendation engine
- Mobile app (React Native)

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository.
2. Create a new branch (`git checkout -b feature/your-feature`).
3. Make your changes.
4. Commit your changes (`git commit -m 'feat: Add some feature'`).
5. Push to the branch (`git push origin feature/your-feature`).
6. Open a pull request.

---

## 🛠️ Development

### Available Scripts

```bash
# Development
bun run dev          # Start development server
bun run build        # Build for production
bun run start        # Start production server

# Code Quality
bun run lint         # Run ESLint
bun run type-check   # Check TypeScript types

# Testing (future)
bun test             # Run tests
bun test --watch     # Run tests in watch mode
```

### Environment Variables

Create a `.env.local` file:

```bash
# Database
DATABASE_TYPE=supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# Storage
STORAGE_TYPE=vercel-blob
BLOB_READ_WRITE_TOKEN=your_vercel_blob_token

# Authentication
AUTH_TYPE=supabase

# Optional: For self-hosted
# DATABASE_TYPE=postgresql
# DATABASE_URL=postgresql://user:pass@localhost:5432/siddu
# STORAGE_TYPE=s3
# S3_BUCKET=uploads
# S3_REGION=us-east-1
```

---

## 🚀 Deployment

### Vercel (Recommended for MVP)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy!

**Cost**: Free tier available, $20/month for Pro

### Self-Hosted (For Cost Optimization)

See [Cloud Migration Guide](./CLOUD_MIGRATION_GUIDE.md) for detailed instructions.

**Cost**: $5-20/month for VPS

---

## 🤖 AI-Friendly Development

This project is designed to be **100% manageable by AI agents**:

### For AI Agents:

1. **Read First**: [LONG_TERM_MEMORY.md](./LONG_TERM_MEMORY.md)
2. **Follow Structure**: Use domain-driven design in `lib/domains/`
3. **Use Adapters**: Never import cloud providers directly
4. **Write Types**: Define TypeScript interfaces before implementation
5. **Test Changes**: Run `bun run dev` and verify

### Key Principles:

- **Single Language**: TypeScript everywhere (easier for AI)
- **Clear Boundaries**: Domain-driven design (easier to understand)
- **Type Safety**: TypeScript prevents many errors
- **Adapters**: Cloud-agnostic (easy to switch providers)
- **Documentation**: Comprehensive guides (AI can reference)

---

## 📖 Learning Resources

### For Non-Technical Founders

- **[Bun Setup Guide](./BUN_SETUP_GUIDE.md)** - Step-by-step installation
- **[Long-Term Memory](./LONG_TERM_MEMORY.md)** - How everything works

### For Developers

- **[Next.js Docs](https://nextjs.org/docs)** - Next.js framework
- **[Bun Docs](https://bun.sh/docs)** - Bun runtime
- **[shadcn/ui](https://ui.shadcn.com)** - UI components
- **[Tailwind CSS](https://tailwindcss.com)** - Styling

---

## 🤝 Contributing

### Workflow

1. Read [LONG_TERM_MEMORY.md](./LONG_TERM_MEMORY.md)
2. Create a feature branch
3. Follow domain-driven structure
4. Write types first
5. Implement feature
6. Test thoroughly
7. Create pull request

### Code Style

- Use TypeScript strict mode
- Follow existing patterns
- Write meaningful commit messages
- Add comments for complex logic

---

## 📝 License

[Add your license here]

---

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org)
- UI components from [shadcn/ui](https://ui.shadcn.com)
- Icons from [Lucide](https://lucide.dev)
- Animations with [Framer Motion](https://www.framer.com/motion)

---

## 📞 Support

- **Documentation**: See guides in this repository
- **Issues**: [Create an issue](https://github.com/your-repo/issues)
- **Discussions**: [Join discussions](https://github.com/your-repo/discussions)

---

## 🗺️ Roadmap

### Q1 2025
- ✅ Remove cricket features
- ✅ Remove Go backend
- ✅ Implement cloud-agnostic architecture
- 🚧 Complete backend API integration
- 🚧 Implement authentication

### Q2 2025
- Add critics profiles
- Add prediction contests
- Implement recommendation engine
- Launch beta version

### Q3 2025
- Mobile app (React Native)
- Real-time features
- Advanced search
- Analytics dashboard

### Q4 2025
- Scale to 100k+ users
- Consider microservices migration
- International expansion

---

**Last Updated**: 2025-01-08
**Version**: 1.0.0
**Status**: Active Development