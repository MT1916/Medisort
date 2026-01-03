# MediSort Deployment Guide

This guide outlines the steps to deploy the MediSort application.

## Prerequisites

- **Node.js**: Version 18 or higher.
- **npm**: Comes with Node.js.
- **Git**: For version control.
- **Supabase Account**: For the backend database and authentication.
- **Vercel Account**: recommended for frontend hosting.

## Project Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/MT1916/Medisort.git
   cd medisort-bolt
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

## Environment Configuration

The application requires connection details for Supabase.

1. Create a file named `.env` in the root directory.
2. Copy the contents of `.env.example` into `.env`.
3. Fill in your specific values:

   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

   > **Note:** You can find these keys in your Supabase project settings under **Project Settings > API**.

## Local Development

To run the application locally:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

## Building for Production

To create a production build:

```bash
npm run build
```

The build artifacts will be in the `dist` directory. You can preview the production build locally using:

```bash
npm run preview
```

## Deployment to Vercel

Vercel is the recommended hosting platform for Vite applications.

1. **Push to GitHub**: Ensure your latest changes are pushed to your GitHub repository.
2. **Import Project in Vercel**:
   - Log in to your Vercel dashboard.
   - Click **Add New...** > **Project**.
   - Import the `Medisort` repository.
3. **Configure Project**:
   - Vercel should automatically detect the **Vite** framework preset.
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Environment Variables**:
   - Expand the **Environment Variables** section.
   - Add the following variables (use the values from your Supabase project):
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
5. **Deploy**: Click **Deploy**. Vercel will build and deploy your application.

## Database Setup (Supabase)

Ensure your Supabase project has the required tables. Based on the application structure, you likely need tables for:

- `medicines`
- `sales`
- `users` (handled by Supabase Auth)

Check the codebase or previous setup notes for the specific SQL Schema required to create these tables.
