# VidyaMitra Sahaya AI

A modern educational platform built with React, TypeScript, and Supabase, designed to provide an interactive learning experience.

## 🚀 Features

- **Modern UI/UX** built with Radix UI and Tailwind CSS
- **Responsive Design** that works on all devices
- **Authentication** with Supabase Auth
- **Real-time Data** using Supabase Realtime
- **Form Handling** with React Hook Form and Zod validation
- **State Management** with React Query
- **Type Safety** with TypeScript
- **Component Library** using shadcn/ui

## 🛠️ Tech Stack

- **Frontend**: 
  - React 18
  - TypeScript
  - Vite
  - Tailwind CSS
  - Radix UI Primitives
  - shadcn/ui components

- **Backend**:
  - Supabase (Authentication, Database, Storage)

- **Development Tools**:
  - ESLint
  - Prettier
  - TypeScript
  - Vite

## 📦 Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Supabase account and project
- Git

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/vidyamitra-sahaya-ai.git
   cd vidyamitra-sahaya-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn
   # or
   pnpm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser**
   The application will be available at `http://localhost:5173`

## 🏗️ Project Structure

```
├── public/          # Static files
├── src/
│   ├── components/  # Reusable UI components
│   ├── pages/       # Page components
│   ├── hooks/       # Custom React hooks
│   ├── lib/         # Utility functions and configurations
│   ├── utils/       # Helper functions
│   ├── App.tsx      # Main application component
│   └── main.tsx     # Application entry point
├── .env             # Environment variables
└── package.json     # Project dependencies
```

## 📝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Vite](https://vitejs.dev/) for the amazing build tool
- [shadcn/ui](https://ui.shadcn.com/) for the beautiful components
- [Supabase](https://supabase.com/) for the backend services
- [Radix UI](https://www.radix-ui.com/) for the unstyled components
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
