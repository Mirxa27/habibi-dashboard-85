# Habibi Dashboard Development Guide

## Build & Development Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build for development
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Code Style Guidelines
- **TypeScript**: Use TypeScript for all components with proper interfaces/types
- **Imports**: Use absolute imports with `@/` prefix (e.g., `import { Button } from "@/components/ui/button"`)
- **Components**: Use functional components with React.FC type
- **Props**: Define prop interfaces for all components
- **State Management**: Use React Query for API data and local state for UI
- **Styling**: Use Tailwind CSS with shadcn-ui components
- **Error Handling**: Use try/catch blocks and display errors with toast notifications
- **Formatting**: Use consistent indentation (2 spaces) and trailing commas
- **Naming**: PascalCase for components, camelCase for variables and functions

## Architecture
- Keep UI components in `src/components`
- Put layouts in `src/layouts`
- Page components in `src/pages`
- Utility functions in `src/lib`
- React hooks in `src/hooks`