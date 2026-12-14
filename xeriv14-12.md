# Project Structure

```text
platformauto/
    ├── extract_code.py
    ├── xeriv.md
    ├── xeriv11-12.md
    ├── xeriv12-12.md
    ├── xeriv13-12.md
    ├── xeriv14-12.md
    ├── xeriv6-12.md
    ├── xeriv7-12.md
    ├── xeriv8-12.md
    ├── xerivnew.md
    ├── xerivnew1.md
├── XERIV/
    ├── .env
    ├── README.md
    ├── eslint.config.js
    ├── extract_code.py
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    ├── public/
    ├── src/
        ├── App.css
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── assets/
        ├── components/
            ├── AccessibilityControls.jsx
            ├── Footer.jsx
            ├── Navbar.jsx
            ├── RichArticleRenderer.jsx
            ├── RouteGuards.jsx
            ├── SectionContentEditor.jsx
            ├── XerivDynamicSlot.jsx
            ├── XerivPageHero.jsx
        ├── contexts/
            ├── AuthContext.jsx
            ├── ThemeContext.jsx
        ├── layouts/
            ├── MainLayout.jsx
        ├── pages/
            ├── AdminDashboard.jsx
            ├── AdminStudio.jsx
            ├── ArticleDetails.jsx
            ├── Auth.jsx
            ├── CrashCourseDetails.jsx
            ├── Dashboard.jsx
            ├── DeckDetails.jsx
            ├── Decks.jsx
            ├── Forge.jsx
            ├── LandingPage.jsx
            ├── PublicBlueprintDeck.jsx
            ├── Pulse.jsx
            ├── SuperAdminDashboard.jsx
            ├── Systems.jsx
            ├── Vault.jsx
        ├── utils/
├── models/
├── xeriv-backend/
    ├── .env
    ├── package.json
    ├── server.js
    ├── data/
        ├── xeriv_media_manifest.json
    ├── middleware/
        ├── authMiddleware.js
    ├── models/
        ├── Article.js
        ├── AuditLog.js
        ├── Deck.js
        ├── System.js
        ├── User.js
        ├── server.js
    ├── routes/
        ├── adminRoutes.js
        ├── authRoutes.js
        ├── contentRoutes.js
        ├── mediaRoutes.js
        ├── superAdminRoutes.js
        ├── xerivMediaRoutes.js
    ├── services/
        ├── deckEnricherService.js
    ├── uploads/
        ├── decks/
```


---

# Source Code

## `extract_code.py`

```python
import os

# ==============================
# الإعدادات
# ==============================

OUTPUT_FILE = "xeriv14-12.md"
MAX_DEPTH = 3                 # أقصى عمق للشجرة
MAX_FILE_SIZE = 200 * 1024    # 200KB

IGNORE_DIRS = {
    ".git",
    ".github",
    ".idea",
    ".vscode",
    "node_modules",
    "fet-engine",
    "__pycache__",
    ".venv",
    "venv",
    "env",
    "build",
    "dist",
    "release",
    "out",
    "target",
    "bin",
    "obj",
    "coverage",

    "_archivecherif_v1",
    ".next"
}

IGNORE_FILES = {
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
    ".gitignore",
    ".DS_Store",
    "Thumbs.db"
}

IGNORE_EXTENSIONS = {
    ".png", ".jpg", ".jpeg", ".gif",
    ".svg", ".ico",
    ".pdf",
    ".zip", ".rar", ".7z",
    ".mp3", ".mp4", ".wav",
    ".exe", ".dll",
    ".pyc",
    ".log"
}

CODE_EXTENSIONS = {
    ".py",
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".json",
    ".css",
    ".html",
    ".sql"
}


def language(ext):
    ext = ext.lower()

    if ext == ".py":
        return "python"

    if ext in [".js", ".jsx"]:
        return "javascript"

    if ext in [".ts", ".tsx"]:
        return "typescript"

    if ext == ".css":
        return "css"

    if ext == ".html":
        return "html"

    if ext == ".json":
        return "json"

    if ext == ".sql":
        return "sql"

    if ext == ".md":
        return "markdown"

    return "text"


def generate(directory):

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:

        ##################################################
        # Project Tree
        ##################################################

        f.write("# Project Structure\n\n")
        f.write("```text\n")

        for root, dirs, files in os.walk(directory):

            dirs[:] = sorted([d for d in dirs if d not in IGNORE_DIRS])

            level = os.path.relpath(root, directory).count(os.sep)

            if level > MAX_DEPTH:
                dirs.clear()
                continue

            indent = "    " * level

            folder = os.path.basename(root)

            if root == directory:
                f.write(f"{os.path.basename(directory)}/\n")
            else:
                f.write(f"{indent}├── {folder}/\n")

            sub = "    " * (level + 1)

            for file in sorted(files):

                if file in IGNORE_FILES:
                    continue

                ext = os.path.splitext(file)[1].lower()

                if ext in IGNORE_EXTENSIONS:
                    continue

                f.write(f"{sub}├── {file}\n")

        f.write("```\n\n")

        ##################################################
        # Source Code
        ##################################################

        f.write("\n---\n\n")
        f.write("# Source Code\n\n")

        for root, dirs, files in os.walk(directory):

            dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]

            for file in sorted(files):

                if file in IGNORE_FILES:
                    continue

                ext = os.path.splitext(file)[1].lower()

                if ext not in CODE_EXTENSIONS:
                    continue

                path = os.path.join(root, file)

                if os.path.getsize(path) > MAX_FILE_SIZE:
                    continue

                relative = os.path.relpath(path, directory)

                f.write(f"## `{relative}`\n\n")

                f.write(f"```{language(ext)}\n")

                try:
                    with open(path, "r", encoding="utf-8") as code:
                        f.write(code.read())
                except UnicodeDecodeError:
                    f.write("// Unable to read file (encoding).")
                except Exception as e:
                    f.write(f"// {e}")

                f.write("\n```\n\n---\n\n")

    print("Done!")
    print("Output:", OUTPUT_FILE)


if __name__ == "__main__":
    generate(os.getcwd())
```

---

## `XERIV\eslint.config.js`

```javascript
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
])

```

---

## `XERIV\extract_code.py`

```python
import os

# ==============================
# الإعدادات
# ==============================

OUTPUT_FILE = "xeriv.md"
MAX_DEPTH = 3                 # أقصى عمق للشجرة
MAX_FILE_SIZE = 200 * 1024    # 200KB

IGNORE_DIRS = {
    ".git",
    ".github",
    ".idea",
    ".vscode",
    "node_modules",
    "fet-engine",
    "__pycache__",
    ".venv",
    "venv",
    "env",
    "build",
    "dist",
    "release",
    "out",
    "target",
    "bin",
    "obj",
    "coverage",
    "_archivecherif_v1",
    ".next"
}

IGNORE_FILES = {
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
    ".gitignore",
    ".DS_Store",
    "Thumbs.db"
}

IGNORE_EXTENSIONS = {
    ".png", ".jpg", ".jpeg", ".gif",
    ".svg", ".ico",
    ".pdf",
    ".zip", ".rar", ".7z",
    ".mp3", ".mp4", ".wav",
    ".exe", ".dll",
    ".pyc",
    ".log"
}

CODE_EXTENSIONS = {
    ".py",
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".json",
    ".css",
    ".html",
    ".md",
    ".sql"
}


def language(ext):
    ext = ext.lower()

    if ext == ".py":
        return "python"

    if ext in [".js", ".jsx"]:
        return "javascript"

    if ext in [".ts", ".tsx"]:
        return "typescript"

    if ext == ".css":
        return "css"

    if ext == ".html":
        return "html"

    if ext == ".json":
        return "json"

    if ext == ".sql":
        return "sql"

    if ext == ".md":
        return "markdown"

    return "text"


def generate(directory):

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:

        ##################################################
        # Project Tree
        ##################################################

        f.write("# Project Structure\n\n")
        f.write("```text\n")

        for root, dirs, files in os.walk(directory):

            dirs[:] = sorted([d for d in dirs if d not in IGNORE_DIRS])

            level = os.path.relpath(root, directory).count(os.sep)

            if level > MAX_DEPTH:
                dirs.clear()
                continue

            indent = "    " * level

            folder = os.path.basename(root)

            if root == directory:
                f.write(f"{os.path.basename(directory)}/\n")
            else:
                f.write(f"{indent}├── {folder}/\n")

            sub = "    " * (level + 1)

            for file in sorted(files):

                if file in IGNORE_FILES:
                    continue

                ext = os.path.splitext(file)[1].lower()

                if ext in IGNORE_EXTENSIONS:
                    continue

                f.write(f"{sub}├── {file}\n")

        f.write("```\n\n")

        ##################################################
        # Source Code
        ##################################################

        f.write("\n---\n\n")
        f.write("# Source Code\n\n")

        for root, dirs, files in os.walk(directory):

            dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]

            for file in sorted(files):

                if file in IGNORE_FILES:
                    continue

                ext = os.path.splitext(file)[1].lower()

                if ext not in CODE_EXTENSIONS:
                    continue

                path = os.path.join(root, file)

                if os.path.getsize(path) > MAX_FILE_SIZE:
                    continue

                relative = os.path.relpath(path, directory)

                f.write(f"## `{relative}`\n\n")

                f.write(f"```{language(ext)}\n")

                try:
                    with open(path, "r", encoding="utf-8") as code:
                        f.write(code.read())
                except UnicodeDecodeError:
                    f.write("// Unable to read file (encoding).")
                except Exception as e:
                    f.write(f"// {e}")

                f.write("\n```\n\n---\n\n")

    print("Done!")
    print("Output:", OUTPUT_FILE)


if __name__ == "__main__":
    generate(os.getcwd())
```

---

## `XERIV\index.html`

```html
<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#030712" />
    <title>XERIV — المنظومة البرمجية والهندسية المتكاملة</title>
  </head>
  <body class="bg-[#030712] text-slate-300">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

---

## `XERIV\package.json`

```json
{
  "name": "xeriv",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.21.1",
    "framer-motion": "^14.14.0",
    "lucide-react": "^1.77.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router-dom": "^7.18.6"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.1.2",
    "autoprefixer": "^10.7.0",
    "eslint": "^10.14.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.7",
    "globals": "^17.13.0",
    "postcss": "^8.5.33",
    "tailwindcss": "^3.4.19",
    "vite": "^8.3.6"
  }
}

```

---

## `XERIV\postcss.config.js`

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

---

## `XERIV\tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

---

## `XERIV\vite.config.js`

```javascript
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      port: 5173
    }
  }
});
```

---

## `XERIV\src\App.css`

```css
.counter {
  font-size: 16px;
  padding: 5px 10px;
  border-radius: 5px;
  color: var(--accent);
  background: var(--accent-bg);
  border: 2px solid transparent;
  transition: border-color 0.3s;
  margin-bottom: 24px;

  &:hover {
    border-color: var(--accent-border);
  }
  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
}

.hero {
  position: relative;

  .base,
  .framework,
  .vite {
    inset-inline: 0;
    margin: 0 auto;
  }

  .base {
    width: 170px;
    position: relative;
    z-index: 0;
  }

  .framework,
  .vite {
    position: absolute;
  }

  .framework {
    z-index: 1;
    top: 34px;
    height: 28px;
    transform: perspective(2000px) rotateZ(300deg) rotateX(44deg) rotateY(39deg)
      scale(1.4);
  }

  .vite {
    z-index: 0;
    top: 107px;
    height: 26px;
    width: auto;
    transform: perspective(2000px) rotateZ(300deg) rotateX(40deg) rotateY(39deg)
      scale(0.8);
  }
}

#center {
  display: flex;
  flex-direction: column;
  gap: 25px;
  place-content: center;
  place-items: center;
  flex-grow: 1;

  @media (max-width: 1024px) {
    padding: 32px 20px 24px;
    gap: 18px;
  }
}

#next-steps {
  display: flex;
  border-top: 1px solid var(--border);
  text-align: left;

  & > div {
    flex: 1 1 0;
    padding: 32px;
    @media (max-width: 1024px) {
      padding: 24px 20px;
    }
  }

  .icon {
    margin-bottom: 16px;
    width: 22px;
    height: 22px;
  }

  @media (max-width: 1024px) {
    flex-direction: column;
    text-align: center;
  }
}

#docs {
  border-right: 1px solid var(--border);

  @media (max-width: 1024px) {
    border-right: none;
    border-bottom: 1px solid var(--border);
  }
}

#next-steps ul {
  list-style: none;
  padding: 0;
  display: flex;
  gap: 8px;
  margin: 32px 0 0;

  .logo {
    height: 18px;
  }

  a {
    color: var(--text-h);
    font-size: 16px;
    border-radius: 6px;
    background: var(--social-bg);
    display: flex;
    padding: 6px 12px;
    align-items: center;
    gap: 8px;
    text-decoration: none;
    transition: box-shadow 0.3s;

    &:hover {
      box-shadow: var(--shadow);
    }
    .button-icon {
      height: 18px;
      width: 18px;
    }
  }

  @media (max-width: 1024px) {
    margin-top: 20px;
    flex-wrap: wrap;
    justify-content: center;

    li {
      flex: 1 1 calc(50% - 8px);
    }

    a {
      width: 100%;
      justify-content: center;
      box-sizing: border-box;
    }
  }
}

#spacer {
  height: 88px;
  border-top: 1px solid var(--border);
  @media (max-width: 1024px) {
    height: 48px;
  }
}

.ticks {
  position: relative;
  width: 100%;

  &::before,
  &::after {
    content: '';
    position: absolute;
    top: -4.5px;
    border: 5px solid transparent;
  }

  &::before {
    left: 0;
    border-left-color: var(--border);
  }
  &::after {
    right: 0;
    border-right-color: var(--border);
  }
}

```

---

## `XERIV\src\App.jsx`

```javascript
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute, AdminRoute, SuperAdminRoute } from './components/RouteGuards';
import MainLayout from './layouts/MainLayout';
import AccessibilityControls from './components/AccessibilityControls';
import LandingPage from './pages/LandingPage';
import Systems from './pages/Systems';
import Pulse from './pages/Pulse';
import ArticleDetails from './pages/ArticleDetails';
import Forge from './pages/Forge';
import CrashCourseDetails from './pages/CrashCourseDetails';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import AdminStudio from './pages/AdminStudio';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import Decks from './pages/Decks';
import DeckDetails from './pages/DeckDetails';
import Vault from './pages/Vault';

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div
            className="bg-[#030712] min-h-screen text-slate-300 font-sans flex flex-col overflow-x-hidden selection:bg-cyan-500/30 selection:text-cyan-100 transition-colors duration-300"
            dir="rtl"
          >
            <MainLayout>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/systems" element={<Systems />} />
                <Route path="/pulse" element={<Pulse />} />
                <Route path="/article/:id" element={<ArticleDetails />} />
                <Route path="/forge" element={<Forge />} />
                <Route path="/forge/:id" element={<CrashCourseDetails />} />
                <Route path="/decks" element={<Decks />} />
                <Route path="/decks/:slug" element={<DeckDetails />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/vault" element={<Vault />} />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route path="/admin" element={<Navigate to="/studio" replace />} />
                <Route
                  path="/studio"
                  element={
                    <AdminRoute>
                      <AdminStudio />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/super-admin"
                  element={
                    <SuperAdminRoute>
                      <SuperAdminDashboard />
                    </SuperAdminRoute>
                  }
                />
              </Routes>
            </MainLayout>
            <AccessibilityControls />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
```

---

## `XERIV\src\index.css`

```css
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-[#030712] text-slate-300 font-sans antialiased overflow-x-hidden transition-colors duration-300;
    font-family: 'IBM Plex Sans Arabic', sans-serif;
  }

  h1, h2, h3, h4, h5, h6, .heading-xeriv {
    font-family: 'IBM Plex Sans Arabic', sans-serif;
    letter-spacing: 0;
  }

  code, pre, .font-mono {
    font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }

  ::selection {
    @apply bg-cyan-500/30 text-cyan-100;
  }
}

@layer utilities {
  .animate-fade-in-up {
    animation: fadeInUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  .glass-panel {
    @apply bg-[#0b1120]/80 backdrop-blur-xl border border-slate-800 shadow-2xl;
  }

  .custom-scrollbar {
    scrollbar-width: thin;
    scrollbar-color: #1e293b transparent;
  }

  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  .custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #1e293b;
    border-radius: 9999px;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #06b6d4;
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #030712;
}

::-webkit-scrollbar-thumb {
  background: #1e293b;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
  background: #06b6d4;
}

/* ===================================================================== */
/* XERIV Architectural Daylight Base & Non-Destructive Legacy Fallback   */
/* ===================================================================== */
html.light-theme {
  color-scheme: light;
}

html.light-theme body {
  background-color: #f8fafc;
  color: #1e293b;
}

html.light-theme ::selection {
  background-color: rgba(8, 145, 178, 0.2);
  color: #083344;
}

html.light-theme::-webkit-scrollbar-track {
  background: #f1f5f9;
}

html.light-theme::-webkit-scrollbar-thumb,
html.light-theme .custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
}

html.light-theme::-webkit-scrollbar-thumb:hover,
html.light-theme .custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #0891b2;
}

html.light-theme .custom-scrollbar {
  scrollbar-color: #cbd5e1 transparent;
}

/* حماية الفيديو والمشغلات من أي تشويه لوني في الوضع المضيء */
html.light-theme video {
  filter: none;
  mix-blend-mode: normal;
}

html.light-theme .glass-panel {
  background-color: rgba(255, 255, 255, 0.88);
  border-color: #e2e8f0;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
}

/* تحويل الخلفيات الداكنة في الصفحات الداخلية مع استثناء المحررات والعناصر المحمية */
:where(html.light-theme) .bg-\[\#030712\]:not(.xeriv-terminal):not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#04070F\]:not(.xeriv-terminal):not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#050810\]:not(.xeriv-terminal):not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#050914\]:not(.xeriv-terminal):not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#060913\]:not(.xeriv-terminal):not(.xeriv-preserve-dark) {
  background-color: #f8fafc;
  color: #0f172a;
}

:where(html.light-theme) .bg-\[\#030712\]\/90:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#030712\]\/85:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#030712\]\/80:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#050810\]\/80:not(.xeriv-preserve-dark) {
  background-color: rgba(248, 250, 252, 0.92);
}

:where(html.light-theme) .bg-\[\#030712\]\/50:not(.xeriv-preserve-dark) {
  background-color: rgba(241, 245, 249, 0.85);
}

:where(html.light-theme) .bg-\[\#0b1120\]:not(.xeriv-terminal):not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#0B1120\]:not(.xeriv-terminal):not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#070d19\]:not(.xeriv-terminal):not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#080D1B\]:not(.xeriv-terminal):not(.xeriv-preserve-dark) {
  background-color: #ffffff;
  color: #0f172a;
}

:where(html.light-theme) .bg-\[\#0b1120\]\/90:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#0b1120\]\/85:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#0b1120\]\/80:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#0b1120\]\/60:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#0b1120\]\/50:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-\[\#070D19\]\/85:not(.xeriv-preserve-dark) {
  background-color: rgba(255, 255, 255, 0.92);
}

:where(html.light-theme) .bg-slate-950:not(.xeriv-terminal):not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-950\/85:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-950\/80:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-950\/75:not(.xeriv-preserve-dark) {
  background-color: #f1f5f9;
}

:where(html.light-theme) .bg-slate-900:not(.xeriv-terminal):not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-900\/95:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-900\/90:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-900\/80:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-900\/70:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-900\/60:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-900\/50:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-900\/40:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-900\/20:not(.xeriv-preserve-dark) {
  background-color: #f1f5f9;
}

:where(html.light-theme) .bg-slate-800:not(.xeriv-terminal):not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-800\/80:not(.xeriv-preserve-dark),
:where(html.light-theme) .bg-slate-800\/50:not(.xeriv-preserve-dark) {
  background-color: #e2e8f0;
}

/* تحويل التدرجات الداكنة للبطاقات والصفحات */
:where(html.light-theme) .from-\[\#0b1120\] {
  --tw-gradient-from: #ffffff var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(255 255 255 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}

:where(html.light-theme) .to-\[\#071324\],
:where(html.light-theme) .to-\[\#0a192f\] {
  --tw-gradient-to: #f0f9ff var(--tw-gradient-to-position);
}

/* ضبط تباين النصوص في الوضع المضيء مع حماية الأزرار الملونة ومحررات الكود */
:where(html.light-theme) .text-white:not(.xeriv-terminal *):not(.xeriv-preserve-dark):not(.xeriv-preserve-dark *):not(.bg-cyan-600):not(.bg-cyan-500):not(.bg-indigo-600):not(.bg-indigo-500):not(.bg-blue-600):not(.bg-emerald-600):not(.bg-rose-600) {
  color: #0f172a;
}

:where(html.light-theme) .text-slate-100:not(.xeriv-terminal *):not(.xeriv-preserve-dark):not(.xeriv-preserve-dark *) {
  color: #0f172a;
}

:where(html.light-theme) .text-slate-200:not(.xeriv-terminal *):not(.xeriv-preserve-dark):not(.xeriv-preserve-dark *) {
  color: #1e293b;
}

:where(html.light-theme) .text-slate-300:not(.xeriv-terminal *):not(.xeriv-preserve-dark):not(.xeriv-preserve-dark *),
:where(html.light-theme) .text-slate-300\/90:not(.xeriv-terminal *):not(.xeriv-preserve-dark):not(.xeriv-preserve-dark *) {
  color: #334155;
}

:where(html.light-theme) .text-slate-400:not(.xeriv-terminal *):not(.xeriv-preserve-dark):not(.xeriv-preserve-dark *) {
  color: #475569;
}

:where(html.light-theme) .text-slate-500:not(.xeriv-terminal *):not(.xeriv-preserve-dark):not(.xeriv-preserve-dark *) {
  color: #64748b;
}

:where(html.light-theme) .text-cyan-300:not(.xeriv-terminal *):not(.xeriv-preserve-dark *),
:where(html.light-theme) .text-cyan-400:not(.xeriv-terminal *):not(.xeriv-preserve-dark *) {
  color: #0e7490;
}

:where(html.light-theme) .text-indigo-300:not(.xeriv-terminal *):not(.xeriv-preserve-dark *),
:where(html.light-theme) .text-indigo-400:not(.xeriv-terminal *):not(.xeriv-preserve-dark *) {
  color: #4338ca;
}

:where(html.light-theme) .text-emerald-300:not(.xeriv-terminal *):not(.xeriv-preserve-dark *),
:where(html.light-theme) .text-emerald-400:not(.xeriv-terminal *):not(.xeriv-preserve-dark *) {
  color: #047857;
}

:where(html.light-theme) .text-amber-100:not(.xeriv-terminal *):not(.xeriv-preserve-dark *),
:where(html.light-theme) .text-amber-200:not(.xeriv-terminal *):not(.xeriv-preserve-dark *),
:where(html.light-theme) .text-amber-300:not(.xeriv-terminal *):not(.xeriv-preserve-dark *),
:where(html.light-theme) .text-amber-400:not(.xeriv-terminal *):not(.xeriv-preserve-dark *) {
  color: #b45309;
}

:where(html.light-theme) .text-rose-300:not(.xeriv-terminal *):not(.xeriv-preserve-dark *),
:where(html.light-theme) .text-rose-400:not(.xeriv-terminal *):not(.xeriv-preserve-dark *) {
  color: #be123c;
}

/* ضبط الحدود والفواصل في الوضع المضيء */
:where(html.light-theme) .border-slate-800:not(.xeriv-terminal),
:where(html.light-theme) .border-slate-800\/90:not(.xeriv-terminal),
:where(html.light-theme) .border-slate-800\/80:not(.xeriv-terminal),
:where(html.light-theme) .border-slate-800\/70:not(.xeriv-terminal),
:where(html.light-theme) .border-slate-800\/60:not(.xeriv-terminal),
:where(html.light-theme) .border-slate-800\/50:not(.xeriv-terminal),
:where(html.light-theme) .border-slate-700:not(.xeriv-terminal),
:where(html.light-theme) .border-slate-700\/90:not(.xeriv-terminal),
:where(html.light-theme) .border-slate-700\/80:not(.xeriv-terminal),
:where(html.light-theme) .border-slate-700\/50:not(.xeriv-terminal),
:where(html.light-theme) .border-white\/\[0\.08\]:not(.xeriv-preserve-dark),
:where(html.light-theme) .border-white\/10:not(.xeriv-preserve-dark),
:where(html.light-theme) .border-white\/15:not(.xeriv-preserve-dark) {
  border-color: #e2e8f0;
}

:where(html.light-theme) .divide-slate-800\/70 > :not([hidden]) ~ :not([hidden]) {
  border-color: #e2e8f0;
}
```

---

## `XERIV\src\main.jsx`

```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

---

## `XERIV\src\components\AccessibilityControls.jsx`

```javascript
import React from 'react';
import { Sun, Moon, Type, Plus, Minus } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export const ThemeAndFontButtons = () => {
  const {
    theme,
    toggleTheme,
    fontScale,
    increaseFontScale,
    decreaseFontScale,
    resetFontScale,
    canIncrease,
    canDecrease
  } = useTheme();

  const isLight = theme === 'light';

  return (
    <div className="flex items-center gap-2" dir="rtl">
      <button
        type="button"
        onClick={toggleTheme}
        title={isLight ? 'التبديل إلى الوضع الليلي' : 'التبديل إلى الوضع المضيء'}
        aria-label="تبديل السمة"
        className={`inline-flex items-center gap-2 px-3.5 h-9 rounded-xl border text-xs font-black transition-all cursor-pointer ${
          isLight
            ? 'xeriv-preserve-dark bg-slate-900 hover:bg-slate-800 border-slate-800 text-amber-300 shadow-sm'
            : 'bg-[#0b1120] hover:bg-slate-800 border-slate-700/80 text-amber-400 hover:border-amber-400/50'
        }`}
      >
        {isLight ? (
          <>
            <Moon size={15} />
            <span>الوضع الليلي</span>
          </>
        ) : (
          <>
            <Sun size={15} />
            <span>الوضع المضيء</span>
          </>
        )}
      </button>

      <div className={`h-5 w-[1px] ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={increaseFontScale}
          disabled={!canIncrease}
          title="تكبير حجم الخط"
          aria-label="تكبير حجم الخط"
          className={`w-8 h-9 rounded-xl border flex items-center justify-center transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer ${
            isLight
              ? 'bg-white hover:bg-slate-100 border-slate-300 text-cyan-700'
              : 'bg-[#0b1120] hover:bg-slate-800 border-slate-700/80 text-cyan-400'
          }`}
        >
          <Plus size={14} />
        </button>

        <button
          type="button"
          onClick={resetFontScale}
          title="إعادة حجم الخط إلى 100%"
          aria-label="إعادة ضبط حجم الخط"
          className={`inline-flex items-center gap-1.5 px-2.5 h-9 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
            isLight
              ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
              : 'bg-[#0b1120] hover:bg-slate-800 border-slate-700/80 text-slate-200'
          }`}
        >
          <Type size={13} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
          <span className="font-mono" dir="ltr">
            {fontScale}%
          </span>
        </button>

        <button
          type="button"
          onClick={decreaseFontScale}
          disabled={!canDecrease}
          title="تصغير حجم الخط"
          aria-label="تصغير حجم الخط"
          className={`w-8 h-9 rounded-xl border flex items-center justify-center transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer ${
            isLight
              ? 'bg-white hover:bg-slate-100 border-slate-300 text-cyan-700'
              : 'bg-[#0b1120] hover:bg-slate-800 border-slate-700/80 text-cyan-400'
          }`}
        >
          <Minus size={14} />
        </button>
      </div>
    </div>
  );
};

const AccessibilityControls = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div
      className={`fixed bottom-5 left-5 z-[120] backdrop-blur-xl rounded-2xl p-1.5 border transition-all ${
        isLight
          ? 'bg-white/95 border-slate-300/90 shadow-[0_12px_32px_rgba(15,23,42,0.12)]'
          : 'bg-[#030712]/85 border-slate-800/90 shadow-[0_12px_32px_rgba(0,0,0,0.65)]'
      }`}
    >
      <ThemeAndFontButtons />
    </div>
  );
};

export default AccessibilityControls;
```

---

## `XERIV\src\components\Footer.jsx`

```javascript
import React from 'react';
import { Link } from 'react-router-dom';
import {
  Hexagon,
  ArrowUpLeft,
  ArrowUp,
  Terminal,
  ShieldCheck,
  Mail,
  Globe,
  Cpu,
  Sparkles
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const Footer = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ecosystemLinks = [
    { name: 'Xeriv Systems (B2B)', path: '/systems', badge: 'Live' },
    { name: 'Xeriv Pulse (المرصد)', path: '/pulse', badge: 'Live' },
    { name: 'Xeriv Forge (الأكاديمية)', path: '/forge', badge: 'Live' },
    { name: 'Xeriv Decks (التطبيقي)', path: '/decks', badge: 'Live' },
    { name: 'Xeriv Vault (الخزنة)', path: '/vault', badge: 'Live' }
  ];

  const platformLinks = [
    { name: 'الرئيسية', path: '/' },
    { name: 'مساحة العميل (Dashboard)', path: '/dashboard' },
    { name: 'بوابة الدخول والتسجيل', path: '/auth' },
    { name: 'استشارات الأنظمة المؤسسية', path: '/systems' }
  ];

  return (
    <footer
      dir="rtl"
      className={`relative border-t overflow-hidden z-20 transition-colors duration-300 ${
        isLight
          ? 'bg-white border-slate-200 text-slate-600'
          : 'bg-[#030712] border-slate-800/80 text-slate-400'
      }`}
    >
      <div
        className={`absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent ${
          isLight ? 'via-cyan-600/40' : 'via-cyan-500/50'
        } to-transparent`}
      />

      <div
        className={`absolute -bottom-32 right-1/4 w-[500px] h-[250px] rounded-full blur-[130px] pointer-events-none ${
          isLight ? 'bg-cyan-500/10' : 'bg-cyan-900/10'
        }`}
      />

      <div className="max-w-7xl mx-auto px-6 pt-16 pb-10 relative z-10">
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b ${
            isLight ? 'border-slate-200' : 'border-slate-800/70'
          }`}
        >
          {/* 1. الهوية ومؤشر حالة النظام */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div
                className={`p-2 rounded-xl border transition-colors ${
                  isLight
                    ? 'bg-cyan-50 border-cyan-200 text-cyan-700 group-hover:border-cyan-400'
                    : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 group-hover:border-cyan-400'
                }`}
              >
                <Hexagon size={24} strokeWidth={1.75} />
              </div>
              <div className="flex flex-col">
                <span
                  className={`text-xl font-black tracking-[0.22em] font-mono leading-none ${
                    isLight ? 'text-slate-950' : 'text-white'
                  }`}
                >
                  XERIV
                </span>
                <span
                  className={`text-[10px] font-mono tracking-widest mt-1 ${
                    isLight ? 'text-cyan-700' : 'text-cyan-400/80'
                  }`}
                >
                  ECOSYSTEM 1.0
                </span>
              </div>
            </Link>

            <p
              className={`text-sm leading-relaxed max-w-sm ${
                isLight ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              بنية تحتية هندسية تجمع بين برمجيات المؤسسات فائقة الأداء، مختبرات الذكاء الاصطناعي، والأكاديمية التطبيقية لبناء جيل جديد من المهندسين ورواد الأعمال.
            </p>

            <div
              className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-xs ${
                isLight
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-[#0b1120] border-slate-800'
              }`}
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span
                className={`font-mono text-[11px] font-bold tracking-wider ${
                  isLight ? 'text-emerald-700' : 'text-emerald-400'
                }`}
                dir="ltr"
              >
                ALL SYSTEMS OPERATIONAL
              </span>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="mailto:contact@xeriv.com"
                aria-label="البريد الإلكتروني"
                className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 hover:border-cyan-400 text-slate-600 hover:text-cyan-700'
                    : 'bg-[#0b1120] border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                }`}
              >
                <Mail size={16} />
              </a>
              <Link
                to="/systems"
                aria-label="الأنظمة"
                className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 hover:border-cyan-400 text-slate-600 hover:text-cyan-700'
                    : 'bg-[#0b1120] border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                }`}
              >
                <Terminal size={16} />
              </Link>
              <Link
                to="/pulse"
                aria-label="المرصد"
                className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 hover:border-cyan-400 text-slate-600 hover:text-cyan-700'
                    : 'bg-[#0b1120] border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                }`}
              >
                <Globe size={16} />
              </Link>
            </div>
          </div>

          {/* 2. أجنحة المنظومة */}
          <div className="lg:col-span-3 space-y-4">
            <h4
              className={`text-xs font-black tracking-widest uppercase font-mono flex items-center gap-2 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              <Cpu size={14} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
              أجنحة المنظومة
            </h4>
            <ul className="space-y-3">
              {ecosystemLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`group inline-flex items-center justify-between w-full max-w-[230px] text-sm transition-colors ${
                      isLight
                        ? 'text-slate-600 hover:text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="group-hover:translate-x-[-3px] transition-transform">
                      {item.name}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                        isLight
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </Link>
                </li>
              ))}
              <li
                className={`inline-flex items-center justify-between w-full max-w-[230px] text-sm cursor-not-allowed ${
                  isLight ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                <span>Xeriv Prime (الاعتماد)</span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                    isLight
                      ? 'bg-slate-100 text-slate-500 border-slate-200'
                      : 'bg-slate-900 text-slate-500 border-slate-800'
                  }`}
                >
                  Soon
                </span>
              </li>
            </ul>
          </div>

          {/* 3. الوصول السريع */}
          <div className="lg:col-span-2 space-y-4">
            <h4
              className={`text-xs font-black tracking-widest uppercase font-mono ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              المنصة والحساب
            </h4>
            <ul className="space-y-3">
              {platformLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className={`text-sm transition-colors inline-flex items-center gap-1 ${
                      isLight
                        ? 'text-slate-600 hover:text-cyan-700'
                        : 'text-slate-400 hover:text-cyan-400'
                    }`}
                  >
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. بطاقة الحلول المؤسسية */}
          <div className="lg:col-span-3">
            <div
              className={`border rounded-2xl p-6 space-y-4 relative overflow-hidden ${
                isLight
                  ? 'bg-slate-50 border-slate-200/90 shadow-xs'
                  : 'bg-[#0b1120] border-slate-800/90'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-bold ${
                    isLight ? 'text-cyan-700' : 'text-cyan-400'
                  }`}
                >
                  <Sparkles size={13} />
                  XERIV ENTERPRISE
                </span>
                <span className="text-[10px] font-mono text-slate-500" dir="ltr">
                  v1.0.0
                </span>
              </div>

              <h4
                className={`heading-xeriv text-base font-black leading-snug ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                هل تخطط لبناء نظام مخصص لشركتك؟
              </h4>

              <p
                className={`text-xs leading-relaxed ${
                  isLight ? 'text-slate-600' : 'text-slate-400'
                }`}
              >
                استعرض ترسانة أنظمة ERP والأتمتة الجاهزة أو اطلب ترخيصاً مؤسسياً مخصصاً.
              </p>

              <div className="pt-1 flex flex-col gap-2.5">
                <Link
                  to="/systems"
                  className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-[0_0_20px_rgba(8,145,178,0.25)]"
                >
                  <span>استكشف أنظمة B2B</span>
                  <ArrowUpLeft size={15} />
                </Link>
                <Link
                  to="/auth"
                  className={`w-full py-2.5 px-4 rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                    isLight
                      ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-200'
                  }`}
                >
                  <ShieldCheck
                    size={14}
                    className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                  />
                  <span>بوابة العملاء والمهندسين</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* الشريط السفلي */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-4 font-bold">
            <p>جميع الحقوق محفوظة © {new Date().getFullYear()} — منظومة XERIV الهندسية.</p>
            <span className="hidden sm:inline text-slate-400">|</span>
            <span className="font-mono text-[11px] text-slate-500" dir="ltr">
              ENGINEERED FOR PERFORMANCE
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-bold transition-all cursor-pointer ${
              isLight
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 hover:border-cyan-400 text-slate-700 hover:text-cyan-700'
                : 'bg-[#0b1120] hover:bg-slate-900 border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400'
            }`}
          >
            <span>العودة للأعلى</span>
            <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
```

---

## `XERIV\src\components\Navbar.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Hexagon,
  Layers,
  Activity,
  GraduationCap,
  GalleryHorizontalEnd,
  Award,
  User,
  ChevronLeft,
  Crown,
  PenTool,
  LayoutDashboard,
  LogOut
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (location.pathname.startsWith('/studio')) {
    return null;
  }

  const navLinks = [
    { path: '/systems', name: 'Systems', icon: <Layers size={16} /> },
    { path: '/decks', name: 'Decks', icon: <GalleryHorizontalEnd size={16} /> },
    { path: '/pulse', name: 'Pulse', icon: <Activity size={16} /> },
    { path: '/forge', name: 'Forge', icon: <GraduationCap size={16} /> },
    { path: '/vault', name: 'Vault', icon: <Award size={16} /> }
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getRoleBadge = () => {
    if (user?.role === 'superadmin') {
      return {
        to: '/super-admin',
        label: 'القيادة السيادية',
        icon: <Crown size={15} className={isLight ? 'text-amber-600' : 'text-amber-300'} />,
        style: isLight
          ? 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100 shadow-sm'
          : 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
      };
    }
    if (user?.role === 'admin') {
      return {
        to: '/studio',
        label: 'استوديو الأدمن',
        icon: <PenTool size={15} className={isLight ? 'text-indigo-600' : 'text-indigo-300'} />,
        style: isLight
          ? 'bg-indigo-50 border-indigo-300 text-indigo-950 hover:bg-indigo-100 shadow-sm'
          : 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/25'
      };
    }

    const safeName = (user?.fullName || user?.email?.split('@')[0] || 'العميل')
      .trim()
      .split(' ')[0];

    return {
      to: '/dashboard',
      label: safeName,
      icon: <LayoutDashboard size={15} className={isLight ? 'text-cyan-700' : 'text-cyan-300'} />,
      style: isLight
        ? 'bg-cyan-50 border-cyan-300 text-cyan-950 hover:bg-cyan-100 shadow-sm'
        : 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/20'
    };
  };

  const navSurfaceClass = isLight
    ? scrolled
      ? 'bg-white/92 backdrop-blur-xl border-b border-slate-200/90 shadow-[0_4px_24px_rgba(15,23,42,0.06)] py-3'
      : 'bg-white/80 backdrop-blur-md border-b border-slate-200/60 py-4'
    : scrolled
      ? 'bg-[#030712]/80 backdrop-blur-xl border-b border-slate-800/80 py-3'
      : 'bg-transparent py-5';

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${navSurfaceClass}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative flex items-center justify-center">
            <Hexagon
              size={32}
              className={
                isLight
                  ? 'text-cyan-700 group-hover:text-cyan-600 transition-colors'
                  : 'text-cyan-500 group-hover:text-cyan-400 transition-colors'
              }
              strokeWidth={1.7}
            />
            <div
              className={`absolute w-2 h-2 rounded-full animate-pulse ${
                isLight
                  ? 'bg-cyan-600 shadow-[0_0_8px_rgba(8,145,178,0.65)]'
                  : 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]'
              }`}
            />
          </div>
          <span
            className={`text-2xl font-black tracking-[0.2em] font-mono mt-1 transition-colors ${
              isLight ? 'text-slate-950' : 'text-white'
            }`}
          >
            XERIV
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = location.pathname.includes(link.path);
            return (
              <Link key={link.path} to={link.path} className="group flex items-center gap-2 relative">
                <div
                  className={`transition-colors ${
                    isActive
                      ? isLight
                        ? 'text-cyan-700'
                        : 'text-cyan-400'
                      : isLight
                        ? 'text-slate-500 group-hover:text-cyan-700'
                        : 'text-slate-400 group-hover:text-cyan-300'
                  }`}
                >
                  {link.icon}
                </div>
                <span
                  className={`text-sm font-black uppercase tracking-widest transition-colors ${
                    isActive
                      ? isLight
                        ? 'text-slate-950'
                        : 'text-white'
                      : isLight
                        ? 'text-slate-700 group-hover:text-slate-950'
                        : 'text-slate-300 group-hover:text-white'
                  }`}
                >
                  {link.name}
                </span>
                {isActive && (
                  <div
                    className={`absolute -bottom-3 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent ${
                      isLight ? 'via-cyan-600' : 'via-cyan-500'
                    } to-transparent`}
                  />
                )}
              </Link>
            );
          })}
        </div>

        {user ? (
          <div className="flex items-center gap-2.5">
            {(() => {
              const badge = getRoleBadge();
              return (
                <Link
                  to={badge.to}
                  className={`px-4 py-2 rounded-full font-bold text-xs flex items-center gap-2 transition-all border ${badge.style}`}
                >
                  {badge.icon}
                  <span>{badge.label}</span>
                </Link>
              );
            })()}
            <button
              type="button"
              onClick={handleLogout}
              title="تسجيل الخروج"
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                isLight
                  ? 'bg-slate-100 border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-slate-600 hover:text-rose-600'
                  : 'bg-slate-900 border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-400'
              }`}
            >
              <LogOut size={15} />
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            className={`px-5 py-2.5 rounded-full font-bold text-xs flex items-center gap-2 transition-all shadow-lg group ${
              isLight
                ? 'xeriv-preserve-dark bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white'
                : 'bg-slate-900/50 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-white backdrop-blur-sm'
            }`}
          >
            <User size={16} className="text-cyan-400" />
            <span className="tracking-wide">بوابة العملاء</span>
            <ChevronLeft
              size={14}
              className="text-slate-400 group-hover:text-white group-hover:-translate-x-1 transition-all"
            />
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
```

---

## `XERIV\src\components\RichArticleRenderer.jsx`

```javascript
import React, { useState } from 'react';
import { ExternalLink, Copy, Check, Lightbulb, Sparkles, Terminal, Quote } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

function isSafeHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function getCleanDomain(url) {
  try {
    const normalized = url.startsWith('http') ? url : `https://${url}`;
    const parts = new URL(normalized).hostname.replace(/^www\./, '').split('.');
    return parts.length > 2 ? parts.slice(-2).join('.') : parts.join('.');
  } catch {
    return '';
  }
}

function renderInlineContent(text, isLight = false) {
  if (!text) return null;

  const tokenRegex =
    /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s|<]+|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g;
  const parts = String(text).split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    const mdLinkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (mdLinkMatch) {
      const [, label, href] = mdLinkMatch;
      if (!isSafeHttpUrl(href)) {
        return <React.Fragment key={idx}>{label}</React.Fragment>;
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1 underline underline-offset-4 font-bold transition-colors mx-0.5 ${
            isLight
              ? 'text-cyan-700 hover:text-cyan-900 decoration-cyan-600/40'
              : 'text-cyan-400 hover:text-cyan-300 decoration-cyan-500/40'
          }`}
        >
          <span>{label}</span>
          <ExternalLink className="shrink-0" size={13} />
        </a>
      );
    }

    if (/^https?:\/\/[^\s|<]+$/.test(part)) {
      const cleanUrl = part.replace(/[.,،؛:!?)]+$/, '');
      if (!isSafeHttpUrl(cleanUrl)) {
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      }
      const domain = getCleanDomain(cleanUrl);
      return (
        <a
          key={idx}
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          dir="ltr"
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 mx-1 rounded-lg border text-xs font-mono transition-all align-middle ${
            isLight
              ? 'bg-cyan-50 hover:bg-cyan-100 border-cyan-300 text-cyan-800 shadow-xs'
              : 'bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/30 text-cyan-300'
          }`}
        >
          {domain && (
            <img
              src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
              alt=""
              className="w-3.5 h-3.5 rounded-sm"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}
          <span>{domain || cleanUrl}</span>
          <ExternalLink size={11} />
        </a>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong
          key={idx}
          className={`font-extrabold ${isLight ? 'text-slate-950' : 'text-white'}`}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em
          key={idx}
          className={`italic font-semibold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}
        >
          {part.slice(1, -1)}
        </em>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          dir="ltr"
          className={`px-2 py-0.5 mx-1 rounded-md border font-mono text-xs ${
            isLight
              ? 'bg-slate-100 border-slate-300 text-emerald-800 font-semibold'
              : 'bg-slate-900 border-slate-700/80 text-emerald-300'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function splitTableRow(line) {
  const placeholder = '__XERIV_ESCAPED_PIPE__';
  return line
    .trim()
    .replace(/\\\|/g, placeholder)
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.replace(new RegExp(placeholder, 'g'), '|').trim());
}

function isSeparatorRow(line) {
  const cells = splitTableRow(line);
  return cells.length >= 2 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function parseBodyBlocks(bodyText) {
  if (!bodyText) return [];
  const lines = String(bodyText).split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim() || 'code';
      i++;
      const codeLines = [];
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i++;
      }
      blocks.push({
        type: 'codeblock',
        lang,
        code: codeLines.join('\n')
      });
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isSeparatorRow(lines[i + 1])
    ) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        const rowCells = splitTableRow(lines[i]);
        if (rowCells.some((c) => c.length > 0)) {
          rows.push(rowCells);
        }
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    if (/^#{2,4}\s+/.test(trimmed)) {
      blocks.push({
        type: 'subheading',
        text: trimmed.replace(/^#{2,4}\s+/, '')
      });
      i++;
      continue;
    }

    if (/^>\s?/.test(trimmed)) {
      const quoteLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'blockquote', text: quoteLines.join('\n') });
      continue;
    }

    if (/^(\*|-|•)\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^(\*|-|•)\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^(\*|-|•)\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (/^\d+[.)\-]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+[.)\-]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)\-]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !/^(-{3,}|\*{3,})$/.test(lines[i].trim()) &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isSeparatorRow(lines[i + 1])) &&
      !/^#{2,4}\s+/.test(lines[i].trim()) &&
      !/^>\s?/.test(lines[i].trim()) &&
      !/^(\*|-|•)\s+/.test(lines[i].trim()) &&
      !/^\d+[.)\-]\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join('\n') });
    }
  }

  return blocks;
}

function TableCellContent({ cell, headerText, colIdx, isLight = false }) {
  const cleanCell = String(cell || '').trim();
  const cleanHeader = String(headerText || '');

  if (!cleanCell) {
    return <span className={isLight ? 'text-slate-400' : 'text-slate-600'}>—</span>;
  }

  const mdLink = cleanCell.match(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/);
  const rawUrl = cleanCell.match(/(https?:\/\/[^\s|]+)/);

  if (mdLink || rawUrl) {
    const href = mdLink ? mdLink[2] : rawUrl[1];
    if (isSafeHttpUrl(href)) {
      const domain = getCleanDomain(href);
      const label = mdLink ? mdLink[1] : domain || 'الرابط الرسمي';

      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-black transition-all shadow-sm whitespace-nowrap ${
            isLight
              ? 'bg-cyan-50 hover:bg-cyan-600 text-cyan-800 hover:text-white border-cyan-300'
              : 'bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border-cyan-500/30'
          }`}
        >
          {domain && (
            <img
              src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
              alt=""
              className="w-4 h-4 rounded-sm bg-white p-0.5"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}
          <span>{label}</span>
          <ExternalLink size={13} />
        </a>
      );
    }
  }

  if (colIdx === 0) {
    return (
      <span className={`font-extrabold ${isLight ? 'text-slate-950' : 'text-white'}`}>
        {renderInlineContent(cleanCell, isLight)}
      </span>
    );
  }

  if (cleanHeader.includes('❌') || cleanCell.includes('❌')) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs sm:text-sm font-semibold ${
          isLight
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
        }`}
      >
        {renderInlineContent(cleanCell, isLight)}
      </span>
    );
  }

  if (cleanHeader.includes('🟡') || cleanCell.includes('🟡') || cleanCell.includes('⚠️')) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs sm:text-sm font-semibold ${
          isLight
            ? 'bg-amber-50 border-amber-200 text-amber-800'
            : 'bg-amber-500/10 border-amber-500/20 text-amber-200'
        }`}
      >
        {renderInlineContent(cleanCell, isLight)}
      </span>
    );
  }

  if (
    cleanHeader.includes('✅') ||
    cleanHeader.includes('🟢') ||
    cleanCell.includes('✅') ||
    cleanCell.includes('🟢')
  ) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs sm:text-sm font-black shadow-xs ${
          isLight
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
        }`}
      >
        {renderInlineContent(cleanCell, isLight)}
      </span>
    );
  }

  return (
    <span className={isLight ? 'text-slate-700' : 'text-slate-200'}>
      {renderInlineContent(cleanCell, isLight)}
    </span>
  );
}

function TerminalCodeBox({ code, label = 'Production Code' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = code;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const lineCount = String(code || '').split('\n').length;

  return (
    <div
      className="xeriv-terminal xeriv-preserve-dark my-6 rounded-2xl overflow-hidden border border-slate-800 bg-[#050914] shadow-[0_14px_38px_rgba(2,6,23,0.45)]"
      dir="ltr"
    >
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#0b1120] border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/85" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/85" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/85" />
          <span className="text-[11px] font-mono text-cyan-300 ml-2 flex items-center gap-1.5 uppercase">
            <Terminal size={12} /> {label}
          </span>
          <span className="hidden sm:inline-block text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            {lineCount} {lineCount === 1 ? 'line' : 'lines'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="text-xs font-bold text-slate-300 hover:text-cyan-400 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check size={13} className="text-emerald-400" /> Copied
            </>
          ) : (
            <>
              <Copy size={13} /> Copy Code
            </>
          )}
        </button>
      </div>
      <pre className="p-4 sm:p-5 text-xs sm:text-sm font-mono text-emerald-300 overflow-x-auto custom-scrollbar leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

const RichArticleRenderer = ({ section }) => {
  const themeContext = useTheme();
  const isLight = themeContext?.theme === 'light';

  if (!section || typeof section !== 'object') return null;

  const blocks = parseBodyBlocks(section.body);

  return (
    <div
      className={`space-y-5 text-base sm:text-lg leading-[2.05] font-medium ${
        isLight ? 'text-slate-700' : 'text-slate-300'
      }`}
    >
      {blocks.map((block, bIdx) => {
        if (block.type === 'codeblock') {
          return <TerminalCodeBox key={bIdx} code={block.code} label={block.lang} />;
        }

        if (block.type === 'hr') {
          return (
            <hr
              key={bIdx}
              className={`my-8 border-t ${
                isLight ? 'border-slate-200' : 'border-slate-800/80'
              }`}
            />
          );
        }

        if (block.type === 'blockquote') {
          return (
            <blockquote
              key={bIdx}
              className={`my-6 border-r-4 rounded-2xl p-4 sm:p-5 flex items-start gap-3 ${
                isLight
                  ? 'bg-cyan-50/70 border-cyan-600 text-slate-800'
                  : 'bg-cyan-500/10 border-cyan-400 text-slate-200'
              }`}
            >
              <Quote
                size={18}
                className={`shrink-0 mt-1.5 ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`}
              />
              <div className="whitespace-pre-line leading-relaxed font-semibold">
                {renderInlineContent(block.text, isLight)}
              </div>
            </blockquote>
          );
        }

        if (block.type === 'table') {
          return (
            <div
              key={bIdx}
              className={`my-7 overflow-hidden rounded-2xl border transition-colors ${
                isLight
                  ? 'border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)]'
                  : 'border-slate-700/80 bg-[#070d19] shadow-[0_10px_35px_rgba(0,0,0,0.45)]'
              }`}
            >
              <div
                className={`px-4 py-2.5 border-b flex items-center justify-between ${
                  isLight
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-slate-900/90 border-slate-800'
                }`}
              >
                <span
                  className={`text-[11px] font-black flex items-center gap-1.5 tracking-wide ${
                    isLight ? 'text-amber-700' : 'text-amber-400'
                  }`}
                >
                  <Sparkles size={13} /> مصفوفة الهندسة والتنفيذ المعماري
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  {block.rows.length} صفوف
                </span>
              </div>
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr
                      className={`border-b ${
                        isLight
                          ? 'bg-slate-100/80 border-slate-200'
                          : 'bg-slate-900/70 border-slate-800'
                      }`}
                    >
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          className={`py-3.5 px-4 text-xs sm:text-sm font-black whitespace-nowrap ${
                            isLight ? 'text-slate-900' : 'text-slate-200'
                          }`}
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody
                    className={`divide-y text-sm ${
                      isLight ? 'divide-slate-200/80' : 'divide-slate-800/70'
                    }`}
                  >
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className={`transition-colors ${
                          isLight
                            ? 'odd:bg-white even:bg-slate-50/50 hover:bg-cyan-50/40'
                            : 'hover:bg-slate-900/50'
                        }`}
                      >
                        {block.headers.map((header, cIdx) => (
                          <td key={cIdx} className="py-3.5 px-4 align-middle">
                            <TableCellContent
                              cell={row[cIdx] || ''}
                              headerText={header}
                              colIdx={cIdx}
                              isLight={isLight}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

        if (block.type === 'subheading') {
          return (
            <h3
              key={bIdx}
              className={`text-lg sm:text-xl font-black pt-4 flex items-center gap-2.5 border-t ${
                isLight
                  ? 'text-slate-950 border-slate-200'
                  : 'text-white border-slate-800/50'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  isLight ? 'bg-amber-600' : 'bg-amber-400'
                }`}
              />
              <span>{renderInlineContent(block.text, isLight)}</span>
            </h3>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={bIdx} className="space-y-3 pr-2">
              {block.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span
                    className={`w-2 h-2 rounded-full mt-3 shrink-0 ${
                      isLight ? 'bg-cyan-600' : 'bg-cyan-400/80'
                    }`}
                  />
                  <span className="flex-1 leading-[1.95]">
                    {renderInlineContent(item, isLight)}
                  </span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={bIdx} className="space-y-3 pr-1">
              {block.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span
                    className={`w-6 h-6 rounded-lg border text-xs font-black flex items-center justify-center mt-1.5 shrink-0 font-mono ${
                      isLight
                        ? 'bg-amber-50 border-amber-300 text-amber-800'
                        : 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="flex-1 leading-[1.95]">
                    {renderInlineContent(item, isLight)}
                  </span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p
            key={bIdx}
            className={`whitespace-pre-line leading-[2.05] ${
              isLight ? 'text-slate-700' : 'text-slate-300'
            }`}
          >
            {renderInlineContent(block.text, isLight)}
          </p>
        );
      })}

      {section.codeSnippet && section.codeSnippet.trim() && (
        <TerminalCodeBox
          code={section.codeSnippet}
          label={section.snippetLanguage || 'Production Implementation'}
        />
      )}

      {section.callout && section.callout.trim() && (
        <div
          className={`my-6 border-r-4 rounded-2xl p-4 sm:p-5 flex items-start gap-3 ${
            isLight
              ? 'bg-amber-50 border-amber-500 text-amber-950 shadow-xs'
              : 'bg-amber-500/10 border-amber-400 text-amber-100'
          }`}
        >
          <Lightbulb
            size={20}
            className={`shrink-0 mt-1 ${isLight ? 'text-amber-600' : 'text-amber-400'}`}
          />
          <div
            className={`text-sm sm:text-base font-bold leading-relaxed ${
              isLight ? 'text-amber-950' : 'text-amber-100'
            }`}
          >
            {renderInlineContent(section.callout, isLight)}
          </div>
        </div>
      )}
    </div>
  );
};

export default RichArticleRenderer;
```

---

## `XERIV\src\components\RouteGuards.jsx`

```javascript
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

const FullScreenLoader = ({ color = 'text-cyan-400' }) => (
  <div className="min-h-screen bg-[#030712] flex items-center justify-center">
    <Loader2 size={40} className={`animate-spin ${color}`} />
  </div>
);

export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/auth" replace />;
  return children;
};

export const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader color="text-indigo-400" />;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role !== 'admin' && user.role !== 'superadmin') {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

export const SuperAdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader color="text-rose-500" />;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role !== 'superadmin') {
    return <Navigate to={user.role === 'admin' ? '/studio' : '/dashboard'} replace />;
  }
  return children;
};
```

---

## `XERIV\src\components\SectionContentEditor.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { Table2, FileText, Plus, Trash2, Code, AlertCircle } from 'lucide-react';

function extractTableFromBody(body = '') {
  const lines = String(body).split('\n');
  for (let i = 0; i < lines.length - 1; i++) {
    const line = lines[i].trim();
    const next = lines[i + 1].trim();
    if (line.includes('|') && next.includes('|') && /^\|?\s*:?-{2,}:?\s*\|/.test(next)) {
      const headers = line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      let endIdx = i + 2;
      const rows = [];
      while (endIdx < lines.length && lines[endIdx].trim().includes('|')) {
        const cells = lines[endIdx].trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
        rows.push(headers.map((_, colI) => cells[colI] || ''));
        endIdx++;
      }
      return {
        hasTable: true,
        beforeText: lines.slice(0, i).join('\n').trim(),
        afterText: lines.slice(endIdx).join('\n').trim(),
        headers,
        rows
      };
    }
  }
  return { hasTable: false };
}

function serializeTableToBody(beforeText, headers, rows, afterText) {
  const headerLine = `| ${headers.join(' | ')} |`;
  const sepLine = `| ${headers.map(() => '---').join(' | ')} |`;
  const rowLines = rows.map((r) => `| ${headers.map((_, i) => (r[i] || '').trim()).join(' | ')} |`);
  const tableMd = [headerLine, sepLine, ...rowLines].join('\n');

  return [beforeText, tableMd, afterText].filter(Boolean).join('\n\n');
}

const SectionContentEditor = ({ section, index, onChange }) => {
  const parsed = extractTableFromBody(section.body);
  const [mode, setMode] = useState(parsed.hasTable ? 'table' : 'text');

  useEffect(() => {
    const check = extractTableFromBody(section.body);
    if (check.hasTable && mode === 'text' && !section._manualTextMode) {
      setMode('table');
    }
  }, [section.body]);

  const handleInsertDefaultTable = () => {
    const defaultBody = serializeTableToBody(
      section.body || '',
      ['المحور', 'الأسلوب التقليدي ❌', 'البديل الذكي ✅', 'الرابط الرسمي'],
      [['المهمة الأولى', 'الأداة القديمة', 'الأداة الذكية', 'https://example.com']],
      ''
    );
    onChange(index, 'body', defaultBody);
    setMode('table');
  };

  const handleHeaderChange = (colIdx, val) => {
    if (!parsed.hasTable) return;
    const nextHeaders = [...parsed.headers];
    nextHeaders[colIdx] = val;
    onChange(index, 'body', serializeTableToBody(parsed.beforeText, nextHeaders, parsed.rows, parsed.afterText));
  };

  const handleCellChange = (rowIdx, colIdx, val) => {
    if (!parsed.hasTable) return;
    const nextRows = parsed.rows.map((r) => [...r]);
    nextRows[rowIdx][colIdx] = val;
    onChange(index, 'body', serializeTableToBody(parsed.beforeText, parsed.headers, nextRows, parsed.afterText));
  };

  const handleAddRow = () => {
    if (!parsed.hasTable) return;
    const emptyRow = parsed.headers.map(() => '');
    const nextRows = [...parsed.rows, emptyRow];
    onChange(index, 'body', serializeTableToBody(parsed.beforeText, parsed.headers, nextRows, parsed.afterText));
  };

  const handleDeleteRow = (rowIdx) => {
    if (!parsed.hasTable || parsed.rows.length <= 1) return;
    const nextRows = parsed.rows.filter((_, i) => i !== rowIdx);
    onChange(index, 'body', serializeTableToBody(parsed.beforeText, parsed.headers, nextRows, parsed.afterText));
  };

  return (
    <div className="space-y-3">
      {/* شريط التبديل بين المحرر المرئي للجدول والنص */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {parsed.hasTable ? (
            <>
              <button
                type="button"
                onClick={() => setMode('table')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                  mode === 'table'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Table2 size={13} /> محرر الجدول المرئي ({parsed.rows.length} صفوف)
              </button>
              <button
                type="button"
                onClick={() => setMode('text')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                  mode === 'text'
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <FileText size={13} /> نص Markdown الخام
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleInsertDefaultTable}
              className="px-3 py-1 rounded-lg text-[11px] font-bold bg-slate-800 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 border border-slate-700 flex items-center gap-1.5 transition-all"
            >
              <Table2 size={13} /> + إدراج جدول مقارنة في هذا الفصل
            </button>
          )}
        </div>
      </div>

      {/* المحرر المرئي للجدول */}
      {parsed.hasTable && mode === 'table' ? (
        <div className="bg-slate-950 border border-cyan-500/30 rounded-xl p-3 space-y-3 overflow-x-auto">
          <table className="w-full text-right text-xs min-w-[540px]">
            <thead>
              <tr>
                {parsed.headers.map((h, cIdx) => (
                  <th key={cIdx} className="p-1">
                    <input
                      type="text"
                      value={h}
                      onChange={(e) => handleHeaderChange(cIdx, e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-400 rounded-lg px-2.5 py-1.5 font-black text-cyan-300 outline-none"
                    />
                  </th>
                ))}
                <th className="w-8"></th>
              </tr>
            </thead>
            <tbody>
              {parsed.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="p-1">
                      <input
                        type="text"
                        value={cell}
                        dir={cell.startsWith('http') ? 'ltr' : 'rtl'}
                        onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                        className="w-full bg-slate-900/80 border border-slate-800 focus:border-indigo-400 rounded-lg px-2.5 py-1.5 text-slate-200 outline-none"
                      />
                    </td>
                  ))}
                  <td className="p-1 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteRow(rIdx)}
                      disabled={parsed.rows.length <= 1}
                      className="p-1.5 text-rose-400 hover:bg-rose-500/15 rounded-lg disabled:opacity-30"
                      title="حذف الصف"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            type="button"
            onClick={handleAddRow}
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 px-2 py-1"
          >
            <Plus size={14} /> إضافة صف مقارنة جديد
          </button>
        </div>
      ) : (
        <textarea
          required
          rows={5}
          placeholder="نص ومحتوى هذا الفصل... (يدعم **النص العريض** والقوائم والجداول)"
          value={section.body}
          onChange={(e) => onChange(index, 'body', e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 outline-none focus:border-indigo-500 leading-relaxed"
        />
      )}

      {/* حقول الكود البرمجي والملاحظة الهندسية */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
            <Code size={13} /> كود برمجي مرفق (اختياري)
          </label>
          <textarea
            dir="ltr"
            rows={2}
            placeholder="const xeriv = initEngine();"
            value={section.codeSnippet || ''}
            onChange={(e) => onChange(index, 'codeSnippet', e.target.value)}
            className="w-full bg-[#030712] border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-emerald-400 outline-none focus:border-emerald-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
            <AlertCircle size={13} /> ملاحظة هندسية بارزة (اختياري)
          </label>
          <textarea
            rows={2}
            placeholder="نصيحة معمارية أو تحذير تقني للقارئ..."
            value={section.callout || ''}
            onChange={(e) => onChange(index, 'callout', e.target.value)}
            className="w-full bg-[#030712] border border-slate-800 rounded-xl p-2.5 text-xs text-amber-200 outline-none focus:border-amber-500"
          />
        </div>
      </div>
    </div>
  );
};

export default SectionContentEditor;
```

---

## `XERIV\src\components\XerivDynamicSlot.jsx`

```javascript
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpLeft, Volume2, VolumeX, Sparkles } from 'lucide-react';

const RAW_API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const XERIV_API = RAW_API.replace(/\/api\/?$/, '');

let cachedSlots = null;
let isFetchingManifest = false;
let sharedEventSource = null;
const subscribers = new Set();

function notifySubscribers() {
  subscribers.forEach((listener) => listener(cachedSlots));
}

function ensureMediaSync() {
  if (!cachedSlots && !isFetchingManifest) {
    isFetchingManifest = true;
    fetch(`${XERIV_API}/api/xeriv-media/manifest`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        cachedSlots =
          data?.activeSlots && typeof data.activeSlots === 'object'
            ? data.activeSlots
            : {};
        notifySubscribers();
      })
      .catch(() => {
        cachedSlots = cachedSlots || {};
        notifySubscribers();
      })
      .finally(() => {
        isFetchingManifest = false;
      });
  }

  if (!sharedEventSource && typeof window !== 'undefined' && 'EventSource' in window) {
    try {
      sharedEventSource = new EventSource(`${XERIV_API}/api/xeriv-media/stream`);
      sharedEventSource.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          if (parsed.type === 'MANIFEST_UPDATED' && parsed.activeSlots) {
            cachedSlots = parsed.activeSlots;
            notifySubscribers();
          }
        } catch {
          // تجاهل الرسائل غير المهيكلة
        }
      };
    } catch {
      sharedEventSource = null;
    }
  }
}

const resolveAssetUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (
    trimmed.includes('coverr.co') ||
    trimmed.includes('localhost:5000') ||
    trimmed.includes('127.0.0.1:5000')
  ) {
    return null;
  }

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  return `${XERIV_API}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const isVideoMedia = (asset, resolvedUrl) => {
  if (!resolvedUrl) return false;
  const declaredType = String(asset?.mediaType || '').toLowerCase();
  if (declaredType.includes('video')) return true;
  if (resolvedUrl.startsWith('data:video/')) return true;
  return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(resolvedUrl);
};

const SafeAutoPlayVideo = ({ src, poster, muted = true, className = '', onError }) => {
  const videoRef = useCallback(
    (node) => {
      if (!node || !src) return;
      node.defaultMuted = true;
      node.muted = muted;
      const playPromise = node.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          node.muted = true;
          node.play().catch(() => {});
        });
      }
    },
    [src, muted]
  );

  if (!src) return null;

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster || undefined}
      autoPlay
      loop
      muted={muted}
      playsInline
      preload="auto"
      onError={onError}
      className={className}
    />
  );
};

const DefaultAmbientBackground = ({ slotId = '' }) => {
  const id = String(slotId).toLowerCase();
  const isVault = id.includes('vault');
  const isDecks = id.includes('decks');

  const primaryGlow = isVault
    ? 'bg-amber-500/20'
    : isDecks
      ? 'bg-emerald-500/20'
      : 'bg-cyan-500/20';

  const secondaryGlow = isVault
    ? 'bg-cyan-500/15'
    : isDecks
      ? 'bg-teal-500/15'
      : 'bg-indigo-500/20';

  const ringBorder = isVault
    ? 'border-amber-400/20'
    : isDecks
      ? 'border-emerald-400/20'
      : 'border-cyan-400/20';

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      <style>{`
        @keyframes xerivOrbitSlow {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        @keyframes xerivOrbitReverse {
          from { transform: translate(-50%, -50%) rotate(360deg); }
          to { transform: translate(-50%, -50%) rotate(0deg); }
        }
        @keyframes xerivAmbientPulse {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50% { opacity: 0.65; transform: scale(1.12); }
        }
      `}</style>

      <div
        className={`absolute top-1/4 right-1/4 w-[480px] h-[480px] rounded-full blur-[130px] ${primaryGlow}`}
        style={{ animation: 'xerivAmbientPulse 7s ease-in-out infinite' }}
      />
      <div
        className={`absolute bottom-1/4 left-1/4 w-[440px] h-[440px] rounded-full blur-[130px] ${secondaryGlow}`}
        style={{ animation: 'xerivAmbientPulse 9s ease-in-out infinite 2s' }}
      />
      <div
        className={`absolute top-1/2 left-1/2 w-[660px] h-[660px] rounded-full border border-dashed ${ringBorder}`}
        style={{ animation: 'xerivOrbitSlow 45s linear infinite' }}
      />
      <div
        className={`absolute top-1/2 left-1/2 w-[460px] h-[460px] rounded-full border ${ringBorder}`}
        style={{ animation: 'xerivOrbitReverse 32s linear infinite' }}
      />
    </div>
  );
};

export default function XerivDynamicSlot({
  slotId,
  variant = 'showcase',
  className = '',
  fallback = null,
  showControls = true
}) {
  const [slotsMap, setSlotsMap] = useState(() => cachedSlots);
  const [muted, setMuted] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const handleUpdate = (latestSlots) => {
      setSlotsMap(latestSlots ? { ...latestSlots } : {});
    };

    subscribers.add(handleUpdate);
    ensureMediaSync();

    if (cachedSlots) {
      setSlotsMap({ ...cachedSlots });
    }

    return () => {
      subscribers.delete(handleUpdate);
      if (subscribers.size === 0 && sharedEventSource) {
        sharedEventSource.close();
        sharedEventSource = null;
      }
    };
  }, []);

  const asset = slotId && slotsMap ? slotsMap[slotId] || null : null;

  useEffect(() => {
    setHasError(false);
  }, [slotId, asset?.mediaUrl]);

  const resolvedFallback =
    fallback !== null
      ? fallback
      : variant === 'background'
        ? <DefaultAmbientBackground slotId={slotId} />
        : null;

  if (slotsMap === null) {
    return resolvedFallback;
  }

  const resolvedMediaUrl = resolveAssetUrl(asset?.mediaUrl);

  if (!asset || !resolvedMediaUrl || hasError) {
    return resolvedFallback;
  }

  const resolvedPosterUrl = resolveAssetUrl(asset.posterUrl);
  const isVideo = isVideoMedia(asset, resolvedMediaUrl);

  if (variant === 'background') {
    return isVideo ? (
      <SafeAutoPlayVideo
        key={resolvedMediaUrl}
        src={resolvedMediaUrl}
        poster={resolvedPosterUrl}
        muted={true}
        onError={() => setHasError(true)}
        className={className}
      />
    ) : (
      <img
        key={resolvedMediaUrl}
        src={resolvedMediaUrl}
        alt={asset.title || slotId || ''}
        onError={() => setHasError(true)}
        className={className}
      />
    );
  }

  const actionUrl =
    asset.ctaLink ||
    (asset.linkedCourseSlug ? `/forge/${asset.linkedCourseSlug}` : '');

  const isCompactCard = variant === 'card';

  return (
    <div
      className={`xeriv-preserve-dark relative overflow-hidden border border-white/[0.08] bg-[#04070F] shadow-[0_20px_50px_rgba(0,0,0,0.55)] group ${
        isCompactCard ? 'rounded-2xl' : 'rounded-3xl'
      } ${className}`}
    >
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent z-20 pointer-events-none" />

      {isVideo ? (
        <SafeAutoPlayVideo
          key={resolvedMediaUrl}
          src={resolvedMediaUrl}
          poster={resolvedPosterUrl}
          muted={muted}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
      ) : (
        <img
          key={resolvedMediaUrl}
          src={resolvedMediaUrl}
          alt={asset.title || slotId || ''}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/90 via-[#030712]/15 to-transparent pointer-events-none" />

      {showControls && (
        <div
          className="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none"
          dir="ltr"
        >
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/10 text-[10px] font-mono font-bold text-cyan-300 tracking-wider">
            <Sparkles size={11} className="text-cyan-400" />
            XERIV // {String(slotId || 'LIVE').toUpperCase()}
          </span>

          {isVideo && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setMuted((m) => !m);
              }}
              aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
              className="pointer-events-auto w-8 h-8 rounded-full bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md border border-white/15 text-slate-200 hover:text-cyan-300 flex items-center justify-center transition cursor-pointer"
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
          )}
        </div>
      )}

      {(asset.title || actionUrl) && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute z-20 flex flex-wrap items-center justify-between gap-3 bg-slate-950/85 backdrop-blur-xl border border-white/10 ${
            isCompactCard
              ? 'bottom-2.5 right-2.5 left-2.5 px-3.5 py-2 rounded-xl'
              : 'bottom-4 right-4 left-4 px-5 py-3 rounded-2xl'
          }`}
        >
          <span
            className={`font-black text-white line-clamp-1 ${
              isCompactCard ? 'text-xs' : 'text-xs sm:text-sm'
            }`}
          >
            {asset.title}
          </span>

          {actionUrl &&
            (actionUrl.startsWith('http') ? (
              <a
                href={actionUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-3.5 py-1.5 rounded-xl transition shrink-0 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
              >
                <span>{asset.ctaText || 'استكشف الآن'}</span>
                <ArrowUpLeft size={13} />
              </a>
            ) : (
              <Link
                to={actionUrl}
                className="inline-flex items-center gap-1 text-[11px] font-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-3.5 py-1.5 rounded-xl transition shrink-0 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
              >
                <span>{asset.ctaText || 'استكشف الآن'}</span>
                <ArrowUpLeft size={13} />
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
```

---

## `XERIV\src\components\XerivPageHero.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowUpLeft } from 'lucide-react';
import XerivDynamicSlot from './XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const THEME_CONFIG = {
  cyan: {
    gridColor: 'rgba(34,211,238,0.16)',
    radialGlow: 'from-cyan-500/15',
    badgeBorder: 'border-cyan-500/30 text-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.15)]',
    dotColor: 'bg-cyan-400',
    titleGradient: 'from-cyan-300 via-blue-400 to-indigo-400',
    primaryBtn:
      'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_35px_rgba(34,211,238,0.35)]',
    secondaryBorder: 'hover:border-cyan-400/50',
    secondaryIcon: 'text-cyan-400'
  },
  indigo: {
    gridColor: 'rgba(99,102,241,0.16)',
    radialGlow: 'from-indigo-500/15',
    badgeBorder: 'border-indigo-500/30 text-indigo-300 shadow-[0_0_30px_rgba(99,102,241,0.15)]',
    dotColor: 'bg-indigo-400',
    titleGradient: 'from-indigo-300 via-blue-400 to-cyan-300',
    primaryBtn:
      'bg-indigo-500 hover:bg-indigo-400 text-white shadow-[0_0_35px_rgba(99,102,241,0.35)]',
    secondaryBorder: 'hover:border-indigo-400/50',
    secondaryIcon: 'text-indigo-400'
  },
  amber: {
    gridColor: 'rgba(245,158,11,0.16)',
    radialGlow: 'from-amber-500/15',
    badgeBorder: 'border-amber-500/30 text-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.15)]',
    dotColor: 'bg-amber-400',
    titleGradient: 'from-amber-300 via-yellow-300 to-emerald-400',
    primaryBtn:
      'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-[0_0_35px_rgba(245,158,11,0.35)]',
    secondaryBorder: 'hover:border-amber-400/50',
    secondaryIcon: 'text-amber-400'
  },
  emerald: {
    gridColor: 'rgba(16,185,129,0.16)',
    radialGlow: 'from-emerald-500/15',
    badgeBorder: 'border-emerald-500/30 text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.15)]',
    dotColor: 'bg-emerald-400',
    titleGradient: 'from-emerald-300 via-teal-300 to-cyan-400',
    primaryBtn:
      'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-[0_0_35px_rgba(16,185,129,0.35)]',
    secondaryBorder: 'hover:border-emerald-400/50',
    secondaryIcon: 'text-emerald-400'
  }
};

const TELEMETRY_LABEL_COLORS = {
  cyan: 'text-cyan-400',
  indigo: 'text-indigo-400',
  emerald: 'text-emerald-400',
  amber: 'text-amber-400'
};

export default function XerivPageHero({
  slotId,
  accent = 'cyan',
  badge,
  titleLine1,
  titleLine2,
  description,
  primaryAction,
  secondaryAction,
  telemetry = [],
  fallbackVideoUrl = ''
}) {
  const { theme: appTheme } = useTheme();
  const isLight = appTheme === 'light';
  const theme = THEME_CONFIG[accent] || THEME_CONFIG.cyan;
  const [fallbackFailed, setFallbackFailed] = useState(false);

  useEffect(() => {
    setFallbackFailed(false);
  }, [fallbackVideoUrl]);

  const cleanFallbackUrl =
    typeof fallbackVideoUrl === 'string' ? fallbackVideoUrl.trim() : '';

  const renderPrimaryButton = () => {
    if (!primaryAction) return null;
    const content = (
      <>
        <span>{primaryAction.label}</span>
        {primaryAction.icon === 'arrow' ? <ArrowUpLeft size={18} /> : <ChevronDown size={18} />}
      </>
    );

    const classes = `${theme.primaryBtn} px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer`;

    if (primaryAction.to) {
      return (
        <Link to={primaryAction.to} className={classes}>
          {content}
        </Link>
      );
    }

    return (
      <button type="button" onClick={primaryAction.onClick} className={classes}>
        {content}
      </button>
    );
  };

  const renderSecondaryButton = () => {
    if (!secondaryAction) return null;
    const content = (
      <>
        <span>{secondaryAction.label}</span>
        <ArrowUpLeft size={18} className={theme.secondaryIcon} />
      </>
    );

    const classes = `bg-slate-950/85 hover:bg-slate-900 text-slate-100 border border-white/15 ${theme.secondaryBorder} px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 transition-all backdrop-blur-xl cursor-pointer`;

    if (secondaryAction.to) {
      return (
        <Link to={secondaryAction.to} className={classes}>
          {content}
        </Link>
      );
    }

    return (
      <button type="button" onClick={secondaryAction.onClick} className={classes}>
        {content}
      </button>
    );
  };

  return (
    <section
      className="xeriv-preserve-dark relative w-full min-h-screen flex flex-col justify-between overflow-hidden bg-[#030712] pt-28 pb-12"
      dir="rtl"
    >
      <XerivDynamicSlot
        slotId={slotId}
        variant="background"
        className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-screen pointer-events-none"
        fallback={
          cleanFallbackUrl && !fallbackFailed ? (
            <video
              key={cleanFallbackUrl}
              src={cleanFallbackUrl}
              autoPlay
              loop
              muted
              playsInline
              onError={() => setFallbackFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-screen pointer-events-none"
            />
          ) : null
        }
      />

      <div
        className="absolute inset-0 opacity-[0.14] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, ${theme.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${theme.gridColor} 1px, transparent 1px)`,
          backgroundSize: '48px 48px'
        }}
      />
      <div
        className={`absolute inset-0 bg-gradient-to-b from-[#030712]/90 via-[#030712]/50 ${
          isLight ? 'to-[#f8fafc]' : 'to-[#030712]'
        } pointer-events-none`}
      />
      <div
        className={`absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] ${theme.radialGlow} via-transparent to-transparent pointer-events-none`}
      />

      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto my-auto flex flex-col items-center animate-fade-in-up py-12">
        <div
          className={`inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-950/80 border ${theme.badgeBorder} text-xs font-black tracking-widest uppercase mb-8 backdrop-blur-xl`}
        >
          <span className={`w-2 h-2 ${theme.dotColor} rounded-full animate-ping`} />
          <span>{badge}</span>
        </div>

        <h1 className="heading-xeriv text-4xl sm:text-6xl md:text-7xl font-black text-white leading-[1.15] mb-6 tracking-tight">
          {titleLine1} <br />
          <span
            className={`text-transparent bg-clip-text bg-gradient-to-l ${theme.titleGradient}`}
          >
            {titleLine2}
          </span>
        </h1>

        <p className="text-base sm:text-lg md:text-xl text-slate-300/90 max-w-2xl mx-auto leading-relaxed mb-10 font-medium">
          {description}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {renderPrimaryButton()}
          {renderSecondaryButton()}
        </div>
      </div>

      {telemetry.length > 0 && (
        <div className="relative z-10 max-w-6xl w-full mx-auto px-6 mt-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-[#070D19]/90 backdrop-blur-2xl border border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
            {telemetry.map((item, idx) => {
              const borderClass =
                idx === 0 || idx === 2
                  ? 'border-l border-slate-800/80 pl-4'
                  : idx === 1
                    ? 'md:border-l border-slate-800/80 md:pl-4'
                    : '';

              const labelColor =
                TELEMETRY_LABEL_COLORS[item.accent] || TELEMETRY_LABEL_COLORS.cyan;

              return (
                <div key={idx} className={borderClass}>
                  <p className={`text-[11px] font-mono ${labelColor} uppercase tracking-wider`}>
                    {item.label}
                  </p>
                  <p className="text-2xl sm:text-3xl font-black text-white font-mono mt-1" dir="ltr">
                    {item.value}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{item.sublabel}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
```

---

## `XERIV\src\contexts\AuthContext.jsx`

```javascript
import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const RAW_API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const API_URL = `${RAW_API.replace(/\/api\/?$/, '')}/api`;
const TOKEN_KEY = 'xeriv_token';

const isValidJwtFormat = (token) => {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem(TOKEN_KEY) || localStorage.getItem('token');
    if (isValidJwtFormat(saved)) {
      localStorage.setItem(TOKEN_KEY, saved);
      return saved;
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('token');
    return null;
  });

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const skipNextVerify = useRef(false);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  const authAxios = useMemo(() => {
    const instance = axios.create({ baseURL: API_URL });

    instance.interceptors.request.use((config) => {
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    instance.interceptors.response.use(
      (response) => response,
      (error) => {
        const status = error.response?.status;
        const msg = error.response?.data?.error || '';
        if (status === 401 || (status === 403 && msg.includes('تعليق'))) {
          logout();
        }
        return Promise.reject(error);
      }
    );

    return instance;
  }, [token, logout]);

  useEffect(() => {
    if (skipNextVerify.current) {
      skipNextVerify.current = false;
      return;
    }

    const verifySession = async () => {
      if (!token || !isValidJwtFormat(token)) {
        logout();
        return;
      }

      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data?.success && res.data?.user?.role) {
          setUser(res.data.user);
        } else {
          logout();
        }
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, [token, logout]);

  useEffect(() => {
    const handleStorageSync = (e) => {
      if ((e.key === TOKEN_KEY || e.key === 'token') && !e.newValue) {
        setToken(null);
        setUser(null);
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const login = async (email, password) => {
    const res = await axios.post(`${API_URL}/auth/login`, { email, password });
    if (res.data?.success && isValidJwtFormat(res.data?.token) && res.data?.user?.role) {
      skipNextVerify.current = true;
      localStorage.setItem(TOKEN_KEY, res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setLoading(false);
      return res.data.user;
    }
    throw new Error('استجابة مصادقة غير صالحة من السيرفر.');
  };

  const register = async (fullName, email, password) => {
    const res = await axios.post(`${API_URL}/auth/register`, { fullName, email, password });
    if (res.data?.success && isValidJwtFormat(res.data?.token) && res.data?.user?.role) {
      skipNextVerify.current = true;
      localStorage.setItem(TOKEN_KEY, res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setLoading(false);
      return res.data.user;
    }
    throw new Error('استجابة تسجيل غير صالحة من السيرفر.');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, authAxios }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
```

---

## `XERIV\src\contexts\ThemeContext.jsx`

```javascript
import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

const FONT_SCALES = [90, 100, 110, 120, 125];

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('xeriv_theme');
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });

  const [fontScale, setFontScale] = useState(() => {
    const saved = Number(localStorage.getItem('xeriv_font_scale'));
    return FONT_SCALES.includes(saved) ? saved : 100;
  });

  useEffect(() => {
    const root = document.documentElement;
    const isLight = theme === 'light';

    root.classList.toggle('light-theme', isLight);
    root.classList.toggle('dark', !isLight);
    root.setAttribute('data-theme', theme);
    localStorage.setItem('xeriv_theme', theme);

    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', isLight ? '#f8fafc' : '#030712');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}%`;
    localStorage.setItem('xeriv_font_scale', String(fontScale));
  }, [fontScale]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const increaseFontScale = () => {
    setFontScale((prev) => {
      const idx = FONT_SCALES.indexOf(prev);
      return idx < FONT_SCALES.length - 1 ? FONT_SCALES[idx + 1] : prev;
    });
  };

  const decreaseFontScale = () => {
    setFontScale((prev) => {
      const idx = FONT_SCALES.indexOf(prev);
      return idx > 0 ? FONT_SCALES[idx - 1] : prev;
    });
  };

  const resetFontScale = () => {
    setFontScale(100);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        fontScale,
        increaseFontScale,
        decreaseFontScale,
        resetFontScale,
        canIncrease: fontScale < FONT_SCALES[FONT_SCALES.length - 1],
        canDecrease: fontScale > FONT_SCALES[0]
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
```

---

## `XERIV\src\layouts\MainLayout.jsx`

```javascript
import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useTheme } from '../contexts/ThemeContext';

const MainLayout = ({ children }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div
      className={`flex flex-col min-h-screen font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F4F6FA] text-slate-800' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      <Navbar />
      <main className="flex-grow w-full">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
```

---

## `XERIV\src\pages\AdminDashboard.jsx`

```javascript
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    LayoutDashboard,
    BookOpen,
    Compass,
    Layers,
    Cpu,
    Users,
    Plus,
    Edit3,
    Trash2,
    ExternalLink,
    RefreshCw,
    Key,
    CheckCircle2,
    AlertCircle,
    Shield
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
const API_BASE = API_URL.replace(/\/api\/?$/, '');

const resolveMediaUrl = (url) => {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (trimmed.includes('localhost:5000') || trimmed.includes('127.0.0.1:5000')) return '';
    if (
        trimmed.startsWith('http://') ||
        trimmed.startsWith('https://') ||
        trimmed.startsWith('data:')
    ) {
        return trimmed;
    }
    return `${API_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const CoverThumbnail = ({
    src,
    alt,
    fallbackIcon: FallbackIcon,
    accentClass = 'text-cyan-400 border-slate-800',
    isLight = false
}) => {
    const [failed, setFailed] = useState(false);
    const resolved = resolveMediaUrl(src);

    useEffect(() => {
        setFailed(false);
    }, [resolved]);

    if (resolved && !failed) {
        return (
            <div
                className={`w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl overflow-hidden border shrink-0 ${
                    isLight
                        ? 'border-slate-200/90 bg-slate-100'
                        : 'border-slate-700/80 bg-[#060913]'
                }`}
            >
                <img
                    src={resolved}
                    alt={alt || 'غلاف المحتوى'}
                    onError={() => setFailed(true)}
                    className="w-full h-full object-cover"
                    loading="lazy"
                />
            </div>
        );
    }

    return (
        <div
            className={`w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl border flex items-center justify-center shrink-0 ${
                isLight ? 'bg-slate-50' : 'bg-[#060913]'
            } ${accentClass}`}
        >
            <FallbackIcon className="w-6 h-6 opacity-75" />
        </div>
    );
};

const isCrashCourseItem = (item) =>
    item?.contentType === 'crash_course' ||
    item?.studioType === 'business_saas' ||
    item?.studioType === 'roadmap_steps' ||
    Boolean(item?.courseBlueprint);

export default function AdminDashboard() {
    const navigate = useNavigate();
    const { theme } = useTheme();
    const isLight = theme === 'light';

    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('forge'); // 'forge' | 'decks' | 'articles' | 'systems' | 'users'
    const [toast, setToast] = useState({ type: '', text: '' });
    const [busyId, setBusyId] = useState('');

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalAdmins: 0,
        totalArticles: 0,
        totalDecks: 0,
        totalLicenses: 0
    });
    const [myArticles, setMyArticles] = useState([]);
    const [myDecks, setMyDecks] = useState([]);
    const [mySystems, setMySystems] = useState([]);
    const [users, setUsers] = useState([]);

    // نموذج النظام البرمجي
    const [showSystemModal, setShowSystemModal] = useState(false);
    const [editingSystemId, setEditingSystemId] = useState('');
    const [systemForm, setSystemForm] = useState({
        title: '',
        category: 'أنظمة ERP وإدارة المؤسسات',
        desc: '',
        results: '',
        tech: 'Node.js, React, MongoDB',
        iconType: 'erp'
    });

    // نموذج إصدار ترخيص لعميل
    const [licenseTargetUser, setLicenseTargetUser] = useState(null);
    const [licenseSystemName, setLicenseSystemName] = useState('');

    const getToken = () =>
        localStorage.getItem('token') || localStorage.getItem('xeriv_token') || '';

    const getHeaders = () => ({
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
    });

    const showFeedback = (type, text) => {
        setToast({ type, text });
        setTimeout(() => setToast({ type: '', text: '' }), 4000);
    };

    const loadDashboardData = async () => {
        const token = getToken();
        if (!token) {
            navigate('/auth');
            return;
        }

        try {
            const meRes = await fetch(`${API_URL}/auth/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const meData = await meRes.json();
            if (
                !meData.success ||
                !['admin', 'super-admin', 'superadmin'].includes(meData.user?.role)
            ) {
                navigate('/');
                return;
            }
            setCurrentUser(meData.user);

            const [statsRes, artRes, decksRes, sysRes, usersRes] = await Promise.all([
                fetch(`${API_URL}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }),
                fetch(`${API_URL}/content/articles/my`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_URL}/content/decks/my`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_URL}/content/systems/my`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_URL}/admin/users`, { headers: { Authorization: `Bearer ${token}` } })
            ]);

            const [statsData, artData, decksData, sysData, usersData] = await Promise.all([
                statsRes.json(),
                artRes.json(),
                decksRes.json(),
                sysRes.json(),
                usersRes.json()
            ]);

            if (statsData.success) setStats(statsData.stats || {});
            if (artData.success) setMyArticles(Array.isArray(artData.data) ? artData.data : []);
            if (decksData.success) setMyDecks(Array.isArray(decksData.data) ? decksData.data : []);
            if (sysData.success) setMySystems(Array.isArray(sysData.data) ? sysData.data : []);
            if (usersData.success) setUsers(Array.isArray(usersData.users) ? usersData.users : []);
        } catch (err) {
            showFeedback('error', 'تعذر تحميل بيانات لوحة التحكم.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboardData();
    }, []);

    const myForgeCourses = useMemo(
        () => myArticles.filter((a) => isCrashCourseItem(a)),
        [myArticles]
    );
    const myPulseArticles = useMemo(
        () => myArticles.filter((a) => !isCrashCourseItem(a)),
        [myArticles]
    );

    const handleDeleteArticle = async (id, title) => {
        if (!window.confirm(`حذف "${title}" نهائياً؟`)) return;
        setBusyId(id);
        try {
            const res = await fetch(`${API_URL}/content/articles/${id}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            showFeedback('success', 'تم الحذف بنجاح.');
            await loadDashboardData();
        } catch (err) {
            showFeedback('error', err.message || 'تعذر الحذف.');
        } finally {
            setBusyId('');
        }
    };

    const handleDeleteDeck = async (id, title) => {
        if (!window.confirm(`حذف الكورس التطبيقي "${title}" نهائياً؟`)) return;
        setBusyId(id);
        try {
            const res = await fetch(`${API_URL}/content/decks/${id}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            showFeedback('success', 'تم حذف الكورس التطبيقي بنجاح.');
            await loadDashboardData();
        } catch (err) {
            showFeedback('error', err.message || 'تعذر حذف الكورس.');
        } finally {
            setBusyId('');
        }
    };

    const handleEnrichDeck = async (deckId) => {
        setBusyId(deckId);
        try {
            const res = await fetch(`${API_URL}/content/decks/${deckId}/enrich`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ force: true })
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            showFeedback('success', 'تم تحديث وتعميق شروحات الكورس بالذكاء الاصطناعي.');
            await loadDashboardData();
        } catch (err) {
            showFeedback('error', err.message || 'فشل الإثراء بالذكاء الاصطناعي.');
        } finally {
            setBusyId('');
        }
    };

    const handleSaveSystem = async (e) => {
        e.preventDefault();
        try {
            const endpoint = editingSystemId
                ? `${API_URL}/content/systems/${editingSystemId}`
                : `${API_URL}/content/systems`;
            const method = editingSystemId ? 'PUT' : 'POST';

            const res = await fetch(endpoint, {
                method,
                headers: getHeaders(),
                body: JSON.stringify(systemForm)
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            setShowSystemModal(false);
            showFeedback(
                'success',
                editingSystemId ? 'تم تحديث النظام البرمجي.' : 'تم نشر النظام البرمجي.'
            );
            await loadDashboardData();
        } catch (err) {
            showFeedback('error', err.message || 'فشل حفظ النظام.');
        }
    };

    const handleDeleteSystem = async (id, title) => {
        if (!window.confirm(`حذف النظام "${title}"؟`)) return;
        try {
            const res = await fetch(`${API_URL}/content/systems/${id}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            showFeedback('success', 'تم حذف النظام.');
            await loadDashboardData();
        } catch (err) {
            showFeedback('error', err.message || 'فشل الحذف.');
        }
    };

    const handleIssueClientLicense = async (e) => {
        e.preventDefault();
        if (!licenseTargetUser || !licenseSystemName.trim()) return;
        try {
            const res = await fetch(
                `${API_URL}/admin/users/${licenseTargetUser._id}/licenses`,
                {
                    method: 'POST',
                    headers: getHeaders(),
                    body: JSON.stringify({ systemName: licenseSystemName.trim() })
                }
            );
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            showFeedback('success', `تم إصدار ترخيص العميل: ${data.licenseKey}`);
            setLicenseTargetUser(null);
            setLicenseSystemName('');
            await loadDashboardData();
        } catch (err) {
            showFeedback('error', err.message || 'تعذر إصدار الترخيص.');
        }
    };

    if (loading) {
        return (
            <div
                dir="rtl"
                className={`min-h-screen flex items-center justify-center font-['Readex_Pro',sans-serif] ${
                    isLight ? 'bg-[#F4F6FA] text-slate-700' : 'bg-[#060913] text-slate-200'
                }`}
            >
                <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
            </div>
        );
    }

    const isSuperAdmin =
        currentUser?.role === 'super-admin' || currentUser?.role === 'superadmin';

    return (
        <div
            dir="rtl"
            className={`min-h-screen pb-24 font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
                isLight ? 'bg-[#F4F6FA] text-slate-800' : 'bg-[#060913] text-slate-100'
            }`}
        >
            {/* الرأس */}
            <header
                className={`border-b pt-28 pb-6 px-4 sm:px-8 transition-colors duration-300 ${
                    isLight
                        ? 'bg-white border-slate-200/90 shadow-[0_6px_24px_rgba(15,23,42,0.03)]'
                        : 'bg-[#080D1B] border-slate-800/90'
                }`}
            >
                <div className="max-w-7xl mx-auto space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <div
                                className={`p-3 rounded-2xl border ${
                                    isLight
                                        ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                                        : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                                }`}
                            >
                                <LayoutDashboard className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`px-2.5 py-0.5 rounded-full text-xs font-black font-mono ${
                                            isLight
                                                ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                                                : 'bg-cyan-500/15 text-cyan-300'
                                        }`}
                                    >
                                        ENGINEER & ADMIN WORKSPACE
                                    </span>
                                    {isSuperAdmin && (
                                        <Link
                                            to="/super-admin"
                                            className={`px-2.5 py-0.5 rounded-full border text-xs font-bold flex items-center gap-1 ${
                                                isLight
                                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                                    : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                            }`}
                                        >
                                            <Shield className="w-3 h-3" />
                                            <span>القيادة السيادية</span>
                                        </Link>
                                    )}
                                </div>
                                <h1
                                    className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl font-black mt-1 ${
                                        isLight ? 'text-slate-900' : 'text-white'
                                    }`}
                                >
                                    لوحة إدارة الإنتاج الهندسي — {currentUser?.fullName}
                                </h1>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                to="/studio?type=crash_course"
                                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-['Alexandria',sans-serif] font-black text-xs flex items-center gap-1.5 shadow-xs"
                            >
                                <Compass className="w-4 h-4" />
                                <span>+ كراش كورس Forge</span>
                            </Link>
                            <Link
                                to="/studio?type=deck"
                                className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-['Alexandria',sans-serif] font-black text-xs flex items-center gap-1.5 shadow-xs"
                            >
                                <Layers className="w-4 h-4" />
                                <span>+ كورس تطبيقي Deck</span>
                            </Link>
                            <Link
                                to="/studio?type=article"
                                className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-['Alexandria',sans-serif] font-black text-xs flex items-center gap-1.5 shadow-xs"
                            >
                                <Plus className="w-4 h-4" />
                                <span>+ مقال Pulse</span>
                            </Link>
                        </div>
                    </div>

                    {/* الإحصائيات */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                        <div
                            className={`p-4 rounded-2xl border transition-colors ${
                                isLight
                                    ? 'bg-slate-50/90 border-emerald-200/80'
                                    : 'bg-[#0B1120] border-emerald-500/20'
                            }`}
                        >
                            <span
                                className={`text-xs font-bold ${
                                    isLight ? 'text-emerald-700' : 'text-emerald-400'
                                }`}
                            >
                                كراش كورساتي (Forge)
                            </span>
                            <p
                                className={`text-2xl font-black font-mono mt-1 ${
                                    isLight ? 'text-slate-900' : 'text-white'
                                }`}
                            >
                                {myForgeCourses.length}
                            </p>
                        </div>
                        <div
                            className={`p-4 rounded-2xl border transition-colors ${
                                isLight
                                    ? 'bg-slate-50/90 border-purple-200/80'
                                    : 'bg-[#0B1120] border-purple-500/20'
                            }`}
                        >
                            <span
                                className={`text-xs font-bold ${
                                    isLight ? 'text-purple-700' : 'text-purple-400'
                                }`}
                            >
                                كورساتي التطبيقية (Decks)
                            </span>
                            <p
                                className={`text-2xl font-black font-mono mt-1 ${
                                    isLight ? 'text-slate-900' : 'text-white'
                                }`}
                            >
                                {myDecks.length}
                            </p>
                        </div>
                        <div
                            className={`p-4 rounded-2xl border transition-colors ${
                                isLight
                                    ? 'bg-slate-50/90 border-cyan-200/80'
                                    : 'bg-[#0B1120] border-cyan-500/20'
                            }`}
                        >
                            <span
                                className={`text-xs font-bold ${
                                    isLight ? 'text-cyan-700' : 'text-cyan-400'
                                }`}
                            >
                                مقالاتي (Pulse)
                            </span>
                            <p
                                className={`text-2xl font-black font-mono mt-1 ${
                                    isLight ? 'text-slate-900' : 'text-white'
                                }`}
                            >
                                {myPulseArticles.length}
                            </p>
                        </div>
                        <div
                            className={`p-4 rounded-2xl border transition-colors ${
                                isLight
                                    ? 'bg-slate-50/90 border-slate-200/90'
                                    : 'bg-[#0B1120] border-slate-800'
                            }`}
                        >
                            <span
                                className={`text-xs font-bold ${
                                    isLight ? 'text-blue-700' : 'text-blue-400'
                                }`}
                            >
                                أنظمتي
                            </span>
                            <p
                                className={`text-2xl font-black font-mono mt-1 ${
                                    isLight ? 'text-slate-900' : 'text-white'
                                }`}
                            >
                                {mySystems.length}
                            </p>
                        </div>
                        <div
                            className={`p-4 rounded-2xl border transition-colors ${
                                isLight
                                    ? 'bg-slate-50/90 border-slate-200/90'
                                    : 'bg-[#0B1120] border-slate-800'
                            }`}
                        >
                            <span
                                className={`text-xs font-bold ${
                                    isLight ? 'text-amber-700' : 'text-amber-400'
                                }`}
                            >
                                إجمالي التراخيص B2B
                            </span>
                            <p
                                className={`text-2xl font-black font-mono mt-1 ${
                                    isLight ? 'text-slate-900' : 'text-white'
                                }`}
                            >
                                {stats.totalLicenses || 0}
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 space-y-6">
                {toast.text && (
                    <div
                        className={`p-4 rounded-2xl border flex items-center gap-3 font-bold text-sm ${
                            toast.type === 'error'
                                ? isLight
                                    ? 'bg-rose-50 border-rose-200 text-rose-800'
                                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                                : isLight
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        }`}
                    >
                        {toast.type === 'error' ? (
                            <AlertCircle
                                className={`w-5 h-5 ${isLight ? 'text-rose-600' : 'text-rose-400'}`}
                            />
                        ) : (
                            <CheckCircle2
                                className={`w-5 h-5 ${
                                    isLight ? 'text-emerald-600' : 'text-emerald-400'
                                }`}
                            />
                        )}
                        <span>{toast.text}</span>
                    </div>
                )}

                {/* التبويبات */}
                <div
                    className={`flex flex-wrap items-center gap-2 p-3 rounded-2xl border transition-colors ${
                        isLight
                          ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                          : 'bg-[#0B1120] border-slate-800'
                    }`}
                >
                    <button
                        onClick={() => setActiveTab('forge')}
                        className={`px-4 py-2 rounded-xl text-xs font-['Alexandria',sans-serif] font-black flex items-center gap-2 cursor-pointer transition-colors ${
                            activeTab === 'forge'
                                ? 'bg-emerald-500 text-slate-950'
                                : isLight
                                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Compass className="w-4 h-4" />
                        <span>كراش كورسات Forge ({myForgeCourses.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('decks')}
                        className={`px-4 py-2 rounded-xl text-xs font-['Alexandria',sans-serif] font-black flex items-center gap-2 cursor-pointer transition-colors ${
                            activeTab === 'decks'
                                ? 'bg-purple-600 text-white'
                                : isLight
                                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Layers className="w-4 h-4" />
                        <span>الكورسات التطبيقية Decks ({myDecks.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('articles')}
                        className={`px-4 py-2 rounded-xl text-xs font-['Alexandria',sans-serif] font-black flex items-center gap-2 cursor-pointer transition-colors ${
                            activeTab === 'articles'
                                ? 'bg-cyan-600 text-white'
                                : isLight
                                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <BookOpen className="w-4 h-4" />
                        <span>مقالات Pulse ({myPulseArticles.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('systems')}
                        className={`px-4 py-2 rounded-xl text-xs font-['Alexandria',sans-serif] font-black flex items-center gap-2 cursor-pointer transition-colors ${
                            activeTab === 'systems'
                                ? 'bg-blue-600 text-white'
                                : isLight
                                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Cpu className="w-4 h-4" />
                        <span>أنظمتي البرمجية ({mySystems.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('users')}
                        className={`px-4 py-2 rounded-xl text-xs font-['Alexandria',sans-serif] font-black flex items-center gap-2 cursor-pointer transition-colors ${
                            activeTab === 'users'
                                ? 'bg-amber-500 text-slate-950'
                                : isLight
                                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Users className="w-4 h-4" />
                        <span>العملاء والتراخيص ({users.length})</span>
                    </button>
                </div>

                {/* 1. كراش كورسات Forge */}
                {activeTab === 'forge' && (
                    <section className="space-y-4">
                        {myForgeCourses.length === 0 ? (
                            <div
                                className={`p-10 rounded-3xl border text-center space-y-3 ${
                                    isLight
                                        ? 'bg-white border-slate-200/90 shadow-xs'
                                        : 'bg-[#0B1120] border-slate-800'
                                }`}
                            >
                                <p
                                    className={`text-sm font-bold ${
                                        isLight ? 'text-slate-600' : 'text-slate-400'
                                    }`}
                                >
                                    لم تقم بنشر أي كراش كورس في Forge بعد.
                                </p>
                                <Link
                                    to="/studio?type=crash_course"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-['Alexandria',sans-serif] font-black text-xs"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>ابدأ بناء كراش كورس</span>
                                </Link>
                            </div>
                        ) : (
                            myForgeCourses.map((course) => (
                                <div
                                    key={course._id}
                                    className={`p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                                        isLight
                                            ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                                            : 'bg-[#0B1120] border-slate-800'
                                    }`}
                                >
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <CoverThumbnail
                                            src={course.coverImage}
                                            alt={course.articleTitle}
                                            fallbackIcon={Compass}
                                            isLight={isLight}
                                            accentClass={
                                                isLight
                                                    ? 'text-emerald-700 border-emerald-200'
                                                    : 'text-emerald-400 border-emerald-500/20'
                                            }
                                        />
                                        <div className="space-y-1.5 min-w-0 flex-1">
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                                    isLight
                                                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                                        : 'bg-emerald-500/15 text-emerald-300'
                                                }`}
                                            >
                                                {course.studioType === 'roadmap_steps'
                                                    ? 'خارطة تنفيذ'
                                                    : 'نظام SaaS'}
                                            </span>
                                            <h3
                                                className={`heading-xeriv font-['Alexandria',sans-serif] text-lg font-black ${
                                                    isLight ? 'text-slate-900' : 'text-white'
                                                }`}
                                            >
                                                {course.articleTitle}
                                            </h3>
                                            <p
                                                className={`text-xs line-clamp-2 ${
                                                    isLight ? 'text-slate-600' : 'text-slate-400'
                                                }`}
                                            >
                                                {course.articleExcerpt}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Link
                                            to={`/forge/${course._id}`}
                                            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1 transition-colors ${
                                                isLight
                                                    ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                                                    : 'bg-slate-900 border-slate-700 text-slate-200'
                                            }`}
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            <span>معاينة</span>
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `/studio?edit=${course._id}&type=crash_course`,
                                                    { state: { editItem: course } }
                                                )
                                            }
                                            className={`px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                                                isLight
                                                    ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800'
                                                    : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                            }`}
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                            <span>تعديل</span>
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyId === course._id}
                                            onClick={() =>
                                                handleDeleteArticle(
                                                    course._id,
                                                    course.articleTitle
                                                )
                                            }
                                            className={`p-2 rounded-xl border cursor-pointer ${
                                                isLight
                                                    ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                                                    : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                                            }`}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </section>
                )}

                {/* 2. الكورسات التطبيقية Decks */}
                {activeTab === 'decks' && (
                    <section className="space-y-4">
                        {myDecks.length === 0 ? (
                            <div
                                className={`p-10 rounded-3xl border text-center space-y-3 ${
                                    isLight
                                        ? 'bg-white border-slate-200/90 shadow-xs'
                                        : 'bg-[#0B1120] border-slate-800'
                                }`}
                            >
                                <p
                                    className={`text-sm font-bold ${
                                        isLight ? 'text-slate-600' : 'text-slate-400'
                                    }`}
                                >
                                    لم تقم بنشر أي كورس تطبيقي (Deck) بعد.
                                </p>
                                <Link
                                    to="/studio?type=deck"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-white font-['Alexandria',sans-serif] font-black text-xs"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>إنشاء كورس تطبيقي</span>
                                </Link>
                            </div>
                        ) : (
                            myDecks.map((deck) => (
                                <div
                                    key={deck._id}
                                    className={`p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                                        isLight
                                            ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                                            : 'bg-[#0B1120] border-slate-800'
                                    }`}
                                >
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <CoverThumbnail
                                            src={
                                                deck.coverImage ||
                                                deck.course?.hero?.coverImage ||
                                                deck.images?.[0]
                                            }
                                            alt={deck.articleTitle || deck.title}
                                            fallbackIcon={Layers}
                                            isLight={isLight}
                                            accentClass={
                                                isLight
                                                    ? 'text-purple-700 border-purple-200'
                                                    : 'text-purple-400 border-purple-500/20'
                                            }
                                        />
                                        <div className="space-y-1.5 min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                                        isLight
                                                            ? 'bg-purple-50 text-purple-800 border border-purple-200'
                                                            : 'bg-purple-500/15 text-purple-300'
                                                    }`}
                                                >
                                                    {deck.modulesCount ||
                                                        deck.course?.modules?.length ||
                                                        deck.slides?.length ||
                                                        0}{' '}
                                                    وحدات
                                                </span>
                                                {deck.triggerKeyword && (
                                                    <span
                                                        dir="ltr"
                                                        className={`text-xs font-mono ${
                                                            isLight
                                                                ? 'text-cyan-700'
                                                                : 'text-cyan-400'
                                                        }`}
                                                    >
                                                        #{deck.triggerKeyword}
                                                    </span>
                                                )}
                                            </div>
                                            <h3
                                                className={`heading-xeriv font-['Alexandria',sans-serif] text-lg font-black ${
                                                    isLight ? 'text-slate-900' : 'text-white'
                                                }`}
                                            >
                                                {deck.articleTitle || deck.title}
                                            </h3>
                                            <p
                                                className={`text-xs line-clamp-2 ${
                                                    isLight ? 'text-slate-600' : 'text-slate-400'
                                                }`}
                                            >
                                                {deck.articleExcerpt || deck.excerpt}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        <Link
                                            to={`/decks/${deck._id}`}
                                            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1 transition-colors ${
                                                isLight
                                                    ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                                                    : 'bg-slate-900 border-slate-700 text-slate-200'
                                            }`}
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            <span>معاينة</span>
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(`/studio?edit=${deck._id}&type=deck`, {
                                                    state: { editItem: deck }
                                                })
                                            }
                                            className={`px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                                                isLight
                                                    ? 'bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-800'
                                                    : 'bg-purple-500/15 border-purple-500/30 text-purple-300'
                                            }`}
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                            <span>تعديل</span>
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyId === deck._id}
                                            onClick={() => handleEnrichDeck(deck._id)}
                                            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer ${
                                                isLight
                                                    ? 'bg-cyan-50 hover:bg-cyan-100 border-cyan-200 text-cyan-800'
                                                    : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                                            }`}
                                        >
                                            <RefreshCw
                                                className={`w-3.5 h-3.5 ${
                                                    busyId === deck._id ? 'animate-spin' : ''
                                                }`}
                                            />
                                            <span>AI إثراء</span>
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyId === deck._id}
                                            onClick={() =>
                                                handleDeleteDeck(
                                                    deck._id,
                                                    deck.articleTitle || deck.title
                                                )
                                            }
                                            className={`p-2 rounded-xl border cursor-pointer ${
                                                isLight
                                                    ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                                                    : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                                            }`}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </section>
                )}

                {/* 3. مقالات Pulse */}
                {activeTab === 'articles' && (
                    <section className="space-y-4">
                        {myPulseArticles.length === 0 ? (
                            <div
                                className={`p-10 rounded-3xl border text-center ${
                                    isLight
                                        ? 'bg-white border-slate-200/90 shadow-xs'
                                        : 'bg-[#0B1120] border-slate-800'
                                }`}
                            >
                                <p
                                    className={`text-sm font-bold ${
                                        isLight ? 'text-slate-600' : 'text-slate-400'
                                    }`}
                                >
                                    لا توجد مقالات منشورة في حسابك بعد.
                                </p>
                            </div>
                        ) : (
                            myPulseArticles.map((art) => (
                                <div
                                    key={art._id}
                                    className={`p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                                        isLight
                                            ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                                            : 'bg-[#0B1120] border-slate-800'
                                    }`}
                                >
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <CoverThumbnail
                                            src={art.coverImage}
                                            alt={art.articleTitle}
                                            fallbackIcon={BookOpen}
                                            isLight={isLight}
                                            accentClass={
                                                isLight
                                                    ? 'text-cyan-700 border-cyan-200'
                                                    : 'text-cyan-400 border-cyan-500/20'
                                            }
                                        />
                                        <div className="space-y-1.5 min-w-0 flex-1">
                                            <span
                                                className={`text-xs font-bold ${
                                                    isLight ? 'text-cyan-700' : 'text-cyan-400'
                                                }`}
                                            >
                                                {art.category}
                                            </span>
                                            <h3
                                                className={`heading-xeriv font-['Alexandria',sans-serif] text-lg font-black ${
                                                    isLight ? 'text-slate-900' : 'text-white'
                                                }`}
                                            >
                                                {art.articleTitle}
                                            </h3>
                                            <p
                                                className={`text-xs line-clamp-2 ${
                                                    isLight ? 'text-slate-600' : 'text-slate-400'
                                                }`}
                                            >
                                                {art.articleExcerpt}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Link
                                            to={`/article/${art._id}`}
                                            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1 transition-colors ${
                                                isLight
                                                    ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                                                    : 'bg-slate-900 border-slate-700 text-slate-200'
                                            }`}
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            <span>معاينة</span>
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `/studio?edit=${art._id}&type=article`,
                                                    { state: { editItem: art } }
                                                )
                                            }
                                            className={`px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                                                isLight
                                                    ? 'bg-cyan-50 hover:bg-cyan-100 border-cyan-200 text-cyan-800'
                                                    : 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300'
                                            }`}
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                            <span>تعديل</span>
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyId === art._id}
                                            onClick={() =>
                                                handleDeleteArticle(art._id, art.articleTitle)
                                            }
                                            className={`p-2 rounded-xl border cursor-pointer ${
                                                isLight
                                                    ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                                                    : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                                            }`}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </section>
                )}

                {/* 4. الأنظمة البرمجية */}
                {activeTab === 'systems' && (
                    <section className="space-y-4">
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingSystemId('');
                                    setSystemForm({
                                        title: '',
                                        category: 'أنظمة ERP وإدارة المؤسسات',
                                        desc: '',
                                        results: '',
                                        tech: 'Node.js, React, MongoDB',
                                        iconType: 'erp'
                                    });
                                    setShowSystemModal(true);
                                }}
                                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-['Alexandria',sans-serif] font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                            >
                                <Plus className="w-4 h-4" />
                                <span>+ إضافة نظام برمجي</span>
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {mySystems.map((sys) => (
                                <div
                                    key={sys._id}
                                    className={`p-5 rounded-2xl border space-y-2 transition-colors ${
                                        isLight
                                            ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                                            : 'bg-[#0B1120] border-slate-800'
                                    }`}
                                >
                                    <div className="flex items-start justify-between">
                                        <h3
                                            className={`font-['Alexandria',sans-serif] font-black text-base ${
                                                isLight ? 'text-slate-900' : 'text-white'
                                            }`}
                                        >
                                            {sys.title}
                                        </h3>
                                        <div className="flex gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingSystemId(sys._id);
                                                    setSystemForm({
                                                        title: sys.title,
                                                        category: sys.category,
                                                        desc: sys.desc,
                                                        results: sys.results,
                                                        tech: Array.isArray(sys.tech)
                                                            ? sys.tech.join(', ')
                                                            : sys.tech || '',
                                                        iconType: sys.iconType || 'erp'
                                                    });
                                                    setShowSystemModal(true);
                                                }}
                                                className={`p-1.5 rounded-lg cursor-pointer ${
                                                    isLight
                                                        ? 'bg-slate-100 hover:bg-slate-200 text-cyan-700'
                                                        : 'bg-slate-800 text-cyan-300'
                                                }`}
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteSystem(sys._id, sys.title)
                                                }
                                                className={`p-1.5 rounded-lg cursor-pointer ${
                                                    isLight
                                                        ? 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                                                        : 'bg-rose-500/10 text-rose-400'
                                                }`}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    <p
                                        className={`text-xs ${
                                            isLight ? 'text-slate-600' : 'text-slate-400'
                                        }`}
                                    >
                                        {sys.desc}
                                    </p>
                                    <p
                                        className={`text-xs font-bold ${
                                            isLight ? 'text-emerald-700' : 'text-emerald-400'
                                        }`}
                                    >
                                        {sys.results}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* 5. العملاء والتراخيص */}
                {activeTab === 'users' && (
                    <section className="space-y-3">
                        {users.map((u) => (
                            <div
                                key={u._id}
                                className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-4 transition-colors ${
                                    isLight
                                        ? 'bg-white border-slate-200/90 shadow-[0_6px_20px_rgba(15,23,42,0.03)]'
                                        : 'bg-[#0B1120] border-slate-800'
                                }`}
                            >
                                <div>
                                    <h4
                                        className={`font-['Alexandria',sans-serif] font-black text-sm ${
                                            isLight ? 'text-slate-900' : 'text-white'
                                        }`}
                                    >
                                        {u.fullName}
                                    </h4>
                                    <p
                                        className={`text-xs ${
                                            isLight ? 'text-slate-600' : 'text-slate-400'
                                        }`}
                                    >
                                        {u.email} • التراخيص: {u.licenses?.length || 0}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setLicenseTargetUser(u);
                                        setLicenseSystemName('');
                                    }}
                                    className={`px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                                        isLight
                                            ? 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800'
                                            : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                                    }`}
                                >
                                    <Key className="w-3.5 h-3.5" />
                                    <span>إصدار ترخيص B2B</span>
                                </button>
                            </div>
                        ))}
                    </section>
                )}
            </main>

            {/* نافذة النظام البرمجي */}
            {showSystemModal && (
                <div className="fixed inset-0 z-[110] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
                    <form
                        onSubmit={handleSaveSystem}
                        className={`border rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl ${
                            isLight
                                ? 'bg-white border-slate-200'
                                : 'bg-[#0B1120] border-slate-700'
                        }`}
                    >
                        <h3
                            className={`font-['Alexandria',sans-serif] font-black text-base ${
                                isLight ? 'text-slate-900' : 'text-white'
                            }`}
                        >
                            {editingSystemId ? 'تعديل النظام البرمجي' : 'إطلاق نظام برمجي'}
                        </h3>
                        <input
                            type="text"
                            required
                            value={systemForm.title}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, title: e.target.value })
                            }
                            placeholder="اسم النظام"
                            className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                                isLight
                                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                                    : 'bg-[#060913] border-slate-800 text-white'
                            }`}
                        />
                        <input
                            type="text"
                            required
                            value={systemForm.category}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, category: e.target.value })
                            }
                            placeholder="التصنيف"
                            className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                                isLight
                                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                                    : 'bg-[#060913] border-slate-800 text-white'
                            }`}
                        />
                        <textarea
                            rows={3}
                            required
                            value={systemForm.desc}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, desc: e.target.value })
                            }
                            placeholder="الوصف"
                            className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                                isLight
                                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                                    : 'bg-[#060913] border-slate-800 text-white'
                            }`}
                        />
                        <input
                            type="text"
                            required
                            value={systemForm.results}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, results: e.target.value })
                            }
                            placeholder="النتائج المحققة"
                            className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                                isLight
                                    ? 'bg-emerald-50/70 border-emerald-300 text-emerald-800'
                                    : 'bg-[#060913] border-slate-800 text-emerald-300'
                            }`}
                        />
                        <input
                            type="text"
                            value={systemForm.tech}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, tech: e.target.value })
                            }
                            placeholder="التقنيات"
                            className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                                isLight
                                    ? 'bg-slate-50 border-slate-300 text-slate-700'
                                    : 'bg-[#060913] border-slate-800 text-slate-300'
                            }`}
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowSystemModal(false)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                                    isLight
                                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                        : 'bg-slate-800 text-slate-300'
                                }`}
                            >
                                إلغاء
                            </button>
                            <button
                                type="submit"
                                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-['Alexandria',sans-serif] font-black cursor-pointer"
                            >
                                حفظ
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* نافذة إصدار ترخيص */}
            {licenseTargetUser && (
                <div className="fixed inset-0 z-[110] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
                    <form
                        onSubmit={handleIssueClientLicense}
                        className={`border rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl ${
                            isLight
                                ? 'bg-white border-slate-200'
                                : 'bg-[#0B1120] border-slate-700'
                        }`}
                    >
                        <h3
                            className={`font-['Alexandria',sans-serif] font-black text-base ${
                                isLight ? 'text-slate-900' : 'text-white'
                            }`}
                        >
                            إصدار ترخيص لـ {licenseTargetUser.fullName}
                        </h3>
                        <input
                            type="text"
                            required
                            value={licenseSystemName}
                            onChange={(e) => setLicenseSystemName(e.target.value)}
                            placeholder="اسم النظام البرمجي المرخص..."
                            className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                                isLight
                                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-emerald-600'
                                    : 'bg-[#060913] border-slate-800 text-white'
                            }`}
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setLicenseTargetUser(null)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                                    isLight
                                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                        : 'bg-slate-800 text-slate-300'
                                }`}
                            >
                                إلغاء
                            </button>
                            <button
                                type="submit"
                                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-['Alexandria',sans-serif] font-black cursor-pointer"
                            >
                                توليد المفتاح
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
```

---

## `XERIV\src\pages\AdminStudio.jsx`

```javascript
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, useLocation, Link } from 'react-router-dom';
import {
  ArrowRight,
  Save,
  Plus,
  Trash2,
  Layers,
  BookOpen,
  Compass,
  Sparkles,
  Code,
  CheckCircle2,
  AlertCircle,
  FileCode,
  UserCheck,
  ChevronDown,
  ChevronUp,
  Terminal,
  Target,
  Wrench,
  Lightbulb,
  Image as ImageIcon,
  Upload,
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  Loader2,
  X,
  Star,
  Link2
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
const API_BASE = API_URL.replace(/\/api\/?$/, '');

const resolveMediaUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  return `${API_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const createEmptySection = () => ({
  heading: '',
  body: '',
  codeSnippet: '',
  callout: ''
});

const createEmptyPhase = (index = 0) => ({
  timeframe: `المرحلة ${index + 1}`,
  title: '',
  subtitle: '',
  description: '',
  deliverable: '',
  pitfall: '',
  tasks: ['']
});

const createEmptyArsenalItem = () => ({
  title: '',
  type: 'code',
  description: '',
  code: ''
});

const createEmptyModule = (index = 0) => ({
  moduleNumber: index + 1,
  sourceSlideNumber: index + 1,
  title: '',
  goal: '',
  deliverableSummary: '',
  zeroToHeroConcept: {
    simpleExplanation: '',
    realWorldAnalogy: ''
  },
  stepByStepExecution: [
    { title: 'الخطوة الأولى', instruction: '' }
  ],
  practicalAsset: {
    title: '',
    filename: 'blueprint.md',
    content: ''
  },
  masteryPitfall: {
    commonMistake: '',
    proSolution: ''
  }
});

export default function AdminStudio() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const coverFileInputRef = useRef(null);
  const slidesFileInputRef = useRef(null);

  const editId = searchParams.get('edit') || searchParams.get('id') || '';
  const requestedType =
    searchParams.get('type') ||
    searchParams.get('contentType') ||
    searchParams.get('mode') ||
    searchParams.get('tab') ||
    '';

  const [currentUser, setCurrentUser] = useState(null);
  const [authorsList, setAuthorsList] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(Boolean(editId));
  const [saving, setSaving] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingSlides, setUploadingSlides] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '', viewUrl: '' });

  const [contentMode, setContentMode] = useState(() => {
    if (requestedType === 'deck' || requestedType === 'visual_deck') return 'deck';
    if (
      requestedType === 'crash_course' ||
      requestedType === 'forge' ||
      requestedType === 'business_saas' ||
      requestedType === 'roadmap_steps'
    ) {
      return 'crash_course';
    }
    return 'article';
  });

  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState('هندسة النظم التقنية');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState('published');
  const [selectedAuthorId, setSelectedAuthorId] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [coverUrlInput, setCoverUrlInput] = useState('');

  const [sections, setSections] = useState([createEmptySection()]);
  const [studioType, setStudioType] = useState('business_saas');
  const [difficulty, setDifficulty] = useState('من الصفر حتى الإطلاق الإنتاجي');
  const [estimatedDuration, setEstimatedDuration] = useState('3 ساعات تطبيقية');
  const [forgeTargetOutcome, setForgeTargetOutcome] = useState('');
  const [prerequisites, setPrerequisites] = useState('');
  const [phases, setPhases] = useState([createEmptyPhase(0)]);
  const [copyPasteArsenal, setCopyPasteArsenal] = useState([createEmptyArsenalItem()]);

  const [triggerKeyword, setTriggerKeyword] = useState('XERIV');
  const [courseMode, setCourseMode] = useState('build_track');
  const [strategyType, setStrategyType] = useState('zero_to_hero');
  const [deckTargetOutcome, setDeckTargetOutcome] = useState('');
  const [modules, setModules] = useState([createEmptyModule(0)]);
  const [deckImages, setDeckImages] = useState([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [expandedModules, setExpandedModules] = useState({ 0: true });

  const [showJsonModal, setShowJsonModal] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);

  const getToken = () =>
    localStorage.getItem('token') || localStorage.getItem('xeriv_token') || '';

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`
  });

  const isSuperAdmin = currentUser?.role === 'superadmin';

  const uploadFilesToServer = async (fileList) => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (files.length === 0) return [];

    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    const res = await fetch(`${API_URL}/media/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${getToken()}`
      },
      body: formData
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'فشل رفع الصور إلى الخادم.');
    }

    if (Array.isArray(data.urls)) return data.urls;
    if (typeof data.url === 'string') return [data.url];
    return [];
  };

  const handleCoverFileChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingCover(true);
    setFeedback({ type: '', message: '', viewUrl: '' });
    try {
      const uploadedUrls = await uploadFilesToServer([files[0]]);
      if (uploadedUrls.length > 0) {
        setCoverImage(uploadedUrls[0]);
        setFeedback({
          type: 'success',
          message: 'تم رفع صورة الغلاف بنجاح. لا تنسَ الضغط على زر الحفظ لتثبيتها.'
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'تعذر رفع صورة الغلاف.'
      });
    } finally {
      setUploadingCover(false);
      if (coverFileInputRef.current) {
        coverFileInputRef.current.value = '';
      }
    }
  };

  const handleApplyCoverUrl = () => {
    const trimmed = coverUrlInput.trim();
    if (!trimmed) return;
    setCoverImage(trimmed);
    setCoverUrlInput('');
  };

  const handleSlideFilesChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingSlides(true);
    setFeedback({ type: '', message: '', viewUrl: '' });
    try {
      const uploadedUrls = await uploadFilesToServer(files);
      if (uploadedUrls.length > 0) {
        setDeckImages((prev) => [...prev, ...uploadedUrls]);
        if (!coverImage) {
          setCoverImage(uploadedUrls[0]);
        }
        setFeedback({
          type: 'success',
          message: `تم رفع (${uploadedUrls.length}) شرائح بصرية بنجاح.`
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'تعذر رفع الشرائح البصرية.'
      });
    } finally {
      setUploadingSlides(false);
      if (slidesFileInputRef.current) {
        slidesFileInputRef.current.value = '';
      }
    }
  };

  useEffect(() => {
    const initStudio = async () => {
      const token = getToken();
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const meRes = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const meData = await meRes.json();
        if (!meData.success || !['admin', 'superadmin'].includes(meData.user?.role)) {
          navigate('/');
          return;
        }
        setCurrentUser(meData.user);
        if (!editId) {
          setSelectedAuthorId(meData.user._id);
        }

        if (meData.user.role === 'superadmin') {
          const authorsRes = await fetch(`${API_URL}/content/articles/authors`);
          const authorsData = await authorsRes.json();
          if (authorsData.success && Array.isArray(authorsData.data)) {
            setAuthorsList(authorsData.data);
          }
        }
      } catch (err) {
        console.error('Studio Auth Error:', err);
      }
    };

    initStudio();
  }, [navigate, editId]);

  const populateFromArticleDoc = (doc) => {
    const isCourse =
      doc.contentType === 'crash_course' ||
      doc.studioType === 'business_saas' ||
      doc.studioType === 'roadmap_steps' ||
      Boolean(doc.courseBlueprint);

    setContentMode(isCourse ? 'crash_course' : 'article');
    setTitle(doc.articleTitle || doc.title || '');
    setExcerpt(doc.articleExcerpt || doc.excerpt || '');
    setCategory(
      doc.category || (isCourse ? 'خرائط التنفيذ التقنية' : 'هندسة النظم التقنية')
    );
    setTags(Array.isArray(doc.tags) ? doc.tags.join(', ') : doc.tags || '');
    setStatus(doc.status || 'published');
    setCoverImage(doc.coverImage || doc.courseBlueprint?.hero?.coverImage || '');

    if (doc.author) {
      setSelectedAuthorId(typeof doc.author === 'object' ? doc.author._id : doc.author);
    } else if (doc.authorId) {
      setSelectedAuthorId(doc.authorId);
    }

    if (Array.isArray(doc.sections) && doc.sections.length > 0) {
      setSections(
        doc.sections.map((s) => ({
          heading: s.heading || '',
          body: s.body || '',
          codeSnippet: s.codeSnippet || '',
          callout: s.callout || ''
        }))
      );
    } else {
      setSections(isCourse ? [] : [createEmptySection()]);
    }

    if (isCourse) {
      setStudioType(
        doc.studioType === 'roadmap_steps' ? 'roadmap_steps' : 'business_saas'
      );
      const bp = doc.courseBlueprint || {};
      setDifficulty(bp.difficulty || 'من الصفر حتى الإطلاق الإنتاجي');
      setEstimatedDuration(bp.estimatedDuration || '3 ساعات تطبيقية');
      setForgeTargetOutcome(bp.targetOutcome || bp.hero?.targetOutcome || '');
      setPrerequisites(
        Array.isArray(bp.prerequisites)
          ? bp.prerequisites.join(', ')
          : bp.prerequisites || ''
      );

      if (Array.isArray(bp.phases) && bp.phases.length > 0) {
        setPhases(
          bp.phases.map((p, idx) => ({
            timeframe: p.timeframe || `المرحلة ${idx + 1}`,
            title: p.title || '',
            subtitle: p.subtitle || '',
            description: p.description || p.summary || '',
            deliverable: p.deliverable || '',
            pitfall: p.pitfall || '',
            tasks:
              Array.isArray(p.tasks) && p.tasks.length > 0
                ? p.tasks.map((t) =>
                    typeof t === 'string' ? t : t.title || ''
                  )
                : ['']
          }))
        );
      } else {
        setPhases([createEmptyPhase(0)]);
      }

      if (Array.isArray(bp.copyPasteArsenal) && bp.copyPasteArsenal.length > 0) {
        setCopyPasteArsenal(
          bp.copyPasteArsenal.map((a) => ({
            title: a.title || '',
            type: a.type || 'code',
            description: a.description || '',
            code: a.code || a.prompt || a.template || a.content || ''
          }))
        );
      } else {
        setCopyPasteArsenal([createEmptyArsenalItem()]);
      }
    }
  };

  const populateFromDeckDoc = (doc) => {
    setContentMode('deck');
    const resolvedCourse =
      doc.course || (doc.blueprint?.version === '2.0-course' ? doc.blueprint : null);

    setTitle(
      doc.articleTitle ||
        doc.title ||
        resolvedCourse?.hero?.title ||
        doc.topic ||
        ''
    );
    setExcerpt(
      doc.articleExcerpt ||
        doc.excerpt ||
        resolvedCourse?.hero?.subtitle ||
        doc.caption ||
        ''
    );
    setCategory(doc.category || 'كورسات وأدلة XERIV التطبيقية');
    setTags(Array.isArray(doc.tags) ? doc.tags.join(', ') : doc.tags || '');
    setStatus(doc.status || 'published');
    setCoverImage(doc.coverImage || resolvedCourse?.hero?.coverImage || '');

    if (doc.author) {
      setSelectedAuthorId(typeof doc.author === 'object' ? doc.author._id : doc.author);
    } else if (doc.authorId) {
      setSelectedAuthorId(doc.authorId);
    }

    setTriggerKeyword(
      doc.triggerKeyword ||
        resolvedCourse?.hero?.keyword ||
        resolvedCourse?.keyword ||
        'XERIV'
    );
    setCourseMode(
      doc.courseMode || resolvedCourse?.courseMode || doc.archetype || 'build_track'
    );
    setStrategyType(doc.strategyType || resolvedCourse?.strategyType || 'zero_to_hero');
    setDeckTargetOutcome(
      doc.targetOutcome || resolvedCourse?.hero?.targetOutcome || ''
    );
    setDeckImages(Array.isArray(doc.images) ? doc.images : []);

    if (Array.isArray(resolvedCourse?.modules) && resolvedCourse.modules.length > 0) {
      setModules(
        resolvedCourse.modules.map((m, idx) => ({
          moduleNumber: m.moduleNumber || idx + 1,
          sourceSlideNumber: m.sourceSlideNumber || idx + 1,
          title: m.title || '',
          goal: m.goal || '',
          deliverableSummary: m.deliverableSummary || '',
          zeroToHeroConcept: {
            simpleExplanation: m.zeroToHeroConcept?.simpleExplanation || '',
            realWorldAnalogy: m.zeroToHeroConcept?.realWorldAnalogy || ''
          },
          stepByStepExecution:
            Array.isArray(m.stepByStepExecution) &&
            m.stepByStepExecution.length > 0
              ? m.stepByStepExecution.map((st, sIdx) =>
                  typeof st === 'string'
                    ? { title: `الخطوة ${sIdx + 1}`, instruction: st }
                    : {
                        title: st.title || `الخطوة ${sIdx + 1}`,
                        instruction: st.instruction || ''
                      }
                )
              : [{ title: 'الخطوة الأولى', instruction: '' }],
          practicalAsset: {
            title: m.practicalAsset?.title || '',
            filename: m.practicalAsset?.filename || 'blueprint.md',
            content: m.practicalAsset?.content || ''
          },
          masteryPitfall: {
            commonMistake: m.masteryPitfall?.commonMistake || '',
            proSolution: m.masteryPitfall?.proSolution || ''
          }
        }))
      );
    } else if (Array.isArray(doc.slides) && doc.slides.length > 0) {
      setModules(
        doc.slides.map((s, idx) => ({
          moduleNumber: s.slideNumber || idx + 1,
          sourceSlideNumber: s.slideNumber || idx + 1,
          title: s.title || `الوحدة ${idx + 1}`,
          goal: s.text || '',
          deliverableSummary: s.text || '',
          zeroToHeroConcept: {
            simpleExplanation: s.deepDive?.deepExplanation || s.text || '',
            realWorldAnalogy: s.deepDive?.realWorldScenario || ''
          },
          stepByStepExecution:
            Array.isArray(s.deepDive?.actionableSteps) &&
            s.deepDive.actionableSteps.length > 0
              ? s.deepDive.actionableSteps.map((step, sIdx) => ({
                  title: `الخطوة ${sIdx + 1}`,
                  instruction: step
                }))
              : [{ title: 'الخطوة الأولى', instruction: '' }],
          practicalAsset: {
            title: s.deepDive?.blueprintTitle || '',
            filename: s.deepDive?.blueprintTitle || 'template.txt',
            content: s.deepDive?.blueprintCode || ''
          },
          masteryPitfall: {
            commonMistake: s.deepDive?.proPitfall || '',
            proSolution: ''
          }
        }))
      );
    } else {
      setModules([createEmptyModule(0)]);
    }
  };

  useEffect(() => {
    if (!editId) return;

    const fetchEditItem = async () => {
      setLoadingInitial(true);
      try {
        if (location.state?.editItem) {
          const stItem = location.state.editItem;
          if (stItem.contentType === 'deck' || requestedType === 'deck') {
            populateFromDeckDoc(stItem);
          } else {
            populateFromArticleDoc(stItem);
          }
        }

        if (requestedType === 'deck' || requestedType === 'visual_deck') {
          const res = await fetch(`${API_URL}/content/decks/${editId}`);
          const data = await res.json();
          if (data.success && data.data) {
            populateFromDeckDoc(data.data);
            setLoadingInitial(false);
            return;
          }
        }

        const artRes = await fetch(`${API_URL}/content/articles/${editId}`);
        const artData = await artRes.json();
        if (artData.success && artData.data) {
          if (artData.data.contentType === 'deck') {
            populateFromDeckDoc(artData.data);
          } else {
            populateFromArticleDoc(artData.data);
          }
          setLoadingInitial(false);
          return;
        }

        const deckRes = await fetch(`${API_URL}/content/decks/${editId}`);
        const deckData = await deckRes.json();
        if (deckData.success && deckData.data) {
          populateFromDeckDoc(deckData.data);
        }
      } catch (err) {
        console.error('Failed to load item for editing:', err);
        setFeedback({
          type: 'error',
          message: 'تعذر تحميل بيانات العنصر المطلوب تعديله.'
        });
      } finally {
        setLoadingInitial(false);
      }
    };

    fetchEditItem();
  }, [editId, requestedType]);

  const handleSwitchMode = (nextMode) => {
    if (editId) return;
    setContentMode(nextMode);
    setFeedback({ type: '', message: '', viewUrl: '' });
    if (nextMode === 'article') {
      setCategory('هندسة النظم التقنية');
      if (sections.length === 0) setSections([createEmptySection()]);
    } else if (nextMode === 'crash_course') {
      setCategory('خرائط التنفيذ التقنية');
    } else if (nextMode === 'deck') {
      setCategory('كورسات وأدلة XERIV التطبيقية');
    }
  };

  const updateSection = (idx, field, value) => {
    setSections((prev) =>
      prev.map((sec, i) => (i === idx ? { ...sec, [field]: value } : sec))
    );
  };

  const addSection = () => setSections((prev) => [...prev, createEmptySection()]);

  const removeSection = (idx) => {
    setSections((prev) => prev.filter((_, i) => i !== idx));
  };

  const updatePhase = (idx, field, value) => {
    setPhases((prev) =>
      prev.map((ph, i) => (i === idx ? { ...ph, [field]: value } : ph))
    );
  };

  const updatePhaseTask = (phaseIdx, taskIdx, value) => {
    setPhases((prev) =>
      prev.map((ph, i) => {
        if (i !== phaseIdx) return ph;
        const nextTasks = [...ph.tasks];
        nextTasks[taskIdx] = value;
        return { ...ph, tasks: nextTasks };
      })
    );
  };

  const addPhaseTask = (phaseIdx) => {
    setPhases((prev) =>
      prev.map((ph, i) =>
        i === phaseIdx ? { ...ph, tasks: [...ph.tasks, ''] } : ph
      )
    );
  };

  const removePhaseTask = (phaseIdx, taskIdx) => {
    setPhases((prev) =>
      prev.map((ph, i) => {
        if (i !== phaseIdx) return ph;
        return { ...ph, tasks: ph.tasks.filter((_, tIdx) => tIdx !== taskIdx) };
      })
    );
  };

  const addPhase = () => setPhases((prev) => [...prev, createEmptyPhase(prev.length)]);

  const removePhase = (idx) => {
    if (phases.length <= 1) return;
    setPhases((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateArsenalItem = (idx, field, value) => {
    setCopyPasteArsenal((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const addArsenalItem = () =>
    setCopyPasteArsenal((prev) => [...prev, createEmptyArsenalItem()]);

  const removeArsenalItem = (idx) => {
    setCopyPasteArsenal((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleModuleExpand = (idx) => {
    setExpandedModules((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const updateModuleField = (idx, field, value) => {
    setModules((prev) =>
      prev.map((mod, i) => (i === idx ? { ...mod, [field]: value } : mod))
    );
  };

  const updateModuleNested = (idx, group, field, value) => {
    setModules((prev) =>
      prev.map((mod, i) =>
        i === idx
          ? {
              ...mod,
              [group]: {
                ...(mod[group] || {}),
                [field]: value
              }
            }
          : mod
      )
    );
  };

  const updateModuleStep = (modIdx, stepIdx, field, value) => {
    setModules((prev) =>
      prev.map((mod, i) => {
        if (i !== modIdx) return mod;
        const nextSteps = mod.stepByStepExecution.map((st, sIdx) =>
          sIdx === stepIdx ? { ...st, [field]: value } : st
        );
        return { ...mod, stepByStepExecution: nextSteps };
      })
    );
  };

  const addModuleStep = (modIdx) => {
    setModules((prev) =>
      prev.map((mod, i) => {
        if (i !== modIdx) return mod;
        const nextNum = mod.stepByStepExecution.length + 1;
        return {
          ...mod,
          stepByStepExecution: [
            ...mod.stepByStepExecution,
            { title: `الخطوة ${nextNum}`, instruction: '' }
          ]
        };
      })
    );
  };

  const removeModuleStep = (modIdx, stepIdx) => {
    setModules((prev) =>
      prev.map((mod, i) => {
        if (i !== modIdx || mod.stepByStepExecution.length <= 1) return mod;
        return {
          ...mod,
          stepByStepExecution: mod.stepByStepExecution.filter(
            (_, sIdx) => sIdx !== stepIdx
          )
        };
      })
    );
  };

  const addModule = () => {
    const nextIndex = modules.length;
    setModules((prev) => [...prev, createEmptyModule(nextIndex)]);
    setExpandedModules((prev) => ({ ...prev, [nextIndex]: true }));
  };

  const removeModule = (idx) => {
    if (modules.length <= 1) return;
    setModules((prev) =>
      prev
        .filter((_, i) => i !== idx)
        .map((m, newIdx) => ({
          ...m,
          moduleNumber: newIdx + 1,
          sourceSlideNumber: newIdx + 1
        }))
    );
  };

  const addDeckImage = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setDeckImages((prev) => [...prev, trimmed]);
    if (!coverImage) {
      setCoverImage(trimmed);
    }
    setNewImageUrl('');
  };

  const removeDeckImage = (idx) => {
    setDeckImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const buildDeckPayload = () => {
    const cleanCover = coverImage.trim();
    const normalizedModules = modules.map((m, idx) => ({
      moduleNumber: idx + 1,
      sourceSlideNumber: idx + 1,
      title: m.title.trim() || `الوحدة ${idx + 1}`,
      goal: m.goal.trim(),
      deliverableSummary: m.deliverableSummary.trim() || m.goal.trim(),
      zeroToHeroConcept: {
        simpleExplanation: m.zeroToHeroConcept?.simpleExplanation?.trim() || '',
        realWorldAnalogy: m.zeroToHeroConcept?.realWorldAnalogy?.trim() || ''
      },
      stepByStepExecution: (m.stepByStepExecution || [])
        .filter((st) => st.title.trim() || st.instruction.trim())
        .map((st, sIdx) => ({
          title: st.title.trim() || `الخطوة ${sIdx + 1}`,
          instruction: st.instruction.trim()
        })),
      practicalAsset: {
        title: m.practicalAsset?.title?.trim() || '',
        filename: m.practicalAsset?.filename?.trim() || 'blueprint.md',
        content: m.practicalAsset?.content || ''
      },
      masteryPitfall: {
        commonMistake: m.masteryPitfall?.commonMistake?.trim() || '',
        proSolution: m.masteryPitfall?.proSolution?.trim() || ''
      }
    }));

    const courseObject = {
      version: '2.0-course',
      courseMode,
      strategyType,
      hero: {
        title: title.trim(),
        subtitle: excerpt.trim(),
        keyword: triggerKeyword.trim() || 'XERIV',
        targetOutcome: deckTargetOutcome.trim(),
        coverImage: cleanCover
      },
      modules: normalizedModules
    };

    const generatedSlides = normalizedModules.map((mod) => ({
      slideNumber: mod.moduleNumber,
      title: mod.title,
      text: mod.goal || mod.deliverableSummary,
      deepDive: {
        deepExplanation: mod.zeroToHeroConcept.simpleExplanation || mod.goal,
        realWorldScenario: mod.zeroToHeroConcept.realWorldAnalogy || excerpt.trim(),
        actionableSteps: mod.stepByStepExecution.map(
          (st) => `${st.title}: ${st.instruction}`
        ),
        blueprintTitle: mod.practicalAsset.filename || mod.practicalAsset.title,
        blueprintCode: mod.practicalAsset.content,
        proPitfall: mod.masteryPitfall.commonMistake
          ? `${mod.masteryPitfall.commonMistake} — الحل: ${mod.masteryPitfall.proSolution}`
          : ''
      }
    }));

    const payload = {
      title: title.trim(),
      articleTitle: title.trim(),
      excerpt: excerpt.trim(),
      articleExcerpt: excerpt.trim(),
      category: category.trim() || 'كورسات وأدلة XERIV التطبيقية',
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status,
      coverImage: cleanCover,
      triggerKeyword: triggerKeyword.trim() || 'XERIV',
      courseMode,
      strategyType,
      targetOutcome: deckTargetOutcome.trim(),
      images: deckImages,
      course: courseObject,
      slides: generatedSlides,
      isEnriched: true,
      enrichedProvider: 'xeriv-admin-studio-v2'
    };

    if (isSuperAdmin && selectedAuthorId) {
      payload.authorId = selectedAuthorId;
    }

    return payload;
  };

  const buildArticleOrForgePayload = () => {
    const cleanCover = coverImage.trim();
    const cleanSections = sections
      .filter((s) => s.heading.trim() || s.body.trim() || s.codeSnippet.trim())
      .map((s) => ({
        heading: s.heading.trim(),
        body: s.body.trim(),
        codeSnippet: s.codeSnippet,
        callout: s.callout.trim()
      }));

    const payload = {
      articleTitle: title.trim(),
      articleExcerpt: excerpt.trim(),
      category: category.trim(),
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status,
      coverImage: cleanCover,
      sections: cleanSections,
      contentType: contentMode === 'crash_course' ? 'crash_course' : 'article',
      studioType:
        contentMode === 'crash_course' ? studioType : 'template_binary'
    };

    if (contentMode === 'crash_course') {
      payload.courseBlueprint = {
        archetype: studioType,
        difficulty,
        estimatedDuration,
        targetOutcome: forgeTargetOutcome.trim(),
        prerequisites: prerequisites
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean),
        hero: {
          title: title.trim(),
          subtitle: excerpt.trim(),
          targetOutcome: forgeTargetOutcome.trim(),
          coverImage: cleanCover
        },
        phases: phases
          .filter((p) => p.title.trim() || p.description.trim())
          .map((p, idx) => ({
            timeframe: p.timeframe.trim() || `المرحلة ${idx + 1}`,
            title: p.title.trim(),
            subtitle: p.subtitle.trim(),
            description: p.description.trim(),
            deliverable: p.deliverable.trim(),
            pitfall: p.pitfall.trim(),
            tasks: (p.tasks || []).map((t) => t.trim()).filter(Boolean)
          })),
        copyPasteArsenal: copyPasteArsenal
          .filter((a) => a.title.trim() || a.code.trim())
          .map((a) => ({
            title: a.title.trim(),
            type: a.type,
            description: a.description.trim(),
            code: a.code
          }))
      };
    }

    if (isSuperAdmin && selectedAuthorId) {
      payload.authorId = selectedAuthorId;
    }

    return payload;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '', viewUrl: '' });

    if (!title.trim()) {
      setFeedback({ type: 'error', message: 'يرجى إدخال عنوان المحتوى أولاً.' });
      return;
    }

    setSaving(true);
    try {
      if (contentMode === 'deck') {
        const deckPayload = buildDeckPayload();
        const endpoint = editId
          ? `${API_URL}/content/decks/${editId}`
          : `${API_URL}/content/decks`;
        const method = editId ? 'PUT' : 'POST';

        const res = await fetch(endpoint, {
          method,
          headers: getHeaders(),
          body: JSON.stringify(deckPayload)
        });
        const data = await res.json();

        if (!data.success) {
          throw new Error(data.error || 'فشل حفظ الكورس التطبيقي.');
        }

        const savedId = data.data?._id || data.deckId || editId;
        setFeedback({
          type: 'success',
          message: editId
            ? 'تم تحديث الكورس التطبيقي وجميع وحداته بنجاح!'
            : 'تم نشر الكورس التطبيقي في أكاديمية XERIV Decks بنجاح!',
          viewUrl: `/decks/${savedId}`
        });
      } else {
        const articlePayload = buildArticleOrForgePayload();
        const endpoint = editId
          ? `${API_URL}/content/articles/${editId}`
          : `${API_URL}/content/articles`;
        const method = editId ? 'PUT' : 'POST';

        const res = await fetch(endpoint, {
          method,
          headers: getHeaders(),
          body: JSON.stringify(articlePayload)
        });
        const data = await res.json();

        if (!data.success) {
          throw new Error(data.error || 'فشل حفظ المحتوى.');
        }

        const savedId = data.data?._id || data.articleId || editId;
        const isForge = contentMode === 'crash_course';
        setFeedback({
          type: 'success',
          message: editId
            ? `تم تحديث ${isForge ? 'كراش كورس Forge' : 'المقال التقني'} بنجاح!`
            : `تم نشر ${isForge ? 'كراش كورس Forge' : 'المقال في Pulse'} بنجاح!`,
          viewUrl: isForge ? `/forge/${savedId}` : `/article/${savedId}`
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'حدث خطأ غير متوقع أثناء الحفظ.'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAiEnrichDeck = async () => {
    if (!editId || contentMode !== 'deck') return;
    setEnriching(true);
    setFeedback({ type: '', message: '', viewUrl: '' });
    try {
      const res = await fetch(`${API_URL}/content/decks/${editId}/enrich`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ force: true })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'فشل التوليد بالذكاء الاصطناعي.');
      if (data.data) {
        populateFromDeckDoc(data.data);
      }
      setFeedback({
        type: 'success',
        message: 'تم إعادة توليد وتعميق الشروحات الهندسية بالذكاء الاصطناعي بنجاح!'
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setEnriching(false);
    }
  };

  const openJsonModal = () => {
    const currentObj =
      contentMode === 'deck' ? buildDeckPayload() : buildArticleOrForgePayload();
    setJsonInput(JSON.stringify(currentObj, null, 2));
    setShowJsonModal(true);
  };

  const handleApplyJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      if (
        parsed.course ||
        parsed.contentType === 'deck' ||
        Array.isArray(parsed.modules) ||
        Array.isArray(parsed.slides)
      ) {
        const normalized = parsed.modules
          ? { ...parsed, course: { version: '2.0-course', modules: parsed.modules } }
          : parsed;
        populateFromDeckDoc(normalized);
      } else {
        populateFromArticleDoc(parsed);
      }
      setShowJsonModal(false);
      setFeedback({
        type: 'success',
        message: 'تم استيراد هيكل JSON إلى محرر الاستوديو بنجاح. راجعه ثم اضغط حفظ.'
      });
    } catch (err) {
      alert('صيغة JSON غير صالحة: ' + err.message);
    }
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(jsonInput);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const dashboardBackPath = isSuperAdmin ? '/super-admin' : '/admin';
  const previewCoverUrl = resolveMediaUrl(coverImage);

  const panelSurface = isLight
    ? 'bg-white border-slate-200/90 shadow-[0_10px_30px_rgba(15,23,42,0.04)]'
    : 'bg-[#0B1120] border-slate-800/90';

  const subSurface = isLight
    ? 'bg-slate-50/90 border-slate-200/90'
    : 'bg-[#060913] border-slate-800';

  const fieldInput = isLight
    ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600'
    : 'bg-[#060913] border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500';

  const nestedFieldInput = isLight
    ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600'
    : 'bg-[#0B1120] border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500';

  if (loadingInitial) {
    return (
      <div
        dir="rtl"
        className={`min-h-screen flex items-center justify-center font-['Readex_Pro',sans-serif] transition-colors ${
          isLight ? 'bg-[#F4F6FA] text-slate-700' : 'bg-[#060913] text-slate-200'
        }`}
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          <p className={`font-medium ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            جاري تحميل بيئة التحرير الهندسية...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className={`min-h-screen pb-24 font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F4F6FA] text-slate-800' : 'bg-[#060913] text-slate-100'
      }`}
    >
      {/* الشريط العلوي الثابت */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors ${
          isLight
            ? 'bg-white/95 border-slate-200/90 shadow-xs'
            : 'bg-[#080D1B]/95 border-slate-800/80'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to={dashboardBackPath}
              className={`p-2.5 rounded-xl border transition ${
                isLight
                  ? 'bg-slate-50 border-slate-200 hover:border-cyan-500 text-slate-700 hover:text-cyan-700'
                  : 'bg-slate-900 border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400'
              }`}
              title="العودة للوحة القيادة"
            >
              <ArrowRight className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${
                    isLight
                      ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                      : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                  }`}
                >
                  XERIV STUDIO v2.6
                </span>
                {editId && (
                  <span
                    className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${
                      isLight
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}
                  >
                    وضع التعديل المباشر
                  </span>
                )}
              </div>
              <h1
                className={`heading-xeriv font-['Alexandria',sans-serif] text-lg sm:text-xl font-black mt-1 ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {editId
                  ? 'تعديل وهندسة المحتوى المنشور'
                  : 'استوديو الإنتاج المعرفي والتطبيقي'}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openJsonModal}
              className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-2 transition cursor-pointer ${
                isLight
                  ? 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-700'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-300'
              }`}
            >
              <FileCode className={`w-4 h-4 ${isLight ? 'text-purple-600' : 'text-purple-400'}`} />
              <span>JSON استيراد / تصدير</span>
            </button>

            {editId && contentMode === 'deck' && (
              <button
                type="button"
                onClick={handleAiEnrichDeck}
                disabled={enriching}
                className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-2 transition disabled:opacity-50 cursor-pointer ${
                  isLight
                    ? 'bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-800'
                    : 'bg-purple-500/10 hover:bg-purple-500/20 border-purple-500/30 text-purple-300'
                }`}
              >
                <RefreshCw
                  className={`w-4 h-4 ${enriching ? 'animate-spin' : ''}`}
                />
                <span>
                  {enriching ? 'جاري التوليد...' : 'تعميق بالذكاء الاصطناعي'}
                </span>
              </button>
            )}

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`px-3.5 py-2 rounded-xl border text-sm font-semibold focus:outline-none ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-800 focus:border-cyan-600'
                  : 'bg-slate-900 border-slate-700/80 text-slate-200 focus:border-cyan-500'
              }`}
            >
              <option value="published">منشور مباشرة (Published)</option>
              <option value="draft">مسودة مخفية (Draft)</option>
            </select>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving || uploadingCover || uploadingSlides}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-l from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-['Alexandria',sans-serif] font-black text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>
                {saving
                  ? 'جاري الحفظ...'
                  : editId
                  ? 'حفظ التعديلات'
                  : 'نشر في المنصة'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* رسائل الحالة والنجاح */}
        {feedback.message && (
          <div
            className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
              feedback.type === 'error'
                ? isLight
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                : isLight
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            }`}
          >
            <div className="flex items-center gap-3">
              {feedback.type === 'error' ? (
                <AlertCircle className={`w-5 h-5 shrink-0 ${isLight ? 'text-rose-600' : 'text-rose-400'}`} />
              ) : (
                <CheckCircle2 className={`w-5 h-5 shrink-0 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
              )}
              <span className="font-bold text-sm">{feedback.message}</span>
            </div>
            {feedback.viewUrl && (
              <Link
                to={feedback.viewUrl}
                className="px-4 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs flex items-center gap-1.5 hover:bg-emerald-400 transition"
              >
                <span>معاينة الصفحة المنشورة</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        )}

        {/* محول المسارات الثلاثة */}
        {!editId && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => handleSwitchMode('article')}
              className={`p-5 rounded-2xl border text-right transition flex items-start gap-4 cursor-pointer ${
                contentMode === 'article'
                  ? isLight
                    ? 'bg-cyan-50/80 border-cyan-500 shadow-sm'
                    : 'bg-cyan-500/10 border-cyan-500 shadow-lg shadow-cyan-500/10'
                  : `${panelSurface} ${isLight ? 'hover:border-slate-300' : 'hover:border-slate-700'}`
              }`}
            >
              <div
                className={`p-3 rounded-xl ${
                  isLight ? 'bg-cyan-100 text-cyan-700' : 'bg-cyan-500/15 text-cyan-400'
                }`}
              >
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h3
                  className={`font-['Alexandria',sans-serif] font-black text-base ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  مقال تقني (XERIV Pulse)
                </h3>
                <p className={`text-xs mt-1 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  تحليلات هندسية معمقة، مقارنات معمارية، ومقتطفات برمجية موثقة.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchMode('crash_course')}
              className={`p-5 rounded-2xl border text-right transition flex items-start gap-4 cursor-pointer ${
                contentMode === 'crash_course'
                  ? isLight
                    ? 'bg-emerald-50/80 border-emerald-500 shadow-sm'
                    : 'bg-emerald-500/10 border-emerald-500 shadow-lg shadow-emerald-500/10'
                  : `${panelSurface} ${isLight ? 'hover:border-slate-300' : 'hover:border-slate-700'}`
              }`}
            >
              <div
                className={`p-3 rounded-xl ${
                  isLight ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-500/15 text-emerald-400'
                }`}
              >
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <h3
                  className={`font-['Alexandria',sans-serif] font-black text-base ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  كراش كورس (XERIV Forge)
                </h3>
                <p className={`text-xs mt-1 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  مخططات بناء SaaS وخرائط تنفيذ مرحلية مع ترسانة أكواد جاهزة للنسخ.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchMode('deck')}
              className={`p-5 rounded-2xl border text-right transition flex items-start gap-4 cursor-pointer ${
                contentMode === 'deck'
                  ? isLight
                    ? 'bg-purple-50/80 border-purple-500 shadow-sm'
                    : 'bg-purple-500/10 border-purple-500 shadow-lg shadow-purple-500/10'
                  : `${panelSurface} ${isLight ? 'hover:border-slate-300' : 'hover:border-slate-700'}`
              }`}
            >
              <div
                className={`p-3 rounded-xl ${
                  isLight ? 'bg-purple-100 text-purple-700' : 'bg-purple-500/15 text-purple-400'
                }`}
              >
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h3
                  className={`font-['Alexandria',sans-serif] font-black text-base ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  كورس تطبيقي متدرج (Decks)
                </h3>
                <p className={`text-xs mt-1 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  وحدات تعليمية من الصفر للاحتراف، خطوات عملية، وأصول قابلة للتحميل.
                </p>
              </div>
            </button>
          </div>
        )}

        {/* البطاقة الأساسية: الهوية والبيانات الوصفية + صورة الغلاف */}
        <section className={`border rounded-3xl p-6 sm:p-8 space-y-6 ${panelSurface}`}>
          <div
            className={`flex items-center justify-between border-b pb-4 ${
              isLight ? 'border-slate-200' : 'border-slate-800/80'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className={`w-5 h-5 ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`} />
              <h2
                className={`font-['Alexandria',sans-serif] text-lg font-black ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                الهوية الأساسية والبيانات التعريفية
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500">
              TYPE: {contentMode.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="lg:col-span-2">
              <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                العنوان الرئيسي *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  contentMode === 'deck'
                    ? 'مثال: الدليل الهندسي الشامل لبناء وكيل ذكاء اصطناعي مستقل من الصفر'
                    : contentMode === 'crash_course'
                    ? 'مثال: خارطة بناء وإطلاق منصة SaaS متكاملة خلال 14 يوماً'
                    : 'مثال: هندسة الموجهات المتعددة (Model Routing) في أنظمة الذكاء الاصطناعي الهجينة'
                }
                className={`w-full px-4 py-3.5 rounded-xl border font-bold focus:outline-none ${fieldInput}`}
              />
            </div>

            <div className="lg:col-span-2">
              <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                الملخص التنفيذي / الوصف التمهيدي
              </label>
              <textarea
                rows={3}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="وصف مركز يوضح القيمة الهندسية والنتيجة العملية التي سيحصل عليها القارئ أو المتدرب..."
                className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none ${fieldInput}`}
              />
            </div>

            {/* قسم رفع صورة الغلاف */}
            <div className={`lg:col-span-2 p-5 rounded-2xl border space-y-4 ${subSurface}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  className={`flex items-center gap-2 text-xs font-black ${
                    isLight ? 'text-cyan-800' : 'text-cyan-300'
                  }`}
                >
                  <ImageIcon className={`w-4 h-4 ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`} />
                  <span>
                    صورة الغلاف الرئيسية ({contentMode === 'deck'
                      ? 'غلاف الكورس / الدليل'
                      : contentMode === 'crash_course'
                      ? 'غلاف كراش كورس Forge'
                      : 'غلاف المقال في Pulse'})
                  </span>
                </label>
                {coverImage && (
                  <button
                    type="button"
                    onClick={() => setCoverImage('')}
                    className={`text-xs font-bold flex items-center gap-1 cursor-pointer ${
                      isLight ? 'text-rose-600 hover:text-rose-700' : 'text-rose-400 hover:text-rose-300'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>إزالة الغلاف</span>
                  </button>
                )}
              </div>

              <input
                ref={coverFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleCoverFileChange}
                className="hidden"
              />

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-5">
                  {previewCoverUrl ? (
                    <div
                      className={`relative group aspect-video rounded-2xl overflow-hidden border ${
                        isLight ? 'border-slate-300 bg-slate-100' : 'border-slate-700 bg-slate-950'
                      }`}
                    >
                      <img
                        src={previewCoverUrl}
                        alt="Cover Preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => coverFileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-black cursor-pointer"
                        >
                          تغيير الصورة
                        </button>
                        <button
                          type="button"
                          onClick={() => setCoverImage('')}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-black cursor-pointer"
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => coverFileInputRef.current?.click()}
                      className={`aspect-video rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition p-4 text-center ${
                        isLight
                          ? 'border-slate-300 hover:border-cyan-500 bg-white'
                          : 'border-slate-800 hover:border-cyan-500/50 bg-[#0B1120]/60'
                      }`}
                    >
                      {uploadingCover ? (
                        <>
                          <Loader2 className={`w-7 h-7 animate-spin ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`} />
                          <span className={`text-xs font-bold ${isLight ? 'text-cyan-700' : 'text-cyan-300'}`}>
                            جاري رفع صورة الغلاف...
                          </span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-7 h-7 text-slate-400" />
                          <span className={`text-xs font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                            اضغط لرفع صورة غلاف من جهازك
                          </span>
                          <span className="text-[11px] text-slate-500">
                            PNG, JPG, WEBP (حتى 15MB)
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <div className="md:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={uploadingCover}
                      onClick={() => coverFileInputRef.current?.click()}
                      className={`px-4 py-2.5 rounded-xl border text-xs font-black flex items-center gap-2 transition disabled:opacity-50 cursor-pointer ${
                        isLight
                          ? 'bg-cyan-50 hover:bg-cyan-100 border-cyan-200 text-cyan-800'
                          : 'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-500/35 text-cyan-300'
                      }`}
                    >
                      {uploadingCover ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>
                        {uploadingCover
                          ? 'جاري الرفع...'
                          : 'رفع صورة غلاف من الجهاز'}
                      </span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Link2 className="w-3 h-3" />
                      <span>أو ألصق رابط صورة غلاف مباشر (URL):</span>
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        dir="ltr"
                        value={coverUrlInput}
                        onChange={(e) => setCoverUrlInput(e.target.value)}
                        placeholder="https://example.com/cover.webp"
                        className={`flex-1 px-3.5 py-2 rounded-xl border text-xs focus:outline-none ${nestedFieldInput}`}
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoverUrl}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                          isLight
                            ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                            : 'bg-slate-800 hover:bg-slate-700 text-white'
                        }`}
                      >
                        تعيين الرابط
                      </button>
                    </div>
                  </div>

                  {coverImage && (
                    <p
                      dir="ltr"
                      className={`text-[11px] font-mono truncate px-3 py-1.5 rounded-lg border ${
                        isLight
                          ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                          : 'text-emerald-400/90 bg-slate-950 border-slate-800/80'
                      }`}
                    >
                      {coverImage}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                التصنيف (Category)
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none ${fieldInput}`}
              />
            </div>

            <div>
              <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                الوسوم (Tags — مفصولة بفاصلة)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="AI Agents, Node.js, Architecture, Automation"
                className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none ${fieldInput}`}
              />
            </div>

            {/* إسناد المؤلف للسوبر أدمن */}
            {isSuperAdmin && (
              <div
                className={`lg:col-span-2 p-4 rounded-2xl border ${
                  isLight
                    ? 'bg-amber-50/70 border-amber-200'
                    : 'bg-amber-500/5 border-amber-500/20'
                }`}
              >
                <label
                  className={`flex items-center gap-2 text-xs font-bold mb-2 ${
                    isLight ? 'text-amber-800' : 'text-amber-300'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>إسناد الملكية والتأليف (صلاحية السوبر أدمن السيادية)</span>
                </label>
                <select
                  value={selectedAuthorId}
                  onChange={(e) => setSelectedAuthorId(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none ${fieldInput}`}
                >
                  <option value="autofactory">
                    XERIV AutoFactory (مصنع الأتمتة الذكي)
                  </option>
                  {authorsList.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.fullName} ({u.email}) — [{u.role}]
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </section>

        {/* القسم الخاص بـ: كراش كورس تطبيقي (XERIV Forge) */}
        {contentMode === 'crash_course' && (
          <section
            className={`border rounded-3xl p-6 sm:p-8 space-y-8 ${panelSurface} ${
              isLight ? 'border-emerald-300' : 'border-emerald-500/30'
            }`}
          >
            <div
              className={`flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Compass className={`w-5 h-5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                <h2
                  className={`font-['Alexandria',sans-serif] text-lg font-black ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  هندسة مخطط الكراش كورس (Forge Blueprint)
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStudioType('business_saas')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    studioType === 'business_saas'
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : isLight
                      ? 'bg-slate-100 text-slate-600 border-slate-200'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  بناء نظام SaaS متكامل
                </button>
                <button
                  type="button"
                  onClick={() => setStudioType('roadmap_steps')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    studioType === 'roadmap_steps'
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : isLight
                      ? 'bg-slate-100 text-slate-600 border-slate-200'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  خارطة تنفيذ مرحلية
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                  مستوى الكورس
                </label>
                <input
                  type="text"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${fieldInput}`}
                />
              </div>
              <div>
                <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                  المدة المقدرة للإنجاز
                </label>
                <input
                  type="text"
                  value={estimatedDuration}
                  onChange={(e) => setEstimatedDuration(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${fieldInput}`}
                />
              </div>
              <div>
                <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                  المتطلبات المسبقة (مفصولة بفاصلة)
                </label>
                <input
                  type="text"
                  value={prerequisites}
                  onChange={(e) => setPrerequisites(e.target.value)}
                  placeholder="Node.js, حساب OpenRouter, أساسيات REST API"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${fieldInput}`}
                />
              </div>
              <div className="md:col-span-3">
                <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                  المخرج النهائي الملموس (Target Deliverable)
                </label>
                <input
                  type="text"
                  value={forgeTargetOutcome}
                  onChange={(e) => setForgeTargetOutcome(e.target.value)}
                  placeholder="امتلاك نظام إنتاجي يعمل بكامل طاقته وقابل للتوسع والبيع..."
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${fieldInput}`}
                />
              </div>
            </div>

            {/* مراحل التنفيذ (Phases) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3
                  className={`font-['Alexandria',sans-serif] font-black text-base ${
                    isLight ? 'text-emerald-800' : 'text-emerald-300'
                  }`}
                >
                  مراحل التنفيذ العملي ({phases.length})
                </h3>
                <button
                  type="button"
                  onClick={addPhase}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    isLight
                      ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                      : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة مرحلة جديدة</span>
                </button>
              </div>

              {phases.map((phase, pIdx) => (
                <div
                  key={pIdx}
                  className={`p-5 rounded-2xl border space-y-4 ${subSurface}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-3 py-1 rounded-lg text-xs font-black ${
                        isLight
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-emerald-500/10 text-emerald-400'
                      }`}
                    >
                      المرحلة #{pIdx + 1}
                    </span>
                    {phases.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePhase(pIdx)}
                        className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                        الإطار الزمني / الترقيم
                      </label>
                      <input
                        type="text"
                        value={phase.timeframe}
                        onChange={(e) =>
                          updatePhase(pIdx, 'timeframe', e.target.value)
                        }
                        placeholder="اليوم 1 - 2"
                        className={`w-full px-3.5 py-2 rounded-xl border text-sm ${nestedFieldInput}`}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                        عنوان المرحلة
                      </label>
                      <input
                        type="text"
                        value={phase.title}
                        onChange={(e) =>
                          updatePhase(pIdx, 'title', e.target.value)
                        }
                        placeholder="تأسيس البنية التحتية وقاعدة البيانات"
                        className={`w-full px-3.5 py-2 rounded-xl border text-sm font-bold ${nestedFieldInput}`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      الشرح الهندسي للمرحلة
                    </label>
                    <textarea
                      rows={2}
                      value={phase.description}
                      onChange={(e) =>
                        updatePhase(pIdx, 'description', e.target.value)
                      }
                      className={`w-full px-3.5 py-2 rounded-xl border text-sm ${nestedFieldInput}`}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                        المخرج القابل للتسليم في نهاية المرحلة
                      </label>
                      <input
                        type="text"
                        value={phase.deliverable}
                        onChange={(e) =>
                          updatePhase(pIdx, 'deliverable', e.target.value)
                        }
                        className={`w-full px-3.5 py-2 rounded-xl border text-sm ${
                          isLight
                            ? 'bg-white border-emerald-300 text-emerald-800'
                            : 'bg-[#0B1120] border-slate-800 text-emerald-300'
                        }`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                        تحذير هندسي (Pitfall لتجنبه)
                      </label>
                      <input
                        type="text"
                        value={phase.pitfall}
                        onChange={(e) =>
                          updatePhase(pIdx, 'pitfall', e.target.value)
                        }
                        className={`w-full px-3.5 py-2 rounded-xl border text-sm ${
                          isLight
                            ? 'bg-white border-amber-300 text-amber-800'
                            : 'bg-[#0B1120] border-slate-800 text-amber-300'
                        }`}
                      />
                    </div>
                  </div>

                  {/* مهام المرحلة */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                        قائمة المهام التطبيقية
                      </span>
                      <button
                        type="button"
                        onClick={() => addPhaseTask(pIdx)}
                        className={`text-xs hover:underline flex items-center gap-1 cursor-pointer ${
                          isLight ? 'text-cyan-700' : 'text-cyan-400'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>إضافة مهمة</span>
                      </button>
                    </div>
                    {phase.tasks.map((task, tIdx) => (
                      <div key={tIdx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={task}
                          onChange={(e) =>
                            updatePhaseTask(
                              pIdx,
                              tIdx,
                              e.target.value
                            )
                          }
                          placeholder={`المهمة ${tIdx + 1}...`}
                          className={`flex-1 px-3.5 py-2 rounded-xl border text-xs ${nestedFieldInput}`}
                        />
                        {phase.tasks.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removePhaseTask(pIdx, tIdx)
                            }
                            className="p-2 text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* ترسانة الأكواد والقوالب الجاهزة */}
            <div
              className={`space-y-4 pt-4 border-t ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3
                  className={`font-['Alexandria',sans-serif] font-black text-base flex items-center gap-2 ${
                    isLight ? 'text-cyan-800' : 'text-cyan-300'
                  }`}
                >
                  <Terminal className="w-4 h-4" />
                  <span>
                    ترسانة الأكواد والقوالب الجاهزة للنسخ ({copyPasteArsenal.length})
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={addArsenalItem}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    isLight
                      ? 'bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border-cyan-200'
                      : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border-cyan-500/30'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة قالب / كود</span>
                </button>
              </div>

              {copyPasteArsenal.map((item, aIdx) => (
                <div
                  key={aIdx}
                  className={`p-5 rounded-2xl border space-y-3 ${subSurface}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        updateArsenalItem(aIdx, 'title', e.target.value)
                      }
                      placeholder="عنوان القالب أو الملف (مثال: System Prompt للمحلل المالي)"
                      className={`flex-1 px-3.5 py-2 rounded-xl border text-sm font-bold ${nestedFieldInput}`}
                    />
                    <select
                      value={item.type}
                      onChange={(e) =>
                        updateArsenalItem(aIdx, 'type', e.target.value)
                      }
                      className={`px-3 py-2 rounded-xl border text-xs ${nestedFieldInput}`}
                    >
                      <option value="code">Code / Script</option>
                      <option value="prompt">AI Prompt</option>
                      <option value="config">JSON / Config</option>
                      <option value="checklist">Checklist</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removeArsenalItem(aIdx)}
                      className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={5}
                    dir="ltr"
                    value={item.code}
                    onChange={(e) =>
                      updateArsenalItem(aIdx, 'code', e.target.value)
                    }
                    placeholder="// الصق الكود أو البرومبت الجاهز هنا..."
                    className={`w-full px-4 py-3 rounded-xl border text-xs font-mono text-emerald-300 focus:outline-none focus:border-cyan-500 ${
                      isLight ? 'bg-[#0B1120] border-slate-300' : 'bg-[#04070F] border-slate-800'
                    }`}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* القسم الخاص بـ: الكورس التطبيقي المتدرج (XERIV Decks) */}
        {contentMode === 'deck' && (
          <section
            className={`border rounded-3xl p-6 sm:p-8 space-y-8 ${panelSurface} ${
              isLight ? 'border-purple-300' : 'border-purple-500/30'
            }`}
          >
            <div
              className={`flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Layers className={`w-5 h-5 ${isLight ? 'text-purple-600' : 'text-purple-400'}`} />
                <h2
                  className={`font-['Alexandria',sans-serif] text-lg font-black ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  بناء منهج الكورس التطبيقي المتدرج (Zero-to-Hero Modules)
                </h2>
              </div>
              <span
                className={`px-3 py-1 rounded-full border text-xs font-bold ${
                  isLight
                    ? 'bg-purple-50 text-purple-800 border-purple-200'
                    : 'bg-purple-500/10 text-purple-300 border-purple-500/20'
                }`}
              >
                إجمالي الوحدات: {modules.length}
              </span>
            </div>

            {/* إعدادات الكورس التطبيقي */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                  الكلمة المفتاحية (Trigger Keyword)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={triggerKeyword}
                  onChange={(e) => setTriggerKeyword(e.target.value)}
                  placeholder="AGENT-OS"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm font-mono ${
                    isLight
                      ? 'bg-white border-slate-300 text-purple-700'
                      : 'bg-[#060913] border-slate-800 text-purple-300'
                  }`}
                />
              </div>
              <div>
                <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                  نمط المسار التعليمي
                </label>
                <select
                  value={courseMode}
                  onChange={(e) => setCourseMode(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm ${fieldInput}`}
                >
                  <option value="build_track">
                    مسار بناء عملي (Build Track)
                  </option>
                  <option value="audit_playbook">
                    دليل تشخيص وتدقيق (Audit Playbook)
                  </option>
                  <option value="growth_engine">
                    منظومة نمو وأتمتة (Growth Engine)
                  </option>
                </select>
              </div>
              <div>
                <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                  الاستراتيجية التعليمية
                </label>
                <select
                  value={strategyType}
                  onChange={(e) => setStrategyType(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm ${fieldInput}`}
                >
                  <option value="zero_to_hero">
                    من الصفر إلى الاحتراف (Zero to Hero)
                  </option>
                  <option value="blueprint_system">
                    مخطط هندسي متكامل (Blueprint System)
                  </option>
                  <option value="custom">مسار مخصص (Custom)</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                  النتيجة النهائية للمتدرب (Target Outcome)
                </label>
                <input
                  type="text"
                  value={deckTargetOutcome}
                  onChange={(e) => setDeckTargetOutcome(e.target.value)}
                  placeholder="ماذا سيمتلك المتدرب أو ينجز بنهاية الوحدة الأخيرة؟"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm ${fieldInput}`}
                />
              </div>
            </div>

            {/* الوحدات التعليمية المتدرجة */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3
                  className={`font-['Alexandria',sans-serif] font-black text-base ${
                    isLight ? 'text-purple-800' : 'text-purple-300'
                  }`}
                >
                  وحدات الكورس التطبيقي
                </h3>
                <button
                  type="button"
                  onClick={addModule}
                  className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    isLight
                      ? 'bg-purple-50 hover:bg-purple-100 text-purple-800 border-purple-200'
                      : 'bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border-purple-500/30'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة وحدة جديدة</span>
                </button>
              </div>

              {modules.map((mod, mIdx) => {
                const isExpanded = Boolean(expandedModules[mIdx]);
                return (
                  <div
                    key={mIdx}
                    className={`rounded-2xl border overflow-hidden ${subSurface}`}
                  >
                    <div
                      onClick={() => toggleModuleExpand(mIdx)}
                      className={`p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer transition ${
                        isLight
                          ? 'bg-slate-100/80 hover:bg-slate-200/60'
                          : 'bg-slate-900/50 hover:bg-slate-900/80'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-8 h-8 rounded-xl border font-black text-xs flex items-center justify-center ${
                            isLight
                              ? 'bg-purple-100 text-purple-800 border-purple-300'
                              : 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                          }`}
                        >
                          {mIdx + 1}
                        </span>
                        <div>
                          <h4
                            className={`font-['Alexandria',sans-serif] font-bold text-sm sm:text-base ${
                              isLight ? 'text-slate-900' : 'text-white'
                            }`}
                          >
                            {mod.title || `الوحدة التعليمية #${mIdx + 1}`}
                          </h4>
                          {mod.goal && (
                            <p className={`text-xs line-clamp-1 mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                              {mod.goal}
                            </p>
                          )}
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {modules.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeModule(mIdx)}
                            className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                            title="حذف الوحدة"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleModuleExpand(mIdx)}
                          className={`p-2 cursor-pointer ${
                            isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5" />
                          ) : (
                            <ChevronDown className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div
                        className={`p-5 sm:p-6 space-y-5 border-t ${
                          isLight ? 'border-slate-200 bg-white' : 'border-slate-800/80'
                        }`}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="md:col-span-2">
                            <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                              عنوان الوحدة *
                            </label>
                            <input
                              type="text"
                              value={mod.title}
                              onChange={(e) =>
                                updateModuleField(
                                  mIdx,
                                  'title',
                                  e.target.value
                                )
                              }
                              placeholder="مثال: بناء نواة التوجيه الذكي (Model Router) ومعالجة الأخطاء"
                              className={`w-full px-4 py-2.5 rounded-xl border text-sm font-bold ${nestedFieldInput}`}
                            />
                          </div>

                          <div>
                            <label className={`flex items-center gap-1.5 text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                              <Target className={`w-3.5 h-3.5 ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`} />
                              <span>هدف الوحدة (Goal)</span>
                            </label>
                            <input
                              type="text"
                              value={mod.goal}
                              onChange={(e) =>
                                updateModuleField(
                                  mIdx,
                                  'goal',
                                  e.target.value
                                )
                              }
                              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${nestedFieldInput}`}
                            />
                          </div>

                          <div>
                            <label className={`flex items-center gap-1.5 text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                              <CheckCircle2 className={`w-3.5 h-3.5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                              <span>المخرج العملي للوحدة</span>
                            </label>
                            <input
                              type="text"
                              value={mod.deliverableSummary}
                              onChange={(e) =>
                                updateModuleField(
                                  mIdx,
                                  'deliverableSummary',
                                  e.target.value
                                )
                              }
                              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${
                                isLight
                                  ? 'bg-white border-emerald-300 text-emerald-800'
                                  : 'bg-[#0B1120] border-slate-800 text-emerald-300'
                              }`}
                            />
                          </div>
                        </div>

                        {/* مفهوم Zero-to-Hero */}
                        <div
                          className={`p-4 rounded-2xl border space-y-3 ${
                            isLight
                              ? 'bg-cyan-50/60 border-cyan-200'
                              : 'bg-cyan-500/5 border-cyan-500/20'
                          }`}
                        >
                          <h5
                            className={`text-xs font-black flex items-center gap-1.5 ${
                              isLight ? 'text-cyan-800' : 'text-cyan-300'
                            }`}
                          >
                            <Lightbulb className="w-4 h-4" />
                            <span>
                              الشرح التأسيسي من الصفر (Zero-to-Hero Concept)
                            </span>
                          </h5>
                          <textarea
                            rows={3}
                            value={
                              mod.zeroToHeroConcept
                                ?.simpleExplanation || ''
                            }
                            onChange={(e) =>
                              updateModuleNested(
                                mIdx,
                                'zeroToHeroConcept',
                                'simpleExplanation',
                                e.target.value
                              )
                            }
                            placeholder="اشرح المفهوم بوضوح هندسي دون افتراض خبرة مسبقة..."
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${fieldInput}`}
                          />
                          <input
                            type="text"
                            value={
                              mod.zeroToHeroConcept
                                ?.realWorldAnalogy || ''
                            }
                            onChange={(e) =>
                              updateModuleNested(
                                mIdx,
                                'zeroToHeroConcept',
                                'realWorldAnalogy',
                                e.target.value
                              )
                            }
                            placeholder="تشبيه واقعي عملي لتقريب الفكرة (Real-World Analogy)..."
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${fieldInput}`}
                          />
                        </div>

                        {/* خطوات التنفيذ العملي */}
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-xs font-black flex items-center gap-1.5 ${
                                isLight ? 'text-slate-800' : 'text-slate-300'
                              }`}
                            >
                              <Wrench className={`w-3.5 h-3.5 ${isLight ? 'text-purple-600' : 'text-purple-400'}`} />
                              <span>
                                خطوات التنفيذ العملي (Step-by-Step)
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => addModuleStep(mIdx)}
                              className={`text-xs hover:underline flex items-center gap-1 cursor-pointer ${
                                isLight ? 'text-purple-700' : 'text-purple-300'
                              }`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>إضافة خطوة</span>
                            </button>
                          </div>

                          {mod.stepByStepExecution.map((step, sIdx) => (
                            <div
                              key={sIdx}
                              className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                            >
                              <input
                                type="text"
                                value={step.title}
                                onChange={(e) =>
                                  updateModuleStep(
                                    mIdx,
                                    sIdx,
                                    'title',
                                    e.target.value
                                  )
                                }
                                placeholder="عنوان الخطوة"
                                className={`sm:col-span-4 px-3 py-2 rounded-xl border text-xs font-bold ${
                                  isLight
                                    ? 'bg-purple-50/50 border-purple-200 text-purple-800'
                                    : 'bg-[#0B1120] border-slate-800 text-purple-300'
                                }`}
                              />
                              <input
                                type="text"
                                value={step.instruction}
                                onChange={(e) =>
                                  updateModuleStep(
                                    mIdx,
                                    sIdx,
                                    'instruction',
                                    e.target.value
                                  )
                                }
                                placeholder="التعليمات التنفيذية الدقيقة..."
                                className={`sm:col-span-7 px-3 py-2 rounded-xl border text-xs ${nestedFieldInput}`}
                              />
                              <div className="sm:col-span-1 flex justify-end">
                                {mod.stepByStepExecution.length >
                                  1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeModuleStep(
                                        mIdx,
                                        sIdx
                                      )
                                    }
                                    className="p-2 text-slate-400 hover:text-rose-500 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* الأصل العملي الجاهز للنسخ */}
                        <div
                          className={`p-4 rounded-2xl border space-y-3 ${
                            isLight
                              ? 'bg-emerald-50/60 border-emerald-200'
                              : 'bg-emerald-500/5 border-emerald-500/20'
                          }`}
                        >
                          <h5
                            className={`text-xs font-black flex items-center gap-1.5 ${
                              isLight ? 'text-emerald-800' : 'text-emerald-300'
                            }`}
                          >
                            <Code className="w-4 h-4" />
                            <span>
                              الأصل العملي / القالب الجاهز (Practical Asset)
                            </span>
                          </h5>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={mod.practicalAsset?.title || ''}
                              onChange={(e) =>
                                updateModuleNested(
                                  mIdx,
                                  'practicalAsset',
                                  'title',
                                  e.target.value
                                )
                              }
                              placeholder="عنوان القالب أو الكود"
                              className={`px-3.5 py-2 rounded-xl border text-xs ${fieldInput}`}
                            />
                            <input
                              type="text"
                              dir="ltr"
                              value={
                                mod.practicalAsset?.filename || ''
                              }
                              onChange={(e) =>
                                updateModuleNested(
                                  mIdx,
                                  'practicalAsset',
                                  'filename',
                                  e.target.value
                                )
                              }
                              placeholder="agent-config.json"
                              className={`px-3.5 py-2 rounded-xl border text-xs font-mono ${
                                isLight
                                  ? 'bg-white border-slate-300 text-emerald-700'
                                  : 'bg-[#060913] border-slate-800 text-emerald-300'
                              }`}
                            />
                          </div>
                          <textarea
                            rows={4}
                            dir="ltr"
                            value={mod.practicalAsset?.content || ''}
                            onChange={(e) =>
                              updateModuleNested(
                                mIdx,
                                'practicalAsset',
                                'content',
                                e.target.value
                              )
                            }
                            placeholder="// الصق الكود أو القالب أو البرومبت الجاهز للتطبيق..."
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono text-emerald-300 ${
                              isLight ? 'bg-[#0B1120] border-slate-300' : 'bg-[#04070F] border-slate-800'
                            }`}
                          />
                        </div>

                        {/* الخطأ الشائع والحل الاحترافي */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${isLight ? 'text-rose-700' : 'text-rose-300'}`}>
                              الخطأ الشائع (Common Pitfall)
                            </label>
                            <input
                              type="text"
                              value={
                                mod.masteryPitfall?.commonMistake ||
                                ''
                              }
                              onChange={(e) =>
                                updateModuleNested(
                                  mIdx,
                                  'masteryPitfall',
                                  'commonMistake',
                                  e.target.value
                                )
                              }
                              className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                                isLight
                                  ? 'bg-rose-50/40 border-rose-200 text-slate-900'
                                  : 'bg-[#0B1120] border-rose-500/20 text-slate-200'
                              }`}
                            />
                          </div>
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${isLight ? 'text-emerald-700' : 'text-emerald-300'}`}>
                              الحل الهندسي الاحترافي (Pro Solution)
                            </label>
                            <input
                              type="text"
                              value={
                                mod.masteryPitfall?.proSolution ||
                                ''
                              }
                              onChange={(e) =>
                                updateModuleNested(
                                  mIdx,
                                  'masteryPitfall',
                                  'proSolution',
                                  e.target.value
                                )
                              }
                              className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                                isLight
                                  ? 'bg-emerald-50/40 border-emerald-200 text-slate-900'
                                  : 'bg-[#0B1120] border-emerald-500/20 text-slate-200'
                              }`}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* الشرائح البصرية المرافقة */}
            <div
              className={`pt-4 border-t space-y-4 ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label
                  className={`flex items-center gap-2 text-xs font-black ${
                    isLight ? 'text-purple-800' : 'text-purple-300'
                  }`}
                >
                  <ImageIcon className={`w-4 h-4 ${isLight ? 'text-purple-600' : 'text-purple-400'}`} />
                  <span>
                    الشرائح البصرية المرافقة ({deckImages.length} شريحة)
                  </span>
                </label>

                <input
                  ref={slidesFileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleSlideFilesChange}
                  className="hidden"
                />

                <button
                  type="button"
                  disabled={uploadingSlides}
                  onClick={() => slidesFileInputRef.current?.click()}
                  className="px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 text-xs font-black flex items-center gap-2 transition disabled:opacity-50 cursor-pointer"
                >
                  {uploadingSlides ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  <span>
                    {uploadingSlides
                      ? 'جاري رفع الشرائح...'
                      : 'رفع صور الشرائح من الجهاز (متعدد)'}
                  </span>
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="url"
                  dir="ltr"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="أو أضف رابط شريحة مباشر: https://..."
                  className={`flex-1 px-4 py-2.5 rounded-xl border text-xs ${fieldInput}`}
                />
                <button
                  type="button"
                  onClick={addDeckImage}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                    isLight
                      ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                      : 'bg-slate-800 hover:bg-slate-700 text-white'
                  }`}
                >
                  إضافة رابط
                </button>
              </div>

              {deckImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3.5 pt-2">
                  {deckImages.map((imgUrl, iIdx) => {
                    const isCover = coverImage === imgUrl;
                    return (
                      <div
                        key={iIdx}
                        className={`relative group aspect-[4/5] rounded-2xl overflow-hidden border ${
                          isCover
                            ? 'border-amber-400 ring-2 ring-amber-400/30'
                            : isLight
                            ? 'border-slate-300 bg-slate-100'
                            : 'border-slate-700 bg-slate-950'
                        }`}
                      >
                        <img
                          src={resolveMediaUrl(imgUrl)}
                          alt={`slide-${iIdx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-slate-950/85 text-[10px] font-mono font-bold text-slate-200">
                          #{iIdx + 1}
                        </span>
                        {isCover && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-black">
                            الغلاف
                          </span>
                        )}

                        <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent opacity-0 group-hover:opacity-100 transition flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() => setCoverImage(imgUrl)}
                            className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 text-[10px] font-black flex items-center gap-1 transition cursor-pointer"
                            title="تعيين كغلاف رئيسي"
                          >
                            <Star className="w-3 h-3" />
                            <span>غلاف</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeDeckImage(iIdx)}
                            className="p-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-500 transition cursor-pointer"
                            title="حذف الشريحة"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* الأقسام التحريرية (تظهر للمقالات وكراش كورسات Forge) */}
        {contentMode !== 'deck' && (
          <section className={`border rounded-3xl p-6 sm:p-8 space-y-6 ${panelSurface}`}>
            <div
              className={`flex items-center justify-between border-b pb-4 ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <BookOpen className={`w-5 h-5 ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`} />
                <h2
                  className={`font-['Alexandria',sans-serif] text-lg font-black ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {contentMode === 'crash_course'
                    ? 'الأقسام المرجعية والشرح المعمق (اختياري)'
                    : 'أقسام ومحتوى المقال الهندسي'}
                </h2>
              </div>
              <button
                type="button"
                onClick={addSection}
                className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  isLight
                    ? 'bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border-cyan-200'
                    : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border-cyan-500/30'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>إضافة قسم جديد</span>
              </button>
            </div>

            {sections.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                لا توجد أقسام نصية إضافية حالياً. يمكنك الاكتفاء بمراحل الكراش كورس
                أعلاه أو إضافة قسم مرجعي.
              </p>
            ) : (
              <div className="space-y-6">
                {sections.map((sec, idx) => (
                  <div
                    key={idx}
                    className={`p-5 rounded-2xl border space-y-4 ${subSurface}`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`px-3 py-1 rounded-lg text-xs font-black ${
                          isLight
                            ? 'bg-cyan-100 text-cyan-800'
                            : 'bg-cyan-500/10 text-cyan-400'
                        }`}
                      >
                        القسم #{idx + 1}
                      </span>
                      {(contentMode === 'crash_course' ||
                        sections.length > 1) && (
                        <button
                          type="button"
                          onClick={() => removeSection(idx)}
                          className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div>
                      <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                        عنوان القسم
                      </label>
                      <input
                        type="text"
                        value={sec.heading}
                        onChange={(e) =>
                          updateSection(idx, 'heading', e.target.value)
                        }
                        placeholder="مثال: البنية المعمارية لطبقة المعالجة"
                        className={`w-full px-4 py-2.5 rounded-xl border text-sm font-bold ${nestedFieldInput}`}
                      />
                    </div>

                    <div>
                      <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                        المحتوى التفصيلي
                      </label>
                      <textarea
                        rows={5}
                        value={sec.body}
                        onChange={(e) =>
                          updateSection(idx, 'body', e.target.value)
                        }
                        placeholder="اكتب التحليل الهندسي والشرح العملي هنا..."
                        className={`w-full px-4 py-3 rounded-xl border text-sm leading-relaxed ${nestedFieldInput}`}
                      />
                    </div>

                    <div>
                      <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                        مقتطف برمجي (Code Snippet — اختياري)
                      </label>
                      <textarea
                        rows={4}
                        dir="ltr"
                        value={sec.codeSnippet}
                        onChange={(e) =>
                          updateSection(
                            idx,
                            'codeSnippet',
                            e.target.value
                          )
                        }
                        placeholder="// Optional code block..."
                        className={`w-full px-4 py-3 rounded-xl border text-xs font-mono text-cyan-300 ${
                          isLight ? 'bg-[#0B1120] border-slate-300' : 'bg-[#04070F] border-slate-800'
                        }`}
                      />
                    </div>

                    <div>
                      <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                        خلاصة هندسية بارزة (Callout — اختياري)
                      </label>
                      <input
                        type="text"
                        value={sec.callout}
                        onChange={(e) =>
                          updateSection(idx, 'callout', e.target.value)
                        }
                        placeholder="قاعدة ذهبية أو تنبيه معماري مهم..."
                        className={`w-full px-4 py-2.5 rounded-xl border text-xs ${
                          isLight
                            ? 'bg-amber-50/60 border-amber-300 text-amber-900'
                            : 'bg-[#0B1120] border-slate-800 text-amber-300'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* نافذة استيراد / تصدير JSON */}
      {showJsonModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`border rounded-3xl max-w-3xl w-full p-6 space-y-4 shadow-2xl ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0B1120] border-slate-700'
            }`}
          >
            <div
              className={`flex items-center justify-between border-b pb-3 ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <h3
                className={`font-['Alexandria',sans-serif] font-black text-base flex items-center gap-2 ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                <FileCode className={`w-5 h-5 ${isLight ? 'text-purple-600' : 'text-purple-400'}`} />
                <span>استيراد أو تصدير هيكل JSON (AutoFactory Bridge)</span>
              </h3>
              <button
                type="button"
                onClick={handleCopyJson}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                }`}
              >
                {copiedJson ? (
                  <>
                    <Check className={`w-3.5 h-3.5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                    <span className={isLight ? 'text-emerald-700' : 'text-emerald-400'}>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ JSON</span>
                  </>
                )}
              </button>
            </div>

            <textarea
              rows={14}
              dir="ltr"
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className={`w-full p-4 rounded-2xl border text-xs font-mono text-emerald-300 focus:outline-none focus:border-purple-500 ${
                isLight ? 'bg-[#0B1120] border-slate-300' : 'bg-[#04070F] border-slate-800'
              }`}
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowJsonModal(false)}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-slate-300'
                }`}
              >
                إغلاق
              </button>
              <button
                type="button"
                onClick={handleApplyJson}
                className="px-5 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>تطبيق JSON على المحرر</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

---

## `XERIV\src\pages\ArticleDetails.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowRight, Clock, Share2, MonitorSmartphone, Zap,
  Hexagon, Loader2, Check, ListTree
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import RichArticleRenderer from '../components/RichArticleRenderer';

const ArticleDetails = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedShare, setCopiedShare] = useState(false);
  const { theme } = useTheme();
  const isLight = theme === 'light';

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchArticle = async () => {
      try {
        const res = await axios.get(`http://localhost:5001/api/articles/${id}`);
        if (res.data.success) {
          setArticle(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching article:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [id]);

  if (loading) {
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center pt-32 font-['Readex_Pro',sans-serif] ${
          isLight ? 'bg-[#F4F6FA] text-cyan-700' : 'text-cyan-500'
        }`}
      >
        <Loader2 size={48} className="animate-spin mb-4" />
        <h2
          className={`heading-xeriv font-['Alexandria',sans-serif] text-xl ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}
        >
          جاري تحميل المعرفة...
        </h2>
      </div>
    );
  }

  if (!article) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center pt-32 font-['Readex_Pro',sans-serif] ${
          isLight ? 'bg-[#F4F6FA]' : ''
        }`}
      >
        <h2
          className={`heading-xeriv font-['Alexandria',sans-serif] text-3xl ${
            isLight ? 'text-rose-600' : 'text-rose-500'
          }`}
        >
          المقال غير موجود أو تم حذفه!
        </h2>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // حساب وقت القراءة التقديري من إجمالي الكلمات
  const totalWords = (article.sections || []).reduce(
    (acc, sec) => acc + String(sec.body || '').split(/\s+/).length,
    0
  );
  const estimatedMinutes = Math.max(2, Math.ceil(totalWords / 180));

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: article.articleTitle, url: shareUrl });
        return;
      } catch {}
    }
    navigator.clipboard.writeText(shareUrl);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  const scrollToSection = (idx) => {
    const el = document.getElementById(`article-sec-${idx}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const tagsList =
    Array.isArray(article.tags) && article.tags.length > 0
      ? article.tags
      : ['XERIV Pulse 2026', 'AI Ecosystem'];

  return (
    <div
      className={`min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F4F6FA] text-slate-800' : 'text-slate-100'
      }`}
      dir="rtl"
    >
      <div
        className={`absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-96 rounded-full blur-[150px] pointer-events-none ${
          isLight ? 'bg-indigo-400/15' : 'bg-indigo-900/10'
        }`}
      />

      <div className="w-full max-w-4xl mx-auto relative z-10">
        {/* ترويسة المقال */}
        <div
          className={`mb-10 space-y-6 border-b pb-10 ${
            isLight ? 'border-slate-200/90' : 'border-slate-800/80'
          }`}
        >
          <Link
            to="/pulse"
            className={`inline-flex items-center gap-2 transition-colors font-bold text-sm ${
              isLight ? 'text-slate-600 hover:text-cyan-700' : 'text-slate-400 hover:text-cyan-400'
            }`}
          >
            <ArrowRight size={16} /> العودة لمرصد Pulse
          </Link>

          <div
            className={`flex flex-wrap items-center gap-3 text-xs font-bold ${
              isLight ? 'text-slate-500' : 'text-slate-500'
            }`}
          >
            <span
              className={`uppercase tracking-wider ${
                isLight ? 'text-indigo-700' : 'text-indigo-400'
              }`}
            >
              {article.category || 'هندسة النظم التقنية'}
            </span>
            <span>•</span>
            <span
              className={`flex items-center gap-1 ${
                isLight ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              <Clock size={14} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />{' '}
              {estimatedMinutes} دقائق قراءة
            </span>
            <span>•</span>
            <span>{formatDate(article.createdAt)}</span>
          </div>

          <h1
            className={`heading-xeriv font-['Alexandria',sans-serif] text-3xl sm:text-4xl md:text-5xl font-black leading-tight ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            {article.articleTitle}
          </h1>
          <p
            className={`text-lg sm:text-xl font-medium leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-400'
            }`}
          >
            {article.articleExcerpt}
          </p>

          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-full border flex items-center justify-center font-['Alexandria',sans-serif] font-black uppercase ${
                  isLight
                    ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                    : 'bg-cyan-900/40 border-cyan-500/30 text-cyan-400'
                }`}
              >
                {(article.authorName || 'XA').slice(0, 2)}
              </div>
              <div>
                <p className={`font-bold text-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {article.authorName || 'XERIV AutoFactory'}
                </p>
                <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {article.authorName && article.authorName !== 'XERIV AutoFactory'
                    ? 'مهندس نظم ومؤلف معتمد - XERIV Pulse'
                    : 'محرك النشر الآلي - XERIV Pulse'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className={`border px-3.5 h-10 rounded-full flex items-center justify-center gap-2 text-xs font-bold transition-colors cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 shadow-xs'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {copiedShare ? (
                <>
                  <Check size={15} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
                  <span className={isLight ? 'text-emerald-700' : 'text-emerald-300'}>
                    تم نسخ الرابط
                  </span>
                </>
              ) : (
                <>
                  <Share2 size={15} />
                  <span>مشاركة</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* فهرس الفصول السريع (Table of Contents) */}
        {article.sections && article.sections.length > 2 && (
          <div
            className={`mb-12 border rounded-2xl p-5 space-y-3 transition-colors ${
              isLight
                ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                : 'bg-[#0b1120]/90 border-slate-800'
            }`}
          >
            <div
              className={`flex items-center gap-2 text-xs font-['Alexandria',sans-serif] font-black ${
                isLight ? 'text-cyan-700' : 'text-cyan-400'
              }`}
            >
              <ListTree size={16} /> محاور وفصول المقال ({article.sections.length}):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {article.sections.map((sec, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToSection(idx)}
                  className={`text-right text-xs border rounded-xl px-3.5 py-2.5 transition-all flex items-center gap-2.5 truncate cursor-pointer ${
                    isLight
                      ? 'text-slate-700 hover:text-cyan-800 bg-slate-50 hover:bg-cyan-50/70 border-slate-200/80'
                      : 'text-slate-300 hover:text-cyan-300 bg-slate-900/70 hover:bg-slate-800/90 border-slate-800/80'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md font-mono text-[11px] font-black flex items-center justify-center shrink-0 ${
                      isLight ? 'bg-cyan-100 text-cyan-800' : 'bg-cyan-500/15 text-cyan-400'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="truncate font-bold">{sec.heading}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* محتوى المقال (الفصول بالجداول التفاعلية والروابط) */}
        <div className="space-y-10">
          {(article.sections || []).map((section, idx) => (
            <div
              key={idx}
              id={`article-sec-${idx}`}
              className={`scroll-mt-28 pb-6 border-b last:border-b-0 ${
                isLight ? 'border-slate-200/70' : 'border-slate-800/40'
              }`}
            >
              <h2
                className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black mb-6 leading-snug ${
                  isLight ? 'text-cyan-800' : 'text-cyan-400'
                }`}
              >
                {section.heading}
              </h2>

              <RichArticleRenderer section={section} />

              {/* الفخ التسويقي بعد الفصل الثاني */}
              {idx === 1 && (
                <div
                  className={`my-14 border rounded-3xl p-8 md:p-10 relative overflow-hidden group transition-all ${
                    isLight
                      ? 'bg-gradient-to-l from-cyan-50/90 via-white to-slate-50 border-cyan-200 shadow-[0_12px_35px_rgba(8,145,178,0.08)]'
                      : 'bg-gradient-to-r from-[#0b1120] to-[#071324] border-cyan-500/30 shadow-[0_0_40px_rgba(34,211,238,0.1)]'
                  }`}
                >
                  <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-cyan-500 to-blue-600" />
                  <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-cyan-500/20 transition-all" />
                  <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    <div
                      className={`w-20 h-20 shrink-0 border rounded-2xl flex items-center justify-center shadow-inner ${
                        isLight
                          ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                          : 'bg-cyan-950/50 border-cyan-500/30 text-cyan-400'
                      }`}
                    >
                      <MonitorSmartphone size={40} strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 text-center md:text-right space-y-3">
                      <div
                        className={`inline-flex items-center gap-1.5 text-[11px] font-black tracking-widest uppercase px-3 py-1 rounded-full mb-1 ${
                          isLight
                            ? 'text-cyan-800 bg-cyan-100/80'
                            : 'text-cyan-400 bg-cyan-950/50'
                        }`}
                      >
                        <Zap size={12} className="animate-pulse" /> حلول جاهزة للشركات
                      </div>
                      <h3
                        className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl font-black ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        لماذا تكتفي بالأدوات إذا كان يمكنك امتلاك النظام بالكامل؟
                      </h3>
                      <p
                        className={`text-sm leading-relaxed max-w-lg ${
                          isLight ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      >
                        نحن في XERIV نبني أنظمة ERP و POS ومنصات أتمتة متكاملة باستخدام أحدث التقنيات لعام 2026، مصممة للعمل تحت الضغط ومدعومة بمحركات الذكاء الاصطناعي.
                      </p>
                    </div>
                    <div className="shrink-0 w-full md:w-auto">
                      <Link
                        to="/systems"
                        className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 text-white font-['Alexandria',sans-serif] font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-[0_10px_25px_rgba(8,145,178,0.28)] hover:scale-105"
                      >
                        استكشف أنظمة XERIV <ArrowRight size={18} className="rotate-180" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* تذييل المقال */}
        <div
          className={`mt-16 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-6 ${
            isLight ? 'border-slate-200/90' : 'border-slate-800/80'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm font-bold ml-1 ${
                isLight ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              التصنيفات:
            </span>
            {tagsList.map((tag, i) => (
              <span
                key={i}
                className={`text-xs border px-3 py-1.5 rounded-lg font-mono ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-700'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                {tag}
              </span>
            ))}
          </div>
          <Link
            to="/auth"
            className={`text-sm font-bold flex items-center gap-2 transition-colors ${
              isLight ? 'text-cyan-700 hover:text-cyan-600' : 'text-cyan-400 hover:text-cyan-300'
            }`}
          >
            <Hexagon size={16} /> انضم لمركز القيادة الموحد
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ArticleDetails;
```

---

## `XERIV\src\pages\Auth.jsx`

```javascript
// src/pages/Auth.jsx
import React, { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  User,
  LogIn,
  UserPlus,
  ArrowRight,
  ShieldCheck,
  Zap,
  AlertCircle,
  Eye,
  EyeOff,
  Radio
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import XerivDynamicSlot from '../components/XerivDynamicSlot';

const getHomeRouteByRole = (role) => {
  if (role === 'superadmin') return '/super-admin';
  if (role === 'admin') return '/studio';
  return '/dashboard';
};

const AuthAmbientFallback = ({ isLight }) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
    <div
      className={`absolute inset-0 ${isLight ? 'opacity-65' : 'opacity-[0.16]'}`}
      style={{
        backgroundImage: isLight
          ? 'linear-gradient(to right, rgba(8,145,178,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(8,145,178,0.08) 1px, transparent 1px)'
          : 'linear-gradient(to right, rgba(34,211,238,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.16) 1px, transparent 1px)',
        backgroundSize: '44px 44px'
      }}
    />
    <div
      className={`absolute -top-24 right-0 w-[540px] h-[540px] rounded-full blur-[130px] ${
        isLight ? 'bg-cyan-400/20' : 'bg-cyan-900/25'
      }`}
    />
    <div
      className={`absolute -bottom-24 left-0 w-[540px] h-[540px] rounded-full blur-[130px] ${
        isLight ? 'bg-indigo-400/20' : 'bg-indigo-900/25'
      }`}
    />
  </div>
);

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { user, login, register } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate(getHomeRouteByRole(user.role), { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    setErrorMsg('');

    const cleanEmail = formData.email.trim();
    const cleanName = formData.name.trim();

    try {
      const loggedUser = isLogin
        ? await login(cleanEmail, formData.password)
        : await register(cleanName, cleanEmail, formData.password);

      navigate(getHomeRouteByRole(loggedUser?.role), { replace: true });
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          err.response?.data?.message ||
          'تعذر الاتصال بسيرفر المصادقة (تأكد من تشغيل الخادم على المنفذ 5001).'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-5 sm:p-8 pt-28 pb-12 relative overflow-hidden font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F8FAFC] text-slate-800' : 'bg-[#030712] text-slate-100'
      }`}
      dir="rtl"
    >
      {/* الفيديو الخلفي الحي بوضوح كامل دون أي ضباب أبيض في الوضع المضيء */}
      <XerivDynamicSlot
        slotId="auth_hero"
        variant="background"
        className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-700 ${
          isLight
            ? 'opacity-100 contrast-[1.04] saturate-[1.08]'
            : 'opacity-92 contrast-[1.08] saturate-[1.12]'
        }`}
        fallback={<AuthAmbientFallback isLight={isLight} />}
      />

      {/* أقنعة الحواف تُطبق في الوضع الليلي فقط وتُحذف تماماً في الوضع المضيء */}
      {!isLight && (
        <>
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030712]/75 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#030712]/90 via-[#030712]/45 to-transparent pointer-events-none" />
        </>
      )}

      {/* البطاقة الرئيسية الزجاجية */}
      <div
        className={`w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 backdrop-blur-2xl border rounded-[2rem] overflow-hidden relative z-10 animate-fade-in-up transition-all duration-300 ${
          isLight
            ? 'bg-white/85 border-white/95 ring-1 ring-inset ring-white shadow-[0_28px_80px_rgba(15,23,42,0.16)]'
            : 'bg-[#050A15]/68 border-cyan-400/20 shadow-[0_30px_90px_rgba(0,0,0,0.82)]'
        }`}
      >
        {/* خط إضاءة علوي رفيع */}
        <div
          className={`absolute top-0 inset-x-12 h-[1px] bg-gradient-to-r from-transparent ${
            isLight ? 'via-cyan-500/60' : 'via-cyan-400/60'
          } to-transparent pointer-events-none`}
        />

        {/* القسم الأيمن: الهوية والمزايا الأمنية */}
        <div
          className={`lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-l ${
            isLight ? 'border-slate-200/75 bg-white/60' : 'border-white/10 bg-[#050A15]/35'
          }`}
        >
          <div>
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-mono font-bold mb-8 ${
                isLight
                  ? 'bg-cyan-50/95 border-cyan-200 text-cyan-800'
                  : 'bg-cyan-500/10 border-cyan-400/25 text-cyan-300'
              }`}
            >
              <Radio size={13} className="animate-pulse text-emerald-500" />
              <span>SOVEREIGN ACCESS // RBAC GATEWAY</span>
            </div>

            <h1
              className={`heading-xeriv font-['Alexandria',sans-serif] text-3xl sm:text-4xl font-black leading-[1.22] mb-5 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              مرحباً بك في <br />
              <span
                className={`text-transparent bg-clip-text bg-gradient-to-l ${
                  isLight ? 'from-cyan-600 to-indigo-600' : 'from-cyan-300 via-cyan-400 to-indigo-400'
                }`}
              >
                مركز القيادة الموحد.
              </span>
            </h1>

            <p
              className={`text-sm leading-relaxed mb-8 ${
                isLight ? 'text-slate-600' : 'text-slate-300'
              }`}
            >
              بوابة مصادقة ذكية توجّهك تلقائياً حسب صلاحياتك: مساحة العملاء، استوديو المهندسين والناشرين، أو القيادة السيادية.
            </p>
          </div>

          <div className="space-y-3.5">
            <div
              className={`flex items-center gap-3.5 text-xs sm:text-sm font-medium p-4 rounded-2xl border backdrop-blur-md transition-colors ${
                isLight
                  ? 'text-slate-700 bg-white/90 border-slate-200/85'
                  : 'text-slate-200 bg-[#030712]/55 border-white/10'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-emerald-50 text-emerald-600' : 'bg-emerald-500/15 text-emerald-400'
                }`}
              >
                <ShieldCheck size={19} />
              </div>
              <span>تشفير كامل وعزل صارم للصلاحيات (RBAC).</span>
            </div>

            <div
              className={`flex items-center gap-3.5 text-xs sm:text-sm font-medium p-4 rounded-2xl border backdrop-blur-md transition-colors ${
                isLight
                  ? 'text-slate-700 bg-white/90 border-slate-200/85'
                  : 'text-slate-200 bg-[#030712]/55 border-white/10'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-amber-50 text-amber-600' : 'bg-amber-500/15 text-amber-400'
                }`}
              >
                <Zap size={19} />
              </div>
              <span>وصول فوري لتراخيص الأنظمة ومنظومة النشر.</span>
            </div>
          </div>
        </div>

        {/* القسم الأيسر: نموذج الدخول والتسجيل */}
        <div
          className={`lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center ${
            isLight ? 'bg-[#F8FAFC]/80' : 'bg-[#030712]/60'
          }`}
        >
          {/* مبدّل الوضع: تسجيل الدخول / حساب جديد */}
          <div
            className={`flex border p-1.5 rounded-2xl mb-8 relative ${
              isLight
                ? 'bg-slate-200/75 border-slate-300/70'
                : 'bg-slate-900/80 border-slate-800/90'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setErrorMsg('');
              }}
              className={`flex-1 py-3 rounded-xl text-sm font-['Alexandria',sans-serif] font-black transition-all z-10 cursor-pointer ${
                isLogin
                  ? isLight
                    ? 'text-slate-900'
                    : 'text-white'
                  : isLight
                  ? 'text-slate-500 hover:text-slate-800'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setErrorMsg('');
              }}
              className={`flex-1 py-3 rounded-xl text-sm font-['Alexandria',sans-serif] font-black transition-all z-10 cursor-pointer ${
                !isLogin
                  ? isLight
                    ? 'text-slate-900'
                    : 'text-white'
                  : isLight
                  ? 'text-slate-500 hover:text-slate-800'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              حساب جديد
            </button>
            <div
              className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] border rounded-xl transition-all duration-300 ease-out ${
                isLight
                  ? 'bg-white border-slate-200 shadow-sm'
                  : 'bg-slate-800/95 border-cyan-500/30 shadow-md'
              }`}
              style={{ transform: isLogin ? 'translateX(0)' : 'translateX(-100%)', right: '6px' }}
            />
          </div>

          {errorMsg && (
            <div
              className={`mb-6 border text-xs font-bold p-3.5 rounded-xl flex items-center gap-2.5 ${
                isLight
                  ? 'bg-rose-50/95 border-rose-200 text-rose-700'
                  : 'bg-rose-500/15 border-rose-500/35 text-rose-200'
              }`}
            >
              <AlertCircle
                size={16}
                className={`shrink-0 ${isLight ? 'text-rose-600' : 'text-rose-400'}`}
              />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1.5 animate-fade-in-up">
                <label
                  className={`text-[11px] font-black tracking-wider uppercase block text-right ${
                    isLight ? 'text-slate-600' : 'text-slate-300'
                  }`}
                >
                  الاسم الكامل
                </label>
                <div className="relative group">
                  <User
                    className={`absolute right-4 top-3.5 transition-colors ${
                      isLight
                        ? 'text-slate-400 group-focus-within:text-cyan-600'
                        : 'text-slate-500 group-focus-within:text-cyan-400'
                    }`}
                    size={18}
                  />
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    placeholder="مثال: أحمد عبد الله"
                    className={`w-full border rounded-xl py-3.5 pr-12 pl-4 text-sm focus:outline-none focus:ring-2 transition-all ${
                      isLight
                        ? 'bg-white/95 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:ring-cyan-600/20'
                        : 'bg-slate-900/75 border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-cyan-400/25'
                    }`}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                className={`text-[11px] font-black tracking-wider uppercase block text-right ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                البريد الإلكتروني
              </label>
              <div className="relative group">
                <Mail
                  className={`absolute right-4 top-3.5 transition-colors ${
                    isLight
                      ? 'text-slate-400 group-focus-within:text-cyan-600'
                      : 'text-slate-500 group-focus-within:text-cyan-400'
                  }`}
                  size={18}
                />
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  dir="ltr"
                  placeholder="name@company.com"
                  className={`w-full border rounded-xl py-3.5 pl-4 pr-12 text-sm text-left focus:outline-none focus:ring-2 transition-all ${
                    isLight
                      ? 'bg-white/95 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:ring-cyan-600/20'
                      : 'bg-slate-900/75 border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-cyan-400/25'
                  }`}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                className={`text-[11px] font-black tracking-wider uppercase block text-right ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                كلمة المرور
              </label>
              <div className="relative group">
                <Lock
                  className={`absolute right-4 top-3.5 transition-colors ${
                    isLight
                      ? 'text-slate-400 group-focus-within:text-cyan-600'
                      : 'text-slate-500 group-focus-within:text-cyan-400'
                  }`}
                  size={18}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  required
                  minLength={6}
                  dir="ltr"
                  placeholder="••••••••"
                  className={`w-full border rounded-xl py-3.5 pl-11 pr-12 text-sm text-left focus:outline-none focus:ring-2 transition-all ${
                    showPassword ? '' : 'tracking-widest'
                  } ${
                    isLight
                      ? 'bg-white/95 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:ring-cyan-600/20'
                      : 'bg-slate-900/75 border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-cyan-400/25'
                  }`}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className={`absolute left-3.5 top-3.5 transition-colors cursor-pointer ${
                    isLight
                      ? 'text-slate-400 hover:text-slate-700'
                      : 'text-slate-500 hover:text-slate-200'
                  }`}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              disabled={isLoading}
              type="submit"
              className="w-full bg-gradient-to-l from-cyan-500 via-cyan-600 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-['Alexandria',sans-serif] font-black py-4 rounded-xl transition-all flex justify-center items-center gap-2 mt-6 shadow-[0_12px_30px_rgba(8,145,178,0.32)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  جاري المصادقة...
                </span>
              ) : isLogin ? (
                <>
                  الدخول للنظام <LogIn size={18} className="transform scale-x-[-1]" />
                </>
              ) : (
                <>
                  إنشاء حسابي الموحد <UserPlus size={18} className="transform scale-x-[-1]" />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 text-center">
            <Link
              to="/"
              className={`text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 ${
                isLight ? 'text-slate-500 hover:text-cyan-700' : 'text-slate-400 hover:text-cyan-300'
              }`}
            >
              <ArrowRight size={14} /> العودة للصفحة الرئيسية
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
```

---

## `XERIV\src\pages\CrashCourseDetails.jsx`

```javascript
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowRight, Clock, Share2, GraduationCap, CheckCircle2, Circle,
  Loader2, Check, Layers, Terminal, Award, Zap, MonitorSmartphone,
  Target, LayoutList, FileText, ChevronLeft, ChevronRight, Trophy,
  Code2, Printer
} from 'lucide-react';
import RichArticleRenderer from '../components/RichArticleRenderer';

const CrashCourseDetails = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedShare, setCopiedShare] = useState(false);
  const [completedModules, setCompletedModules] = useState([]);
  const [viewMode, setViewMode] = useState('interactive');
  const [activeUnitIndex, setActiveUnitIndex] = useState(0);

  const stageTopRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const savedProgress = localStorage.getItem(`xeriv_forge_progress_${id}`);
    if (savedProgress) {
      try {
        const parsed = JSON.parse(savedProgress);
        if (Array.isArray(parsed)) setCompletedModules(parsed);
      } catch {}
    }

    const savedUnit = Number(localStorage.getItem(`xeriv_forge_unit_${id}`) || 0);
    if (!Number.isNaN(savedUnit) && savedUnit >= 0) {
      setActiveUnitIndex(savedUnit);
    }

    const fetchCourse = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:5001/api/articles/${id}`);
        if (res.data.success) {
          setCourse(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching crash course:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  const { learningUnits, conversionBridge } = useMemo(() => {
    if (!course) return { learningUnits: [], conversionBridge: null };

    const cb = course.courseBlueprint || {};
    const rawSections = Array.isArray(course.sections) ? course.sections : [];

    let bridge = cb.xerivConversionBridge || null;
    let filteredSections = [...rawSections];

    if (filteredSections.length > 2) {
      const lastSec = filteredSections[filteredSections.length - 1];
      const isBridgeSection =
        (bridge?.headline && lastSec.heading?.includes(bridge.headline.slice(0, 20))) ||
        lastSec.heading?.includes('Xeriv Systems') ||
        lastSec.heading?.includes('الانتقال إلى الأنظمة المؤسسية');

      if (isBridgeSection) {
        if (!bridge) {
          bridge = {
            headline: lastSec.heading,
            description: lastSec.body,
            ctaButtonText: 'استكشف أنظمة XERIV'
          };
        }
        filteredSections = filteredSections.slice(0, -1);
      }
    }

    const units = filteredSections.map((sec, idx) => {
      const hasCode = Boolean(
        (sec.codeSnippet && sec.codeSnippet.trim()) ||
        (sec.body && sec.body.includes('```'))
      );

      let badgeLabel = 'وحدة تطبيقية';
      if (idx === 0) badgeLabel = 'المعمارية ومصفوفة الأدوات';
      else if (idx === filteredSections.length - 1 && filteredSections.length > 2) {
        badgeLabel = 'اقتصاديات الوحدة والإطلاق';
      }

      return {
        ...sec,
        hasCode,
        badgeLabel
      };
    });

    return { learningUnits: units, conversionBridge: bridge };
  }, [course]);

  const safeActiveIndex = learningUnits.length > 0
    ? Math.min(activeUnitIndex, learningUnits.length - 1)
    : 0;

  const activeUnit = learningUnits[safeActiveIndex] || null;

  const toggleModuleComplete = (idx) => {
    setCompletedModules((prev) => {
      const updated = prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx];
      localStorage.setItem(`xeriv_forge_progress_${id}`, JSON.stringify(updated));
      return updated;
    });
  };

  const handleSelectUnit = (index) => {
    setActiveUnitIndex(index);
    localStorage.setItem(`xeriv_forge_unit_${id}`, String(index));
    if (stageTopRef.current) {
      const y = stageTopRef.current.getBoundingClientRect().top + window.scrollY - 110;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  const handleCompleteAndNext = () => {
    setCompletedModules((prev) => {
      const updated = prev.includes(safeActiveIndex) ? prev : [...prev, safeActiveIndex];
      localStorage.setItem(`xeriv_forge_progress_${id}`, JSON.stringify(updated));
      return updated;
    });

    const nextIndex = safeActiveIndex < learningUnits.length - 1
      ? safeActiveIndex + 1
      : safeActiveIndex;

    handleSelectUnit(nextIndex);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-32 text-amber-400">
        <Loader2 className="w-12 h-12 animate-spin mb-4" size={48}/>
        <h2 className="heading-xeriv text-xl text-white">جاري تجهيز المعمل الهندسي...</h2>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-32">
        <h2 className="heading-xeriv text-3xl text-rose-500">الكراش كورس غير موجود!</h2>
      </div>
    );
  }

  const bp = course.courseBlueprint || {};
  const totalTrackable = Math.max(1, learningUnits.length);
  const progressPercent = Math.min(100, Math.round((completedModules.length / totalTrackable) * 100));
  const isAllCompleted = learningUnits.length > 0 && completedModules.length >= learningUnits.length;

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: bp.courseTitle || course.articleTitle, url: shareUrl });
        return;
      } catch {}
    }
    navigator.clipboard.writeText(shareUrl);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6 animate-fade-in-up relative" dir="rtl">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-96 bg-amber-900/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="w-full max-w-7xl mx-auto relative z-10 space-y-10">
        {/* شريط العودة ومبدّل وضع العرض */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link className="inline-flex items-center gap-2 text-slate-400 hover:text-amber-400 transition-colors font-bold text-sm" to="/forge">
            <ArrowRight className="w-4 h-4 shrink-0" size={16}/>
            <span>العودة لأكاديمية XERIV Forge</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center bg-[#0b1120] border border-slate-800 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => setViewMode('interactive')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  viewMode === 'interactive'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5 shrink-0" size={14}/>
                <span>المعمل المقسّم (وحدة بوحدة)</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('single')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  viewMode === 'single'
                    ? 'bg-cyan-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" size={14}/>
                <span>المرجع الكامل (صفحة واحدة)</span>
              </button>
            </div>

            {viewMode === 'single' && (
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 px-4 h-10 rounded-full flex items-center gap-2 text-xs font-bold transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" size={14}/>
                <span>طباعة / PDF</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleShare}
              className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 px-4 h-10 rounded-full flex items-center gap-2 text-xs font-bold transition-colors cursor-pointer"
            >
              {copiedShare ? (
                <>
                  <Check className="w-4 h-4 shrink-0 text-emerald-400" size={15}/>
                  <span className="text-emerald-300">تم نسخ رابط المعمل</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 shrink-0" size={15}/>
                  <span>مشاركة الكراش كورس</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* بطاقة المهمة الهندسية (Mission Brief Hero) */}
        <div className="bg-gradient-to-br from-[#0b1120] via-[#091020] to-[#050811] border border-amber-500/30 rounded-3xl p-8 md:p-10 shadow-[0_0_50px_rgba(245,158,11,0.08)] space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-xs font-black">
            <span className="inline-flex items-center gap-1.5 bg-amber-500/15 border border-amber-500/30 text-amber-300 px-3.5 py-1.5 rounded-full">
              <GraduationCap className="w-4 h-4 shrink-0" size={15}/> XERIV FORGE • SILICON VALLEY LAB
            </span>
            <span className="inline-flex items-center gap-1.5 bg-slate-900 border border-slate-700 text-slate-300 px-3.5 py-1.5 rounded-full">
              <Clock className="w-3.5 h-3.5 shrink-0 text-cyan-400" size={14}/> {bp.estimatedDuration || '90 دقيقة تطبيق هندسي مكثف'}
            </span>
            <span className="inline-flex items-center gap-1.5 bg-slate-900 border border-slate-700 text-emerald-300 px-3.5 py-1.5 rounded-full">
              <Award className="w-3.5 h-3.5 shrink-0" size={14}/> {bp.difficulty || 'مستوى تطبيقي متقدم'}
            </span>
          </div>

          <h1 className="heading-xeriv text-3xl sm:text-4xl md:text-5xl font-black text-white leading-tight">
            {bp.courseTitle || course.articleTitle}
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed">
            {bp.courseSubtitle || course.articleExcerpt}
          </p>

          {bp.targetOutcome && (
            <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-4 flex items-start gap-3">
              <Target className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" size={20}/>
              <div className="text-sm text-emerald-100">
                <span className="font-black text-emerald-300 ml-1.5">المخرج النهائي للمتدرب:</span>
                {bp.targetOutcome}
              </div>
            </div>
          )}

          {/* شريط الإنجاز الحي */}
          <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-black">
              <span className="text-slate-300 flex items-center gap-2">
                <Terminal className="w-4 h-4 shrink-0 text-amber-400" size={15}/> تقدمك التطبيقي في هذا الكراش كورس:
              </span>
              <span className="text-amber-400 font-mono">
                {progressPercent}% ({completedModules.length} / {totalTrackable} وحدات)
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-l from-amber-400 to-emerald-500 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {isAllCompleted && (
              <div className="mt-3 p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center gap-2 text-emerald-300 text-xs sm:text-sm font-black">
                <Trophy className="w-5 h-5 shrink-0 text-amber-400" size={18}/>
                <span>أنجزت جميع وحدات المعمل المعماري بنجاح! أصبحت جاهزاً لنشر المنظومة في بيئة الإنتاج.</span>
              </div>
            )}
          </div>
        </div>

        <div ref={stageTopRef} />

        {/* الوضع 1: المعمل التفاعلي المقسم (وحدة بوحدة) */}
        {viewMode === 'interactive' && activeUnit && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* القائمة الجانبية للمنهج */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28 bg-[#0b1120] border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 shrink-0 text-amber-400" size={17}/>
                  <h2 className="text-sm font-black text-white">هيكل المنهج الهندسي</h2>
                </div>
                <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                  {learningUnits.length} وحدات
                </span>
              </div>

              <div className="space-y-2 max-h-[65vh] overflow-y-auto pl-1 custom-scrollbar">
                {learningUnits.map((unit, idx) => {
                  const isActive = idx === safeActiveIndex;
                  const isDone = completedModules.includes(idx);

                  return (
                    <button
                      key={`nav-unit-${idx}`}
                      type="button"
                      onClick={() => handleSelectUnit(idx)}
                      className={`w-full text-right p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                        isActive
                          ? 'bg-amber-500/15 border-amber-500/50 shadow-[0_0_25px_rgba(245,158,11,0.1)]'
                          : isDone
                          ? 'bg-emerald-950/20 border-emerald-500/25 hover:border-emerald-500/40'
                          : 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-xl text-xs font-black flex items-center justify-center shrink-0 mt-0.5 font-mono transition-colors ${
                          isDone
                            ? 'bg-emerald-500 text-slate-950'
                            : isActive
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {isDone ? <Check className="w-3.5 h-3.5" size={14} strokeWidth={3}/> : String(idx + 1).padStart(2, '0')}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <p
                          className={`text-xs sm:text-sm font-black leading-snug line-clamp-2 ${
                            isActive ? 'text-amber-200' : isDone ? 'text-emerald-200' : 'text-slate-200'
                          }`}
                        >
                          {unit.heading}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                          <span className="text-slate-400">{unit.badgeLabel}</span>
                          {unit.hasCode && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-mono">
                              <Code2 className="w-2.5 h-2.5 shrink-0" size={10}/> Code
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* مساحة عرض الوحدة المختارة */}
            <main className="lg:col-span-8">
              <div
                className={`bg-[#0b1120] border rounded-3xl p-6 md:p-9 transition-all ${
                  completedModules.includes(safeActiveIndex)
                    ? 'border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.06)]'
                    : 'border-slate-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-800/80">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-300 font-mono font-black text-xs shrink-0">
                      الوحدة {safeActiveIndex + 1} من {learningUnits.length}
                    </span>
                    <span className="text-xs font-bold text-slate-400">{activeUnit.badgeLabel}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleModuleComplete(safeActiveIndex)}
                    className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 border transition-all shrink-0 cursor-pointer ${
                      completedModules.includes(safeActiveIndex)
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-amber-500/40 hover:text-amber-300'
                    }`}
                  >
                    {completedModules.includes(safeActiveIndex) ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" size={16}/>
                    ) : (
                      <Circle className="w-4 h-4 shrink-0" size={16}/>
                    )}
                    <span>{completedModules.includes(safeActiveIndex) ? 'مكتملة' : 'تحديد كمكتملة'}</span>
                  </button>
                </div>

                <h2 className="heading-xeriv text-2xl sm:text-3xl font-black text-white mb-6 leading-snug">
                  {activeUnit.heading}
                </h2>

                <RichArticleRenderer section={activeUnit}/>

                {/* أزرار التنقل السفلية */}
                <div className="pt-6 mt-8 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    disabled={safeActiveIndex === 0}
                    onClick={() => handleSelectUnit(safeActiveIndex - 1)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none border border-slate-700 text-slate-200 text-xs sm:text-sm font-black transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 shrink-0" size={16}/>
                    <span>الوحدة السابقة</span>
                  </button>

                  {safeActiveIndex < learningUnits.length - 1 ? (
                    <button
                      type="button"
                      onClick={handleCompleteAndNext}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 text-xs sm:text-sm font-black shadow-[0_10px_30px_rgba(245,158,11,0.25)] transition-all cursor-pointer"
                    >
                      <span>إتمام الوحدة والانتقال للتالية</span>
                      <ChevronLeft className="w-4 h-4 shrink-0" size={17}/>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCompleteAndNext}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-l from-emerald-500 to-cyan-400 hover:from-emerald-400 hover:to-cyan-300 text-slate-950 text-xs sm:text-sm font-black shadow-[0_10px_30px_rgba(16,185,129,0.25)] transition-all cursor-pointer"
                    >
                      <Trophy className="w-4 h-4 shrink-0" size={16}/>
                      <span>إنهاء الكراش كورس واستلام الإنجاز</span>
                    </button>
                  )}
                </div>
              </div>
            </main>
          </div>
        )}

        {/* الوضع 2: المرجع الشامل (صفحة واحدة متصلة) */}
        {viewMode === 'single' && (
          <div className="max-w-5xl mx-auto space-y-8">
            {learningUnits.map((unit, idx) => {
              const isDone = completedModules.includes(idx);
              return (
                <div
                  key={`single-unit-${idx}`}
                  className={`bg-[#0b1120] border rounded-3xl p-6 md:p-8 transition-all ${
                    isDone ? 'border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.06)]' : 'border-slate-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-800/80">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-300 font-mono font-black text-sm flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <h2 className="heading-xeriv text-xl sm:text-2xl font-black text-white">
                        {unit.heading}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleModuleComplete(idx)}
                      className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 border transition-all shrink-0 cursor-pointer ${
                        isDone
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-amber-500/40 hover:text-amber-300'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" size={16}/>
                      ) : (
                        <Circle className="w-4 h-4 shrink-0" size={16}/>
                      )}
                      <span>{isDone ? 'مكتملة' : 'تحديد كمكتملة'}</span>
                    </button>
                  </div>

                  <RichArticleRenderer section={unit}/>
                </div>
              );
            })}
          </div>
        )}

        {/* جسر التحويل إلى Xeriv Systems */}
        <div className="max-w-5xl mx-auto bg-gradient-to-r from-[#0b1120] via-[#0d1528] to-[#071324] border border-amber-500/35 rounded-3xl p-8 md:p-10 shadow-[0_0_45px_rgba(245,158,11,0.12)] relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            <div className="w-20 h-20 shrink-0 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center text-amber-400">
              <MonitorSmartphone className="w-10 h-10" size={40} strokeWidth={1.5}/>
            </div>
            <div className="flex-1 text-center md:text-right space-y-3">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-black tracking-widest uppercase text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full">
                <Zap className="w-3 h-3 shrink-0" size={12}/> XERIV SYSTEMS EXECUTION BRIDGE
              </div>
              <h3 className="heading-xeriv text-2xl font-black text-white">
                {conversionBridge?.headline || bp.xerivConversionBridge?.headline || 'هل تريد تشغيل هذه المنظومة في شركتك بالكامل؟'}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                {conversionBridge?.description ||
                  bp.xerivConversionBridge?.description ||
                  'مهندسو Xeriv Systems يبنون ويخصصون لك هذه البنية البرمجية بالكامل لتعمل في بيئة الإنتاج الخاصة بك بأعلى معايير الأداء والأمان لعام 2026.'}
              </p>
            </div>
            <div className="shrink-0 w-full md:w-auto">
              <Link className="w-full sm:w-auto bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(245,158,11,0.35)] hover:scale-105" to="/systems">
                <span>{conversionBridge?.ctaButtonText || bp.xerivConversionBridge?.ctaButtonText || 'استكشف أنظمة XERIV'}</span>
                <ArrowRight className="w-4 h-4 shrink-0 rotate-180" size={18}/>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CrashCourseDetails;
```

---

## `XERIV\src\pages\Dashboard.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  LayoutDashboard, Terminal, Activity, BookOpen, ShieldCheck,
  Settings, LogOut, Bell, Search, Hexagon, Zap, ArrowUpLeft,
  Clock, CheckCircle2, CreditCard, ChevronLeft, MonitorSmartphone, ShieldAlert
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import AccessibilityControls from '../components/AccessibilityControls';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [latestArticles, setLatestArticles] = useState([]);
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API_URL}/articles/latest`)
      .then((res) => {
        if (res.data.success) setLatestArticles(res.data.data.slice(0, 3));
      })
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarLinks = [
    { id: 'overview', name: 'نظرة عامة', icon: <LayoutDashboard size={18} /> },
    { id: 'licenses', name: 'تراخيص الأنظمة (B2B)', icon: <Terminal size={18} /> },
    { id: 'reading', name: 'أحدث مقالات Pulse', icon: <Activity size={18} /> },
    { id: 'academy', name: 'الأكاديمية (قريباً)', icon: <BookOpen size={18} /> },
    { id: 'billing', name: 'الفواتير والاشتراكات', icon: <CreditCard size={18} /> },
    { id: 'settings', name: 'إعدادات الحساب', icon: <Settings size={18} /> },
  ];

  const licenses = user?.licenses || [];

  return (
    <div
      className={`fixed inset-0 flex overflow-hidden z-[100] font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F4F6FA] text-slate-700' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      <aside
        className={`w-72 border-l flex flex-col relative z-20 shrink-0 transition-colors duration-300 ${
          isLight
            ? 'bg-white border-slate-200/90 shadow-[0_0_40px_rgba(15,23,42,0.05)]'
            : 'bg-[#0b1120] border-slate-800/80 shadow-[0_0_50px_rgba(0,0,0,0.5)]'
        }`}
      >
        <div
          className={`h-20 flex items-center justify-between px-6 border-b ${
            isLight ? 'border-slate-200/80' : 'border-slate-800/80'
          }`}
        >
          <Link to="/" className="flex items-center gap-2.5 group w-fit">
            <Hexagon
              size={24}
              className={`transition-colors ${
                isLight ? 'text-cyan-600 group-hover:text-cyan-500' : 'text-cyan-400 group-hover:text-cyan-300'
              }`}
              strokeWidth={1.5}
            />
            <span
              className={`text-xl font-black tracking-[0.2em] font-mono mt-1 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              XERIV
            </span>
          </Link>
          {(user?.role === 'admin' || user?.role === 'super-admin' || user?.role === 'superadmin') && (
            <Link
              to={user?.role === 'super-admin' || user?.role === 'superadmin' ? '/super-admin' : '/studio'}
              className={`text-[10px] font-black border px-2.5 py-1 rounded-lg flex items-center gap-1 ${
                isLight
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
              }`}
            >
              <ShieldAlert size={12} /> الإدارة
            </Link>
          )}
        </div>

        <div
          className={`p-6 border-b ${
            isLight ? 'border-slate-200/70 bg-slate-50/70' : 'border-slate-800/50 bg-slate-900/20'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center text-white font-['Alexandria',sans-serif] font-black text-lg shadow-[0_0_15px_rgba(8,145,178,0.3)] border border-cyan-400/30">
              {user?.fullName?.charAt(0) || 'X'}
            </div>
            <div className="overflow-hidden">
              <h3
                className={`font-['Alexandria',sans-serif] font-bold text-sm truncate ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {user?.fullName}
              </h3>
              <p
                className={`text-xs font-mono mt-0.5 truncate ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                {user?.email}
              </p>
            </div>
          </div>
          <div
            className={`mt-4 border rounded-lg p-2.5 flex items-center justify-between ${
              isLight ? 'bg-white border-slate-200/90' : 'bg-slate-900 border-slate-800'
            }`}
          >
            <div
              className={`flex items-center gap-1.5 text-[11px] font-bold ${
                isLight ? 'text-amber-700' : 'text-amber-400'
              }`}
            >
              <Zap size={14} className="animate-pulse" /> رصيد الخبرة:
            </div>
            <span
              className={`font-mono text-xs font-bold ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {user?.exp || 100} EXP
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto custom-scrollbar py-6 px-4 space-y-2">
          <p className="px-3 text-[10px] font-black tracking-widest text-slate-400 uppercase mb-2">
            لوحة العميل
          </p>
          {sidebarLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === link.id
                  ? isLight
                    ? 'bg-cyan-50 text-cyan-800 border border-cyan-200 shadow-xs'
                    : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-inner'
                  : isLight
                  ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                {link.icon}
                <span>{link.name}</span>
              </div>
              {activeTab === link.id && (
                <ChevronLeft size={16} className={isLight ? 'text-cyan-700' : 'text-cyan-500'} />
              )}
            </button>
          ))}
        </nav>

        <div className={`p-4 border-t ${isLight ? 'border-slate-200/80' : 'border-slate-800/80'}`}>
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
              isLight
                ? 'text-rose-600 hover:bg-rose-50 hover:text-rose-700'
                : 'text-rose-400 hover:bg-rose-500/10 hover:text-rose-300'
            }`}
          >
            <LogOut size={18} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      <main
        className={`flex-1 flex flex-col relative overflow-hidden ${
          isLight ? 'bg-[#F4F6FA]' : 'bg-[#030712]'
        }`}
      >
        <div
          className={`absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none ${
            isLight ? 'bg-cyan-400/10' : 'bg-cyan-900/10'
          }`}
        />

        <header
          className={`h-20 border-b backdrop-blur-xl flex items-center justify-between px-8 relative z-10 shrink-0 ${
            isLight
              ? 'border-slate-200/90 bg-white/85'
              : 'border-slate-800/80 bg-[#0b1120]/50'
          }`}
        >
          <div className="flex items-center gap-4 w-full max-w-md">
            <div className="relative w-full group">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="ابحث في مساحتك الخاصة..."
                className={`w-full border rounded-full py-2.5 pr-11 pl-4 text-sm focus:outline-none transition-colors ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600'
                    : 'bg-slate-900 border-slate-800 text-white focus:border-cyan-500/50'
                }`}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <AccessibilityControls />
            <div
              className={`hidden sm:flex items-center gap-2 border px-3 py-1.5 rounded-full ${
                isLight
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-emerald-500/10 border-emerald-500/20'
              }`}
            >
              <ShieldCheck
                size={14}
                className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
              />
              <span
                className={`text-[11px] font-bold tracking-wider ${
                  isLight ? 'text-emerald-800' : 'text-emerald-300'
                }`}
              >
                حساب موثّق
              </span>
            </div>
            <button
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-8 relative z-10 custom-scrollbar">
          {activeTab === 'overview' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <h2
                    className={`heading-xeriv font-['Alexandria',sans-serif] text-3xl font-black ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    أهلاً بك، {user?.fullName}
                  </h2>
                  <p className={`text-sm mt-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    ملخص تراخيصك البرمجية وآخر إصدارات مرصد XERIV Pulse.
                  </p>
                </div>
                <Link
                  to="/systems"
                  className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl font-['Alexandria',sans-serif] font-bold text-sm transition-all flex items-center gap-2 w-fit shadow-sm"
                >
                  تصفح الأنظمة <ArrowUpLeft size={16} />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div
                  className={`border p-5 rounded-2xl transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isLight ? 'bg-cyan-50 text-cyan-700' : 'bg-cyan-500/10 text-cyan-400'
                      }`}
                    >
                      <Terminal size={20} />
                    </div>
                    <span
                      className={`text-[10px] font-black px-2 py-1 rounded-md ${
                        isLight
                          ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                          : 'text-emerald-400 bg-emerald-500/10'
                      }`}
                    >
                      مُفعّل
                    </span>
                  </div>
                  <p
                    className={`text-3xl font-black font-mono ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {licenses.length}
                  </p>
                  <p
                    className={`text-xs font-bold mt-1 ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    تراخيص الأنظمة النشطة (B2B)
                  </p>
                </div>

                <div
                  className={`border p-5 rounded-2xl transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isLight
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'bg-indigo-500/10 text-indigo-400'
                      }`}
                    >
                      <Activity size={20} />
                    </div>
                  </div>
                  <p
                    className={`text-3xl font-black font-mono ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {latestArticles.length}
                  </p>
                  <p
                    className={`text-xs font-bold mt-1 ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    مقالات متاحة في Pulse
                  </p>
                </div>

                <div
                  className={`border p-5 rounded-2xl transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isLight ? 'bg-amber-50 text-amber-700' : 'bg-amber-500/10 text-amber-400'
                      }`}
                    >
                      <Zap size={20} />
                    </div>
                  </div>
                  <p
                    className={`text-3xl font-black font-mono ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {user?.exp || 100}
                  </p>
                  <p
                    className={`text-xs font-bold mt-1 ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    رصيد الخبرة (EXP)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
                <div
                  className={`lg:col-span-7 border rounded-3xl p-6 flex flex-col transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_10px_30px_rgba(15,23,42,0.05)]'
                      : 'bg-[#0b1120]/80 border-slate-800 shadow-xl'
                  }`}
                >
                  <h3
                    className={`font-['Alexandria',sans-serif] text-lg font-black mb-6 flex items-center gap-2 ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    <Terminal
                      className={isLight ? 'text-cyan-600' : 'text-cyan-400'}
                      size={20}
                    />{' '}
                    تراخيص الأنظمة الخاصة بي
                  </h3>

                  {licenses.length === 0 ? (
                    <div
                      className={`border border-dashed rounded-2xl p-8 text-center my-auto ${
                        isLight
                          ? 'bg-slate-50/80 border-slate-300'
                          : 'bg-slate-900/40 border-slate-800'
                      }`}
                    >
                      <p
                        className={`text-sm font-bold mb-3 ${
                          isLight ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      >
                        لا توجد تراخيص برمجية مرتبطة بحسابك حالياً.
                      </p>
                      <Link
                        to="/systems"
                        className={`text-xs font-black hover:underline ${
                          isLight ? 'text-cyan-700' : 'text-cyan-400'
                        }`}
                      >
                        اطلب ترخيص نظام الآن ←
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {licenses.map((lic, idx) => (
                        <div
                          key={idx}
                          className={`border rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 ${
                            isLight
                              ? 'bg-slate-50 border-slate-200/90'
                              : 'bg-slate-900/50 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div
                              className={`w-12 h-12 border rounded-xl flex items-center justify-center ${
                                isLight
                                  ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                                  : 'bg-cyan-950/50 border-cyan-500/30 text-cyan-400'
                              }`}
                            >
                              <MonitorSmartphone size={22} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4
                                  className={`heading-xeriv font-['Alexandria',sans-serif] font-black text-sm ${
                                    isLight ? 'text-slate-900' : 'text-white'
                                  }`}
                                >
                                  {lic.systemName}
                                </h4>
                                <span
                                  className={`text-[10px] font-black px-2 py-0.5 rounded flex items-center gap-1 ${
                                    isLight
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-emerald-500/20 text-emerald-400'
                                  }`}
                                >
                                  <CheckCircle2 size={10} /> نشط
                                </span>
                              </div>
                              <p
                                className={`text-xs font-mono ${
                                  isLight ? 'text-slate-600' : 'text-slate-400'
                                }`}
                              >
                                {lic.licenseKey}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  className={`lg:col-span-5 border rounded-3xl p-6 flex flex-col transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_10px_30px_rgba(15,23,42,0.05)]'
                      : 'bg-[#0b1120]/80 border-slate-800 shadow-xl'
                  }`}
                >
                  <div className="flex justify-between items-center mb-6">
                    <h3
                      className={`font-['Alexandria',sans-serif] text-lg font-black flex items-center gap-2 ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      <Activity
                        className={isLight ? 'text-indigo-600' : 'text-indigo-400'}
                        size={20}
                      />{' '}
                      أحدث مقالات Pulse
                    </h3>
                    <Link
                      to="/pulse"
                      className={`text-xs font-bold transition-colors ${
                        isLight
                          ? 'text-indigo-700 hover:text-indigo-600'
                          : 'text-indigo-400 hover:text-indigo-300'
                      }`}
                    >
                      المرصد ➔
                    </Link>
                  </div>

                  <div className="space-y-3 flex-1">
                    {latestArticles.length === 0 ? (
                      <p className="text-xs text-slate-500">لا توجد مقالات منشورة بعد.</p>
                    ) : (
                      latestArticles.map((art) => (
                        <Link
                          key={art._id}
                          to={`/article/${art._id}`}
                          className={`block border p-4 rounded-2xl transition-all ${
                            isLight
                              ? 'bg-slate-50 hover:bg-slate-100/90 border-slate-200/80'
                              : 'bg-slate-900 hover:bg-slate-800 border-slate-800/80'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 mb-1">
                            <Clock size={12} /> {new Date(art.createdAt).toLocaleDateString('ar-EG')}
                          </div>
                          <h4
                            className={`text-sm font-bold line-clamp-2 ${
                              isLight ? 'text-slate-800' : 'text-slate-200'
                            }`}
                          >
                            {art.articleTitle}
                          </h4>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab !== 'overview' && (
            <div className="h-full flex flex-col items-center justify-center text-center animate-fade-in-up mt-20">
              <Hexagon
                size={64}
                className={isLight ? 'text-slate-300 mb-6' : 'text-slate-700 mb-6'}
                strokeWidth={1}
              />
              <h2
                className={`heading-xeriv font-['Alexandria',sans-serif] text-3xl font-black mb-2 ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                قسم {sidebarLinks.find((l) => l.id === activeTab)?.name}
              </h2>
              <p className={`max-w-md ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                يمكنك إدارة كافة بياناتك الأساسية من تبويب النظرة العامة حالياً.
              </p>
<button
                onClick={() => setActiveTab('overview')}
                className={`mt-8 border px-6 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                  isLight
                    ? 'bg-cyan-50 text-cyan-800 border-cyan-200 hover:bg-cyan-600 hover:text-white'
                    : 'bg-cyan-600/10 text-cyan-400 border-cyan-500/30 hover:bg-cyan-600 hover:text-white'
                }`}
              >
                العودة للنظرة العامة
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
```

---

## `XERIV\src\pages\DeckDetails.jsx`

```javascript
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  GraduationCap,
  BookOpen,
  Share2,
  CheckCircle2,
  Circle,
  ArrowRight,
  AlertCircle,
  LayoutGrid,
  Crosshair,
  Terminal,
  Copy,
  Check,
  Maximize2,
  X,
  Layers,
  Sparkles,
  AlertTriangle,
  Activity,
  Code2,
  RefreshCw,
  Download,
  Lightbulb,
  Wrench,
  ShieldCheck,
  Award,
  Target,
  HelpCircle,
  Eye,
  Compass,
  Image as ImageIcon
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace(/\/api\/?$/, '');

const getAuthHeaders = () => {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('token') || localStorage.getItem('xeriv_token') || ''
      : '';
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const resolveMediaUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.includes('localhost:5000') || trimmed.includes('127.0.0.1:5000')) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  return `${API_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const normalizeInternalRoute = (url, prefix, fallback) => {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const parsed = new URL(trimmed);
      return `${parsed.pathname}${parsed.search}${parsed.hash}` || fallback;
    }
  } catch {}
  if (trimmed.startsWith('/')) return trimmed;
  return `${prefix}/${trimmed}`;
};

const renderHighlightedText = (text, isLight = false) => {
  if (!text || typeof text !== 'string') return null;
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className={isLight ? 'text-slate-900 font-black' : 'text-white font-black'}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <span
          key={idx}
          className={`inline-block font-black border px-2 py-0.5 rounded-md mx-0.5 ${
            isLight
              ? 'text-cyan-800 bg-cyan-50 border-cyan-200'
              : 'text-cyan-300 bg-cyan-500/10 border-cyan-500/30'
          }`}
        >
          {part.slice(1, -1)}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

const isLikelyCodeAsset = (asset) => {
  if (!asset) return false;
  const type = String(asset.assetType || '').toUpperCase();
  const lang = String(asset.language || '').toLowerCase();
  if (type === 'CODE') return true;
  if (
    [
      'javascript',
      'js',
      'ts',
      'typescript',
      'python',
      'py',
      'bash',
      'sh',
      'json',
      'yaml',
      'sql',
      'html',
      'css',
      'dockerfile'
    ].includes(lang)
  ) {
    return true;
  }
  return false;
};

const SynthesizedTacticalCard = ({ slide, index, total, title, category }) => {
  const cleanSlideTitle = (slide?.title || `المرحلة التنفيذية ${index + 1}`).replace(/\*/g, '');
  const slideNumber = String(index + 1).padStart(2, '0');
  const totalNumber = String(total).padStart(2, '0');

  return (
    <div className="relative w-full aspect-[4/5] bg-gradient-to-br from-[#070D19] via-[#050912] to-[#020408] p-7 flex flex-col justify-between overflow-hidden select-none font-['Readex_Pro',sans-serif]">
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(6,182,212,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,182,212,0.14) 1px, transparent 1px)',
          backgroundSize: '28px 28px'
        }}
      />
      <div className="absolute -top-24 -left-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <span className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-cyan-400/60" />
      <span className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-cyan-400/60" />
      <span className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-emerald-400/60" />
      <span className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-emerald-400/60" />

      <div className="relative z-10 flex items-center justify-between border-b border-slate-800/90 pb-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span
            className="text-[11px] font-mono tracking-widest text-cyan-400 uppercase font-bold"
            dir="ltr"
          >
            XERIV // ACADEMY
          </span>
        </div>
        <span
          dir="ltr"
          className="font-mono text-xs font-black text-slate-300 bg-slate-900/90 border border-slate-700/80 px-2.5 py-1 rounded-lg"
        >
          {slideNumber} / {totalNumber}
        </span>
      </div>

      <div className="relative z-10 my-auto space-y-5 py-4">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-full">
          <Crosshair size={12} />
          <span>{category || 'وحدة تطبيقية'}</span>
        </div>

        <h3 className="text-2xl sm:text-3xl font-black text-white leading-snug tracking-tight">
          {cleanSlideTitle}
        </h3>

        <div className="w-14 h-1 bg-gradient-to-l from-cyan-400 to-emerald-400 rounded-full" />

        <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-medium">
          {renderHighlightedText(slide?.text || '', false)}
        </p>
      </div>

      <div className="relative z-10 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
        <span className="truncate max-w-[220px]">{title}</span>
        <span className="text-cyan-400/80 font-bold" dir="ltr">
          XERIV.SYS
        </span>
      </div>
    </div>
  );
};

const DeckDetails = () => {
  const { slug, id } = useParams();
  const deckParam = id || slug;

  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [deck, setDeck] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enriching, setEnriching] = useState(false);
  const [enrichError, setEnrichError] = useState('');
  const [notFound, setNotFound] = useState(false);

  const [activeIdx, setActiveIdx] = useState(0);
  const [viewMode, setViewMode] = useState('focus'); // 'focus' | 'grid'
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [imgErrors, setImgErrors] = useState({});
  const [lightboxSrc, setLightboxSrc] = useState('');

  // حالات التفاعل والتقدم الخاصة بالكورس التطبيقي
  const [completedModules, setCompletedModules] = useState([]);
  const [completedSteps, setCompletedSteps] = useState({});
  const [revealedQuizzes, setRevealedQuizzes] = useState({});
  const [showZeroRoadmap, setShowZeroRoadmap] = useState(true);

  const autoEnrichedIdsRef = useRef(new Set());

  const markImageError = useCallback((url) => {
    if (!url) return;
    setImgErrors((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  }, []);

  const course = useMemo(() => {
    if (!deck) return null;
    if (deck.course && Array.isArray(deck.course.modules) && deck.course.modules.length > 0) {
      return deck.course;
    }
    if (deck.blueprint && Array.isArray(deck.blueprint.modules) && deck.blueprint.modules.length > 0) {
      return deck.blueprint;
    }
    return null;
  }, [deck]);

  const hasCourse = Boolean(course);
  const courseModules = useMemo(() => (hasCourse ? course.modules : []), [hasCourse, course]);

  const progressStorageKey = useMemo(() => {
    const uid = deck?._id || deckParam;
    return uid ? `xeriv_course_progress_${uid}` : null;
  }, [deck, deckParam]);

  // تحميل تقدم الطالب المحفوظ محلياً
  useEffect(() => {
    if (!progressStorageKey) return;
    try {
      const raw = localStorage.getItem(progressStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.completedModules)) setCompletedModules(parsed.completedModules);
        if (parsed.completedSteps && typeof parsed.completedSteps === 'object') {
          setCompletedSteps(parsed.completedSteps);
        }
      } else {
        setCompletedModules([]);
        setCompletedSteps({});
      }
    } catch {
      setCompletedModules([]);
      setCompletedSteps({});
    }
  }, [progressStorageKey]);

  const saveProgress = useCallback(
    (nextModules, nextSteps) => {
      if (!progressStorageKey) return;
      try {
        localStorage.setItem(
          progressStorageKey,
          JSON.stringify({
            completedModules: nextModules,
            completedSteps: nextSteps,
            updatedAt: new Date().toISOString()
          })
        );
      } catch {}
    },
    [progressStorageKey]
  );

  const toggleModuleComplete = (modIdx) => {
    setCompletedModules((prev) => {
      const exists = prev.includes(modIdx);
      const next = exists ? prev.filter((i) => i !== modIdx) : [...prev, modIdx];
      saveProgress(next, completedSteps);
      if (!exists && modIdx < courseModules.length - 1) {
        setActiveIdx(modIdx + 1);
        window.scrollTo({ top: 180, behavior: 'smooth' });
      }
      return next;
    });
  };

  const toggleStepComplete = (modIdx, stepIdx) => {
    setCompletedSteps((prev) => {
      const currentList = Array.isArray(prev[modIdx]) ? prev[modIdx] : [];
      const exists = currentList.includes(stepIdx);
      const nextList = exists
        ? currentList.filter((i) => i !== stepIdx)
        : [...currentList, stepIdx];
      const nextState = { ...prev, [modIdx]: nextList };
      saveProgress(completedModules, nextState);
      return nextState;
    });
  };

  const triggerDeepEnrichment = useCallback(async (targetId, force = false) => {
    if (!targetId) return;
    setEnriching(true);
    setEnrichError('');
    try {
      const encodedId = encodeURIComponent(targetId);
      let res = await fetch(`${API_BASE}/api/content/decks/${encodedId}/enrich`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ force })
      });

      if (res.status === 404) {
        res = await fetch(`${API_BASE}/api/decks/${encodedId}/enrich`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ force })
        });
      }

      if (!res.ok) {
        if (res.status === 404) {
          setEnrichError('مسار التعميق غير مفعّل بعد على السيرفر — أعد تشغيل الباك-إند على المنفذ 5001.');
        } else {
          setEnrichError('تعذر توليد التحليل العميق حالياً؛ يتم عرض الملخص الأساسي.');
        }
        return;
      }

      const data = await res.json();
      if (data?.success && data?.data) {
        setDeck(data.data);
      }
    } catch {
      setEnrichError('تعذر توليد التحليل العميق حالياً؛ يتم عرض الملخص الأساسي.');
    } finally {
      setEnriching(false);
    }
  }, []);

  useEffect(() => {
    if (!deckParam) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setDeck(null);
    setActiveIdx(0);
    setImgErrors({});
    setLightboxSrc('');
    setEnrichError('');
    setRevealedQuizzes({});

    const loadDeckData = async () => {
      try {
        const encodedParam = encodeURIComponent(deckParam);
        let res = await fetch(`${API_BASE}/api/content/decks/${encodedParam}`, {
          signal: controller.signal
        });

        if (res.status === 404) {
          res = await fetch(`${API_BASE}/api/decks/${encodedParam}`, {
            signal: controller.signal
          });
        }

        const data = await res.json();
        if (res.ok && data?.success && data?.data) {
          const loadedDeck = data.data;
          setDeck(loadedDeck);

          const hasEmbeddedCourse = Boolean(
            (loadedDeck.course &&
              Array.isArray(loadedDeck.course.modules) &&
              loadedDeck.course.modules.length > 0) ||
              (loadedDeck.blueprint &&
                Array.isArray(loadedDeck.blueprint.modules) &&
                loadedDeck.blueprint.modules.length > 0)
          );

          if (!hasEmbeddedCourse) {
            const resolvedId = String(loadedDeck._id || deckParam);
            const slidesArr = Array.isArray(loadedDeck.slides) ? loadedDeck.slides : [];
            const needsEnrichment =
              slidesArr.length > 0 &&
              !slidesArr.every((s) => s?.deepDive && s.deepDive.deepExplanation);

            if (needsEnrichment && !autoEnrichedIdsRef.current.has(resolvedId)) {
              autoEnrichedIdsRef.current.add(resolvedId);
              triggerDeepEnrichment(resolvedId, false);
            }
          }
        } else {
          setNotFound(true);
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        console.error('❌ خطأ في تحميل الكورس أو الدليل:', err?.message || err);
        setNotFound(true);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDeckData();

    return () => controller.abort();
  }, [deckParam, triggerDeepEnrichment]);

  const totalItems = useMemo(() => {
    if (!deck) return 0;
    if (hasCourse) return courseModules.length;
    const imgCount = Array.isArray(deck.images) ? deck.images.length : 0;
    const slideCount = Array.isArray(deck.slides) ? deck.slides.length : 0;
    return Math.max(imgCount, slideCount);
  }, [deck, hasCourse, courseModules]);

  const safeActiveIdx = Math.min(activeIdx, Math.max(0, totalItems - 1));

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!totalItems) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;

      if (e.key === 'Escape' && lightboxSrc) {
        setLightboxSrc('');
        return;
      }
      if (viewMode !== 'focus' && !lightboxSrc) return;

      if (e.key === 'ArrowLeft') {
        setActiveIdx((prev) => Math.min(prev + 1, totalItems - 1));
      } else if (e.key === 'ArrowRight') {
        setActiveIdx((prev) => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [totalItems, viewMode, lightboxSrc]);

  const handleCopySnippet = (text, key) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const handleDownloadAsset = (asset, modIndex) => {
    if (!asset?.content) return;
    const fallbackExt = isLikelyCodeAsset(asset) ? 'txt' : 'md';
    const filename = asset.filename || `xeriv-module-${modIndex + 1}.${fallbackExt}`;
    const blob = new Blob([asset.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen pt-28 pb-20 px-4 sm:px-8 font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
          isLight ? 'bg-[#F4F6FA]' : 'bg-[#030712]'
        }`}
        dir="rtl"
      >
        <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className={`h-10 w-64 rounded-xl ${isLight ? 'bg-slate-200' : 'bg-slate-900'}`} />
          <div
            className={`h-36 w-full rounded-3xl border ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-900/80 border-slate-800'
            }`}
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div
              className={`lg:col-span-4 h-[520px] rounded-3xl border ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
              }`}
            />
            <div
              className={`lg:col-span-8 h-[520px] rounded-3xl border ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
              }`}
            />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !deck || totalItems === 0) {
    return (
      <div
        className={`min-h-screen pt-32 px-6 text-center space-y-5 font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
          isLight ? 'bg-[#F4F6FA] text-slate-800' : 'bg-[#030712] text-slate-100'
        }`}
        dir="rtl"
      >
        <AlertCircle size={46} className="mx-auto text-rose-500" />
        <h2 className={`text-2xl font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>
          هذا الكورس أو الدليل غير موجود أو تم حذفه
        </h2>
        <p className={`text-sm max-w-md mx-auto ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
          تأكد من صحة الرابط أو ارجع إلى مكتبة الكورسات والأدلة التطبيقية لتصفح أحدث المسارات المنشورة.
        </p>
        <Link
          to="/decks"
          className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-6 py-3 rounded-xl text-sm transition-all shadow-md"
        >
          <ArrowRight size={16} /> العودة إلى المكتبة التطبيقية
        </Link>
      </div>
    );
  }

  const deckTitle =
    (hasCourse ? course.hero?.title : null) ||
    deck.title ||
    deck.articleTitle ||
    deck.topic ||
    'كورس تطبيقي متدرج';

  const deckExcerpt =
    (hasCourse ? course.hero?.subtitle : null) ||
    deck.excerpt ||
    deck.articleExcerpt ||
    deck.caption ||
    '';

  const deckCoverImage = resolveMediaUrl(
    deck.coverImage || course?.hero?.coverImage || ''
  );
  const hasValidCoverImage = Boolean(deckCoverImage) && !imgErrors[deckCoverImage];

  const triggerKeyword =
    deck.triggerKeyword || course?.hero?.keyword || course?.keyword || '';

  const forgeTarget = normalizeInternalRoute(
    deck.forgeCourseUrl || deck.forgeCourseSlug,
    '/forge',
    '/forge'
  );
  const pulseTarget = normalizeInternalRoute(
    deck.pulseArticleUrl || deck.pulseArticleSlug,
    '/article',
    '/pulse'
  );

  const handleShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyFullBrief = () => {
    if (hasCourse) {
      const lines = [
        `# ${deckTitle.replace(/\*/g, '')}`,
        deckExcerpt ? `> ${deckExcerpt.replace(/\*/g, '')}` : '',
        course.hero?.targetOutcome ? `**المخرج النهائي:** ${course.hero.targetOutcome}` : '',
        '',
        ...courseModules.map((m, i) => {
          const stepsText = (m.stepByStepExecution || [])
            .map(
              (st, k) =>
                `  ${k + 1}. **${st.title}**: ${st.instruction} (النتيجة: ${st.expectedResult || ''})`
            )
            .join('\n');
          return [
            `## الوحدة ${i + 1}: ${m.title}`,
            `**الهدف:** ${m.goal}`,
            `**الشرح من الصفر:** ${m.zeroToHeroConcept?.simpleExplanation || ''}`,
            stepsText ? `**خطوات التنفيذ:**\n${stepsText}` : '',
            m.practicalAsset?.content
              ? `**${m.practicalAsset.filename || m.practicalAsset.title}:**\n\`\`\`${m.practicalAsset.language || ''}\n${m.practicalAsset.content}\n\`\`\``
              : '',
            m.masteryPitfall?.commonMistake
              ? `**تنبيه المحترفين:** ${m.masteryPitfall.commonMistake} -> ${m.masteryPitfall.proSolution || ''}`
              : ''
          ]
            .filter(Boolean)
            .join('\n\n');
        }),
        '',
        `الرابط: ${window.location.href}`
      ].filter(Boolean);

      navigator.clipboard.writeText(lines.join('\n'));
    } else {
      const lines = [
        `# ${deckTitle.replace(/\*/g, '')}`,
        deckExcerpt ? `> ${deckExcerpt.replace(/\*/g, '')}` : '',
        '',
        ...(deck.slides || []).map((s, i) => {
          const cleanTitle = (s.title || `المرحلة ${i + 1}`).replace(/\*/g, '');
          const cleanText = (s.text || '').replace(/\*/g, '');
          const dd = s.deepDive;
          const block = [`## ${i + 1}. ${cleanTitle}`, cleanText];
          if (dd?.deepExplanation) {
            block.push(`\n**التحليل الهندسي:** ${dd.deepExplanation.replace(/\*/g, '')}`);
          }
          if (Array.isArray(dd?.actionableSteps) && dd.actionableSteps.length > 0) {
            block.push(
              `**خطوات التنفيذ:**\n${dd.actionableSteps
                .map((st, k) => `  ${k + 1}. ${String(st).replace(/\*/g, '')}`)
                .join('\n')}`
            );
          }
          if (dd?.blueprintCode) {
            block.push(
              `**${dd.blueprintTitle || 'قالب التطبيق'}:**\n\`\`\`\n${dd.blueprintCode}\n\`\`\``
            );
          }
          return block.join('\n');
        }),
        '',
        `الرابط: ${window.location.href}`
      ].filter(Boolean);

      navigator.clipboard.writeText(lines.join('\n'));
    }

    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2200);
  };

  // =========================================================================
  // مسار العرض 1: الكورس التطبيقي المتدرج (Zero-to-Hero Interactive Course)
  // =========================================================================
  if (hasCourse) {
    const activeModule = courseModules[safeActiveIdx] || courseModules[0];
    const progressPercent = Math.round((completedModules.length / courseModules.length) * 100);
    const isAllCompleted = completedModules.length === courseModules.length;
    const isCurrentModuleDone = completedModules.includes(safeActiveIdx);

    const linkedSlideIdx = activeModule?.sourceSlideNumber
      ? Math.max(0, Number(activeModule.sourceSlideNumber) - 1)
      : safeActiveIdx;
    const linkedSlide = deck.slides?.[linkedSlideIdx] || deck.slides?.[safeActiveIdx] || null;
    const linkedImage = resolveMediaUrl(
      deck.images?.[linkedSlideIdx] || deck.images?.[safeActiveIdx] || deckCoverImage || ''
    );
    const hasLinkedImage = Boolean(linkedImage) && !imgErrors[linkedImage];

    const assetIsCode = isLikelyCodeAsset(activeModule?.practicalAsset);

    return (
      <div
        className={`min-h-screen pt-24 pb-24 px-4 sm:px-8 relative overflow-hidden font-['Readex_Pro',sans-serif] transition-colors duration-300 selection:bg-cyan-500/30 ${
          isLight
            ? 'bg-[#F4F6FA] text-slate-800 selection:text-cyan-900'
            : 'bg-[#030712] text-slate-100 selection:text-cyan-200'
        }`}
        dir="rtl"
      >
        <div
          className={`pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-[950px] h-[360px] blur-[140px] rounded-full ${
            isLight ? 'bg-emerald-500/8' : 'bg-emerald-500/5'
          }`}
        />

        <div className="max-w-7xl mx-auto space-y-8 relative z-10">
          {/* 1. شريط التنقل العلوي */}
          <div
            className={`flex flex-wrap items-center justify-between gap-4 border-b pb-5 ${
              isLight ? 'border-slate-200/90' : 'border-slate-800/80'
            }`}
          >
            <Link
              to="/decks"
              className={`text-xs font-bold flex items-center gap-1.5 transition-colors ${
                isLight
                  ? 'text-slate-600 hover:text-emerald-700'
                  : 'text-slate-400 hover:text-emerald-400'
              }`}
            >
              <ArrowRight size={15} /> العودة إلى مكتبة الكورسات والأدلة
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className={`border p-1 rounded-xl flex items-center gap-1 ${
                  isLight
                    ? 'bg-white border-slate-200 shadow-xs'
                    : 'bg-slate-900/90 border-slate-800'
                }`}
              >
                <button
                  onClick={() => setViewMode('focus')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewMode === 'focus'
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <GraduationCap size={14} /> قاعة التطبيق
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid size={13} /> خريطة المنهج ({courseModules.length})
                </button>
              </div>

              <button
                onClick={handleCopyFullBrief}
                className={`border text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  isLight
                    ? 'bg-white border-slate-200 hover:border-emerald-400 text-slate-700 shadow-xs'
                    : 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/40 text-slate-200'
                }`}
              >
                {copiedBrief ? (
                  <Check size={14} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
                ) : (
                  <Copy size={14} />
                )}
                {copiedBrief ? 'تم نسخ الكورس كاملاً' : 'نسخ المنهج والأكواد'}
              </button>

              <button
                onClick={handleShareLink}
                className={`border text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  isLight
                    ? 'bg-white border-slate-200 hover:border-cyan-400 text-slate-700 shadow-xs'
                    : 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/40 text-slate-200'
                }`}
              >
                {copiedLink ? (
                  <CheckCircle2
                    size={14}
                    className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                  />
                ) : (
                  <Share2 size={14} />
                )}
                {copiedLink ? 'تم النسخ' : 'مشاركة'}
              </button>
            </div>
          </div>

          {/* 2. بطاقة الترحيب وتحقيق الوعد (Hero & Promise Banner) */}
          <div
            className={`border rounded-3xl p-6 md:p-8 space-y-6 transition-colors ${
              isLight
                ? 'bg-white border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.05)]'
                : 'bg-gradient-to-l from-slate-900/95 via-slate-900/75 to-[#060D19] border-slate-800/90 shadow-2xl'
            }`}
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              <div className="space-y-3.5 max-w-3xl flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black border ${
                      isLight
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    }`}
                  >
                    <Sparkles size={12} /> {course.courseModeLabel || 'مسار تطبيقي من الصفر'}
                  </span>
                  {triggerKeyword && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black border ${
                        isLight
                          ? 'bg-amber-50 border-amber-200 text-amber-800'
                          : 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                      }`}
                    >
                      💬 كلمة التفعيل: "{triggerKeyword}"
                    </span>
                  )}
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                      isLight
                        ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                        : 'bg-slate-950 border-slate-800 text-cyan-400'
                    }`}
                  >
                    {course.hero?.difficulty || 'من الصفر المطلق إلى الاحتراف'}
                  </span>
                </div>

                <h1
                  className={`text-2xl sm:text-4xl font-black leading-tight tracking-tight ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {deckTitle.replace(/\*/g, '')}
                </h1>

                {deckExcerpt && (
                  <p
                    className={`text-sm sm:text-base leading-relaxed max-w-2xl ${
                      isLight ? 'text-slate-600' : 'text-slate-300'
                    }`}
                  >
                    {deckExcerpt.replace(/\*/g, '')}
                  </p>
                )}

                {course.hero?.promiseBanner && (
                  <div
                    className={`p-3.5 rounded-2xl border text-xs sm:text-sm leading-relaxed ${
                      isLight
                        ? 'bg-cyan-50/80 border-cyan-200 text-cyan-950'
                        : 'bg-cyan-950/30 border-cyan-500/30 text-cyan-200'
                    }`}
                  >
                    🎯 {course.hero.promiseBanner}
                  </div>
                )}

                {course.hero?.targetOutcome && (
                  <div
                    className={`p-3.5 rounded-2xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                      isLight
                        ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                        : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                    }`}
                  >
                    <Target
                      size={18}
                      className={`shrink-0 mt-0.5 ${
                        isLight ? 'text-emerald-600' : 'text-emerald-400'
                      }`}
                    />
                    <div>
                      <strong className={isLight ? 'text-emerald-800' : 'text-emerald-300'}>
                        المخرج النهائي الملموس الذي ستبنيه بيدك:{' '}
                      </strong>
                      <span>{course.hero.targetOutcome}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* بطاقة الغلاف والتقدم والإشراف */}
              <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-4 w-full lg:w-[290px]">
                {hasValidCoverImage && (
                  <div
                    onClick={() => setLightboxSrc(deckCoverImage)}
                    className={`group relative rounded-2xl overflow-hidden border cursor-pointer shadow-lg aspect-video lg:aspect-[16/10] ${
                      isLight
                        ? 'border-slate-200 bg-slate-100'
                        : 'border-slate-800 bg-slate-950'
                    }`}
                  >
                    <img
                      src={deckCoverImage}
                      alt={deckTitle}
                      onError={() => markImageError(deckCoverImage)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end justify-between p-3">
                      <span className="text-[10px] font-bold text-slate-200 flex items-center gap-1">
                        <ImageIcon size={11} className="text-cyan-400" /> غلاف المسار
                      </span>
                      <span className="text-[10px] font-black text-cyan-300 bg-slate-950/80 px-2 py-0.5 rounded-md border border-slate-700/80 flex items-center gap-1">
                        <Maximize2 size={10} /> تكبير
                      </span>
                    </div>
                  </div>
                )}

                <div
                  className={`flex-1 border rounded-2xl p-5 space-y-4 ${
                    isLight
                      ? 'bg-slate-50/90 border-slate-200'
                      : 'bg-slate-950/95 border-slate-800'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-500 font-bold">إشراف وهندسة المسار</div>
                    <div
                      className={`text-sm font-black ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {deck.authorName || 'م. غربي محمد الشريف'}
                    </div>
                    <div
                      className={`text-[11px] font-bold ${
                        isLight ? 'text-emerald-700' : 'text-emerald-400'
                      }`}
                    >
                      {course.hero?.estimatedTime || `${courseModules.length} وحدات تطبيقية`}
                    </div>
                  </div>

                  <div
                    className={`pt-3 border-t space-y-2 ${
                      isLight ? 'border-slate-200' : 'border-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}
                      >
                        تقدمك في الكورس
                      </span>
                      <span
                        dir="ltr"
                        className={`font-mono font-black ${
                          isLight ? 'text-emerald-700' : 'text-emerald-400'
                        }`}
                      >
                        {completedModules.length}/{courseModules.length} ({progressPercent}%)
                      </span>
                    </div>
                    <div
                      className={`w-full h-2.5 rounded-full overflow-hidden ${
                        isLight ? 'bg-slate-200' : 'bg-slate-900'
                      }`}
                    >
                      <div
                        className="h-full bg-gradient-to-l from-emerald-400 to-cyan-400 transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* شريط البداية من الصفر ومحطات الإتقان */}
            {(course.prerequisitesFromZero?.length > 0 || course.masteryMilestones?.length > 0) && (
              <div
                className={`pt-4 border-t ${
                  isLight ? 'border-slate-200' : 'border-slate-800/80'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setShowZeroRoadmap((v) => !v)}
                  className={`text-xs font-black flex items-center gap-2 mb-3 cursor-pointer ${
                    isLight
                      ? 'text-slate-700 hover:text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Compass size={15} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />
                  <span>
                    {showZeroRoadmap
                      ? 'إخفاء متطلبات البداية من الصفر ومخرجات الإتقان ▲'
                      : 'عرض متطلبات البداية من الصفر ومخرجات الإتقان ▼'}
                  </span>
                </button>

                {showZeroRoadmap && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {course.prerequisitesFromZero?.length > 0 && (
                      <div
                        className={`border rounded-2xl p-4 space-y-2 ${
                          isLight
                            ? 'bg-slate-50/90 border-slate-200'
                            : 'bg-slate-950/70 border-slate-800/90'
                        }`}
                      >
                        <div
                          className={`text-xs font-black ${
                            isLight ? 'text-cyan-700' : 'text-cyan-400'
                          }`}
                        >
                          🟢 نقطة الانطلاق (بدون خبرة مسبقة):
                        </div>
                        <ul
                          className={`space-y-1.5 text-xs ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
                          {course.prerequisitesFromZero.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span
                                className={`font-bold ${
                                  isLight ? 'text-cyan-600' : 'text-cyan-400'
                                }`}
                              >
                                •
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {course.masteryMilestones?.length > 0 && (
                      <div
                        className={`border rounded-2xl p-4 space-y-2 ${
                          isLight
                            ? 'bg-slate-50/90 border-slate-200'
                            : 'bg-slate-950/70 border-slate-800/90'
                        }`}
                      >
                        <div
                          className={`text-xs font-black ${
                            isLight ? 'text-emerald-700' : 'text-emerald-400'
                          }`}
                        >
                          🏆 ما ستتقنه وتمتلكه بنهاية الكورس:
                        </div>
                        <ul
                          className={`space-y-1.5 text-xs ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
                          {course.masteryMilestones.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2
                                size={14}
                                className={`shrink-0 mt-0.5 ${
                                  isLight ? 'text-emerald-600' : 'text-emerald-400'
                                }`}
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. عرض الخريطة الكاملة أو قاعة التطبيق */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courseModules.map((mod, idx) => {
                const isDone = completedModules.includes(idx);
                return (
                  <div
                    key={mod.moduleNumber || idx}
                    onClick={() => {
                      setActiveIdx(idx);
                      setViewMode('focus');
                    }}
                    className={`cursor-pointer rounded-3xl p-6 border transition-all flex flex-col justify-between space-y-4 hover:-translate-y-1 ${
                      isDone
                        ? isLight
                          ? 'bg-emerald-50/70 border-emerald-300 shadow-[0_8px_24px_rgba(16,185,129,0.08)]'
                          : 'bg-emerald-950/20 border-emerald-500/40 shadow-xl'
                        : isLight
                        ? 'bg-white border-slate-200 hover:border-cyan-400 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                        : 'bg-slate-900/75 border-slate-800 hover:border-cyan-500/50 shadow-xl'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-xs font-black px-2.5 py-1 rounded-lg border ${
                            isLight
                              ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                              : 'bg-slate-950 border-slate-800 text-cyan-400'
                          }`}
                        >
                          الوحدة {String(mod.moduleNumber || idx + 1).padStart(2, '0')}
                        </span>
                        {isDone ? (
                          <span
                            className={`text-[11px] font-black flex items-center gap-1 ${
                              isLight ? 'text-emerald-700' : 'text-emerald-400'
                            }`}
                          >
                            <CheckCircle2 size={14} /> مكتملة
                          </span>
                        ) : (
                          <span className="text-[11px] font-mono text-slate-500">
                            {mod.duration || '20 دقيقة'}
                          </span>
                        )}
                      </div>

                      <h3
                        className={`text-lg font-black leading-snug ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {mod.title}
                      </h3>
                      <p
                        className={`text-xs leading-relaxed ${
                          isLight ? 'text-slate-600' : 'text-slate-300'
                        }`}
                      >
                        {mod.goal}
                      </p>

                      {mod.deliverableSummary && (
                        <div
                          className={`p-3 rounded-xl border text-[11px] ${
                            isLight
                              ? 'bg-slate-50 border-slate-200 text-emerald-800'
                              : 'bg-slate-950/80 border-slate-800/80 text-emerald-300'
                          }`}
                        >
                          <strong>المخرج العملي:</strong> {mod.deliverableSummary}
                        </div>
                      )}
                    </div>

                    <div
                      className={`pt-3 border-t flex items-center justify-between text-xs font-bold ${
                        isLight ? 'border-slate-200' : 'border-slate-800/80'
                      }`}
                    >
                      <span
                        className={`font-mono text-[11px] ${
                          isLight ? 'text-purple-700' : 'text-purple-300'
                        }`}
                      >
                        {mod.practicalAsset?.assetType || 'PRACTICAL'}
                      </span>
                      <span className={isLight ? 'text-cyan-700' : 'text-cyan-400'}>
                        ابدأ الوحدة ◄
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* العمود الأيمن: فهرس وحدات الكورس + الشريحة المرجعية */}
              <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
                <div
                  className={`border rounded-3xl p-4 space-y-3 ${
                    isLight
                      ? 'bg-white border-slate-200 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-slate-900/85 border-slate-800 shadow-xl'
                  }`}
                >
                  <div className="flex items-center justify-between px-2 pt-1">
                    <span
                      className={`text-xs font-black flex items-center gap-2 ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      <Layers
                        size={15}
                        className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                      />
                      فهرس الوحدات التطبيقية
                    </span>
                    <span
                      dir="ltr"
                      className={`text-[11px] font-mono ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      {safeActiveIdx + 1} / {courseModules.length}
                    </span>
                  </div>

                  <div className="space-y-2 max-h-[420px] overflow-y-auto pl-1 custom-scrollbar">
                    {courseModules.map((mod, idx) => {
                      const isActive = idx === safeActiveIdx;
                      const isDone = completedModules.includes(idx);
                      return (
                        <button
                          key={mod.moduleNumber || idx}
                          onClick={() => setActiveIdx(idx)}
                          className={`w-full text-right p-3 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                            isActive
                              ? isLight
                                ? 'bg-emerald-50/90 border-emerald-400 text-slate-900 shadow-xs'
                                : 'bg-emerald-500/15 border-emerald-500/50 text-white shadow-md'
                              : isDone
                              ? isLight
                                ? 'bg-slate-50 border-emerald-200 text-slate-700 hover:border-emerald-300'
                                : 'bg-slate-950/60 border-emerald-500/25 text-slate-300 hover:border-emerald-500/40'
                              : isLight
                              ? 'bg-slate-50/60 border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                              : 'bg-slate-950/80 border-slate-800/90 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isDone ? (
                              <CheckCircle2
                                size={17}
                                className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                              />
                            ) : (
                              <Circle
                                size={17}
                                className={
                                  isActive
                                    ? isLight
                                      ? 'text-emerald-600'
                                      : 'text-emerald-400'
                                    : isLight
                                    ? 'text-slate-400'
                                    : 'text-slate-600'
                                }
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-[10px] font-mono font-bold ${
                                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                                }`}
                              >
                                الوحدة 0{mod.moduleNumber || idx + 1}
                              </span>
                              {mod.duration && (
                                <span className="text-[10px] text-slate-500">{mod.duration}</span>
                              )}
                            </div>
                            <div className="text-xs font-black leading-snug mt-0.5 line-clamp-2">
                              {mod.title}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* الشريحة البصرية المرجعية من المنشور */}
                {(hasLinkedImage || linkedSlide) && (
                  <div
                    className={`border rounded-3xl overflow-hidden ${
                      isLight
                        ? 'bg-white border-slate-200 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                        : 'bg-slate-900/70 border-slate-800 shadow-xl'
                    }`}
                  >
                    <div
                      className={`px-4 py-2.5 border-b flex items-center justify-between text-[11px] font-bold ${
                        isLight
                          ? 'border-slate-200 bg-slate-50/80 text-slate-600'
                          : 'border-slate-800 text-slate-400'
                      }`}
                    >
                      <span>الشريحة المرجعية من المنشور</span>
                      {hasLinkedImage && (
                        <button
                          onClick={() => setLightboxSrc(linkedImage)}
                          className={`hover:underline flex items-center gap-1 cursor-pointer ${
                            isLight ? 'text-cyan-700' : 'text-cyan-400'
                          }`}
                        >
                          <Maximize2 size={12} /> تكبير
                        </button>
                      )}
                    </div>
                    {hasLinkedImage ? (
                      <img
                        src={linkedImage}
                        alt={activeModule.title}
                        onError={() => markImageError(linkedImage)}
                        onClick={() => setLightboxSrc(linkedImage)}
                        className="w-full h-auto block cursor-zoom-in"
                      />
                    ) : (
                      <SynthesizedTacticalCard
                        slide={linkedSlide}
                        index={linkedSlideIdx}
                        total={Math.max(deck.slides?.length || 1, courseModules.length)}
                        title={deckTitle}
                        category={course.courseModeLabel}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* العمود الأيسر: مساحة التعلم والتطبيق للوحدة النشطة */}
              <div className="lg:col-span-8 space-y-6">
                <div
                  className={`border rounded-3xl p-6 md:p-8 space-y-7 transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.05)]'
                      : 'bg-slate-900/85 border-slate-800 shadow-2xl'
                  }`}
                >
                  {/* رأس الوحدة */}
                  <div
                    className={`space-y-3 border-b pb-5 ${
                      isLight ? 'border-slate-200' : 'border-slate-800/80'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-2 text-xs font-black border px-3 py-1 rounded-full ${
                          isLight
                            ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                            : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                        }`}
                      >
                        الوحدة 0{activeModule.moduleNumber || safeActiveIdx + 1} من{' '}
                        {courseModules.length}
                      </span>
                      <span className="text-xs font-mono text-slate-500">
                        {activeModule.duration || 'تطبيق عملي'}
                      </span>
                    </div>

                    <h2
                      className={`text-2xl md:text-3xl font-black leading-snug ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {activeModule.title}
                    </h2>

                    <div
                      className={`flex flex-wrap items-center gap-3 text-xs ${
                        isLight ? 'text-slate-700' : 'text-slate-300'
                      }`}
                    >
                      <span
                        className={`border px-3 py-1.5 rounded-xl ${
                          isLight
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-slate-950 border-slate-800'
                        }`}
                      >
                        <strong className={isLight ? 'text-cyan-700' : 'text-cyan-400'}>
                          الهدف:
                        </strong>{' '}
                        {activeModule.goal}
                      </span>
                      {activeModule.deliverableSummary && (
                        <span
                          className={`border px-3 py-1.5 rounded-xl ${
                            isLight
                              ? 'bg-emerald-50/70 border-emerald-200'
                              : 'bg-slate-950 border-slate-800'
                          }`}
                        >
                          <strong className={isLight ? 'text-emerald-700' : 'text-emerald-400'}>
                            المخرج:
                          </strong>{' '}
                          {activeModule.deliverableSummary}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* الطبقة 1: الشرح من الصفر المطلق */}
                  {activeModule.zeroToHeroConcept && (
                    <div className="space-y-3">
                      <div
                        className={`flex items-center gap-2 text-sm font-black ${
                          isLight ? 'text-cyan-700' : 'text-cyan-400'
                        }`}
                      >
                        <Lightbulb size={17} />
                        <span>1. الفهم من الصفر المطلق (Zero-to-Hero Concept)</span>
                      </div>

                      <div
                        className={`border rounded-2xl p-5 space-y-3.5 ${
                          isLight
                            ? 'bg-slate-50/90 border-slate-200'
                            : 'bg-slate-950/80 border-slate-800'
                        }`}
                      >
                        <p
                          className={`text-sm sm:text-[15px] leading-loose ${
                            isLight ? 'text-slate-700' : 'text-slate-200'
                          }`}
                        >
                          {renderHighlightedText(
                            activeModule.zeroToHeroConcept.simpleExplanation,
                            isLight
                          )}
                        </p>

                        {activeModule.zeroToHeroConcept.realWorldAnalogy && (
                          <div
                            className={`p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed ${
                              isLight
                                ? 'bg-indigo-50/80 border-indigo-200 text-indigo-950'
                                : 'bg-indigo-950/30 border-indigo-500/30 text-indigo-200'
                            }`}
                          >
                            <strong>💡 تشبيه واقعي يرسّخ الفكرة: </strong>
                            {activeModule.zeroToHeroConcept.realWorldAnalogy}
                          </div>
                        )}

                        {activeModule.zeroToHeroConcept.whyItMatters && (
                          <div
                            className={`text-xs ${
                              isLight ? 'text-slate-600' : 'text-slate-400'
                            }`}
                          >
                            <strong className={isLight ? 'text-emerald-700' : 'text-emerald-400'}>
                              لماذا هذه الخطوة أساسية؟{' '}
                            </strong>
                            {activeModule.zeroToHeroConcept.whyItMatters}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* الطبقة 2: التجهيز والأدوات */}
                  {activeModule.prerequisitesAndSetup && (
                    <div className="space-y-3">
                      <div
                        className={`flex items-center gap-2 text-sm font-black ${
                          isLight ? 'text-amber-700' : 'text-amber-400'
                        }`}
                      >
                        <Wrench size={16} />
                        <span>2. التجهيز والأدوات المطلوبة للبدء</span>
                      </div>

                      <div
                        className={`border rounded-2xl p-5 space-y-3 ${
                          isLight
                            ? 'bg-slate-50/90 border-slate-200'
                            : 'bg-slate-950/80 border-slate-800'
                        }`}
                      >
                        {Array.isArray(activeModule.prerequisitesAndSetup.toolsNeeded) &&
                          activeModule.prerequisitesAndSetup.toolsNeeded.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-xs font-bold ${
                                  isLight ? 'text-slate-600' : 'text-slate-400'
                                }`}
                              >
                                الأدوات:
                              </span>
                              {activeModule.prerequisitesAndSetup.toolsNeeded.map((tool, tIdx) => (
                                <span
                                  key={tIdx}
                                  className={`text-xs font-bold border px-2.5 py-1 rounded-lg ${
                                    isLight
                                      ? 'bg-white border-slate-200 text-slate-800'
                                      : 'bg-slate-900 border-slate-700 text-slate-200'
                                  }`}
                                >
                                  {tool}
                                </span>
                              ))}
                            </div>
                          )}

                        {activeModule.prerequisitesAndSetup.setupCommandOrAction && (
                          <div className="space-y-1.5">
                            <div
                              className={`flex items-center justify-between text-[11px] ${
                                isLight ? 'text-slate-600' : 'text-slate-400'
                              }`}
                            >
                              <span>أمر التجهيز أو الإجراء التحضيري:</span>
                              <button
                                onClick={() =>
                                  handleCopySnippet(
                                    activeModule.prerequisitesAndSetup.setupCommandOrAction,
                                    `setup_${safeActiveIdx}`
                                  )
                                }
                                className={`hover:underline flex items-center gap-1 font-bold cursor-pointer ${
                                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                                }`}
                              >
                                {copiedKey === `setup_${safeActiveIdx}` ? (
                                  <>
                                    <Check size={12} /> تم النسخ
                                  </>
                                ) : (
                                  <>
                                    <Copy size={12} /> نسخ الأمر
                                  </>
                                )}
                              </button>
                            </div>
                            <pre
                              dir="ltr"
                              className="p-3 rounded-xl bg-[#050914] border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap shadow-sm"
                            >
                              {activeModule.prerequisitesAndSetup.setupCommandOrAction}
                            </pre>
                          </div>
                        )}

                        {Array.isArray(activeModule.prerequisitesAndSetup.filesTouched) &&
                          activeModule.prerequisitesAndSetup.filesTouched.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <span className="text-[11px] text-slate-500">الملفات المستهدفة:</span>
                              {activeModule.prerequisitesAndSetup.filesTouched.map((f, fIdx) => (
                                <span
                                  key={fIdx}
                                  dir="ltr"
                                  className={`text-[11px] font-mono border px-2 py-0.5 rounded ${
                                    isLight
                                      ? 'bg-purple-50 border-purple-200 text-purple-800'
                                      : 'bg-purple-500/10 border-purple-500/30 text-purple-300'
                                  }`}
                                >
                                  {f}
                                </span>
                              ))}
                            </div>
                          )}
                      </div>
                    </div>
                  )}

                  {/* الطبقة 3: التنفيذ التفاعلي خطوة بخطوة */}
                  {Array.isArray(activeModule.stepByStepExecution) &&
                    activeModule.stepByStepExecution.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div
                            className={`flex items-center gap-2 text-sm font-black ${
                              isLight ? 'text-emerald-700' : 'text-emerald-400'
                            }`}
                          >
                            <Activity size={17} />
                            <span>
                              3. التنفيذ العملي خطوة بخطوة (اضغط على كل خطوة عند إنجازها)
                            </span>
                          </div>
                          <span
                            dir="ltr"
                            className={`text-[11px] font-mono ${
                              isLight ? 'text-slate-600' : 'text-slate-400'
                            }`}
                          >
                            {(completedSteps[safeActiveIdx] || []).length} /{' '}
                            {activeModule.stepByStepExecution.length}
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          {activeModule.stepByStepExecution.map((st, sIdx) => {
                            const stepDone = (completedSteps[safeActiveIdx] || []).includes(sIdx);
                            return (
                              <div
                                key={st.stepNumber || sIdx}
                                onClick={() => toggleStepComplete(safeActiveIdx, sIdx)}
                                className={`cursor-pointer p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                                  stepDone
                                    ? isLight
                                      ? 'bg-emerald-50/75 border-emerald-300'
                                      : 'bg-emerald-950/20 border-emerald-500/40'
                                    : isLight
                                    ? 'bg-slate-50/80 border-slate-200 hover:border-slate-300'
                                    : 'bg-slate-950/85 border-slate-800 hover:border-slate-700'
                                }`}
                              >
                                <div className="mt-0.5 shrink-0">
                                  {stepDone ? (
                                    <CheckCircle2
                                      size={20}
                                      className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                                    />
                                  ) : (
                                    <span
                                      className={`w-6 h-6 rounded-lg border font-mono text-xs font-black flex items-center justify-center ${
                                        isLight
                                          ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                                          : 'bg-cyan-500/15 border-cyan-500/35 text-cyan-300'
                                      }`}
                                    >
                                      {st.stepNumber || sIdx + 1}
                                    </span>
                                  )}
                                </div>

                                <div className="space-y-1.5 flex-1">
                                  <div
                                    className={`text-sm font-black ${
                                      stepDone
                                        ? isLight
                                          ? 'text-emerald-800 line-through opacity-80'
                                          : 'text-emerald-300 line-through opacity-80'
                                        : isLight
                                        ? 'text-slate-900'
                                        : 'text-white'
                                    }`}
                                  >
                                    {st.title}
                                  </div>
                                  <p
                                    className={`text-xs sm:text-sm leading-relaxed ${
                                      isLight ? 'text-slate-700' : 'text-slate-300'
                                    }`}
                                  >
                                    {renderHighlightedText(st.instruction, isLight)}
                                  </p>
                                  {st.expectedResult && (
                                    <div
                                      className={`text-[11px] border px-3 py-1.5 rounded-lg inline-block ${
                                        isLight
                                          ? 'text-cyan-900 bg-cyan-50 border-cyan-200'
                                          : 'text-cyan-300 bg-cyan-950/30 border-cyan-500/25'
                                      }`}
                                    >
                                      <strong>النتيجة المتوقعة:</strong> {st.expectedResult}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  {/* الطبقة 4: الأصل التطبيقي الجاهز للنسخ والتحميل */}
                  {activeModule.practicalAsset?.content && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div
                          className={`flex items-center gap-2 text-sm font-black ${
                            isLight ? 'text-purple-700' : 'text-purple-300'
                          }`}
                        >
                          <Code2 size={17} />
                          <span>
                            4. {activeModule.practicalAsset.title || 'الأصل التطبيقي الكامل'}
                          </span>
                          {activeModule.practicalAsset.filename && (
                            <span
                              dir="ltr"
                              className={`text-xs font-mono border px-2.5 py-0.5 rounded-lg ${
                                isLight
                                  ? 'bg-purple-50 border-purple-200 text-purple-800'
                                  : 'bg-purple-500/15 border-purple-500/30 text-purple-200'
                              }`}
                            >
                              {activeModule.practicalAsset.filename}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleDownloadAsset(activeModule.practicalAsset, safeActiveIdx)
                            }
                            className={`text-xs font-bold border px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                              isLight
                                ? 'text-slate-700 hover:text-slate-950 bg-slate-50 border-slate-200 hover:border-purple-400'
                                : 'text-slate-200 hover:text-white bg-slate-950 border-slate-700 hover:border-purple-500/50'
                            }`}
                          >
                            <Download size={13} /> تحميل الملف
                          </button>
                          <button
                            onClick={() =>
                              handleCopySnippet(
                                activeModule.practicalAsset.content,
                                `asset_${safeActiveIdx}`
                              )
                            }
                            className="text-xs font-black text-slate-950 bg-emerald-400 hover:bg-emerald-300 px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                          >
                            {copiedKey === `asset_${safeActiveIdx}` ? (
                              <>
                                <Check size={13} /> تم النسخ!
                              </>
                            ) : (
                              <>
                                <Copy size={13} /> نسخ الكود / القالب
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <pre
                        dir={assetIsCode ? 'ltr' : 'auto'}
                        className="p-5 rounded-2xl bg-[#050914] border border-slate-800 text-xs sm:text-[13px] font-mono text-cyan-100 overflow-x-auto leading-relaxed whitespace-pre-wrap max-h-[460px] shadow-md"
                      >
                        {activeModule.practicalAsset.content}
                      </pre>

                      {Array.isArray(activeModule.practicalAsset.keyTakeaways) &&
                        activeModule.practicalAsset.keyTakeaways.length > 0 && (
                          <div
                            className={`border rounded-2xl p-4 space-y-1.5 ${
                              isLight
                                ? 'bg-slate-50 border-slate-200'
                                : 'bg-slate-950/70 border-slate-800/80'
                            }`}
                          >
                            <div
                              className={`text-xs font-black ${
                                isLight ? 'text-purple-700' : 'text-purple-300'
                              }`}
                            >
                              📌 نقاط هندسية مهمة في هذا الأصل:
                            </div>
                            <ul
                              className={`space-y-1 text-xs ${
                                isLight ? 'text-slate-700' : 'text-slate-300'
                              }`}
                            >
                              {activeModule.practicalAsset.keyTakeaways.map((kt, kIdx) => (
                                <li key={kIdx} className="flex items-start gap-2">
                                  <span
                                    className={`font-bold ${
                                      isLight ? 'text-purple-600' : 'text-purple-400'
                                    }`}
                                  >
                                    •
                                  </span>
                                  <span>{kt}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                    </div>
                  )}

                  {/* الطبقة 5: اختبار التحقق الميداني وسؤال الفهم التفاعلي */}
                  {activeModule.verificationTest && (
                    <div className="space-y-3">
                      <div
                        className={`flex items-center gap-2 text-sm font-black ${
                          isLight ? 'text-cyan-700' : 'text-cyan-300'
                        }`}
                      >
                        <ShieldCheck size={17} />
                        <span>
                          5. {activeModule.verificationTest.title || 'اختبار التحقق الميداني'}
                        </span>
                      </div>

                      <div
                        className={`border rounded-2xl p-5 space-y-4 ${
                          isLight
                            ? 'bg-cyan-50/50 border-cyan-200'
                            : 'bg-cyan-950/20 border-cyan-500/30'
                        }`}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                          <div
                            className={`border p-3.5 rounded-xl space-y-1 ${
                              isLight
                                ? 'bg-white border-slate-200'
                                : 'bg-slate-950/80 border-slate-800'
                            }`}
                          >
                            <div
                              className={`font-black ${
                                isLight ? 'text-cyan-700' : 'text-cyan-400'
                              }`}
                            >
                              كيف تختبر عملك الآن؟
                            </div>
                            <p
                              className={`leading-relaxed ${
                                isLight ? 'text-slate-700' : 'text-slate-200'
                              }`}
                            >
                              {activeModule.verificationTest.howToTest}
                            </p>
                          </div>
                          <div
                            className={`border p-3.5 rounded-xl space-y-1 ${
                              isLight
                                ? 'bg-white border-slate-200'
                                : 'bg-slate-950/80 border-slate-800'
                            }`}
                          >
                            <div
                              className={`font-black ${
                                isLight ? 'text-emerald-700' : 'text-emerald-400'
                              }`}
                            >
                              المخرج الصحيح المتوقع:
                            </div>
                            <p
                              className={`leading-relaxed ${
                                isLight ? 'text-slate-700' : 'text-slate-200'
                              }`}
                            >
                              {activeModule.verificationTest.expectedOutput}
                            </p>
                          </div>
                        </div>

                        {activeModule.verificationTest.quickQuizQuestion && (
                          <div
                            className={`pt-3 border-t space-y-2.5 ${
                              isLight ? 'border-cyan-200' : 'border-cyan-500/20'
                            }`}
                          >
                            <div
                              className={`flex items-start gap-2 text-xs sm:text-sm font-bold ${
                                isLight ? 'text-slate-900' : 'text-white'
                              }`}
                            >
                              <HelpCircle
                                size={17}
                                className={`shrink-0 mt-0.5 ${
                                  isLight ? 'text-amber-600' : 'text-amber-400'
                                }`}
                              />
                              <span>
                                سؤال تثبيت المعلومة:{' '}
                                {activeModule.verificationTest.quickQuizQuestion}
                              </span>
                            </div>

                            {revealedQuizzes[safeActiveIdx] ? (
                              <div
                                className={`p-3.5 rounded-xl border text-xs sm:text-sm ${
                                  isLight
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                    : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                                }`}
                              >
                                <strong>✅ الإجابة النموذجية: </strong>
                                {activeModule.verificationTest.quickQuizAnswer}
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedQuizzes((prev) => ({
                                    ...prev,
                                    [safeActiveIdx]: true
                                  }))
                                }
                                className={`text-xs font-black border px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                                  isLight
                                    ? 'text-amber-800 bg-amber-50 hover:bg-amber-100 border-amber-300'
                                    : 'text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/35'
                                }`}
                              >
                                <Eye size={14} /> إظهار الإجابة النموذجية
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* الطبقة 6: فخ المبتدئين وحل المحترفين */}
                  {activeModule.masteryPitfall && (
                    <div
                      className={`border rounded-2xl p-5 flex items-start gap-3.5 ${
                        isLight
                          ? 'bg-amber-50/75 border-amber-200'
                          : 'bg-amber-950/20 border-amber-500/30'
                      }`}
                    >
                      <AlertTriangle
                        size={20}
                        className={`shrink-0 mt-0.5 ${
                          isLight ? 'text-amber-600' : 'text-amber-400'
                        }`}
                      />
                      <div className="space-y-1.5 text-xs sm:text-sm">
                        <div
                          className={`font-black ${
                            isLight ? 'text-amber-900' : 'text-amber-300'
                          }`}
                        >
                          ⚠️ فخ شائع يقع فيه المبتدئون: {activeModule.masteryPitfall.commonMistake}
                        </div>
                        {activeModule.masteryPitfall.whyItHappens && (
                          <p
                            className={isLight ? 'text-amber-900/85' : 'text-amber-100/80'}
                          >
                            <strong>لماذا يحدث؟ </strong>
                            {activeModule.masteryPitfall.whyItHappens}
                          </p>
                        )}
                        {activeModule.masteryPitfall.proSolution && (
                          <p
                            className={`font-bold ${
                              isLight ? 'text-emerald-800' : 'text-emerald-300'
                            }`}
                          >
                            <strong>✅ حل المحترفين: </strong>
                            {activeModule.masteryPitfall.proSolution}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* شريط التنقل وإتمام الوحدة */}
                  <div
                    className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${
                      isLight ? 'border-slate-200' : 'border-slate-800/80'
                    }`}
                  >
                    <button
                      onClick={() => setActiveIdx((prev) => Math.max(prev - 1, 0))}
                      disabled={safeActiveIdx === 0}
                      className={`px-4 py-2.5 rounded-xl border text-xs font-bold disabled:opacity-30 flex items-center gap-1.5 transition-all cursor-pointer ${
                        isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <ChevronRight size={15} /> الوحدة السابقة
                    </button>

                    <button
                      onClick={() => toggleModuleComplete(safeActiveIdx)}
                      className={`px-6 py-3 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 transition-all shadow-lg cursor-pointer ${
                        isCurrentModuleDone
                          ? isLight
                            ? 'bg-emerald-50 border border-emerald-300 text-emerald-800 shadow-emerald-500/5'
                            : 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                          : 'bg-gradient-to-l from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950'
                      }`}
                    >
                      <CheckCircle2 size={17} />
                      {isCurrentModuleDone
                        ? 'تم إتمام هذه الوحدة ✓ (اضغط للإلغاء)'
                        : safeActiveIdx < courseModules.length - 1
                        ? 'أتممت التطبيق — انتقل للوحدة التالية ◄'
                        : 'إتمام الوحدة الأخيرة والتخرج من المسار 🏆'}
                    </button>
                  </div>
                </div>

                {/* بطاقة التخرج والانتقال لمنظومة XERIV */}
                <div
                  className={`rounded-3xl p-6 md:p-7 border space-y-5 transition-all ${
                    isAllCompleted
                      ? isLight
                        ? 'bg-gradient-to-l from-emerald-50 via-white to-cyan-50/50 border-emerald-300 shadow-lg'
                        : 'bg-gradient-to-l from-emerald-950/50 via-slate-900 to-[#060C18] border-emerald-500/50 shadow-[0_0_40px_rgba(16,185,129,0.15)]'
                      : isLight
                      ? 'bg-white border-slate-200 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-gradient-to-l from-slate-900/90 to-[#060C18] border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${
                        isLight
                          ? 'bg-amber-50 border-amber-200 text-amber-600'
                          : 'bg-amber-500/15 border-amber-500/35 text-amber-400'
                      }`}
                    >
                      <Award size={24} />
                    </div>
                    <div className="space-y-1">
                      <div
                        className={`text-xs font-black uppercase ${
                          isLight ? 'text-amber-700' : 'text-amber-400'
                        }`}
                      >
                        {isAllCompleted
                          ? '🎉 تهانينا! لقد أتممت جميع وحدات الكورس التطبيقي'
                          : 'الخطوة التالية بعد التطبيق العملي'}
                      </div>
                      <h3
                        className={`text-lg font-black ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {course.finalGraduation?.headline ||
                          'واصل البناء والتوسع داخل منظومة XERIV'}
                      </h3>
                      <p
                        className={`text-xs sm:text-sm leading-relaxed ${
                          isLight ? 'text-slate-600' : 'text-slate-300'
                        }`}
                      >
                        {course.finalGraduation?.summary ||
                          'يمكنك الآن توسيع مشروعك عبر مختبر XERIV Forge أو قراءة التحليلات المعمقة في XERIV Pulse.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <Link
                      to={forgeTarget}
                      className="bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs sm:text-sm py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(245,158,11,0.25)] transition-all"
                    >
                      <GraduationCap size={19} />
                      <span>متابعة التطوير في XERIV Forge</span>
                    </Link>

                    <Link
                      to={pulseTarget}
                      className={`border font-bold text-xs sm:text-sm py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 transition-all ${
                        isLight
                          ? 'bg-slate-50 hover:bg-slate-100 border-cyan-300 text-cyan-800'
                          : 'bg-slate-950 hover:bg-slate-900 border-cyan-500/40 text-cyan-300'
                      }`}
                    >
                      <BookOpen size={18} />
                      <span>استكشاف مقالات XERIV Pulse</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {lightboxSrc && (
          <div
            onClick={() => setLightboxSrc('')}
            className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <button
              onClick={() => setLightboxSrc('')}
              className="absolute top-6 left-6 w-11 h-11 rounded-full bg-slate-900 border border-slate-700 text-white flex items-center justify-center hover:border-cyan-400 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
            <img
              src={resolveMediaUrl(lightboxSrc)}
              alt={activeModule.title}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] max-w-[85vw] rounded-2xl border border-slate-800 shadow-2xl select-none"
            />
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // مسار العرض 2: التوافق العكسي مع الأدلة البصرية السابقة (Legacy Decks)
  // =========================================================================
  const currentSlide = deck.slides?.[safeActiveIdx] || null;
  const deepDive = currentSlide?.deepDive || null;
  const currentImage = resolveMediaUrl(
    deck.images?.[safeActiveIdx] || (safeActiveIdx === 0 ? deckCoverImage : null) || ''
  );
  const hasValidImage = Boolean(currentImage) && !imgErrors[currentImage];

  return (
    <div
      className={`min-h-screen pt-24 pb-24 px-4 sm:px-8 relative overflow-hidden font-['Readex_Pro',sans-serif] transition-colors duration-300 selection:bg-cyan-500/30 ${
        isLight
          ? 'bg-[#F4F6FA] text-slate-800 selection:text-cyan-900'
          : 'bg-[#030712] text-slate-100 selection:text-cyan-200'
      }`}
      dir="rtl"
    >
      <div
        className={`pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-[900px] h-[340px] blur-[130px] rounded-full ${
          isLight ? 'bg-cyan-500/8' : 'bg-cyan-500/5'
        }`}
      />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-b pb-5 ${
            isLight ? 'border-slate-200/90' : 'border-slate-800/80'
          }`}
        >
          <Link
            to="/decks"
            className={`text-xs font-bold flex items-center gap-1.5 transition-colors ${
              isLight
                ? 'text-slate-600 hover:text-cyan-700'
                : 'text-slate-400 hover:text-cyan-400'
            }`}
          >
            <ArrowRight size={15} /> العودة إلى غرفة الأدلة البصرية
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className={`border p-1 rounded-xl flex items-center gap-1 ${
                isLight
                  ? 'bg-white border-slate-200 shadow-xs'
                  : 'bg-slate-900/90 border-slate-800'
              }`}
            >
              <button
                onClick={() => setViewMode('focus')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'focus'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Crosshair size={13} /> غرفة القيادة
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid size={13} /> الخريطة الكاملة ({totalItems})
              </button>
            </div>

            <button
              onClick={() => triggerDeepEnrichment(deck._id || deckParam, true)}
              disabled={enriching}
              className={`border text-xs font-black px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer ${
                isLight
                  ? 'bg-cyan-50 border-cyan-200 hover:border-cyan-400 text-cyan-800'
                  : 'bg-slate-900/90 border-cyan-500/30 hover:border-cyan-400 text-cyan-300'
              }`}
            >
              <RefreshCw size={13} className={enriching ? 'animate-spin' : ''} />
              {enriching ? 'جاري التعميق...' : 'تعميق بالذكاء الاصطناعي'}
            </button>

            <button
              onClick={handleCopyFullBrief}
              className={`border text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                isLight
                  ? 'bg-white border-slate-200 hover:border-emerald-400 text-slate-700 shadow-xs'
                  : 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/40 text-slate-200'
              }`}
            >
              {copiedBrief ? (
                <Check size={14} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
              ) : (
                <Copy size={14} />
              )}
              {copiedBrief ? 'تم نسخ الملف الكامل' : 'نسخ الملف الهندسي'}
            </button>

            <button
              onClick={handleShareLink}
              className={`border text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                isLight
                  ? 'bg-white border-slate-200 hover:border-cyan-400 text-slate-700 shadow-xs'
                  : 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/40 text-slate-200'
              }`}
            >
              {copiedLink ? (
                <CheckCircle2
                  size={14}
                  className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                />
              ) : (
                <Share2 size={14} />
              )}
              {copiedLink ? 'تم النسخ' : 'مشاركة'}
            </button>
          </div>
        </div>

        <div
          className={`border rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-colors ${
            isLight
              ? 'bg-white border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.05)]'
              : 'bg-gradient-to-l from-slate-900/90 via-slate-900/60 to-[#060B16] border-slate-800/90 shadow-2xl'
          }`}
        >
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black border ${
                  isLight
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                }`}
              >
                <Terminal size={12} /> TACTICAL PLAYBOOK • {totalItems} PHASES
              </span>
              {deck.category && (
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                    isLight
                      ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                      : 'bg-slate-950 border-slate-800 text-cyan-400'
                  }`}
                >
                  {deck.category}
                </span>
              )}
              {triggerKeyword && (
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                    isLight
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  }`}
                >
                  💬 "{triggerKeyword}"
                </span>
              )}
            </div>

            <h1
              className={`text-2xl sm:text-4xl font-black leading-tight tracking-tight ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {deckTitle.replace(/\*/g, '')}
            </h1>

            {deckExcerpt && (
              <p
                className={`text-sm leading-relaxed max-w-2xl ${
                  isLight ? 'text-slate-600' : 'text-slate-400'
                }`}
              >
                {deckExcerpt.replace(/\*/g, '')}
              </p>
            )}
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-3 min-w-[230px]">
            {hasValidCoverImage && (
              <div
                onClick={() => setLightboxSrc(deckCoverImage)}
                className={`group relative rounded-2xl overflow-hidden border cursor-pointer shadow-lg aspect-video ${
                  isLight
                    ? 'border-slate-200 bg-slate-100'
                    : 'border-slate-800 bg-slate-950'
                }`}
              >
                <img
                  src={deckCoverImage}
                  alt={deckTitle}
                  onError={() => markImageError(deckCoverImage)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end justify-between p-2.5">
                  <span className="text-[10px] font-bold text-slate-200">غلاف الدليل</span>
                  <span className="text-[10px] font-black text-cyan-300 flex items-center gap-1">
                    <Maximize2 size={10} /> تكبير
                  </span>
                </div>
              </div>
            )}

            <div
              className={`border rounded-2xl p-4 space-y-2.5 ${
                isLight
                  ? 'bg-slate-50/90 border-slate-200'
                  : 'bg-slate-950/90 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  نسبة الاستيعاب
                </span>
                <span
                  dir="ltr"
                  className={`font-mono font-black ${
                    isLight ? 'text-cyan-700' : 'text-cyan-400'
                  }`}
                >
                  {safeActiveIdx + 1}/{totalItems} (
                  {Math.round(((safeActiveIdx + 1) / totalItems) * 100)}%)
                </span>
              </div>
              <div
                className={`w-full h-2 rounded-full overflow-hidden ${
                  isLight ? 'bg-slate-200' : 'bg-slate-900'
                }`}
              >
                <div
                  className="h-full bg-gradient-to-l from-cyan-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${((safeActiveIdx + 1) / totalItems) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {enrichError && (
          <div
            className={`border rounded-2xl px-5 py-3 text-xs font-bold ${
              isLight
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-amber-950/30 border-amber-500/30 text-amber-300'
            }`}
          >
            {enrichError}
          </div>
        )}

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: totalItems }).map((_, idx) => {
              const s = deck.slides?.[idx] || null;
              const img = resolveMediaUrl(deck.images?.[idx] || '');
              const validImg = Boolean(img) && !imgErrors[img];
              return (
                <div
                  key={idx}
                  onClick={() => {
                    setActiveIdx(idx);
                    setViewMode('focus');
                  }}
                  className={`cursor-pointer rounded-3xl overflow-hidden border transition-all flex flex-col justify-between hover:-translate-y-1 ${
                    idx === safeActiveIdx
                      ? isLight
                        ? 'bg-cyan-50/60 border-cyan-400 shadow-md'
                        : 'bg-cyan-950/20 border-cyan-500/50 shadow-xl'
                      : isLight
                      ? 'bg-white border-slate-200 hover:border-cyan-400 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-slate-900/75 border-slate-800 hover:border-cyan-500/40 shadow-xl'
                  }`}
                >
                  {validImg ? (
                    <img
                      src={img}
                      alt={s?.title || `Slide ${idx + 1}`}
                      onError={() => markImageError(img)}
                      className="w-full h-auto block"
                    />
                  ) : (
                    <SynthesizedTacticalCard
                      slide={s}
                      index={idx}
                      total={totalItems}
                      title={deckTitle}
                      category={deck.category}
                    />
                  )}

                  <div
                    className={`p-4 border-t flex items-center justify-between text-xs ${
                      isLight ? 'border-slate-200' : 'border-slate-800/80'
                    }`}
                  >
                    <span
                      className={`font-black truncate max-w-[200px] ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {(s?.title || `المرحلة ${idx + 1}`).replace(/\*/g, '')}
                    </span>
                    <span className={`font-bold shrink-0 ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`}>
                      عرض التفاصيل ◄
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col items-center space-y-4">
              <div
                className={`relative w-full max-w-[440px] rounded-3xl overflow-hidden border shadow-2xl ${
                  isLight
                    ? 'border-slate-200 bg-white'
                    : 'border-slate-800 bg-[#05070A]'
                }`}
              >
                {hasValidImage ? (
                  <>
                    <img
                      src={currentImage}
                      alt={`Slide ${safeActiveIdx + 1}`}
                      onError={() => markImageError(currentImage)}
                      onClick={() => setLightboxSrc(currentImage)}
                      className="w-full h-auto block select-none cursor-zoom-in"
                    />
                    <button
                      onClick={() => setLightboxSrc(currentImage)}
                      className="absolute top-3 left-3 px-2.5 py-1.5 rounded-xl bg-slate-950/85 border border-slate-700 text-[11px] font-bold text-cyan-300 flex items-center gap-1 hover:border-cyan-400 transition-colors cursor-pointer"
                    >
                      <Maximize2 size={12} /> تكبير
                    </button>
                  </>
                ) : (
                  <SynthesizedTacticalCard
                    slide={currentSlide}
                    index={safeActiveIdx}
                    total={totalItems}
                    title={deckTitle}
                    category={deck.category}
                  />
                )}

                <button
                  onClick={() => setActiveIdx((prev) => Math.max(prev - 1, 0))}
                  disabled={safeActiveIdx === 0}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-slate-950/85 border border-slate-700 text-white flex items-center justify-center disabled:opacity-20 cursor-pointer"
                >
                  <ChevronRight size={20} />
                </button>

                <button
                  onClick={() => setActiveIdx((prev) => Math.min(prev + 1, totalItems - 1))}
                  disabled={safeActiveIdx === totalItems - 1}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-slate-950/85 border border-slate-700 text-white flex items-center justify-center disabled:opacity-20 cursor-pointer"
                >
                  <ChevronLeft size={20} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div
                className={`border rounded-3xl p-6 md:p-8 space-y-6 transition-colors ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.05)]'
                    : 'bg-slate-900/75 border-slate-800 shadow-xl'
                }`}
              >
                {currentSlide && (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-mono font-black border px-3 py-1 rounded-full ${
                          isLight
                            ? 'text-cyan-800 bg-cyan-50 border-cyan-200'
                            : 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30'
                        }`}
                      >
                        المرحلة {String(safeActiveIdx + 1).padStart(2, '0')} من{' '}
                        {String(totalItems).padStart(2, '0')}
                      </span>
                    </div>

                    <h2
                      className={`text-2xl md:text-3xl font-black leading-snug ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {(currentSlide.title || `المرحلة ${safeActiveIdx + 1}`).replace(/\*/g, '')}
                    </h2>

                    {currentSlide.text && (
                      <div
                        className={`p-4 rounded-2xl border text-sm leading-relaxed ${
                          isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-700'
                            : 'bg-slate-950/90 border-slate-800 text-slate-300'
                        }`}
                      >
                        {renderHighlightedText(currentSlide.text, isLight)}
                      </div>
                    )}

                    {deepDive?.deepExplanation && (
                      <div className="space-y-2">
                        <div
                          className={`text-xs font-black flex items-center gap-1.5 ${
                            isLight ? 'text-cyan-700' : 'text-cyan-400'
                          }`}
                        >
                          <Lightbulb size={15} /> التحليل الهندسي المعمّق
                        </div>
                        <p
                          className={`text-sm leading-loose border p-4 rounded-2xl ${
                            isLight
                              ? 'text-slate-700 bg-slate-50/90 border-slate-200'
                              : 'text-slate-200 bg-slate-950/60 border-slate-800'
                          }`}
                        >
                          {renderHighlightedText(deepDive.deepExplanation, isLight)}
                        </p>
                      </div>
                    )}

                    {deepDive?.realWorldScenario && (
                      <div
                        className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed ${
                          isLight
                            ? 'bg-indigo-50/80 border-indigo-200 text-indigo-950'
                            : 'bg-indigo-950/30 border-indigo-500/30 text-indigo-200'
                        }`}
                      >
                        <strong>💡 سيناريو تطبيقي واقعي: </strong>
                        {renderHighlightedText(deepDive.realWorldScenario, isLight)}
                      </div>
                    )}

                    {Array.isArray(deepDive?.actionableSteps) &&
                      deepDive.actionableSteps.length > 0 && (
                        <div className="space-y-2.5">
                          <div
                            className={`text-xs font-black flex items-center gap-1.5 ${
                              isLight ? 'text-emerald-700' : 'text-emerald-400'
                            }`}
                          >
                            <Activity size={15} /> خطوات التنفيذ العملية
                          </div>
                          <ul
                            className={`space-y-2 border rounded-2xl p-4 ${
                              isLight
                                ? 'bg-slate-50/90 border-slate-200'
                                : 'bg-slate-950/70 border-slate-800'
                            }`}
                          >
                            {deepDive.actionableSteps.map((st, k) => (
                              <li
                                key={k}
                                className={`flex items-start gap-2.5 text-xs sm:text-sm ${
                                  isLight ? 'text-slate-700' : 'text-slate-200'
                                }`}
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border font-mono text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5 ${
                                    isLight
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                      : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                  }`}
                                >
                                  {k + 1}
                                </span>
                                <span>{renderHighlightedText(String(st), isLight)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {deepDive?.blueprintCode && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-black ${
                              isLight ? 'text-purple-700' : 'text-purple-300'
                            }`}
                          >
                            {deepDive.blueprintTitle || 'قالب التطبيق'}
                          </span>
                          <button
                            onClick={() =>
                              handleCopySnippet(deepDive.blueprintCode, `legacy_${safeActiveIdx}`)
                            }
                            className={`text-xs border px-2.5 py-1 rounded-lg flex items-center gap-1 font-bold cursor-pointer ${
                              isLight
                                ? 'text-cyan-800 bg-cyan-50 border-cyan-200 hover:bg-cyan-100'
                                : 'text-cyan-300 bg-slate-950 border-slate-800'
                            }`}
                          >
                            {copiedKey === `legacy_${safeActiveIdx}` ? (
                              <>
                                <Check size={12} /> تم النسخ
                              </>
                            ) : (
                              <>
                                <Copy size={12} /> نسخ
                              </>
                            )}
                          </button>
                        </div>
                        <pre
                          dir="ltr"
                          className="p-4 rounded-2xl bg-[#050914] border border-slate-800 text-xs font-mono text-cyan-200 overflow-x-auto whitespace-pre-wrap shadow-md"
                        >
                          {deepDive.blueprintCode}
                        </pre>
                      </div>
                    )}

                    {deepDive?.proPitfall && (
                      <div
                        className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                          isLight
                            ? 'bg-amber-50/75 border-amber-200 text-amber-950'
                            : 'bg-amber-950/20 border-amber-500/30 text-amber-200'
                        }`}
                      >
                        <AlertTriangle
                          size={18}
                          className={`shrink-0 mt-0.5 ${
                            isLight ? 'text-amber-600' : 'text-amber-400'
                          }`}
                        />
                        <span>{renderHighlightedText(deepDive.proPitfall, isLight)}</span>
                      </div>
                    )}
                  </>
                )}

                <div
                  className={`pt-4 border-t flex items-center justify-between gap-3 ${
                    isLight ? 'border-slate-200' : 'border-slate-800/80'
                  }`}
                >
                  <button
                    onClick={() => setActiveIdx((prev) => Math.max(prev - 1, 0))}
                    disabled={safeActiveIdx === 0}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-bold disabled:opacity-30 flex items-center gap-1.5 transition-all cursor-pointer ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <ChevronRight size={15} /> الشريحة السابقة
                  </button>

                  <button
                    onClick={() => setActiveIdx((prev) => Math.min(prev + 1, totalItems - 1))}
                    disabled={safeActiveIdx === totalItems - 1}
                    className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black disabled:opacity-30 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                  >
                    الشريحة التالية <ChevronLeft size={15} />
                  </button>
                </div>
              </div>

              {/* روابط التوسع في منظومة XERIV */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Link
                  to={forgeTarget}
                  className="bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs sm:text-sm py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(245,158,11,0.25)] transition-all"
                >
                  <GraduationCap size={19} />
                  <span>متابعة التطوير في XERIV Forge</span>
                </Link>

                <Link
                  to={pulseTarget}
                  className={`border font-bold text-xs sm:text-sm py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 transition-all ${
                    isLight
                      ? 'bg-white hover:bg-slate-50 border-cyan-300 text-cyan-800 shadow-xs'
                      : 'bg-slate-950 hover:bg-slate-900 border-cyan-500/40 text-cyan-300'
                  }`}
                >
                  <BookOpen size={18} />
                  <span>استكشاف مقالات XERIV Pulse</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {lightboxSrc && (
        <div
          onClick={() => setLightboxSrc('')}
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <button
            onClick={() => setLightboxSrc('')}
            className="absolute top-6 left-6 w-11 h-11 rounded-full bg-slate-900 border border-slate-700 text-white flex items-center justify-center hover:border-cyan-400 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
          <img
            src={resolveMediaUrl(lightboxSrc)}
            alt={deckTitle}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[85vw] rounded-2xl border border-slate-800 shadow-2xl select-none"
          />
        </div>
      )}
    </div>
  );
};

export default DeckDetails;
```

---

## `XERIV\src\pages\Decks.jsx`

```javascript
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  GalleryHorizontalEnd,
  ArrowLeft,
  ArrowUpLeft,
  Layers,
  Search,
  Crosshair,
  GraduationCap,
  CheckCircle2,
  Target,
  Play,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Compass
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const RAW_API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const API_BASE = RAW_API_BASE.replace(/\/api\/?$/, '');

const FALLBACK_KEYNOTE_SLIDES = [
  {
    step: '01 / FOUNDATION',
    tag: 'ZERO-TO-HERO',
    title: 'تفكيك المشكلة وضبط بيئة العمل الإنتاجية',
    summary: 'تجهيز الهيكل النظيف للمشروع، المتغيرات البيئية، وقواعد البيانات بدون تعقيد نظري زائد.',
    metric: '15 دقيقة للإعداد الكامل'
  },
  {
    step: '02 / ARCHITECTURE',
    tag: 'BLUEPRINT',
    title: 'هندسة التدفق والمنطق الأساسي للنظام',
    summary: 'بناء الطبقات البرمجية وربط واجهات الـ API مع معالجة الحالات الحدية والأخطاء.',
    metric: 'كود معياري قابل للتوسع'
  },
  {
    step: '03 / EXECUTION',
    tag: 'HANDS-ON LAB',
    title: 'التطبيق العملي واختبار السيناريوهات الحقيقية',
    summary: 'تنفيذ الوحدات خطوة بخطوة مع قوالب جاهزة للنسخ والتحقق الميداني من النتائج.',
    metric: '100% تطبيق عملي'
  },
  {
    step: '04 / DEPLOYMENT',
    tag: 'PRODUCTION',
    title: 'النشر النهائي وتحقيق النتيجة الموعودة',
    summary: 'إطلاق المشروع في بيئة الإنتاج مع قائمة فحص الجودة والأداء النهائية.',
    metric: 'جاهز للاستخدام الفعلي'
  }
];

const resolveMediaUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.includes('localhost:5000') || trimmed.includes('127.0.0.1:5000')) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  return `${API_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const getSavedCourseProgress = (deckId, totalModules) => {
  if (!deckId || !totalModules) return 0;
  try {
    const raw = localStorage.getItem(`xeriv_course_progress_${deckId}`);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    const doneCount = Array.isArray(parsed.completedModules) ? parsed.completedModules.length : 0;
    return Math.min(100, Math.round((doneCount / totalModules) * 100));
  } catch {
    return 0;
  }
};

const DeckCoverFallback = ({ title, slideTitle, isCourse, isLight }) => (
  <div
    className={`relative w-full h-full p-6 pt-16 pb-16 flex flex-col justify-between overflow-hidden select-none ${
      isLight
        ? 'bg-gradient-to-br from-slate-100 via-white to-emerald-50/70'
        : 'bg-gradient-to-br from-[#081020] via-[#050913] to-[#020408]'
    }`}
  >
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage: isLight
          ? 'linear-gradient(to right, rgba(5,150,105,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(8,145,178,0.16) 1px, transparent 1px)'
          : 'linear-gradient(to right, rgba(16,185,129,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,182,212,0.16) 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }}
    />
    <div
      className={`absolute -bottom-16 -left-16 w-56 h-56 rounded-full blur-[70px] pointer-events-none ${
        isLight ? 'bg-emerald-500/10' : 'bg-emerald-500/15'
      }`}
    />

    <div className="relative z-10 my-auto space-y-4">
      <div
        className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${
          isLight
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm'
            : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300 shadow-[0_0_25px_rgba(16,185,129,0.2)]'
        }`}
      >
        {isCourse ? <GraduationCap size={24} /> : <Crosshair size={22} />}
      </div>

      <h3
        className={`text-lg sm:text-xl font-bold leading-snug line-clamp-4 ${
          isLight ? 'text-slate-950' : 'text-white'
        }`}
      >
        {(slideTitle || title || 'كورس تطبيقي من الصفر').replace(/\*/g, '')}
      </h3>

      <div className="flex items-center gap-2">
        <div
          className={`w-12 h-1 bg-gradient-to-l rounded-full ${
            isLight ? 'from-emerald-600 to-cyan-600' : 'from-emerald-400 to-cyan-400'
          }`}
        />
        <span
          className={`text-[10px] font-mono uppercase font-bold ${
            isLight ? 'text-emerald-700' : 'text-emerald-400/80'
          }`}
          dir="ltr"
        >
          {isCourse ? 'ZERO-TO-HERO LAB' : 'VISUAL PLAYBOOK'}
        </span>
      </div>
    </div>

    <div
      className={`relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-500 border-t pt-3 ${
        isLight ? 'border-slate-200' : 'border-white/[0.06]'
      }`}
      dir="ltr"
    >
      <span>XERIV // ACADEMY</span>
      <span>4:5 COVER</span>
    </div>
  </div>
);

const Decks = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [imgErrors, setImgErrors] = useState({});
  const [activeCardIdx, setActiveCardIdx] = useState(0);

  useEffect(() => {
    let isMounted = true;
    axios
      .get(`${API_BASE}/api/decks`)
      .then((res) => {
        if (isMounted && res.data?.success) {
          setDecks(res.data.data || []);
        }
      })
      .catch((err) => console.error('❌ خطأ في جلب الكورسات والأدلة:', err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const learnerStats = useMemo(() => {
    let startedCount = 0;
    let totalPct = 0;
    let resumeDeck = null;

    decks.forEach((deck) => {
      const deckId = deck._id || deck.id || deck.slug;
      const courseObj =
        deck.course || (Array.isArray(deck.blueprint?.modules) ? deck.blueprint : null);
      const modulesCount = Array.isArray(courseObj?.modules) ? courseObj.modules.length : 0;
      if (modulesCount > 0) {
        const pct = getSavedCourseProgress(deckId, modulesCount);
        if (pct > 0) {
          startedCount += 1;
          totalPct += pct;
          if (!resumeDeck && pct < 100) {
            resumeDeck = {
              id: deckId,
              title: (
                courseObj?.hero?.title ||
                deck.title ||
                deck.articleTitle ||
                'مسار تطبيقي'
              ).replace(/\*/g, ''),
              pct
            };
          }
        }
      }
    });

    return {
      startedCount,
      avgProgress: startedCount > 0 ? Math.round(totalPct / startedCount) : 0,
      resumeDeck
    };
  }, [decks]);

  const keynoteSlides = useMemo(() => {
    const coursesWithModules = decks.filter((d) => {
      const c = d.course || d.blueprint;
      return Array.isArray(c?.modules) && c.modules.length > 0;
    });

    if (coursesWithModules.length > 0) {
      return coursesWithModules.slice(0, 4).map((deck, idx) => {
        const c = deck.course || deck.blueprint;
        const deckId = deck._id || deck.id || deck.slug;
        const title = (
          c?.hero?.title ||
          deck.title ||
          deck.articleTitle ||
          'مسار تطبيقي'
        ).replace(/\*/g, '');
        const summary = (
          c?.hero?.subtitle ||
          deck.excerpt ||
          deck.articleExcerpt ||
          'مسار عملي متدرج من الصفر للإطلاق الفعلي'
        ).replace(/\*/g, '');

        return {
          id: deckId,
          step: `TRACK 0${idx + 1} // ${c.modules.length} MODULES`,
          tag: deck.category || 'ZERO-TO-HERO',
          title,
          summary,
          metric: c?.hero?.targetOutcome || 'تطبيق عملي خطوة بخطوة'
        };
      });
    }

    return FALLBACK_KEYNOTE_SLIDES;
  }, [decks]);

  const categories = useMemo(() => {
    const set = new Set();
    decks.forEach((d) => {
      if (d.category && typeof d.category === 'string') set.add(d.category.trim());
    });
    return ['ALL', ...Array.from(set)];
  }, [decks]);

  const filteredDecks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return decks.filter((deck) => {
      const isCourse = Boolean(
        (deck.course && Array.isArray(deck.course.modules) && deck.course.modules.length > 0) ||
          (deck.blueprint && Array.isArray(deck.blueprint.modules) && deck.blueprint.modules.length > 0)
      );

      if (formatFilter === 'COURSE' && !isCourse) return false;
      if (formatFilter === 'DECK' && isCourse) return false;

      const matchesCat =
        selectedCategory === 'ALL' || (deck.category || '').trim() === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      const haystack = [
        deck.title,
        deck.articleTitle,
        deck.topic,
        deck.triggerKeyword,
        deck.targetOutcome,
        deck.excerpt,
        deck.articleExcerpt,
        deck.category
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [decks, searchQuery, formatFilter, selectedCategory]);

  const safeCardIdx = activeCardIdx % keynoteSlides.length;

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
        isLight ? 'bg-[#F8FAFC] text-slate-700' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      {/* ===================================================================== */}
      {/* 1. استوديو الكورسات التطبيقية (Clean Keynote Stack + Learner HUD)     */}
      {/* ===================================================================== */}
      <section
        data-theme="dark"
        className={`relative w-full min-h-[88vh] flex items-center overflow-hidden pt-28 pb-16 bg-[#030712] border-b ${
          isLight ? 'border-slate-200/80' : 'border-white/[0.07]'
        }`}
        style={{ backgroundColor: '#030712' }}
      >
        {/* الفيديو الخلفي الحي بوضوح كامل في كلا الوضعين دون أي ضباب أبيض */}
        <XerivDynamicSlot
          slotId="decks_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-100 contrast-[1.04] saturate-[1.08]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
          fallback={
            <video
              autoPlay
              loop
              muted
              playsInline
              className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
                isLight ? 'opacity-100' : 'opacity-80'
              }`}
            >
              <source src="" type="video/mp4" />
            </video>
          }
        />

        {/* تدرج خفيف خلف منطقة النص الأيمن لضمان قراءة فائقة الوضوح فوق إضاءة المشهد */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isLight
              ? 'linear-gradient(to left, rgba(3, 7, 18, 0.72) 0%, rgba(3, 7, 18, 0.28) 52%, transparent 100%)'
              : 'linear-gradient(to left, rgba(3, 7, 18, 0.88) 0%, rgba(3, 7, 18, 0.42) 55%, transparent 100%)'
          }}
        />

        {/* أقنعة الحواف السوداء في الوضع الليلي فقط (محذوفة تماماً في الوضع المضيء) */}
        {!isLight && (
          <>
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030712]/80 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#030712] via-[#030712]/65 to-transparent pointer-events-none" />
          </>
        )}

        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* العمود الأيمن (6 أعمدة): رسالة تجارية مختصرة + شريط التقدم الشخصي */}
          <div className="lg:col-span-6 space-y-6 text-right">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold tracking-wider uppercase backdrop-blur-xl bg-[#030712]/80 border-emerald-400/45 text-emerald-300"
              style={{
                backgroundColor: 'rgba(3, 7, 18, 0.8)',
                borderColor: 'rgba(52, 211, 153, 0.45)',
                color: '#6EE7B7'
              }}
            >
              <GalleryHorizontalEnd size={14} className="text-emerald-400" />
              <span>XERIV DECKS // EXECUTION PLAYBOOKS</span>
            </div>

            <h1
              className="heading-xeriv text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.38] text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.95)]"
              style={{ color: '#FFFFFF' }}
            >
              احترف التنفيذ التقني من الصفر
              <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-l from-white via-emerald-200 to-cyan-300">
                عبر وحدات تطبيقية مركّزة دون تشتيت
              </span>
            </h1>

            <p
              className="text-sm sm:text-base md:text-lg leading-[1.8] text-slate-200 font-normal drop-shadow-[0_2px_12px_rgba(3,7,18,0.95)]"
              style={{ color: '#E2E8F0' }}
            >
              مسارات تدريبية تفاعلية تنقلك من الفكرة إلى التنفيذ الفعلي خطوة بخطوة بالأكواد الجاهزة والتتبع التلقائي لتقدّمك
            </p>

            {/* بطاقة التقدم الشخصي الحية */}
            <div
              className="backdrop-blur-2xl border rounded-2xl p-4 sm:p-5 space-y-3 transition-all bg-[#050A15]/85 border-emerald-400/40 shadow-[0_18px_45px_rgba(0,0,0,0.65)]"
              style={{
                backgroundColor: 'rgba(5, 10, 21, 0.86)',
                borderColor: 'rgba(52, 211, 153, 0.4)'
              }}
            >
              <div className="flex items-center justify-between text-xs">
                <span
                  className="font-bold flex items-center gap-1.5 text-emerald-300"
                  style={{ color: '#6EE7B7' }}
                >
                  <Sparkles size={14} className="text-emerald-400" />
                  <span>حالة تقدمك الشخصي</span>
                </span>
                <span
                  className="font-mono text-[11px] text-slate-300"
                  style={{ color: '#CBD5E1' }}
                >
                  {learnerStats.startedCount > 0
                    ? `${learnerStats.startedCount} مسارات نشطة • متوسط ${learnerStats.avgProgress}%`
                    : `${decks.length} مسار ودليل جاهز للبدء`}
                </span>
              </div>

              {learnerStats.resumeDeck ? (
                <div
                  className="flex items-center justify-between gap-3 pt-2 border-t border-white/15"
                  style={{ borderColor: 'rgba(255, 255, 255, 0.15)' }}
                >
                  <div className="min-w-0">
                    <p
                      className="text-[11px] text-slate-300"
                      style={{ color: '#CBD5E1' }}
                    >
                      استكمال من حيث توقفت:
                    </p>
                    <p
                      className="text-xs font-bold truncate text-white"
                      style={{ color: '#FFFFFF' }}
                    >
                      {learnerStats.resumeDeck.title} ({learnerStats.resumeDeck.pct}%)
                    </p>
                  </div>
                  <Link
                    to={`/decks/${learnerStats.resumeDeck.id}`}
                    className="px-4 py-2 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 shrink-0 transition-all bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.3)]"
                    style={{ backgroundColor: '#34D399', color: '#020617' }}
                  >
                    <Play size={13} />
                    <span>استكمل الآن</span>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setFormatFilter('COURSE');
                      document
                        .getElementById('decks-catalog')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-5 py-2.5 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-[0_0_25px_rgba(52,211,153,0.35)]"
                    style={{ backgroundColor: '#34D399', color: '#020617' }}
                  >
                    <GraduationCap size={15} />
                    <span>ابدأ أول كورس تطبيقي</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormatFilter('DECK');
                      document
                        .getElementById('decks-catalog')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-5 py-2.5 rounded-xl border font-bold text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer bg-[#030712]/85 hover:bg-[#081022] border-white/25 text-slate-100"
                    style={{
                      backgroundColor: 'rgba(3, 7, 18, 0.85)',
                      borderColor: 'rgba(255, 255, 255, 0.25)',
                      color: '#F1F5F9'
                    }}
                  >
                    <Layers size={14} className="text-cyan-400" />
                    <span>تصفح الأدلة البصرية</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* العمود الأيسر (6 أعمدة): رزمة الشرائح ثلاثية الأبعاد التفاعلية */}
          <div className="lg:col-span-6">
            <div className="relative pt-6 pb-2">
              {/* البطاقات الخلفية المتراصة لإعطاء عمق 3D */}
              <div
                className="mx-auto w-[88%] h-12 rounded-t-3xl border backdrop-blur-md -mb-8 transition-all bg-emerald-400/20 border-emerald-400/35"
                style={{
                  backgroundColor: 'rgba(52, 211, 153, 0.16)',
                  borderColor: 'rgba(52, 211, 153, 0.35)'
                }}
              />
              <div
                className="mx-auto w-[94%] h-12 rounded-t-3xl border backdrop-blur-md -mb-8 transition-all bg-[#081326]/85 border-emerald-400/40"
                style={{
                  backgroundColor: 'rgba(8, 19, 38, 0.82)',
                  borderColor: 'rgba(52, 211, 153, 0.4)'
                }}
              />

              {/* البطاقة الأمامية النشطة */}
              <div
                className="relative z-10 backdrop-blur-2xl border rounded-3xl p-6 sm:p-8 space-y-5 transition-all bg-[#050A15]/85 border-emerald-400/45 shadow-[0_25px_75px_rgba(0,0,0,0.8)]"
                style={{
                  backgroundColor: 'rgba(5, 10, 21, 0.88)',
                  borderColor: 'rgba(52, 211, 153, 0.45)'
                }}
              >
                <div
                  className="flex items-center justify-between border-b pb-3.5 border-white/15"
                  style={{ borderColor: 'rgba(255, 255, 255, 0.15)' }}
                >
                  <span
                    className="text-[11px] font-mono font-bold text-emerald-300"
                    dir="ltr"
                    style={{ color: '#6EE7B7' }}
                  >
                    {keynoteSlides[safeCardIdx].step}
                  </span>
                  <span
                    className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg border text-cyan-200 bg-cyan-950/75 border-cyan-400/40"
                    style={{
                      backgroundColor: 'rgba(8, 51, 68, 0.75)',
                      borderColor: 'rgba(34, 211, 238, 0.4)',
                      color: '#A5F3FC'
                    }}
                  >
                    {keynoteSlides[safeCardIdx].tag}
                  </span>
                </div>

                <div className="space-y-3 min-h-[140px] flex flex-col justify-center">
                  <h2
                    className="heading-xeriv text-lg sm:text-xl font-bold leading-snug text-white"
                    style={{ color: '#FFFFFF' }}
                  >
                    {keynoteSlides[safeCardIdx].title}
                  </h2>
                  <p
                    className="text-xs sm:text-sm leading-relaxed text-slate-200"
                    style={{ color: '#E2E8F0' }}
                  >
                    {keynoteSlides[safeCardIdx].summary}
                  </p>
                </div>

                <div
                  className="border rounded-2xl p-3.5 flex items-center justify-between gap-3 bg-emerald-950/65 border-emerald-400/35"
                  style={{
                    backgroundColor: 'rgba(2, 44, 34, 0.65)',
                    borderColor: 'rgba(52, 211, 153, 0.35)'
                  }}
                >
                  <span
                    className="text-xs font-bold flex items-center gap-1.5 text-emerald-200"
                    style={{ color: '#A7F3D0' }}
                  >
                    <Target size={15} className="shrink-0 text-emerald-400" />
                    <span className="line-clamp-1">{keynoteSlides[safeCardIdx].metric}</span>
                  </span>
                  {keynoteSlides[safeCardIdx].id && (
                    <Link
                      to={`/decks/${keynoteSlides[safeCardIdx].id}`}
                      className="text-[11px] font-bold px-3 py-1 rounded-lg border shrink-0 transition-colors text-white bg-emerald-500/30 hover:bg-emerald-500/45 border-emerald-400/50"
                      style={{
                        backgroundColor: 'rgba(16, 185, 129, 0.28)',
                        borderColor: 'rgba(52, 211, 153, 0.5)',
                        color: '#FFFFFF'
                      }}
                    >
                      افتح المسار ←
                    </Link>
                  )}
                </div>

                {/* أزرار التنقل بين شرائح الرزمة */}
                <div className="pt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {keynoteSlides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveCardIdx(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          safeCardIdx === idx
                            ? 'w-7 bg-emerald-400'
                            : 'w-2 bg-slate-500/70 hover:bg-slate-300'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveCardIdx(
                          (prev) => (prev - 1 + keynoteSlides.length) % keynoteSlides.length
                        )
                      }
                      className="w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer bg-[#030712]/85 border-white/20 hover:border-emerald-400/60 text-slate-200"
                      style={{
                        backgroundColor: 'rgba(3, 7, 18, 0.85)',
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                        color: '#E2E8F0'
                      }}
                    >
                      <ChevronRight size={17} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveCardIdx((prev) => (prev + 1) % keynoteSlides.length)
                      }
                      className="w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer bg-[#030712]/85 border-white/20 hover:border-emerald-400/60 text-slate-200"
                      style={{
                        backgroundColor: 'rgba(3, 7, 18, 0.85)',
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                        color: '#E2E8F0'
                      }}
                    >
                      <ChevronLeft size={17} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. فهرس الكورسات والأدلة البصرية                                     */}
      {/* ===================================================================== */}
      <div
        id="decks-catalog"
        className="max-w-7xl mx-auto px-6 lg:px-12 py-20 space-y-10 relative z-10"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            className={`flex flex-wrap items-center gap-2 p-1.5 rounded-2xl border ${
              isLight
                ? 'bg-white border-slate-200 shadow-sm'
                : 'bg-[#080E1C] border-white/[0.08]'
            }`}
          >
            {[
              { id: 'ALL', label: `الكل (${decks.length})` },
              { id: 'COURSE', label: '🎓 كورسات تطبيقية' },
              { id: 'DECK', label: '🎴 أدلة بصرية' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFormatFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  formatFilter === tab.id
                    ? isLight
                      ? 'bg-slate-950 text-white'
                      : 'bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.25)]'
                    : isLight
                      ? 'text-slate-600 hover:text-slate-950'
                      : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              size={16}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالعنوان أو الكلمة المفتاحية..."
              className={`w-full border rounded-2xl pr-10 pl-4 py-3 text-xs sm:text-sm outline-none transition-colors ${
                isLight
                  ? 'bg-white border-slate-300 focus:border-emerald-600 text-slate-950 placeholder:text-slate-400 shadow-sm'
                  : 'bg-[#080E1C] border-slate-800 focus:border-emerald-400/60 text-white placeholder:text-slate-500'
              }`}
            />
          </div>
        </div>

        {categories.length > 1 && (
          <div className="flex items-center gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? isLight
                      ? 'bg-cyan-50 text-cyan-800 border-cyan-300'
                      : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                    : isLight
                      ? 'bg-white text-slate-600 border-slate-200 hover:border-slate-400 hover:text-slate-950'
                      : 'bg-[#080E1C] text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white'
                }`}
              >
                {cat === 'ALL' ? 'كل التصنيفات' : cat}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`h-[460px] rounded-3xl border animate-pulse ${
                  isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
                }`}
              />
            ))}
          </div>
        ) : filteredDecks.length === 0 ? (
          <div
            className={`text-center py-20 border rounded-3xl space-y-3 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
            }`}
          >
            <GalleryHorizontalEnd
              size={42}
              className={`mx-auto ${isLight ? 'text-slate-400' : 'text-slate-600'}`}
            />
            <p className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              {decks.length === 0
                ? 'لا توجد كورسات أو أدلة منشورة بعد'
                : 'لا توجد نتائج مطابقة لعوامل التصفية الحالية'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredDecks.map((deck) => {
              const deckIdentifier = deck._id || deck.id || deck.slug;
              const courseObj =
                deck.course || (Array.isArray(deck.blueprint?.modules) ? deck.blueprint : null);
              const isCourse = Boolean(
                courseObj && Array.isArray(courseObj.modules) && courseObj.modules.length > 0
              );
              const modulesCount = isCourse ? courseObj.modules.length : 0;

              const displayTitle = (
                (isCourse ? courseObj.hero?.title : null) ||
                deck.title ||
                deck.articleTitle ||
                deck.topic ||
                'مسار تطبيقي'
              ).replace(/\*/g, '');

              const displayExcerpt = (
                (isCourse ? courseObj.hero?.subtitle : null) ||
                deck.excerpt ||
                deck.articleExcerpt ||
                deck.caption ||
                ''
              ).replace(/\*/g, '');

              const targetOutcome =
                (isCourse ? courseObj.hero?.targetOutcome : null) || deck.targetOutcome || '';

              const slideCount = Math.max(
                modulesCount,
                Array.isArray(deck.images) ? deck.images.length : 0,
                Array.isArray(deck.slides) ? deck.slides.length : 0
              );

              const candidateCovers = [
                deck.coverImage,
                courseObj?.hero?.coverImage,
                ...(Array.isArray(deck.images) ? deck.images : [])
              ]
                .map(resolveMediaUrl)
                .filter(Boolean);

              const coverImg = candidateCovers.find((url) => !imgErrors[url]) || '';
              const hasValidCover = Boolean(coverImg);

              const rawDate = deck.publishedAt || deck.createdAt;
              const formattedDate = rawDate
                ? new Date(rawDate).toLocaleDateString('ar-DZ')
                : '';

              const progressPct = isCourse
                ? getSavedCourseProgress(deck._id || deckIdentifier, modulesCount)
                : 0;

              return (
                <Link
                  key={deckIdentifier}
                  to={`/decks/${deckIdentifier}`}
                  className={`group border rounded-3xl overflow-hidden transition-all duration-300 flex flex-col hover:-translate-y-1 ${
                    isLight
                      ? 'bg-white border-slate-200/90 hover:border-emerald-500/60 shadow-[0_8px_30px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_45px_rgba(5,150,105,0.1)]'
                      : 'bg-[#080E1C] border-white/[0.08] hover:border-emerald-400/50 shadow-[0_20px_50px_rgba(0,0,0,0.55)] hover:shadow-[0_20px_50px_rgba(16,185,129,0.12)]'
                  }`}
                >
                  <div
                    className={`relative aspect-[4/5] w-full overflow-hidden ${
                      isLight ? 'bg-slate-100' : 'bg-[#04070F]'
                    }`}
                  >
                    {hasValidCover ? (
                      <img
                        src={coverImg}
                        alt={displayTitle}
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [coverImg]: true }))
                        }
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <DeckCoverFallback
                        title={displayTitle}
                        slideTitle={
                          isCourse ? courseObj.modules?.[0]?.title : deck.slides?.[0]?.title
                        }
                        isCourse={isCourse}
                        isLight={isLight}
                      />
                    )}

                    <div
                      className={`absolute top-3 right-3 backdrop-blur-md border text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                        isLight
                          ? 'bg-white/95 border-slate-200 text-emerald-800 shadow-sm'
                          : 'bg-slate-950/90 border-white/15 text-emerald-300'
                      }`}
                    >
                      {isCourse ? (
                        <>
                          <GraduationCap size={14} /> {modulesCount} وحدات تطبيقية
                        </>
                      ) : (
                        <>
                          <Layers size={13} /> {slideCount} شرائح
                        </>
                      )}
                    </div>

                    {deck.triggerKeyword && (
                      <div
                        className={`absolute top-3 left-3 backdrop-blur-md border text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          isLight
                            ? 'bg-amber-50/95 border-amber-200 text-amber-800 shadow-sm'
                            : 'bg-amber-950/90 border-amber-500/40 text-amber-300'
                        }`}
                      >
                        💬 "{deck.triggerKeyword}"
                      </div>
                    )}

                    {progressPct > 0 && (
                      <div
                        className={`absolute bottom-3 inset-x-3 backdrop-blur-md border rounded-xl p-2.5 space-y-1.5 ${
                          isLight
                            ? 'bg-white/95 border-emerald-200 shadow-sm'
                            : 'bg-slate-950/90 border-emerald-500/40'
                        }`}
                      >
                        <div
                          className={`flex items-center justify-between text-[10px] font-bold ${
                            isLight ? 'text-emerald-800' : 'text-emerald-300'
                          }`}
                        >
                          <span className="flex items-center gap-1">
                            <CheckCircle2 size={11} /> تقدمك المحفوظ
                          </span>
                          <span>{progressPct}%</span>
                        </div>
                        <div
                          className={`w-full h-1.5 rounded-full overflow-hidden ${
                            isLight ? 'bg-slate-200' : 'bg-slate-800'
                          }`}
                        >
                          <div
                            className={`h-full bg-gradient-to-l ${
                              isLight ? 'from-emerald-600 to-cyan-600' : 'from-emerald-400 to-cyan-400'
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <h2
                        className={`heading-xeriv text-lg font-bold transition-colors line-clamp-2 ${
                          isLight
                            ? 'text-slate-950 group-hover:text-emerald-700'
                            : 'text-white group-hover:text-emerald-300'
                        }`}
                      >
                        {displayTitle}
                      </h2>
                      <p
                        className={`text-xs line-clamp-2 leading-relaxed ${
                          isLight ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      >
                        {displayExcerpt}
                      </p>
                      {targetOutcome && (
                        <div
                          className={`text-[11px] border px-3 py-2 rounded-xl flex items-start gap-1.5 line-clamp-2 ${
                            isLight
                              ? 'text-emerald-900 bg-emerald-50/80 border-emerald-200'
                              : 'text-emerald-300/95 bg-emerald-950/30 border-emerald-500/20'
                          }`}
                        >
                          <Target
                            size={13}
                            className={`shrink-0 mt-0.5 ${
                              isLight ? 'text-emerald-700' : 'text-emerald-400'
                            }`}
                          />
                          <span>{targetOutcome}</span>
                        </div>
                      )}
                    </div>

                    <div
                      className={`pt-3.5 border-t flex items-center justify-between text-xs font-bold ${
                        isLight ? 'border-slate-100' : 'border-slate-800/80'
                      }`}
                    >
                      <span className="text-slate-500 font-mono text-[11px]">{formattedDate}</span>
                      <span
                        className={`flex items-center gap-1 group-hover:-translate-x-1 transition-transform ${
                          isLight ? 'text-emerald-700' : 'text-emerald-400'
                        }`}
                      >
                        {isCourse ? 'ابدأ التعلم والتطبيق' : 'تصفح الشرائح'} <ArrowLeft size={14} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* شريط الانتقال إلى مختبر Forge */}
        <div
          className={`rounded-3xl border p-7 sm:p-9 flex flex-col md:flex-row items-center justify-between gap-6 ${
            isLight
              ? 'bg-gradient-to-l from-emerald-50/80 via-white to-cyan-50/60 border-emerald-200 shadow-sm'
              : 'bg-gradient-to-l from-emerald-950/35 via-[#080E1C] to-[#050A14] border-emerald-500/25'
          }`}
        >
          <div className="space-y-1.5 text-center md:text-right">
            <span
              className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center md:justify-start gap-1.5 ${
                isLight ? 'text-emerald-700' : 'text-emerald-400'
              }`}
            >
              <Compass size={14} /> NEXT ENGINEERING STEP
            </span>
            <h3
              className={`heading-xeriv text-xl sm:text-2xl font-bold ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              مستعد لبناء مشروع SaaS متكامل للإنتاج؟
            </h3>
            <p className={`text-xs sm:text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              انتقل إلى مختبر XERIV Forge للحصول على المخططات الهندسية الكاملة ومصفوفات الإطلاق
            </p>
          </div>
          <Link
            to="/forge"
            className={`px-7 py-3.5 rounded-2xl font-bold text-xs sm:text-sm inline-flex items-center gap-2 shrink-0 transition-all ${
              isLight
                ? 'bg-slate-950 hover:bg-emerald-700 text-white shadow-sm'
                : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-[0_0_25px_rgba(52,211,153,0.25)]'
            }`}
          >
            <span>افتح مختبر Forge</span>
            <ArrowUpLeft size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Decks;
```

---

## `XERIV\src\pages\Forge.jsx`

```javascript
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  GraduationCap,
  Clock,
  ArrowUpLeft,
  Layers,
  Loader2,
  Briefcase,
  Terminal,
  Award,
  Search,
  Code2,
  Rocket,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
const MEDIA_BASE = API_URL.replace(/\/api\/?$/, '');

const BLUEPRINT_SIMULATOR_MODES = [
  {
    id: 'saas',
    tab: 'SaaS Kernel',
    file: 'saas-revenue-blueprint.ts',
    badge: 'REVENUE ENGINE',
    stack: ['Next.js / React', 'Node.js + Prisma', 'Stripe / Billing', 'RBAC Multi-Tenant'],
    timeToShip: '14 Days to Production',
    monetization: 'B2B Recurring ($49–$299/mo)',
    deliverables: [
      'هيكل قاعدة بيانات متعدد المستأجرين مع عزل كامل',
      'بوابة اشتراكات وفوترة آلية مع إدارة التراخيص',
      'لوحة تحكم تحليلات الإيرادات (MRR / Churn)'
    ]
  },
  {
    id: 'agent',
    tab: 'AI Agent',
    file: 'autonomous-agent-loop.js',
    badge: 'HYBRID AI PIPELINE',
    stack: ['ModelRouter', 'Tool Calling', 'Vector Memory', 'Verification Gate'],
    timeToShip: '7 Days to Production',
    monetization: 'Automation Retainers ($1,500+)',
    deliverables: [
      'موجه نماذج هجين (Local Ollama + Cloud APIs)',
      'ذاكرة سياقية طويلة المدى مع استرجاع دلالي',
      'بوابة تحقق من جودة المخرجات ومنع الهلوسة'
    ]
  },
  {
    id: 'erp',
    tab: 'Local-First ERP',
    file: 'offline-ledger-sync.ts',
    badge: 'HIGH-SPEED POS',
    stack: ['Electron / React', 'SQLite WAL', 'Delta Sync', 'Decimal Precision'],
    timeToShip: '21 Days to Production',
    monetization: 'Per-Branch Commercial Licensing',
    deliverables: [
      'محرك قيود مالية ومخزنية بدقة عشرية صارمة',
      'عمل محلي فوري (0.1s) دون الحاجة للإنترنت',
      'مزامنة تفاضلية مشفرة عند عودة الاتصال'
    ]
  }
];

const resolveCourseCover = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  return `${MEDIA_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const CourseCardVisual = ({ course, bp, isSaas, modulesCount, isLight }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const coverUrl = resolveCourseCover(bp.coverImage || course.coverImage || course.heroImage);

  if (coverUrl && !imgFailed) {
    return (
      <div
        className={`relative w-full aspect-video rounded-2xl overflow-hidden border ${
          isLight ? 'border-slate-200 bg-slate-100' : 'border-white/[0.08] bg-[#04070F]'
        }`}
      >
        <img
          src={coverUrl}
          alt={bp.courseTitle || course.articleTitle}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div
          className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent ${
            isLight ? 'from-slate-900/50 opacity-60' : 'from-[#080E1C] opacity-80'
          }`}
        />
        <span
          className={`absolute top-3 right-3 inline-flex items-center gap-1.5 text-[10px] font-bold px-3 py-1 rounded-full backdrop-blur-md border ${
            isSaas
              ? 'bg-amber-950/85 text-amber-300 border-amber-500/40'
              : 'bg-emerald-950/85 text-emerald-300 border-emerald-500/40'
          }`}
        >
          {isSaas ? <Briefcase size={11} /> : <Terminal size={11} />}
          {isSaas ? 'SaaS & Revenue Lab' : 'Engineering Roadmap'}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full aspect-video rounded-2xl overflow-hidden border p-4 flex flex-col justify-between select-none ${
        isLight
          ? 'border-slate-200 bg-gradient-to-br from-slate-100 via-white to-amber-50/50'
          : 'border-white/[0.07] bg-gradient-to-br from-[#0B1222] via-[#060B16] to-[#03060D]'
      }`}
    >
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: isSaas
            ? 'linear-gradient(to right, rgba(217,119,6,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(217,119,6,0.16) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(5,150,105,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(5,150,105,0.16) 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
            isSaas
              ? isLight
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              : isLight
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
          }`}
        >
          {isSaas ? <Briefcase size={11} /> : <Terminal size={11} />}
          {isSaas ? 'SaaS & Revenue Lab' : 'Engineering Roadmap'}
        </span>

        <span
          dir="ltr"
          className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
            isLight
              ? 'text-slate-700 bg-white border-slate-200'
              : 'text-slate-400 bg-slate-950/80 border-white/10'
          }`}
        >
          {modulesCount} MODULES
        </span>
      </div>

      <div
        className={`relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-500 pt-2 border-t ${
          isLight ? 'border-slate-200' : 'border-white/[0.06]'
        }`}
        dir="ltr"
      >
        <span>XERIV // BLUEPRINT_LAB</span>
        <span
          className={`font-bold ${
            isSaas
              ? isLight
                ? 'text-amber-700'
                : 'text-amber-400'
              : isLight
                ? 'text-emerald-700'
                : 'text-emerald-400'
          }`}
        >
          ● PRODUCTION READY
        </span>
      </div>
    </div>
  );
};

const Forge = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTrack, setActiveTrack] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBlueprintIdx, setActiveBlueprintIdx] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchCourses = async () => {
      try {
        const res = await axios.get(`${API_URL}/articles/latest?contentType=crash_course`);
        if (isMounted && res.data?.success) {
          const crashCourses = (res.data.data || []).filter(
            (item) =>
              item.contentType === 'crash_course' ||
              item.studioType === 'business_saas' ||
              item.studioType === 'roadmap_steps'
          );
          setCourses(crashCourses);
        }
      } catch (error) {
        console.error('Error fetching crash courses:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCourses();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesTrack = activeTrack === 'all' || c.studioType === activeTrack;
      if (!matchesTrack) return false;
      if (!q) return true;

      const bp = c.courseBlueprint || {};
      const haystack = [
        bp.courseTitle,
        bp.courseSubtitle,
        c.articleTitle,
        c.articleExcerpt,
        c.authorName
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [courses, activeTrack, searchQuery]);

  const currentBlueprint = BLUEPRINT_SIMULATOR_MODES[activeBlueprintIdx];

  const handleSelectTrackAndScroll = (track) => {
    setActiveTrack(track);
    document.getElementById('forge-labs')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
        isLight ? 'bg-[#F8FAFC] text-slate-700' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      {/* ===================================================================== */}
      {/* 1. الواجهة الهندسية المنقسمة + طرفية المخططات                         */}
      {/* ===================================================================== */}
      <section
        data-theme="dark"
        className={`relative w-full min-h-[88vh] flex items-center overflow-hidden pt-28 pb-16 bg-[#030712] border-b ${
          isLight ? 'border-slate-200/80' : 'border-white/[0.07]'
        }`}
        style={{ backgroundColor: '#030712' }}
      >
        {/* الفيديو الخلفي الحي بوضوح كامل في كلا الوضعين دون أي ضباب أبيض */}
        <XerivDynamicSlot
          slotId="forge_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-100 contrast-[1.04] saturate-[1.08]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
        />

        {/* تدرج خفيف خلف منطقة النص الأيمن لضمان قراءة فائقة الوضوح فوق إضاءة المشهد */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isLight
              ? 'linear-gradient(to left, rgba(3, 7, 18, 0.72) 0%, rgba(3, 7, 18, 0.28) 52%, transparent 100%)'
              : 'linear-gradient(to left, rgba(3, 7, 18, 0.88) 0%, rgba(3, 7, 18, 0.42) 55%, transparent 100%)'
          }}
        />

        {/* أقنعة الحواف السوداء في الوضع الليلي فقط (محذوفة تماماً في الوضع المضيء) */}
        {!isLight && (
          <>
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030712]/80 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#030712] via-[#030712]/65 to-transparent pointer-events-none" />
          </>
        )}

        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* العمود الأيمن (6 أعمدة) */}
          <div className="lg:col-span-6 space-y-6 text-right">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold tracking-wider uppercase backdrop-blur-xl bg-[#030712]/80 border-amber-400/45 text-amber-300"
              style={{
                backgroundColor: 'rgba(3, 7, 18, 0.8)',
                borderColor: 'rgba(251, 191, 36, 0.45)',
                color: '#FCD34D'
              }}
            >
              <GraduationCap size={15} className="text-amber-400" />
              <span>XERIV FORGE // PRODUCT BUILD LABS</span>
            </div>

            <h1
              className="heading-xeriv text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.38] text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.95)]"
              style={{ color: '#FFFFFF' }}
            >
              من المخطط الهندسي الخام
              <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-l from-white via-amber-200 to-emerald-400">
                إلى منتج برمجي جاهز للإطلاق والربح
              </span>
            </h1>

            <p
              className="text-sm sm:text-base md:text-lg leading-[1.8] text-slate-200 font-normal drop-shadow-[0_2px_12px_rgba(3,7,18,0.95)]"
              style={{ color: '#E2E8F0' }}
            >
              مختبر بناء مكثّف يزوّدك بالنواة البرمجية الجاهزة، نماذج التسعير، وهندسة النشر لإطلاق منصات SaaS ووكلاء ذكاء اصطناعي
            </p>

            {/* بطاقتا المسارين الرئيسيين */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => handleSelectTrackAndScroll('business_saas')}
                className="text-right p-4 rounded-2xl backdrop-blur-xl border transition-all group cursor-pointer bg-[#050A15]/85 hover:bg-[#081022]/95 border-amber-400/40 hover:border-amber-300 shadow-[0_12px_35px_rgba(0,0,0,0.5)]"
                style={{
                  backgroundColor: 'rgba(5, 10, 21, 0.84)',
                  borderColor: 'rgba(251, 191, 36, 0.4)'
                }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Briefcase size={18} className="text-amber-400" />
                  <ArrowUpLeft
                    size={15}
                    className="transition-colors text-slate-300 group-hover:text-amber-300"
                  />
                </div>
                <p
                  className="text-sm font-bold text-white"
                  style={{ color: '#FFFFFF' }}
                >
                  هندسة الأرباح والـ SaaS
                </p>
                <p
                  className="text-[11px] mt-0.5 text-slate-300"
                  style={{ color: '#CBD5E1' }}
                >
                  بناء منتجات قابلة للتسويق والاشتراك
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectTrackAndScroll('roadmap_steps')}
                className="text-right p-4 rounded-2xl backdrop-blur-xl border transition-all group cursor-pointer bg-[#050A15]/85 hover:bg-[#081022]/95 border-emerald-400/40 hover:border-emerald-300 shadow-[0_12px_35px_rgba(0,0,0,0.5)]"
                style={{
                  backgroundColor: 'rgba(5, 10, 21, 0.84)',
                  borderColor: 'rgba(52, 211, 153, 0.4)'
                }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Terminal size={18} className="text-emerald-400" />
                  <ArrowUpLeft
                    size={15}
                    className="transition-colors text-slate-300 group-hover:text-emerald-300"
                  />
                </div>
                <p
                  className="text-sm font-bold text-white"
                  style={{ color: '#FFFFFF' }}
                >
                  خرائط التنفيذ التقنية
                </p>
                <p
                  className="text-[11px] mt-0.5 text-slate-300"
                  style={{ color: '#CBD5E1' }}
                >
                  خطوات معمارية من الصفر للإنتاج
                </p>
              </button>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('forge-labs')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="px-7 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-[0_0_35px_rgba(251,191,36,0.4)]"
                style={{ backgroundColor: '#FBBF24', color: '#020617' }}
              >
                <span>استكشف المختبرات ({courses.length})</span>
                <ChevronDown size={17} />
              </button>
            </div>
          </div>

          {/* العمود الأيسر (6 أعمدة): طرفية معاينة مخططات الإنتاج التفاعلية */}
          <div className="lg:col-span-6">
            <div
              className="backdrop-blur-2xl border rounded-3xl p-6 space-y-5 relative overflow-hidden transition-all bg-[#050A15]/85 border-amber-400/40 shadow-[0_25px_75px_rgba(0,0,0,0.8)]"
              style={{
                backgroundColor: 'rgba(5, 10, 21, 0.86)',
                borderColor: 'rgba(251, 191, 36, 0.4)'
              }}
            >
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

              {/* شريط نافذة الطرفية */}
              <div
                className="flex items-center justify-between border-b pb-3.5 border-white/15"
                dir="ltr"
                style={{ borderColor: 'rgba(255, 255, 255, 0.15)' }}
              >
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span
                    className="text-xs font-mono ml-2 text-slate-300"
                    style={{ color: '#CBD5E1' }}
                  >
                    {currentBlueprint.file}
                  </span>
                </div>
                <span
                  className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md border text-amber-300 bg-amber-500/15 border-amber-400/40"
                  style={{
                    backgroundColor: 'rgba(245, 158, 11, 0.16)',
                    borderColor: 'rgba(251, 191, 36, 0.4)',
                    color: '#FCD34D'
                  }}
                >
                  {currentBlueprint.badge}
                </span>
              </div>

              {/* أزرار التبديل بين المخططات */}
              <div
                className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl border bg-[#030712]/85 border-white/15"
                dir="ltr"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.85)',
                  borderColor: 'rgba(255, 255, 255, 0.15)'
                }}
              >
                {BLUEPRINT_SIMULATOR_MODES.map((mode, idx) => {
                  const isActive = activeBlueprintIdx === idx;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setActiveBlueprintIdx(idx)}
                      className={`py-2 px-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.35)]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                      style={
                        isActive
                          ? { backgroundColor: '#FBBF24', color: '#020617' }
                          : { color: '#CBD5E1' }
                      }
                    >
                      {mode.tab}
                    </button>
                  );
                })}
              </div>

              {/* المكدس التقني */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className="font-bold flex items-center gap-1.5 text-slate-300"
                    style={{ color: '#CBD5E1' }}
                  >
                    <Code2 size={14} className="text-amber-400" />{' '}
                    المكدس الهندسي المعتمد:
                  </span>
                  <span
                    className="font-mono text-[11px] font-bold text-emerald-300"
                    dir="ltr"
                    style={{ color: '#6EE7B7' }}
                  >
                    {currentBlueprint.timeToShip}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2" dir="ltr">
                  {currentBlueprint.stack.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs font-mono px-3 py-1 rounded-lg border text-amber-200 bg-amber-950/60 border-amber-400/35"
                      style={{
                        backgroundColor: 'rgba(69, 26, 3, 0.6)',
                        borderColor: 'rgba(251, 191, 36, 0.35)',
                        color: '#FDE68A'
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* مخرجات الكورس */}
              <div
                className="border rounded-2xl p-4 space-y-2.5 bg-[#030712]/85 border-white/15"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.85)',
                  borderColor: 'rgba(255, 255, 255, 0.15)'
                }}
              >
                <span
                  className="text-[11px] font-mono block text-slate-300"
                  style={{ color: '#94A3B8' }}
                >
                  مخرجات التنفيذ داخل المختبر:
                </span>
                <ul className="space-y-2">
                  {currentBlueprint.deliverables.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs text-slate-100"
                      style={{ color: '#F1F5F9' }}
                    >
                      <CheckCircle2
                        size={14}
                        className="shrink-0 mt-0.5 text-emerald-400"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* نموذج العائد */}
              <div
                className="pt-2 border-t flex items-center justify-between text-xs border-white/15"
                style={{ borderColor: 'rgba(255, 255, 255, 0.15)' }}
              >
                <span
                  className="flex items-center gap-1.5 text-slate-300"
                  style={{ color: '#CBD5E1' }}
                >
                  <Rocket size={14} className="text-cyan-400" /> نموذج الإيرادات:
                </span>
                <span
                  className="font-mono font-bold text-cyan-300"
                  dir="ltr"
                  style={{ color: '#67E8F9' }}
                >
                  {currentBlueprint.monetization}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. مساحة الكراش كورسات والفلاتر                                       */}
      {/* ===================================================================== */}
      <div
        id="forge-labs"
        className="w-full max-w-7xl mx-auto px-6 py-20 space-y-12 relative z-10"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            className={`flex flex-wrap gap-2 border p-2 rounded-2xl w-fit ${
              isLight
                ? 'bg-white border-slate-200 shadow-sm'
                : 'bg-[#080E1C] border-white/[0.08]'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveTrack('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTrack === 'all'
                  ? isLight
                    ? 'bg-slate-950 text-white'
                    : 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-950'
                    : 'text-slate-400 hover:text-white'
              }`}
            >
              جميع المسارات ({courses.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTrack('business_saas')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTrack === 'business_saas'
                  ? isLight
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-950'
                    : 'text-slate-400 hover:text-white'
              }`}
            >
              <Briefcase size={14} />
              <span>هندسة الأرباح والـ SaaS</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTrack('roadmap_steps')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTrack === 'roadmap_steps'
                  ? isLight
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.25)]'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-950'
                    : 'text-slate-400 hover:text-white'
              }`}
            >
              <Terminal size={14} />
              <span>خرائط التنفيذ التقنية</span>
            </button>
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              size={16}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن كورس أو تقنية..."
              className={`w-full border rounded-2xl pr-10 pl-4 py-3 text-xs sm:text-sm outline-none transition-colors ${
                isLight
                  ? 'bg-white border-slate-300 focus:border-amber-600 text-slate-950 placeholder:text-slate-400 shadow-sm'
                  : 'bg-[#080E1C] border-slate-800 focus:border-amber-400/60 text-white placeholder:text-slate-500'
              }`}
            />
          </div>
        </div>

        {loading ? (
          <div
            className={`flex flex-col justify-center items-center py-24 gap-3 ${
              isLight ? 'text-amber-700' : 'text-amber-400'
            }`}
          >
            <Loader2 size={44} className="animate-spin" />
            <span className="text-xs font-mono text-slate-500">LOADING_FORGE_LABS...</span>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div
            className={`border rounded-3xl p-16 text-center space-y-3 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
            }`}
          >
            <GraduationCap
              size={48}
              className={`mx-auto ${isLight ? 'text-amber-600/70' : 'text-amber-400/60'}`}
            />
            <h3 className={`text-lg font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
              لا توجد كراش كورسات مطابقة حالياً
            </h3>
            <p className={`text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              استخدم مصنع الأرباح أو صانع الخطوات في AutoFactory لتوليد ونشر أول كراش كورس تفاعلي.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredCourses.map((course) => {
              const bp = course.courseBlueprint || {};
              const isSaas = course.studioType === 'business_saas';
              const modulesCount =
                bp.modules?.length || Math.max(1, (course.sections?.length || 2) - 2);

              return (
                <Link
                  key={course._id}
                  to={`/forge/${course._id}`}
                  className={`group border rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 relative overflow-hidden ${
                    isLight
                      ? 'bg-white border-slate-200/90 hover:border-amber-500/60 shadow-[0_8px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_18px_45px_rgba(217,119,6,0.1)]'
                      : 'bg-[#080E1C] border-white/[0.08] hover:border-amber-400/50 hover:shadow-[0_20px_50px_rgba(245,158,11,0.12)]'
                  }`}
                >
                  <div
                    className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent ${
                      isLight ? 'via-amber-500/60' : 'via-amber-400/40'
                    } to-transparent opacity-0 group-hover:opacity-100 transition-opacity`}
                  />

                  <div className="space-y-5 relative z-10">
                    <CourseCardVisual
                      course={course}
                      bp={bp}
                      isSaas={isSaas}
                      modulesCount={modulesCount}
                      isLight={isLight}
                    />

                    <div className="flex items-start justify-between gap-3">
                      <h2
                        className={`heading-xeriv text-lg font-bold leading-snug transition-colors line-clamp-2 ${
                          isLight
                            ? 'text-slate-950 group-hover:text-amber-700'
                            : 'text-white group-hover:text-amber-200'
                        }`}
                      >
                        {bp.courseTitle || course.articleTitle}
                      </h2>

                      <div
                        className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all shrink-0 ${
                          isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-500 group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600'
                            : 'bg-slate-950 border-slate-800 text-slate-400 group-hover:bg-amber-400 group-hover:text-slate-950 group-hover:border-amber-300'
                        }`}
                      >
                        <ArrowUpLeft size={17} />
                      </div>
                    </div>

                    <p
                      className={`text-sm leading-relaxed line-clamp-3 ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      {bp.courseSubtitle || course.articleExcerpt}
                    </p>
                  </div>

                  <div
                    className={`pt-5 mt-6 border-t space-y-3.5 relative z-10 ${
                      isLight ? 'border-slate-100' : 'border-slate-800/80'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between text-xs font-bold ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      <span
                        className={`flex items-center gap-1.5 ${
                          isLight ? 'text-amber-700' : 'text-amber-300'
                        }`}
                      >
                        <Layers size={14} /> {modulesCount} وحدات تطبيقية
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />{' '}
                        {bp.estimatedDuration || '45 دقيقة'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span
                        className={`flex items-center gap-1 font-bold ${
                          isLight ? 'text-slate-800' : 'text-slate-300'
                        }`}
                      >
                        <Award size={13} className={isLight ? 'text-amber-600' : 'text-amber-400'} />{' '}
                        {bp.difficulty || 'مستوى تطبيقي متقدم'}
                      </span>
                      <span>بواسطة {course.authorName || 'XERIV Forge'}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Forge;
```

---

## `XERIV\src\pages\LandingPage.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Cpu,
  Layers,
  Activity,
  BookOpen,
  ShieldCheck,
  Award,
  ArrowUpLeft,
  ChevronDown,
  Terminal,
  Zap,
  Server,
  Code2,
  Clock,
  CheckCircle2,
  Compass,
  Sparkles
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const fallbackPulseHighlights = [
  {
    _id: 'preview-1',
    category: 'AI Agents & Systems',
    articleTitle: 'هندسة وكلاء الذكاء الاصطناعي المستقلين في بيئات الإنتاج',
    articleExcerpt:
      'تحليل معماري لكيفية بناء أنظمة تفكر وتنفذ المهام البرمجية والتجارية بدقة واستقلالية.',
    createdAt: new Date().toISOString(),
    isFallback: true
  },
  {
    _id: 'preview-2',
    category: 'Enterprise Architecture',
    articleTitle: 'تصميم أنظمة ERP & POS فائقة السرعة بمعمارية Offline-First',
    articleExcerpt:
      'كيف تضمن استمرارية العمليات المالية والمخزنية حتى عند انقطاع الاتصال بالشبكة.',
    createdAt: new Date().toISOString(),
    isFallback: true
  },
  {
    _id: 'preview-3',
    category: 'Quantitative FinTech',
    articleTitle: 'أتمتة الاستراتيجيات الخوارزمية وإدارة المخاطر في الأسواق',
    articleExcerpt:
      'نظرة عميقة على معالجة البيانات الزمنية وبناء محركات تنفيذ أوامر منخفضة التأخير.',
    createdAt: new Date().toISOString(),
    isFallback: true
  }
];

const ECOSYSTEM_WINGS = [
  {
    to: '/systems',
    code: 'Xeriv Systems',
    status: 'Live',
    title: 'أنظمة وحلول الأعمال (B2B)',
    desc: 'برمجيات مؤسسية مصممة لتسريع نمو الشركات وأتمتة العمليات المالية والتشغيلية بالكامل.',
    tags: ['ERP & POS', 'Algo Bots', 'Vision AI'],
    icon: Cpu,
    dark: {
      glowClass: 'bg-cyan-500/10 group-hover:bg-cyan-500/20',
      borderHover: 'hover:border-cyan-500/50 hover:shadow-[0_0_45px_rgba(6,182,212,0.14)]',
      iconBox: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
      btnHover: 'group-hover:bg-cyan-400 group-hover:text-slate-950 group-hover:border-cyan-300',
      codeText: 'text-cyan-400',
      tagStyle: 'text-cyan-300/85 bg-cyan-950/40 border-cyan-900/50'
    },
    light: {
      glowClass: 'bg-cyan-500/5 group-hover:bg-cyan-500/12',
      borderHover: 'hover:border-cyan-500/60 hover:shadow-[0_18px_40px_rgba(8,145,178,0.1)]',
      iconBox: 'bg-cyan-50 border-cyan-200 text-cyan-700',
      btnHover: 'group-hover:bg-cyan-700 group-hover:text-white group-hover:border-cyan-700',
      codeText: 'text-cyan-700',
      tagStyle: 'text-cyan-800 bg-cyan-50 border-cyan-200'
    }
  },
  {
    to: '/pulse',
    code: 'Xeriv Pulse',
    status: 'Live',
    title: 'المرصد والمقالات التقنية',
    desc: 'أبحاث معمّقة وتفكيك معماري لأحدث تقنيات الذكاء الاصطناعي وهندسة البرمجيات.',
    tags: ['Deep Dives', 'AI Research', 'Benchmarks'],
    icon: Activity,
    dark: {
      glowClass: 'bg-indigo-500/10 group-hover:bg-indigo-500/20',
      borderHover: 'hover:border-indigo-500/50 hover:shadow-[0_0_45px_rgba(99,102,241,0.14)]',
      iconBox: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400',
      btnHover: 'group-hover:bg-indigo-500 group-hover:text-white group-hover:border-indigo-400',
      codeText: 'text-indigo-400',
      tagStyle: 'text-indigo-300/85 bg-indigo-950/40 border-indigo-900/50'
    },
    light: {
      glowClass: 'bg-indigo-500/5 group-hover:bg-indigo-500/12',
      borderHover: 'hover:border-indigo-500/60 hover:shadow-[0_18px_40px_rgba(79,70,229,0.1)]',
      iconBox: 'bg-indigo-50 border-indigo-200 text-indigo-700',
      btnHover: 'group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600',
      codeText: 'text-indigo-700',
      tagStyle: 'text-indigo-800 bg-indigo-50 border-indigo-200'
    }
  },
  {
    to: '/forge',
    code: 'Xeriv Forge',
    status: 'Live',
    title: 'مختبر بناء المنتجات (Forge)',
    desc: 'مسارات مكثفة بالأكواد الجاهزة ومصفوفات التنفيذ لبناء منصات SaaS قابلة للإطلاق والربح.',
    tags: ['SaaS Blueprints', 'Roadmaps', 'Production Code'],
    icon: BookOpen,
    dark: {
      glowClass: 'bg-amber-500/10 group-hover:bg-amber-500/20',
      borderHover: 'hover:border-amber-500/50 hover:shadow-[0_0_45px_rgba(245,158,11,0.14)]',
      iconBox: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
      btnHover: 'group-hover:bg-amber-400 group-hover:text-slate-950 group-hover:border-amber-300',
      codeText: 'text-amber-400',
      tagStyle: 'text-amber-300/85 bg-amber-950/40 border-amber-900/50'
    },
    light: {
      glowClass: 'bg-amber-500/5 group-hover:bg-amber-500/12',
      borderHover: 'hover:border-amber-500/60 hover:shadow-[0_18px_40px_rgba(217,119,6,0.1)]',
      iconBox: 'bg-amber-50 border-amber-200 text-amber-700',
      btnHover: 'group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600',
      codeText: 'text-amber-700',
      tagStyle: 'text-amber-900 bg-amber-50 border-amber-200'
    }
  },
  {
    to: '/decks',
    code: 'Xeriv Decks',
    status: 'Live',
    title: 'المسارات التطبيقية التفاعلية',
    desc: 'وحدات تدريب عملية مركّزة تنقلك من الصفر إلى التنفيذ الفعلي خطوة بخطوة.',
    tags: ['Modular Units', 'Zero-to-Hero', 'Interactive'],
    icon: Layers,
    dark: {
      glowClass: 'bg-purple-500/10 group-hover:bg-purple-500/20',
      borderHover: 'hover:border-purple-500/50 hover:shadow-[0_0_45px_rgba(168,85,247,0.14)]',
      iconBox: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
      btnHover: 'group-hover:bg-purple-500 group-hover:text-white group-hover:border-purple-400',
      codeText: 'text-purple-400',
      tagStyle: 'text-purple-300/85 bg-purple-950/40 border-purple-900/50'
    },
    light: {
      glowClass: 'bg-purple-500/5 group-hover:bg-purple-500/12',
      borderHover: 'hover:border-purple-500/60 hover:shadow-[0_18px_40px_rgba(147,51,234,0.1)]',
      iconBox: 'bg-purple-50 border-purple-200 text-purple-700',
      btnHover: 'group-hover:bg-purple-600 group-hover:text-white group-hover:border-purple-600',
      codeText: 'text-purple-700',
      tagStyle: 'text-purple-800 bg-purple-50 border-purple-200'
    }
  },
  {
    to: '/vault',
    code: 'Xeriv Vault',
    status: 'Live',
    title: 'خزنة الاعتمادات المهنية',
    desc: 'شهادات هندسية موثقة ببصمة تشفيرية تُمنح بعد تسليم مشاريع إنتاجية حقيقية.',
    tags: ['Verified Credentials', 'SHA-256 Proof'],
    icon: Award,
    dark: {
      glowClass: 'bg-emerald-500/10 group-hover:bg-emerald-500/20',
      borderHover: 'hover:border-emerald-500/50 hover:shadow-[0_0_45px_rgba(16,185,129,0.14)]',
      iconBox: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      btnHover: 'group-hover:bg-emerald-400 group-hover:text-slate-950 group-hover:border-emerald-300',
      codeText: 'text-emerald-400',
      tagStyle: 'text-emerald-300/85 bg-emerald-950/40 border-emerald-900/50'
    },
    light: {
      glowClass: 'bg-emerald-500/5 group-hover:bg-emerald-500/12',
      borderHover: 'hover:border-emerald-500/60 hover:shadow-[0_18px_40px_rgba(5,150,105,0.1)]',
      iconBox: 'bg-emerald-50 border-emerald-200 text-emerald-700',
      btnHover: 'group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600',
      codeText: 'text-emerald-700',
      tagStyle: 'text-emerald-800 bg-emerald-50 border-emerald-200'
    }
  }
];

const LandingPage = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [latestArticles, setLatestArticles] = useState([]);
  const [loadingPulse, setLoadingPulse] = useState(true);

  useEffect(() => {
    let isMounted = true;

    axios
      .get(`${API_URL}/articles/latest`)
      .then((res) => {
        if (!isMounted) return;
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setLatestArticles(res.data.data.slice(0, 3));
        } else {
          setLatestArticles(fallbackPulseHighlights);
        }
      })
      .catch(() => {
        if (isMounted) setLatestArticles(fallbackPulseHighlights);
      })
      .finally(() => {
        if (isMounted) setLoadingPulse(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div
      className={`flex flex-col min-h-screen transition-colors duration-300 ${
        isLight
          ? 'bg-[#F8FAFC] text-slate-700 selection:bg-cyan-500/20 selection:text-cyan-950'
          : 'bg-[#030712] text-slate-300 selection:bg-cyan-500/30 selection:text-cyan-200'
      }`}
      dir="rtl"
    >
      {/* ========================================= */}
      {/* 1. الواجهة الرئيسية (Clean Sora-Style Hero) */}
      {/* ========================================= */}
      <section
        className={`relative w-full min-h-screen flex flex-col justify-between overflow-hidden pt-28 pb-10 bg-[#030712] ${
          isLight ? 'border-b border-slate-200/80' : ''
        }`}
        style={{ backgroundColor: '#030712' }}
      >
        {/* الفيديو الخلفي بوضوح كامل في كلا الوضعين دون أي ضباب أبيض */}
        <XerivDynamicSlot
          slotId="landing_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-100 contrast-[1.04] saturate-[1.08]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
        />

        {/* أقنعة الحواف السوداء في الوضع الليلي فقط */}
        {!isLight && (
          <>
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030712]/80 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#030712] via-[#030712]/70 to-transparent pointer-events-none" />
          </>
        )}

        {/* المحتوى المركزي المختصر */}
        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto my-auto flex flex-col items-center animate-fade-in-up py-10">
          <div
            className={`w-full rounded-[2rem] px-6 py-8 sm:px-10 sm:py-10 backdrop-blur-2xl transition-all ${
              isLight
                ? 'bg-white/95 border border-white ring-1 ring-inset ring-white shadow-[0_24px_70px_rgba(15,23,42,0.18)]'
                : 'bg-[#030712]/55 border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.65)]'
            }`}
            style={{
              backgroundColor: isLight
                ? 'rgba(255, 255, 255, 0.92)'
                : 'rgba(3, 7, 18, 0.55)',
              borderColor: isLight
                ? 'rgba(255, 255, 255, 0.98)'
                : 'rgba(255, 255, 255, 0.15)'
            }}
          >
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold tracking-widest uppercase mb-6 ${
                isLight
                  ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                  : 'bg-[#030712]/75 border-cyan-400/40 text-cyan-300'
              }`}
              style={{
                backgroundColor: isLight ? '#ECFEFF' : 'rgba(3, 7, 18, 0.78)',
                borderColor: isLight ? '#A5F3FC' : 'rgba(34, 211, 238, 0.4)',
                color: isLight ? '#155E75' : '#67E8F9'
              }}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full animate-ping ${
                  isLight ? 'bg-cyan-600' : 'bg-cyan-400'
                }`}
              />
              <span>XERIV // SOFTWARE &amp; AI INFRASTRUCTURE</span>
            </div>

            <h1
              className={`heading-xeriv text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.38] mb-5 ${
                isLight
                  ? 'text-slate-950'
                  : 'text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.9)]'
              }`}
              style={{ color: isLight ? '#020617' : '#FFFFFF' }}
            >
              نصنع برمجيات المؤسسات الذكية
              <span
                className={`block mt-1 text-transparent bg-clip-text bg-gradient-to-l ${
                  isLight
                    ? 'from-slate-900 via-cyan-800 to-teal-700'
                    : 'from-white via-cyan-200 to-cyan-400'
                }`}
              >
                ونبني البنية التحتية للجيل القادم
              </span>
            </h1>

            <p
              className={`text-sm sm:text-base md:text-lg max-w-xl mx-auto leading-[1.8] mb-8 ${
                isLight
                  ? 'text-slate-700 font-medium'
                  : 'text-slate-200 font-normal drop-shadow-[0_2px_12px_rgba(3,7,18,0.9)]'
              }`}
              style={{ color: isLight ? '#334155' : '#E2E8F0' }}
            >
              منظومة هندسية تجمع أنظمة الأعمال فائقة السرعة، مختبرات الذكاء الاصطناعي، والأكاديمية التطبيقية في منصة واحدة
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('ecosystem')?.scrollIntoView({ behavior: 'smooth' })
                }
                className={`px-7 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer ${
                  isLight
                    ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-[0_10px_25px_rgba(15,23,42,0.18)]'
                    : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_35px_rgba(34,211,238,0.4)]'
                }`}
                style={{
                  backgroundColor: isLight ? '#020617' : '#22D3EE',
                  color: isLight ? '#FFFFFF' : '#020617'
                }}
              >
                <span>اكتشف المنظومة</span>
                <ChevronDown size={17} />
              </button>

              <Link
                to="/systems"
                className={`px-7 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 hover:border-cyan-600 shadow-sm'
                    : 'bg-[#030712]/80 hover:bg-[#070D19] text-white border border-white/25 hover:border-cyan-400/60 backdrop-blur-xl'
                }`}
                style={{
                  backgroundColor: isLight ? '#FFFFFF' : 'rgba(3, 7, 18, 0.8)',
                  borderColor: isLight ? '#CBD5E1' : 'rgba(255, 255, 255, 0.25)',
                  color: isLight ? '#0F172A' : '#FFFFFF'
                }}
              >
                <span>أنظمة الأعمال</span>
                <ArrowUpLeft size={17} className={isLight ? 'text-cyan-700' : 'text-cyan-400'} />
              </Link>
            </div>
          </div>
        </div>

        {/* شريط القياس المختصر (Telemetry Strip) */}
        <div className="relative z-10 max-w-5xl w-full mx-auto px-6 mt-4">
          <div
            className={`grid grid-cols-2 md:grid-cols-4 gap-4 backdrop-blur-2xl border rounded-3xl p-4 sm:p-5 ${
              isLight
                ? 'bg-white/95 border-white ring-1 ring-inset ring-white shadow-[0_18px_50px_rgba(15,23,42,0.16)]'
                : 'bg-[#030712]/75 border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.65)]'
            }`}
            style={{
              backgroundColor: isLight
                ? 'rgba(255, 255, 255, 0.94)'
                : 'rgba(3, 7, 18, 0.78)',
              borderColor: isLight
                ? 'rgba(255, 255, 255, 0.98)'
                : 'rgba(255, 255, 255, 0.15)'
            }}
          >
            <div className={`border-l pl-4 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <p
                className={`text-[10px] font-mono uppercase tracking-wider font-bold ${
                  isLight ? 'text-cyan-700' : 'text-cyan-300'
                }`}
                style={{ color: isLight ? '#0E7490' : '#67E8F9' }}
              >
                LATENCY
              </p>
              <p
                className={`text-xl sm:text-2xl font-bold font-mono mt-0.5 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
                style={{ color: isLight ? '#020617' : '#FFFFFF' }}
              >
                &lt; 0.1s
              </p>
              <p
                className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}
                style={{ color: isLight ? '#475569' : '#CBD5E1' }}
              >
                استجابة فورية
              </p>
            </div>

            <div className={`md:border-l md:pl-4 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <p
                className={`text-[10px] font-mono uppercase tracking-wider font-bold ${
                  isLight ? 'text-indigo-700' : 'text-indigo-300'
                }`}
                style={{ color: isLight ? '#4338CA' : '#A5B4FC' }}
              >
                ECOSYSTEM
              </p>
              <p
                className={`text-xl sm:text-2xl font-bold font-mono mt-0.5 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
                style={{ color: isLight ? '#020617' : '#FFFFFF' }}
              >
                06
              </p>
              <p
                className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}
                style={{ color: isLight ? '#475569' : '#CBD5E1' }}
              >
                أجنحة مترابطة
              </p>
            </div>

            <div className={`border-l pl-4 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <p
                className={`text-[10px] font-mono uppercase tracking-wider font-bold ${
                  isLight ? 'text-emerald-700' : 'text-emerald-300'
                }`}
                style={{ color: isLight ? '#047857' : '#6EE7B7' }}
              >
                UPTIME
              </p>
              <p
                className={`text-xl sm:text-2xl font-bold font-mono mt-0.5 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
                style={{ color: isLight ? '#020617' : '#FFFFFF' }}
              >
                99.9%
              </p>
              <p
                className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}
                style={{ color: isLight ? '#475569' : '#CBD5E1' }}
              >
                عمل بلا إنترنت
              </p>
            </div>

            <div>
              <p
                className={`text-[10px] font-mono uppercase tracking-wider font-bold ${
                  isLight ? 'text-amber-700' : 'text-amber-300'
                }`}
                style={{ color: isLight ? '#B45309' : '#FCD34D' }}
              >
                AI CORE
              </p>
              <p
                className={`text-xl sm:text-2xl font-bold font-mono mt-0.5 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
                style={{ color: isLight ? '#020617' : '#FFFFFF' }}
              >
                24/7
              </p>
              <p
                className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}
                style={{ color: isLight ? '#475569' : '#CBD5E1' }}
              >
                تحديث مستمر
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 2. شبكة النظام البيئي (Ecosystem Grid)     */}
      {/* ========================================= */}
      <section
        id="ecosystem"
        className={`relative py-24 px-6 z-20 transition-colors ${
          isLight ? 'bg-[#F8FAFC]' : 'bg-[#030712] border-t border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-14">
          <div
            className={`flex flex-col md:flex-row md:items-end justify-between gap-6 border-b pb-8 ${
              isLight ? 'border-slate-200' : 'border-slate-800/70'
            }`}
          >
            <div className="space-y-2.5">
              <span
                className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                01 // THE INFRASTRUCTURE
              </span>
              <h2
                className={`heading-xeriv text-2xl md:text-3xl font-bold ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                أجنحة منظومة XERIV
              </h2>
            </div>
            <p className={`text-sm max-w-md leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              كل جناح مصمم ليخدم مرحلة محددة: من برمجيات الشركات، إلى البحث التقني، والتطبيق العملي السريع.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ECOSYSTEM_WINGS.map((wing) => {
              const Icon = wing.icon;
              const palette = isLight ? wing.light : wing.dark;
              return (
                <Link
                  key={wing.to}
                  to={wing.to}
                  className={`group relative border ${palette.borderHover} rounded-3xl p-8 overflow-hidden transition-all duration-300 flex flex-col justify-between min-h-[320px] ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.04)]'
                      : 'bg-[#080E1C] border-white/[0.07]'
                  }`}
                >
                  <div
                    className={`absolute -top-12 -left-12 w-56 h-56 rounded-full blur-[80px] pointer-events-none transition-all ${palette.glowClass}`}
                  />

                  <div className="relative z-10 flex justify-between items-start">
                    <div
                      className={`w-13 h-13 p-3.5 rounded-2xl border flex items-center justify-center ${palette.iconBox}`}
                    >
                      <Icon size={25} strokeWidth={1.6} />
                    </div>
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full border transition-all ${palette.btnHover} ${
                        isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-500'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <ArrowUpLeft size={19} />
                    </div>
                  </div>

                  <div className="relative z-10 space-y-3 mt-7">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold tracking-widest uppercase font-mono ${palette.codeText}`}
                      >
                        {wing.code}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase border ${
                          isLight
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        }`}
                      >
                        {wing.status}
                      </span>
                    </div>
                    <h3
                      className={`heading-xeriv text-lg font-bold ${
                        isLight ? 'text-slate-950' : 'text-white'
                      }`}
                    >
                      {wing.title}
                    </h3>
                    <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      {wing.desc}
                    </p>
                    <div
                      className={`flex flex-wrap gap-1.5 pt-3 border-t ${
                        isLight ? 'border-slate-100' : 'border-slate-800/70'
                      }`}
                    >
                      {wing.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`text-[10px] font-mono px-2.5 py-1 rounded-md border ${palette.tagStyle}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}

            {/* 6. Prime (قريباً) */}
            <div
              className={`relative border rounded-3xl p-8 flex flex-col justify-between min-h-[320px] ${
                isLight
                  ? 'bg-slate-100/80 border-slate-200'
                  : 'bg-[#050914] border-slate-800/60 opacity-80'
              }`}
            >
              <div className="relative z-10 flex justify-between items-start">
                <div
                  className={`p-3.5 rounded-2xl border flex items-center justify-center ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-500'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <ShieldCheck size={25} strokeWidth={1.6} />
                </div>
                <span
                  className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase border ${
                    isLight
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}
                >
                  Q2 Release
                </span>
              </div>

              <div className="relative z-10 space-y-3 mt-7">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold tracking-widest uppercase font-mono ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    Xeriv Prime
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      isLight ? 'bg-slate-200 text-slate-600' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Coming Soon
                  </span>
                </div>
                <h3
                  className={`heading-xeriv text-lg font-bold ${
                    isLight ? 'text-slate-800' : 'text-slate-200'
                  }`}
                >
                  مركز الاعتماد والتقييم
                </h3>
                <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-500'}`}>
                  اختبارات تحديد المستوى الهندسي وشارات رقمية موثقة تثبت كفاءتك التقنية للشركات.
                </p>
                <div
                  className={`flex flex-wrap gap-1.5 pt-3 border-t ${
                    isLight ? 'border-slate-200' : 'border-slate-800/50'
                  }`}
                >
                  <span
                    className={`text-[10px] font-mono px-2.5 py-1 rounded-md ${
                      isLight ? 'bg-white text-slate-600 border border-slate-200' : 'text-slate-500 bg-slate-900'
                    }`}
                  >
                    Verified Badges
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2.5 py-1 rounded-md ${
                      isLight ? 'bg-white text-slate-600 border border-slate-200' : 'text-slate-500 bg-slate-900'
                    }`}
                  >
                    Skill Audits
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 3. الفلسفة الهندسية والمعمارية (Architecture) */}
      {/* ========================================= */}
      <section
        className={`relative py-24 px-6 border-t overflow-hidden transition-colors ${
          isLight ? 'bg-[#F1F5F9] border-slate-200' : 'bg-[#050A16] border-white/[0.06]'
        }`}
      >
        <div
          className={`absolute top-1/2 left-0 -translate-y-1/2 w-[450px] h-[450px] rounded-full blur-[140px] pointer-events-none ${
            isLight ? 'bg-cyan-500/10' : 'bg-blue-600/10'
          }`}
        />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          <div className="lg:col-span-6 space-y-7">
            <div className="space-y-2.5">
              <span
                className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                02 // ENGINEERING STANDARDS
              </span>
              <h2
                className={`heading-xeriv text-2xl md:text-3xl font-bold leading-snug ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                معايير هندسية مصممة للاستمرارية والأداء
              </h2>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                نعتمد بنية معيارية صارمة تضمن سرعة التنفيذ، حماية البيانات، وقابلية التوسع دون تعقيد.
              </p>
            </div>

            <div className="space-y-4">
              <div
                className={`border p-5 rounded-2xl flex items-start gap-4 ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-sm'
                    : 'bg-[#080E1C] border-white/[0.07]'
                }`}
              >
                <div
                  className={`p-3 rounded-xl border shrink-0 ${
                    isLight
                      ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                      : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                  }`}
                >
                  <Server size={21} />
                </div>
                <div>
                  <h3 className={`font-bold text-base mb-1 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    معمارية Offline-First عالية التحمّل
                  </h3>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    عمل محلي فوري مع مزامنة لحظية مشفرة تضمن عدم توقف العمليات المالية والتشغيلية.
                  </p>
                </div>
              </div>

              <div
                className={`border p-5 rounded-2xl flex items-start gap-4 ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-sm'
                    : 'bg-[#080E1C] border-white/[0.07]'
                }`}
              >
                <div
                  className={`p-3 rounded-xl border shrink-0 ${
                    isLight
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                      : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                  }`}
                >
                  <Sparkles size={21} />
                </div>
                <div>
                  <h3 className={`font-bold text-base mb-1 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    ذكاء اصطناعي مدمج في النواة
                  </h3>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    محركات تحليل وأتمتة ذكية تختصر المهام المعقدة وتدعم اتخاذ القرار بدقة.
                  </p>
                </div>
              </div>

              <div
                className={`border p-5 rounded-2xl flex items-start gap-4 ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-sm'
                    : 'bg-[#080E1C] border-white/[0.07]'
                }`}
              >
                <div
                  className={`p-3 rounded-xl border shrink-0 ${
                    isLight
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  }`}
                >
                  <Code2 size={21} />
                </div>
                <div>
                  <h3 className={`font-bold text-base mb-1 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    من المخطط الهندسي إلى الإنتاج الفعلي
                  </h3>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    مسارات تطبيقية مرتبطة ببنية مشاريع حقيقية قابلة للنشر والتسويق كمنتجات مستقلة.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div
              data-theme="dark"
              className={`bg-[#070B16] border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden ${
                isLight
                  ? 'shadow-[0_25px_60px_rgba(15,23,42,0.16)]'
                  : 'shadow-[0_25px_70px_rgba(0,0,0,0.75)]'
              }`}
              style={{ backgroundColor: '#070B16', borderColor: '#1E293B' }}
            >
              <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <span
                  className="text-xs font-mono text-slate-400"
                  dir="ltr"
                  style={{ color: '#94A3B8' }}
                >
                  xeriv-core // system-topology.json
                </span>
              </div>

              <div className="space-y-4 font-mono text-xs" dir="ltr">
                <div
                  className="bg-[#0B1120] border border-slate-800/90 rounded-2xl p-4 space-y-2"
                  style={{ backgroundColor: '#0B1120', borderColor: '#1E293B' }}
                >
                  <div className="flex items-center justify-between text-cyan-400" style={{ color: '#22D3EE' }}>
                    <span className="font-bold flex items-center gap-2">
                      <Terminal size={14} /> LAYER 01: ENTERPRISE KERNEL
                    </span>
                    <span
                      className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded"
                      style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#34D399' }}
                    >
                      ACTIVE
                    </span>
                  </div>
                  <p className="text-slate-400" style={{ color: '#94A3B8' }}>
                    Modular Monolith • RBAC Security • Ledger Integrity • Real-Time Telemetry
                  </p>
                </div>

                <div
                  className="bg-[#0B1120] border border-slate-800/90 rounded-2xl p-4 space-y-2"
                  style={{ backgroundColor: '#0B1120', borderColor: '#1E293B' }}
                >
                  <div className="flex items-center justify-between text-indigo-400" style={{ color: '#818CF8' }}>
                    <span className="font-bold flex items-center gap-2">
                      <Zap size={14} /> LAYER 02: INTELLIGENCE &amp; PULSE
                    </span>
                    <span
                      className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded"
                      style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#34D399' }}
                    >
                      SYNCED
                    </span>
                  </div>
                  <p className="text-slate-400" style={{ color: '#94A3B8' }}>
                    AI Content Enrichment • Cloudinary CDN • SSE Hot-Swap Media
                  </p>
                </div>

                <div
                  className="bg-[#0B1120] border border-slate-800/90 rounded-2xl p-4 space-y-2"
                  style={{ backgroundColor: '#0B1120', borderColor: '#1E293B' }}
                >
                  <div className="flex items-center justify-between text-amber-400" style={{ color: '#FBBF24' }}>
                    <span className="font-bold flex items-center gap-2">
                      <Compass size={14} /> LAYER 03: BUILDER ACCELERATOR
                    </span>
                    <span
                      className="text-[10px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded"
                      style={{ backgroundColor: 'rgba(6, 182, 212, 0.12)', color: '#22D3EE' }}
                    >
                      READY
                    </span>
                  </div>
                  <p className="text-slate-400" style={{ color: '#94A3B8' }}>
                    Forge Crash Courses • Interactive Decks • Vault Architectural Kits
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5" style={{ color: '#94A3B8' }}>
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  جميع الوحدات متوافقة ومؤمّنة بالكامل
                </span>
                <Link
                  to="/auth"
                  className="text-cyan-400 hover:text-cyan-300 font-bold"
                  style={{ color: '#22D3EE' }}
                >
                  افتح حسابك ←
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 4. أحدث نبضات المرصد (Live Pulse Feed)    */}
      {/* ========================================= */}
      <section
        className={`relative py-24 px-6 border-t transition-colors ${
          isLight ? 'bg-[#F8FAFC] border-slate-200' : 'bg-[#030712] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span
                className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                  isLight ? 'text-indigo-700' : 'text-indigo-400'
                }`}
              >
                03 // XERIV PULSE RADAR
              </span>
              <h2
                className={`heading-xeriv text-2xl md:text-3xl font-bold ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                أحدث التحليلات من مرصد Pulse
              </h2>
            </div>
            <Link
              to="/pulse"
              className={`inline-flex items-center gap-2 text-sm font-bold border px-5 py-2.5 rounded-xl w-fit transition-all ${
                isLight
                  ? 'text-indigo-700 hover:text-white bg-indigo-50 hover:bg-indigo-600 border-indigo-200'
                  : 'text-indigo-300 hover:text-white bg-indigo-500/10 border-indigo-500/25'
              }`}
            >
              تصفح جميع المقالات <ArrowUpLeft size={16} />
            </Link>
          </div>

          {loadingPulse ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className={`h-64 rounded-3xl border animate-pulse p-6 ${
                    isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
                  }`}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestArticles.map((art) => (
                <Link
                  key={art._id}
                  to={art.isFallback ? '/pulse' : `/article/${art._id}`}
                  className={`group border rounded-3xl p-7 flex flex-col justify-between transition-all ${
                    isLight
                      ? 'bg-white border-slate-200/90 hover:border-indigo-400 shadow-[0_8px_28px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_35px_rgba(79,70,229,0.1)]'
                      : 'bg-[#080E1C] border-white/[0.07] hover:border-indigo-500/50 hover:shadow-[0_0_35px_rgba(99,102,241,0.14)]'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`px-3 py-1 rounded-full border font-bold ${
                          isLight
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                        }`}
                      >
                        {art.category || 'تقنية وهندسة'}
                      </span>
                      <span className="text-slate-500 flex items-center gap-1 font-mono text-[11px]">
                        <Clock size={12} />
                        {new Date(art.createdAt).toLocaleDateString('ar-EG')}
                      </span>
                    </div>

                    <h3
                      className={`heading-xeriv text-lg font-bold transition-colors line-clamp-2 leading-snug ${
                        isLight
                          ? 'text-slate-950 group-hover:text-indigo-700'
                          : 'text-white group-hover:text-indigo-300'
                      }`}
                    >
                      {art.articleTitle}
                    </h3>

                    <p className={`text-xs leading-relaxed line-clamp-3 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      {art.articleExcerpt}
                    </p>
                  </div>

                  <div
                    className={`pt-5 mt-6 border-t flex items-center justify-between text-xs font-bold ${
                      isLight
                        ? 'border-slate-100 text-indigo-700'
                        : 'border-slate-800/70 text-indigo-400'
                    }`}
                  >
                    <span>اقرأ التحليل الكامل</span>
                    <ArrowUpLeft
                      size={16}
                      className="group-hover:-translate-x-1 group-hover:-translate-y-1 transition-transform"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========================================= */}
      {/* 5. مسار التطور داخل المنظومة (Roadmap)     */}
      {/* ========================================= */}
      <section
        className={`relative py-24 px-6 border-t transition-colors ${
          isLight ? 'bg-[#F1F5F9] border-slate-200' : 'bg-[#050A16] border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span
              className={`text-xs font-bold tracking-[0.2em] uppercase font-mono ${
                isLight ? 'text-amber-700' : 'text-amber-400'
              }`}
            >
              04 // EXECUTION PIPELINE
            </span>
            <h2
              className={`heading-xeriv text-2xl md:text-3xl font-bold ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              كيف تستفيد من منظومة XERIV؟
            </h2>
            <p className={`text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              مسار متكامل ينقلك من متابعة أحدث التقنيات إلى امتلاك أنظمة برمجية تدرّ قيمة حقيقية.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              className={`border rounded-3xl p-8 relative ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-sm'
                  : 'bg-[#080E1C] border-white/[0.07]'
              }`}
            >
              <span
                className={`text-4xl font-bold font-mono absolute top-6 left-6 ${
                  isLight ? 'text-slate-200' : 'text-slate-800/90'
                }`}
              >
                01
              </span>
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-6 ${
                  isLight
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                    : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                }`}
              >
                <Activity size={23} />
              </div>
              <h3 className={`heading-xeriv text-lg font-bold mb-2.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                ارصد الفرص والتقنيات
              </h3>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                ابدأ يومك في <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Xeriv Pulse</strong> لاكتشاف التحولات الهندسية والأدوات الصاعدة.
              </p>
            </div>

            <div
              className={`border rounded-3xl p-8 relative ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-sm'
                  : 'bg-[#080E1C] border-white/[0.07]'
              }`}
            >
              <span
                className={`text-4xl font-bold font-mono absolute top-6 left-6 ${
                  isLight ? 'text-slate-200' : 'text-slate-800/90'
                }`}
              >
                02
              </span>
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-6 ${
                  isLight
                    ? 'bg-amber-50 border-amber-200 text-amber-700'
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                }`}
              >
                <BookOpen size={23} />
              </div>
              <h3 className={`heading-xeriv text-lg font-bold mb-2.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                ابنِ مهاراتك ومشاريعك
              </h3>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                ادخل إلى <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Forge</strong> و{' '}
                <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Decks</strong> ووثّق مسارك في{' '}
                <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Vault</strong>.
              </p>
            </div>

            <div
              className={`border rounded-3xl p-8 relative ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-sm'
                  : 'bg-[#080E1C] border-white/[0.07]'
              }`}
            >
              <span
                className={`text-4xl font-bold font-mono absolute top-6 left-6 ${
                  isLight ? 'text-slate-200' : 'text-slate-800/90'
                }`}
              >
                03
              </span>
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-6 ${
                  isLight
                    ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                    : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                }`}
              >
                <Cpu size={23} />
              </div>
              <h3 className={`heading-xeriv text-lg font-bold mb-2.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                أتمت أعمالك بأنظمة B2B
              </h3>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                اعتمد على حلول <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>Xeriv Systems</strong> لإدارة شركتك وتداولاتك الخوارزمية بكفاءة.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 6. دعوة الانضمام النهائية (Final CTA)      */}
      {/* ========================================= */}
      <section
        className={`relative py-24 px-6 border-t transition-colors ${
          isLight ? 'bg-[#F8FAFC] border-slate-200' : 'bg-[#030712] border-white/[0.06]'
        }`}
      >
        <div
          className={`max-w-6xl mx-auto border rounded-3xl p-10 md:p-14 relative overflow-hidden ${
            isLight
              ? 'bg-gradient-to-br from-white via-cyan-50/70 to-indigo-50/70 border-cyan-200 shadow-[0_20px_60px_rgba(8,145,178,0.1)]'
              : 'bg-gradient-to-br from-[#080E1C] via-[#0D172A] to-[#071122] border-cyan-500/30 shadow-[0_0_70px_rgba(6,182,212,0.14)]'
          }`}
        >
          <div
            className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent ${
              isLight ? 'via-cyan-600' : 'via-cyan-400'
            } to-transparent`}
          />

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-3 text-center lg:text-right max-w-xl">
              <span
                className={`inline-block text-xs font-bold tracking-widest uppercase font-mono ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                JOIN XERIV
              </span>
              <h2
                className={`heading-xeriv text-2xl md:text-3xl font-bold leading-snug ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                جاهز للانتقال إلى المستوى الهندسي التالي؟
              </h2>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                أنشئ حسابك الآن لتتبع تقدمك، حفظ الموارد الهندسية، وإدارة تراخيص أنظمتك من مكان واحد.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3.5 shrink-0 w-full lg:w-auto justify-center">
              <Link
                to="/auth"
                className={`w-full sm:w-auto font-bold px-7 py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.02] ${
                  isLight
                    ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-[0_10px_25px_rgba(15,23,42,0.18)]'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.35)]'
                }`}
              >
                ابدأ مجاناً الآن <ArrowUpLeft size={17} />
              </Link>
              <Link
                to="/forge"
                className={`w-full sm:w-auto border font-bold px-7 py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 text-slate-900 border-slate-300 shadow-sm'
                    : 'bg-slate-950 hover:bg-slate-900 text-slate-200 border-slate-700'
                }`}
              >
                استكشف المختبر
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
```

---

## `XERIV\src\pages\PublicBlueprintDeck.jsx`

```javascript
import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Copy,
  Check,
  Download,
  Sparkles,
  Layers,
  Terminal,
  AlertOctagon,
  Clock,
  ShieldCheck,
  ArrowUpRight,
  BookOpen,
  Flame,
  Wrench
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import AccessibilityControls from '../components/AccessibilityControls';

const PublicBlueprintDeck = ({ deckData }) => {
  const { slug = 'default-deck', blueprint, author } = deckData || {};
  const storageKey = `xeriv_blueprint_progress_${slug}`;
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [completedTasks, setCompletedTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'roadmap' | 'slides' | 'arsenal' | 'pitfalls'
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(completedTasks));
    } catch {
      // ignore storage quota errors
    }
  }, [completedTasks, storageKey]);

  const toggleTask = (taskId) => {
    setCompletedTasks((prev) => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };

  // حساب إحصائيات التقدم الحية
  const { totalTasks, doneCount, progressPercent } = useMemo(() => {
    const phases = blueprint?.phases || [];
    let total = 0;
    let done = 0;
    phases.forEach((p) => {
      (p.tasks || []).forEach((t) => {
        total += 1;
        if (completedTasks[t.id]) done += 1;
      });
    });
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { totalTasks: total, doneCount: done, progressPercent: pct };
  }, [blueprint, completedTasks]);

  const handleCopyText = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // تصدير المخطط كاملاً كملف Markdown نظيف للزائر
  const handleDownloadMarkdown = () => {
    if (!blueprint) return;
    const lines = [
      `# ${blueprint.hero?.title || 'XERIV Execution Blueprint'}`,
      `> ${blueprint.hero?.sourceBadge || ''}`,
      '',
      `${blueprint.hero?.subtitle || ''}`,
      '',
      `## الخلاصة الهندسية`,
      `- **القاعدة الذهبية:** ${blueprint.executiveSummary?.goldenRule || ''}`,
      `- **النتيجة المتوقعة:** ${blueprint.executiveSummary?.expectedOutcome || ''}`,
      '',
      `## خارطة التنفيذ العملية`
    ];

    (blueprint.phases || []).forEach((p) => {
      lines.push(`\n### ${p.timeframe}: ${p.title}`);
      lines.push(`*الهدف:* ${p.objective}\n`);
      (p.tasks || []).forEach((t) => {
        const mark = completedTasks[t.id] ? 'x' : ' ';
        lines.push(`- [${mark}] **${t.title}** (${t.timeEstimate}) — ${t.actionDetail} \`[${t.toolOrCommand}]\``);
      });
    });

    if (blueprint.slideDeepDives?.length) {
      lines.push(`\n## كواليس وتفكيك الشرائح`);
      blueprint.slideDeepDives.forEach((s) => {
        lines.push(`\n### شريحة ${String(s.slideNumber).padStart(2, '0')}: ${s.slideTitle}`);
        lines.push(`${s.deepExplanation}`);
        (s.actionableChecklist || []).forEach((c) => lines.push(`- ${c}`));
      });
    }

    if (blueprint.copyPasteArsenal?.length) {
      lines.push(`\n## ترسانة القوالب والأوامر الجاهزة`);
      blueprint.copyPasteArsenal.forEach((a) => {
        lines.push(`\n### ${a.title}`);
        lines.push(a.description);
        lines.push('```' + (a.language || '') + '\n' + a.content + '\n```');
      });
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug}-blueprint.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!blueprint) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center p-6 font-['Readex_Pro',sans-serif] ${
          isLight ? 'bg-[#F4F6FA] text-slate-600' : 'bg-[#05080F] text-white'
        }`}
        dir="rtl"
      >
        <p className={`text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
          جاري تحميل المخطط التنفيذي...
        </p>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen selection:bg-emerald-500/30 pb-24 font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight
          ? 'bg-[#F4F6FA] text-slate-800 selection:text-emerald-900'
          : 'bg-[#05080F] text-slate-100 selection:text-emerald-200'
      }`}
      dir="rtl"
    >
      {/* 1. الشريط العلوي المثبت (5-Second Trust Bridge + Live Progress) */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors duration-300 ${
          isLight
            ? 'bg-white/90 border-slate-200/90 shadow-xs'
            : 'bg-[#05080F]/85 border-slate-800/80'
        }`}
      >
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-8 h-8 rounded-xl border flex items-center justify-center font-['Alexandria',sans-serif] font-black text-xs shrink-0 ${
                isLight
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
              }`}
            >
              X
            </div>
            <div className="min-w-0">
              <div
                className={`text-[11px] font-bold truncate flex items-center gap-1.5 ${
                  isLight ? 'text-emerald-700' : 'text-emerald-400'
                }`}
              >
                <ShieldCheck size={13} className="shrink-0" />
                {blueprint.hero?.sourceBadge || 'مخطط تنفيذي معتمد'}
              </div>
              <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                إعداد: {author?.name || 'غربي محمد الشريف'} • كلمة المفتاح:{' '}
                <span className={`font-bold ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
                  "{blueprint.hero?.keyword}"
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <AccessibilityControls />

            {/* عداد الإنجاز الحي */}
            <div
              className={`hidden sm:flex items-center gap-2 border px-3 py-1.5 rounded-xl ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/90 border-slate-800'
              }`}
            >
              <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                إنجازك:
              </span>
              <span
                className={`text-xs font-mono font-black ${
                  isLight ? 'text-emerald-700' : 'text-emerald-400'
                }`}
              >
                {doneCount}/{totalTasks} ({progressPercent}%)
              </span>
            </div>

            <button
              onClick={handleDownloadMarkdown}
              className={`border text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 shadow-xs'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
              }`}
              title="حفظ المخطط كملف Markdown على جهازك"
            >
              <Download size={14} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
              <span className="hidden sm:inline">حفظ الدليل</span>
            </button>
          </div>
        </div>

        {/* شريط التقدم المتوهج */}
        <div className={`w-full h-1 ${isLight ? 'bg-slate-200' : 'bg-slate-900'}`}>
          <div
            className="h-full bg-gradient-to-l from-emerald-500 to-teal-500 transition-all duration-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-8 space-y-10">
        {/* 2. بطاقة الوفاء الفوري بالوعد (Hero Section) */}
        <section
          className={`relative overflow-hidden rounded-3xl border p-6 sm:p-8 transition-all ${
            isLight
              ? 'bg-white border-slate-200/90 shadow-[0_14px_40px_rgba(15,23,42,0.06)]'
              : 'bg-gradient-to-b from-slate-900/90 to-[#080D18] border-slate-800 shadow-2xl'
          }`}
        >
          <div
            className={`absolute -top-24 -left-24 w-64 h-64 rounded-full blur-3xl pointer-events-none ${
              isLight ? 'bg-emerald-400/15' : 'bg-emerald-500/10'
            }`}
          />

          <div className="relative space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-[11px] font-bold border px-3 py-1 rounded-full flex items-center gap-1.5 ${
                  isLight
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                }`}
              >
                <Sparkles size={12} /> تم فتح المخطط الكامل
              </span>
              {blueprint.hero?.estimatedTime && (
                <span
                  className={`text-[11px] border px-3 py-1 rounded-full flex items-center gap-1.5 ${
                    isLight
                      ? 'text-slate-600 bg-slate-50 border-slate-200'
                      : 'text-slate-400 bg-slate-950 border-slate-800'
                  }`}
                >
                  <Clock size={12} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />{' '}
                  {blueprint.hero.estimatedTime}
                </span>
              )}
            </div>

            <h1
              className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-4xl font-black leading-tight ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {blueprint.hero?.title}
            </h1>

            <p
              className={`text-sm sm:text-base leading-relaxed max-w-2xl ${
                isLight ? 'text-slate-600' : 'text-slate-300'
              }`}
            >
              {blueprint.hero?.subtitle}
            </p>

            {/* بطاقات الخلاصة الهندسية */}
            {blueprint.executiveSummary && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
                <div
                  className={`p-4 rounded-2xl border ${
                    isLight
                      ? 'bg-slate-50/90 border-slate-200/80'
                      : 'bg-slate-950/80 border-slate-800/90'
                  }`}
                >
                  <div
                    className={`text-[11px] font-['Alexandria',sans-serif] font-bold mb-1 ${
                      isLight ? 'text-emerald-700' : 'text-emerald-400'
                    }`}
                  >
                    القاعدة الذهبية
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isLight ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    {blueprint.executiveSummary.goldenRule}
                  </p>
                </div>
                <div
                  className={`p-4 rounded-2xl border ${
                    isLight
                      ? 'bg-slate-50/90 border-slate-200/80'
                      : 'bg-slate-950/80 border-slate-800/90'
                  }`}
                >
                  <div
                    className={`text-[11px] font-['Alexandria',sans-serif] font-bold mb-1 ${
                      isLight ? 'text-cyan-700' : 'text-cyan-400'
                    }`}
                  >
                    الجوهر المعماري
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isLight ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    {blueprint.executiveSummary.coreInsight}
                  </p>
                </div>
                <div
                  className={`p-4 rounded-2xl border ${
                    isLight
                      ? 'bg-slate-50/90 border-slate-200/80'
                      : 'bg-slate-950/80 border-slate-800/90'
                  }`}
                >
                  <div
                    className={`text-[11px] font-['Alexandria',sans-serif] font-bold mb-1 ${
                      isLight ? 'text-amber-700' : 'text-amber-400'
                    }`}
                  >
                    المخرج النهائي
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isLight ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    {blueprint.executiveSummary.expectedOutcome}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 3. شريط التنقل السريع بين أقسام الغرفة */}
        <nav className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'all', label: 'العرض الشامل', icon: Layers },
            { id: 'roadmap', label: `خارطة التنفيذ (${totalTasks})`, icon: CheckCircle2 },
            { id: 'slides', label: 'كواليس الشرائح', icon: BookOpen },
            { id: 'arsenal', label: 'ترسانة النسخ الفوري', icon: Terminal },
            { id: 'pitfalls', label: 'فخاخ قاتلة', icon: AlertOctagon }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-['Alexandria',sans-serif] font-bold border whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? isLight
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 shadow-xs'
                      : 'bg-emerald-600/20 border-emerald-500 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                    : isLight
                    ? 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* 4. القسم الأول: خارطة التنفيذ التفاعلية (Interactive Roadmap) */}
        {(activeTab === 'all' || activeTab === 'roadmap') && (
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2
                className={`heading-xeriv font-['Alexandria',sans-serif] text-xl font-black flex items-center gap-2 ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                <Flame size={20} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />
                خارطة التنفيذ العملية (اضغط لإنجاز المهام)
              </h2>
              <span
                className={`text-xs font-mono border px-3 py-1 rounded-full ${
                  isLight
                    ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                    : 'text-emerald-400 bg-emerald-950/50 border-emerald-500/30'
                }`}
              >
                {progressPercent}% مكتمل
              </span>
            </div>

            <div className="space-y-4">
              {(blueprint.phases || []).map((phase) => (
                <div
                  key={phase.phaseNumber}
                  className={`rounded-2xl border overflow-hidden transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-[#090E1A] border-slate-800/90'
                  }`}
                >
                  <div
                    className={`p-5 border-b flex flex-wrap items-center justify-between gap-2 ${
                      isLight
                        ? 'bg-slate-50/90 border-slate-200/80'
                        : 'bg-slate-900/60 border-slate-800/80'
                    }`}
                  >
                    <div>
                      <span
                        className={`text-[11px] font-mono font-bold ${
                          isLight ? 'text-emerald-700' : 'text-emerald-400'
                        }`}
                      >
                        {phase.timeframe}
                      </span>
                      <h3
                        className={`font-['Alexandria',sans-serif] text-base sm:text-lg font-black mt-0.5 ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {phase.title}
                      </h3>
                    </div>
                    <span
                      className={`text-xs border px-3 py-1 rounded-lg ${
                        isLight
                          ? 'text-slate-600 bg-white border-slate-200'
                          : 'text-slate-400 bg-slate-950 border-slate-800'
                      }`}
                    >
                      الهدف: {phase.objective}
                    </span>
                  </div>

                  <div
                    className={`divide-y ${
                      isLight ? 'divide-slate-200/70' : 'divide-slate-800/60'
                    }`}
                  >
                    {(phase.tasks || []).map((task) => {
                      const isDone = !!completedTasks[task.id];
                      return (
                        <div
                          key={task.id}
                          onClick={() => toggleTask(task.id)}
                          className={`p-4 sm:p-5 flex items-start gap-3.5 cursor-pointer transition-all ${
                            isDone
                              ? isLight
                                ? 'bg-emerald-50/50'
                                : 'bg-emerald-950/15'
                              : isLight
                              ? 'hover:bg-slate-50'
                              : 'hover:bg-slate-900/40'
                          }`}
                        >
                          <button
                            type="button"
                            className="mt-0.5 shrink-0 focus:outline-none"
                          >
                            {isDone ? (
                              <CheckCircle2
                                size={20}
                                className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                              />
                            ) : (
                              <Circle
                                size={20}
                                className={isLight ? 'text-slate-400' : 'text-slate-600'}
                              />
                            )}
                          </button>

                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-sm font-['Alexandria',sans-serif] font-black transition-all ${
                                  isDone
                                    ? 'line-through text-slate-400'
                                    : isLight
                                    ? 'text-slate-900'
                                    : 'text-white'
                                }`}
                              >
                                {task.title}
                              </span>
                              {task.critical && (
                                <span
                                  className={`text-[10px] font-bold border px-2 py-0.5 rounded ${
                                    isLight
                                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                  }`}
                                >
                                  خطوة حاسمة
                                </span>
                              )}
                              {task.timeEstimate && (
                                <span className="text-[10px] text-slate-500 font-mono">
                                  ⏱ {task.timeEstimate}
                                </span>
                              )}
                            </div>

                            <p
                              className={`text-xs leading-relaxed ${
                                isDone
                                  ? 'text-slate-400'
                                  : isLight
                                  ? 'text-slate-600'
                                  : 'text-slate-300'
                              }`}
                            >
                              {task.actionDetail}
                            </p>

                            {task.toolOrCommand && (
                              <div className="pt-1 flex items-center gap-2">
                                <span
                                  className={`inline-flex items-center gap-1.5 text-[11px] font-mono border px-2.5 py-1 rounded-lg ${
                                    isLight
                                      ? 'bg-slate-100 border-slate-200 text-cyan-800'
                                      : 'bg-slate-950 border-slate-800 text-cyan-300'
                                  }`}
                                >
                                  <Wrench size={11} />
                                  {task.toolOrCommand}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. القسم الثاني: كواليس الشرائح (سد الفجوة بين الكاروسيل والموقع) */}
        {(activeTab === 'all' || activeTab === 'slides') &&
          blueprint.slideDeepDives?.length > 0 && (
            <section className="space-y-5">
              <div>
                <h2
                  className={`heading-xeriv font-['Alexandria',sans-serif] text-xl font-black flex items-center gap-2 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  <BookOpen size={20} className={isLight ? 'text-cyan-600' : 'text-cyan-400'} />
                  كواليس التنفيذ: ما لم يتسع له منشور إنستغرام
                </h2>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  التفكيك التقني والأدوات الدقيقة وراء كل شريحة في القصة
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {blueprint.slideDeepDives.map((item) => (
                  <div
                    key={item.slideNumber}
                    className={`rounded-2xl border p-5 flex flex-col justify-between space-y-4 transition-colors ${
                      isLight
                        ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                        : 'bg-[#090E1A] border-slate-800'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-mono font-black border px-2.5 py-1 rounded-lg ${
                            isLight
                              ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                              : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                          }`}
                        >
                          SLIDE {String(item.slideNumber).padStart(2, '0')}
                        </span>
                        <span
                          className={`text-xs font-bold ${
                            isLight ? 'text-slate-600' : 'text-slate-400'
                          }`}
                        >
                          {item.slideTitle}
                        </span>
                      </div>

                      <div
                        className={`p-3 rounded-xl border-r-2 border-emerald-500 text-xs italic ${
                          isLight
                            ? 'bg-slate-50 text-slate-700'
                            : 'bg-slate-950 text-slate-300'
                        }`}
                      >
                        "{item.promiseInSlide}"
                      </div>

                      <p
                        className={`text-xs leading-relaxed ${
                          isLight ? 'text-slate-600' : 'text-slate-300'
                        }`}
                      >
                        {item.deepExplanation}
                      </p>

                      <ul className="space-y-1.5 pt-1">
                        {(item.actionableChecklist || []).map((check, idx) => (
                          <li
                            key={idx}
                            className={`text-xs flex items-start gap-2 ${
                              isLight ? 'text-slate-700' : 'text-slate-300'
                            }`}
                          >
                            <span
                              className={`font-bold mt-0.5 ${
                                isLight ? 'text-emerald-600' : 'text-emerald-400'
                              }`}
                            >
                              ✓
                            </span>
                            <span>{check}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {item.recommendedTools?.length > 0 && (
                      <div
                        className={`pt-3 border-t flex flex-wrap gap-1.5 ${
                          isLight ? 'border-slate-200/80' : 'border-slate-800/80'
                        }`}
                      >
                        {item.recommendedTools.map((tool, i) => (
                          <span
                            key={i}
                            className={`text-[10px] font-mono border px-2.5 py-1 rounded-md ${
                              isLight
                                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                                : 'bg-slate-900 border-slate-700 text-emerald-300'
                            }`}
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* 6. القسم الثالث: ترسانة النسخ الفوري (Copy-Paste Arsenal) */}
        {(activeTab === 'all' || activeTab === 'arsenal') &&
          blueprint.copyPasteArsenal?.length > 0 && (
            <section className="space-y-5">
              <div>
                <h2
                  className={`heading-xeriv font-['Alexandria',sans-serif] text-xl font-black flex items-center gap-2 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  <Terminal
                    size={20}
                    className={isLight ? 'text-purple-600' : 'text-purple-400'}
                  />
                  ترسانة النسخ والتطبيق الفوري
                </h2>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  برومبتات وأوامر وقوالب جاهزة للاستخدام المباشر في مشروعك
                </p>
              </div>

              <div className="space-y-4">
                {blueprint.copyPasteArsenal.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl border overflow-hidden transition-colors ${
                      isLight
                        ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                        : 'bg-[#070B14] border-slate-800'
                    }`}
                  >
                    <div
                      className={`p-4 border-b flex items-center justify-between gap-3 ${
                        isLight
                          ? 'bg-slate-50 border-slate-200/80'
                          : 'bg-slate-900/70 border-slate-800'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-mono font-bold border px-2 py-0.5 rounded ${
                              isLight
                                ? 'bg-purple-50 text-purple-800 border-purple-200'
                                : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                            }`}
                          >
                            {item.category}
                          </span>
                          <h3
                            className={`font-['Alexandria',sans-serif] text-sm font-black ${
                              isLight ? 'text-slate-900' : 'text-white'
                            }`}
                          >
                            {item.title}
                          </h3>
                        </div>
                        <p
                          className={`text-xs mt-1 ${
                            isLight ? 'text-slate-600' : 'text-slate-400'
                          }`}
                        >
                          {item.description}
                        </p>
                      </div>

                      <button
                        onClick={() => handleCopyText(item.id, item.content)}
                        className={`border text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                          isLight
                            ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800 shadow-xs'
                            : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white'
                        }`}
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check
                              size={14}
                              className={isLight ? 'text-emerald-600' : 'text-emerald-400'}
                            />
                            <span className={isLight ? 'text-emerald-700' : 'text-emerald-300'}>
                              تم النسخ
                            </span>
                          </>
                        ) : (
                          <>
                            <Copy size={14} />
                            <span>نسخ القالب</span>
                          </>
                        )}
                      </button>
                    </div>

                    <pre
                      dir="ltr"
                      className={`p-4 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed whitespace-pre-wrap ${
                        isLight ? 'bg-[#0B1120]' : 'bg-[#04070D]'
                      }`}
                    >
                      {item.content}
                    </pre>
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* 7. القسم الرابع: فخاخ قاتلة وكيفية تجنبها */}
        {(activeTab === 'all' || activeTab === 'pitfalls') && blueprint.pitfalls?.length > 0 && (
          <section className="space-y-4">
            <h2
              className={`heading-xeriv font-['Alexandria',sans-serif] text-xl font-black flex items-center gap-2 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              <AlertOctagon size={20} className={isLight ? 'text-rose-600' : 'text-rose-400'} />
              3 فخاخ ستعيدك لنقطة الصفر (تجنبها)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {blueprint.pitfalls.map((pit, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl border p-5 space-y-3 transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
                      : 'bg-[#090E1A] border-slate-800'
                  }`}
                >
                  <div
                    className={`text-xs font-['Alexandria',sans-serif] font-black ${
                      isLight ? 'text-rose-700' : 'text-rose-400'
                    }`}
                  >
                    ✕ {pit.mistake}
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    {pit.whyItFails}
                  </p>
                  <div
                    className={`pt-2 border-t text-xs font-bold ${
                      isLight
                        ? 'border-slate-200/80 text-emerald-800'
                        : 'border-slate-800/80 text-emerald-300'
                    }`}
                  >
                    ✓ البديل الصحيح:{' '}
                    <span
                      className={`font-normal ${
                        isLight ? 'text-slate-700' : 'text-slate-200'
                      }`}
                    >
                      {pit.fix}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 8. خاتمة التحويل الذكي (Soft Conversion بعد تقديم القيمة الكاملة) */}
        {blueprint.conversionCta && (
          <section
            className={`rounded-3xl border p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 transition-all ${
              isLight
                ? 'bg-gradient-to-l from-emerald-50/90 via-white to-slate-50 border-emerald-300/80 shadow-[0_14px_40px_rgba(16,185,129,0.08)]'
                : 'bg-gradient-to-l from-emerald-950/50 via-slate-900 to-slate-950 border-emerald-500/30'
            }`}
          >
            <div className="space-y-2 text-center sm:text-right">
              <h3
                className={`heading-xeriv font-['Alexandria',sans-serif] text-lg sm:text-xl font-black ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {blueprint.conversionCta.headline}
              </h3>
              <p
                className={`text-xs sm:text-sm max-w-xl ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                {blueprint.conversionCta.subtext}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <button
                onClick={handleDownloadMarkdown}
                className={`border text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-2 cursor-pointer transition-colors ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800 shadow-xs'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-white'
                }`}
              >
                <Download size={15} />
                {blueprint.conversionCta.secondaryActionText || 'تحميل الدليل'}
              </button>

              <a
                href="#contact"
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-['Alexandria',sans-serif] font-black px-5 py-3 rounded-xl flex items-center gap-1.5 shadow-[0_10px_25px_rgba(16,185,129,0.28)] transition-all"
              >
                {blueprint.conversionCta.primaryActionText || 'تواصل معي الآن'}
                <ArrowUpRight size={16} />
              </a>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default PublicBlueprintDeck;
```

---

## `XERIV\src\pages\Pulse.jsx`

```javascript
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Activity,
  Clock,
  ArrowUpLeft,
  Zap,
  Sparkles,
  BookOpen,
  Loader2,
  Search,
  Radio,
  Cpu,
  Layers,
  Flame,
  Compass
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const RADAR_TICKER_ITEMS = [
  'AUTONOMOUS AGENTS // MULTI-MODEL ROUTING',
  'OFFLINE-FIRST LEDGERS // SUB-100MS SYNC',
  'QUANTITATIVE EXECUTION // LOW-LATENCY PIPELINES',
  'LOCAL LLM INFERENCE // SOVEREIGN INFRASTRUCTURE',
  'SYSTEM DESIGN // ZERO-DOWNTIME ARCHITECTURE'
];

const PulseSpotlightFallback = ({ category }) => (
  <div
    className="relative w-full aspect-video rounded-2xl overflow-hidden border border-indigo-400/35 bg-gradient-to-br from-[#070C1B] via-[#050914] to-[#03060E] flex flex-col justify-between p-5 select-none"
    style={{
      backgroundColor: '#050914',
      borderColor: 'rgba(129, 140, 248, 0.35)'
    }}
  >
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(99,102,241,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.18) 1px, transparent 1px)',
        backgroundSize: '28px 28px'
      }}
    />

    <div className="relative z-10 flex items-center justify-between" dir="ltr">
      <span
        className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-mono font-bold bg-[#030712]/90 border-indigo-400/40 text-indigo-300"
        style={{
          backgroundColor: 'rgba(3, 7, 18, 0.9)',
          borderColor: 'rgba(129, 140, 248, 0.4)',
          color: '#A5B4FC'
        }}
      >
        <Radio size={12} className="animate-pulse text-cyan-400" />
        XERIV PULSE // LEAD BRIEF
      </span>
      <span
        className="text-[10px] font-mono px-2.5 py-1 rounded-lg border text-slate-300 bg-[#030712]/80 border-white/15"
        style={{
          backgroundColor: 'rgba(3, 7, 18, 0.8)',
          borderColor: 'rgba(255, 255, 255, 0.15)',
          color: '#CBD5E1'
        }}
      >
        PULSE_FEATURED
      </span>
    </div>

    <div className="relative z-10 my-auto flex flex-col items-center text-center space-y-2.5 max-w-sm mx-auto">
      <div
        className="w-12 h-12 rounded-2xl border flex items-center justify-center bg-indigo-500/15 border-indigo-400/40 text-cyan-300 shadow-[0_0_25px_rgba(99,102,241,0.25)]"
        style={{
          backgroundColor: 'rgba(99, 102, 241, 0.16)',
          borderColor: 'rgba(129, 140, 248, 0.4)',
          color: '#67E8F9'
        }}
      >
        <Cpu size={24} strokeWidth={1.6} />
      </div>
      <p
        className="text-[11px] font-mono uppercase tracking-widest font-bold text-cyan-400"
        style={{ color: '#22D3EE' }}
      >
        {category || 'SILICON VALLEY ARCHITECTURE BRIEF'}
      </p>
      <p className="text-xs leading-relaxed text-slate-300" style={{ color: '#CBD5E1' }}>
        نافذة العرض التحليلي للمقال الرئيسي
      </p>
    </div>

    <div
      className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-400 border-t pt-2.5 border-white/10"
      dir="ltr"
      style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: '#94A3B8' }}
    >
      <span>CDN: CLOUDINARY_STREAM</span>
      <span className="font-bold text-emerald-400" style={{ color: '#34D399' }}>
        ● LIVE RADAR
      </span>
    </div>
  </div>
);

const estimateReadMinutes = (article) => {
  const sectionsLen = Array.isArray(article?.sections) ? article.sections.length : 0;
  if (sectionsLen > 0) return Math.max(4, sectionsLen * 2);
  const textLen = (article?.articleExcerpt || '').length;
  return textLen > 180 ? 7 : 5;
};

const Pulse = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  useEffect(() => {
    let isMounted = true;

    const fetchArticles = async () => {
      try {
        const res = await axios.get(`${API_URL}/articles/latest`);
        if (isMounted && res.data?.success) {
          const pureArticles = (res.data.data || []).filter(
            (item) =>
              item.contentType !== 'crash_course' &&
              item.contentType !== 'deck' &&
              item.studioType !== 'business_saas' &&
              item.studioType !== 'roadmap_steps'
          );
          setArticles(pureArticles);
        }
      } catch (error) {
        console.error('Error fetching articles:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchArticles();

    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set();
    articles.forEach((a) => {
      if (a.category && typeof a.category === 'string') {
        set.add(a.category.trim());
      }
    });
    return ['ALL', ...Array.from(set)];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const matchesCat =
        selectedCategory === 'ALL' || (a.category || '').trim() === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      return [a.articleTitle, a.articleExcerpt, a.category]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [articles, searchQuery, selectedCategory]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const leadArticle = filteredArticles[0] || articles[0];
  const feedArticles = useMemo(() => {
    if (!leadArticle) return filteredArticles;
    return filteredArticles.filter((item) => item._id !== leadArticle._id);
  }, [filteredArticles, leadArticle]);

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
        isLight ? 'bg-[#F8FAFC] text-slate-700' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      {/* ===================================================================== */}
      {/* 1. الواجهة التحريرية الحية (Clean Editorial Radar Hero)               */}
      {/* ===================================================================== */}
      <section
        data-theme="dark"
        className={`relative w-full overflow-hidden pt-24 pb-16 bg-[#030712] border-b ${
          isLight ? 'border-slate-200/80' : 'border-white/[0.07]'
        }`}
        style={{ backgroundColor: '#030712' }}
      >
        {/* الفيديو الخلفي الديناميكي بوضوح كامل في كلا الوضعين دون أي ضباب أبيض */}
        <XerivDynamicSlot
          slotId="pulse_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-100 contrast-[1.04] saturate-[1.08]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
        />

        {/* تدرج خفيف خلف منطقة النص الأيمن لضمان قراءة فائقة الوضوح فوق إضاءة المشهد */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isLight
              ? 'linear-gradient(to left, rgba(3, 7, 18, 0.72) 0%, rgba(3, 7, 18, 0.28) 52%, transparent 100%)'
              : 'linear-gradient(to left, rgba(3, 7, 18, 0.88) 0%, rgba(3, 7, 18, 0.42) 55%, transparent 100%)'
          }}
        />

        {/* أقنعة الحواف السوداء في الوضع الليلي فقط */}
        {!isLight && (
          <>
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030712]/80 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#030712] via-[#030712]/65 to-transparent pointer-events-none" />
          </>
        )}

        {/* شريط الرادار الحي العلوي */}
        <div
          className="relative z-10 border-y backdrop-blur-xl py-2.5 px-6 mb-10 border-indigo-400/30 bg-[#030712]/80"
          style={{
            backgroundColor: 'rgba(3, 7, 18, 0.8)',
            borderColor: 'rgba(129, 140, 248, 0.3)'
          }}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
            <div
              className="flex items-center gap-2 text-xs font-mono font-bold shrink-0 text-indigo-300"
              style={{ color: '#A5B4FC' }}
            >
              <span className="w-2 h-2 rounded-full animate-ping bg-indigo-400" />
              <span>PULSE RADAR // LIVE</span>
            </div>
            <div
              className="flex items-center gap-6 text-[11px] font-mono shrink-0 text-slate-200"
              dir="ltr"
              style={{ color: '#E2E8F0' }}
            >
              {RADAR_TICKER_ITEMS.map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-2">
                  <span className="text-indigo-400" style={{ color: '#818CF8' }}>◆</span>
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* التخطيط التحريري المزدوج */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* العمود الأيمن (6 أعمدة) */}
          <div className="lg:col-span-6 space-y-6 text-right">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold tracking-wider uppercase backdrop-blur-xl bg-[#030712]/80 border-indigo-400/45 text-indigo-300"
              style={{
                backgroundColor: 'rgba(3, 7, 18, 0.8)',
                borderColor: 'rgba(129, 140, 248, 0.45)',
                color: '#A5B4FC'
              }}
            >
              <Activity size={14} className="text-indigo-400" />
              <span>XERIV PULSE // TECHNICAL INTELLIGENCE</span>
            </div>

            <h1
              className="heading-xeriv text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.38] text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.95)]"
              style={{ color: '#FFFFFF' }}
            >
              نحلل هندسة الأنظمة المعقدة
              <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-l from-white via-indigo-200 to-cyan-300">
                ونرصد تحوّلات الذكاء قبل انتشارها
              </span>
            </h1>

            <p
              className="text-sm sm:text-base md:text-lg leading-[1.8] text-slate-200 font-normal drop-shadow-[0_2px_12px_rgba(3,7,18,0.95)]"
              style={{ color: '#E2E8F0' }}
            >
              مرصد تقني للمهندسين وصنّاع القرار: تشريح معماري لبنى الحوسبة الحديثة، وكلاء الذكاء الاصطناعي، وخوارزميات الأداء العالي
            </p>

            {/* مربع البحث المدمج */}
            <div className="relative max-w-xl pt-1">
              <Search
                size={17}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-300"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث في الأبحاث والتحليلات المعمارية..."
                className="w-full rounded-2xl pr-12 pl-4 py-3.5 text-sm outline-none backdrop-blur-xl transition-all border bg-[#030712]/85 border-indigo-400/40 focus:border-indigo-400 text-white placeholder:text-slate-400 shadow-[0_10px_35px_rgba(0,0,0,0.55)]"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.85)',
                  borderColor: 'rgba(129, 140, 248, 0.4)',
                  color: '#FFFFFF'
                }}
              />
            </div>

            {/* أزرار التصنيفات */}
            {categories.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer backdrop-blur-xl ${
                        isSelected
                          ? 'bg-indigo-500 text-white border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.4)]'
                          : 'bg-[#030712]/80 text-slate-200 border-white/20 hover:border-indigo-400/60 hover:text-white'
                      }`}
                      style={{
                        backgroundColor: isSelected ? '#6366F1' : 'rgba(3, 7, 18, 0.8)',
                        borderColor: isSelected ? '#818CF8' : 'rgba(255, 255, 255, 0.2)',
                        color: isSelected ? '#FFFFFF' : '#E2E8F0'
                      }}
                    >
                      {cat === 'ALL' ? `جميع الإصدارات (${articles.length})` : cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* العمود الأيسر (6 أعمدة): بطاقة التحليل الرئيسي */}
          <div className="lg:col-span-6">
            {loading ? (
              <div
                className="h-[400px] rounded-3xl backdrop-blur-2xl border flex flex-col items-center justify-center gap-3 bg-[#050A15]/85 border-indigo-400/35 text-indigo-300"
                style={{
                  backgroundColor: 'rgba(5, 10, 21, 0.86)',
                  borderColor: 'rgba(129, 140, 248, 0.35)',
                  color: '#A5B4FC'
                }}
              >
                <Loader2 size={36} className="animate-spin" />
                <span className="text-xs font-mono">SYNCING_LEAD_DISPATCH...</span>
              </div>
            ) : leadArticle ? (
              <article
                className="backdrop-blur-2xl border rounded-3xl p-6 transition-all relative overflow-hidden group bg-[#050A15]/85 border-indigo-400/40 hover:border-indigo-300/75 shadow-[0_25px_75px_rgba(0,0,0,0.8)]"
                style={{
                  backgroundColor: 'rgba(5, 10, 21, 0.86)',
                  borderColor: 'rgba(129, 140, 248, 0.4)'
                }}
              >
                <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-400 to-transparent" />

                <div className="flex items-center justify-between gap-3 mb-4">
                  <span
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-xl border bg-indigo-500/20 text-indigo-200 border-indigo-400/40"
                    style={{
                      backgroundColor: 'rgba(99, 102, 241, 0.22)',
                      borderColor: 'rgba(129, 140, 248, 0.4)',
                      color: '#C7D2FE'
                    }}
                  >
                    <Flame size={13} className="text-amber-400" />
                    <span>التحليل الرئيسي</span>
                  </span>
                  <span
                    className="text-[11px] font-mono flex items-center gap-1.5 text-slate-300"
                    style={{ color: '#CBD5E1' }}
                  >
                    <Clock size={12} className="text-cyan-400" />
                    {estimateReadMinutes(leadArticle)} دقائق قراءة
                  </span>
                </div>

                <XerivDynamicSlot
                  slotId="pulse_featured"
                  variant="showcase"
                  className="w-full aspect-video mb-5"
                  fallback={<PulseSpotlightFallback category={leadArticle.category} />}
                />

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span
                      className="font-bold text-cyan-300"
                      style={{ color: '#67E8F9' }}
                    >
                      {leadArticle.category || 'XERIV Exclusive'}
                    </span>
                    <span className="text-slate-400" style={{ color: '#94A3B8' }}>
                      {formatDate(leadArticle.createdAt)}
                    </span>
                  </div>

                  <Link to={`/article/${leadArticle._id}`} className="block">
                    <h2
                      className="heading-xeriv text-lg sm:text-xl font-bold transition-colors leading-snug line-clamp-2 text-white group-hover:text-indigo-200"
                      style={{ color: '#FFFFFF' }}
                    >
                      {leadArticle.articleTitle}
                    </h2>
                  </Link>

                  <p
                    className="text-xs sm:text-sm line-clamp-2 leading-relaxed text-slate-200"
                    style={{ color: '#E2E8F0' }}
                  >
                    {leadArticle.articleExcerpt}
                  </p>

                  <div
                    className="pt-3 border-t flex items-center justify-between border-white/15"
                    style={{ borderColor: 'rgba(255, 255, 255, 0.15)' }}
                  >
                    <span
                      className="text-[11px] text-slate-400 font-mono"
                      style={{ color: '#94A3B8' }}
                    >
                      BY XERIV RESEARCH LAB
                    </span>
                    <Link
                      to={`/article/${leadArticle._id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs transition-all bg-indigo-500 hover:bg-indigo-400 text-white shadow-[0_0_25px_rgba(99,102,241,0.35)]"
                      style={{ backgroundColor: '#6366F1', color: '#FFFFFF' }}
                    >
                      <span>اقرأ التحليل</span>
                      <ArrowUpLeft size={15} />
                    </Link>
                  </div>
                </div>
              </article>
            ) : (
              <div
                className="rounded-3xl backdrop-blur-2xl border p-10 text-center space-y-2 bg-[#050A15]/85 border-white/20"
                style={{
                  backgroundColor: 'rgba(5, 10, 21, 0.86)',
                  borderColor: 'rgba(255, 255, 255, 0.2)'
                }}
              >
                <Activity size={36} className="mx-auto text-indigo-400" />
                <p
                  className="text-sm font-bold text-white"
                  style={{ color: '#FFFFFF' }}
                >
                  المرصد جاهز لاستقبال أول إصدار
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. أرشيف المرصد والقائمة الجانبية                                     */}
      {/* ===================================================================== */}
      <div className="w-full max-w-7xl mx-auto px-6 py-16 space-y-12 relative z-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`h-60 rounded-3xl border animate-pulse ${
                  isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
                }`}
              />
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <div
            className={`border rounded-3xl p-16 text-center space-y-3 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#080E1C] border-slate-800'
            }`}
          >
            <Activity
              size={42}
              className={`mx-auto ${isLight ? 'text-indigo-600/60' : 'text-indigo-400/50'}`}
            />
            <h3 className={`text-lg font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
              لا توجد مقالات مطابقة لبحثك
            </h3>
            <p className={`text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              جرّب تغيير كلمة البحث أو اختيار تصنيف آخر.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* القائمة الرئيسية للتحليلات (8 أعمدة) */}
            <div className="lg:col-span-8 space-y-5">
              <div
                className={`flex items-center justify-between border-b pb-4 ${
                  isLight ? 'border-slate-200' : 'border-white/[0.08]'
                }`}
              >
                <h2
                  className={`heading-xeriv text-lg sm:text-xl font-bold flex items-center gap-2.5 ${
                    isLight ? 'text-slate-950' : 'text-white'
                  }`}
                >
                  <Layers size={20} className={isLight ? 'text-indigo-700' : 'text-indigo-400'} />
                  <span>أحدث الأبحاث والتفكيكات المعمارية</span>
                </h2>
                <span className="text-xs font-mono text-slate-500">
                  {feedArticles.length} ARCHIVED BRIEFS
                </span>
              </div>

              {feedArticles.length === 0 ? (
                <div
                  className={`border rounded-3xl p-10 text-center text-sm ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-600'
                      : 'bg-[#080E1C] border-white/[0.07] text-slate-400'
                  }`}
                >
                  يُعرض المقال الوحيد المتطابق في نافذة التحليل الرئيسي أعلاه.
                </div>
              ) : (
                <div className="space-y-4">
                  {feedArticles.map((article, idx) => (
                    <Link
                      key={article._id}
                      to={`/article/${article._id}`}
                      className={`group block border rounded-3xl p-6 sm:p-7 transition-all ${
                        isLight
                          ? 'bg-white border-slate-200/90 hover:border-indigo-400 shadow-[0_6px_25px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_35px_rgba(79,70,229,0.1)]'
                          : 'bg-[#080E1C] border-white/[0.07] hover:border-indigo-500/45 hover:bg-[#0A1122] hover:shadow-[0_15px_45px_rgba(99,102,241,0.1)]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-3 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5 text-xs">
                            <span className="font-mono text-[11px] font-bold text-slate-500">
                              #{String(idx + 2).padStart(2, '0')}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-lg border font-bold text-[11px] ${
                                isLight
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                  : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                              }`}
                            >
                              {article.category || 'Engineering'}
                            </span>
                            <span className="text-slate-500 font-mono text-[11px] flex items-center gap-1">
                              <Clock size={12} /> {formatDate(article.createdAt)}
                            </span>
                            <span
                              className={`font-mono text-[11px] font-semibold ${
                                isLight ? 'text-cyan-700' : 'text-cyan-400/80'
                              }`}
                            >
                              • {estimateReadMinutes(article)} د قراءة
                            </span>
                          </div>

                          <h3
                            className={`heading-xeriv text-lg font-bold transition-colors leading-snug ${
                              isLight
                                ? 'text-slate-950 group-hover:text-indigo-700'
                                : 'text-white group-hover:text-indigo-300'
                            }`}
                          >
                            {article.articleTitle}
                          </h3>

                          <p
                            className={`text-xs sm:text-sm leading-relaxed line-clamp-2 ${
                              isLight ? 'text-slate-600' : 'text-slate-400'
                            }`}
                          >
                            {article.articleExcerpt}
                          </p>
                        </div>

                        <div
                          className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-all self-end sm:self-center ${
                            isLight
                              ? 'bg-slate-50 border-slate-200 group-hover:bg-indigo-600 group-hover:border-indigo-600 text-slate-500 group-hover:text-white'
                              : 'bg-slate-950 border-slate-800 group-hover:bg-indigo-500 group-hover:border-indigo-400 text-slate-400 group-hover:text-white'
                          }`}
                        >
                          <ArrowUpLeft size={19} />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* العمود الجانبي (4 أعمدة) */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              <div
                className={`border rounded-3xl p-6 space-y-4 ${
                  isLight
                    ? 'bg-gradient-to-br from-indigo-50/80 via-white to-cyan-50/60 border-indigo-200 shadow-sm'
                    : 'bg-gradient-to-br from-indigo-950/50 via-[#080E1C] to-[#050A15] border-indigo-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]'
                }`}
              >
                <div
                  className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider ${
                    isLight ? 'text-cyan-700' : 'text-cyan-400'
                  }`}
                >
                  <Zap size={14} />
                  <span>WEEKLY DISPATCH</span>
                </div>
                <h3
                  className={`heading-xeriv text-base font-bold leading-snug ${
                    isLight ? 'text-slate-950' : 'text-white'
                  }`}
                >
                  احصل على ملخصات الهندسة والذكاء الاصطناعي في بريدك
                </h3>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  نشرة أسبوعية مركّزة للمؤسسين والمهندسين تحتوي على مخططات معمارية وأدوات مختبرة.
                </p>
                <Link
                  to="/auth"
                  className={`w-full py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                    isLight
                      ? 'bg-slate-950 hover:bg-indigo-700 text-white'
                      : 'bg-indigo-500 hover:bg-indigo-400 text-white shadow-[0_0_25px_rgba(99,102,241,0.3)]'
                  }`}
                >
                  <Sparkles size={15} />
                  <span>انضم لقائمة المهندسين مجاناً</span>
                </Link>
              </div>

              <div
                className={`border rounded-3xl p-6 space-y-4 ${
                  isLight
                    ? 'bg-white border-slate-200/90 shadow-sm'
                    : 'bg-[#080E1C] border-white/[0.08]'
                }`}
              >
                <div
                  className={`flex items-center gap-2 text-xs font-bold ${
                    isLight ? 'text-amber-700' : 'text-amber-400'
                  }`}
                >
                  <Compass size={16} />
                  <span>هل تريد تطبيق ما تقرأه عملياً؟</span>
                </div>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  انتقل من القراءة إلى بناء مشاريع كاملة بالأكواد الجاهزة داخل مختبر{' '}
                  <strong className={isLight ? 'text-slate-900' : 'text-slate-200'}>XERIV Forge</strong>.
                </p>
                <Link
                  to="/forge"
                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                    isLight ? 'text-amber-700 hover:text-amber-900' : 'text-amber-300 hover:text-amber-200'
                  }`}
                >
                  <BookOpen size={14} />
                  <span>افتح الكراش كورسات التطبيقية</span>
                  <ArrowUpLeft size={14} />
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default Pulse;
```

---

## `XERIV\src\pages\SuperAdminDashboard.jsx`

```javascript
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  BookOpen,
  Compass,
  Layers,
  Cpu,
  Key,
  Activity,
  Plus,
  Edit3,
  Trash2,
  Pin,
  ExternalLink,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  Lock,
  Unlock,
  Award,
  Terminal
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
const API_BASE = API_URL.replace(/\/api\/?$/, '');

const resolveMediaUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.includes('localhost:5000') || trimmed.includes('127.0.0.1:5000')) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  return `${API_BASE}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const CoverThumbnail = ({
  src,
  alt,
  fallbackIcon: FallbackIcon,
  accentClass = 'text-cyan-400 border-slate-800',
  isLight = false
}) => {
  const [failed, setFailed] = useState(false);
  const resolved = resolveMediaUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [resolved]);

  if (resolved && !failed) {
    return (
      <div
        className={`w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl overflow-hidden border shrink-0 ${
          isLight ? 'border-slate-200 bg-slate-100' : 'border-slate-700/80 bg-[#060913]'
        }`}
      >
        <img
          src={resolved}
          alt={alt || 'غلاف المحتوى'}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl border flex items-center justify-center shrink-0 ${
        isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#060913]'
      } ${accentClass}`}
    >
      <FallbackIcon className="w-6 h-6 opacity-75" />
    </div>
  );
};

const isCrashCourseItem = (item) =>
  item?.contentType === 'crash_course' ||
  item?.studioType === 'business_saas' ||
  item?.studioType === 'roadmap_steps' ||
  Boolean(item?.courseBlueprint);

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('forge');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState({ type: '', text: '' });

  const [stats, setStats] = useState({
    totalUsers: 0,
    adminsCount: 0,
    totalArticles: 0,
    totalCrashCourses: 0,
    totalDecks: 0,
    totalSystems: 0,
    totalLicenses: 0
  });
  const [users, setUsers] = useState([]);
  const [articles, setArticles] = useState([]);
  const [decks, setDecks] = useState([]);
  const [systems, setSystems] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [busyId, setBusyId] = useState('');

  const [showSystemModal, setShowSystemModal] = useState(false);
  const [editingSystemId, setEditingSystemId] = useState('');
  const [systemForm, setSystemForm] = useState({
    title: '',
    category: 'أنظمة ERP وإدارة المؤسسات',
    desc: '',
    results: '',
    tech: 'Node.js, React, MongoDB',
    iconType: 'erp'
  });

  const [selectedUserModal, setSelectedUserModal] = useState(null);
  const [userManageForm, setUserManageForm] = useState({
    exp: 0,
    companyName: '',
    newPassword: '',
    licenseSystemName: ''
  });

  const getToken = () =>
    localStorage.getItem('token') || localStorage.getItem('xeriv_token') || '';

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`
  });

  const showFeedback = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: '', text: '' }), 4000);
  };

  const fetchOverview = async () => {
    const token = getToken();
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const meRes = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const meData = await meRes.json();
      if (!meData.success || meData.user?.role !== 'superadmin') {
        navigate('/admin');
        return;
      }
      setCurrentUser(meData.user);

      const res = await fetch(`${API_URL}/super-admin/overview`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'فشل تحميل بيانات القيادة المركزية.');
      }

      setStats(data.stats || {});
      setUsers(Array.isArray(data.users) ? data.users : []);
      setArticles(Array.isArray(data.articles) ? data.articles : []);
      setDecks(Array.isArray(data.decks) ? data.decks : []);
      setSystems(Array.isArray(data.systems) ? data.systems : []);
      setAuditLogs(Array.isArray(data.auditLogs) ? data.auditLogs : []);
    } catch (err) {
      showFeedback('error', err.message || 'تعذر الاتصال بالخادم.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const forgeCourses = useMemo(
    () => articles.filter((a) => isCrashCourseItem(a)),
    [articles]
  );
  const pulseArticles = useMemo(
    () => articles.filter((a) => !isCrashCourseItem(a)),
    [articles]
  );

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredForge = useMemo(() => {
    if (!normalizedSearch) return forgeCourses;
    return forgeCourses.filter(
      (c) =>
        (c.articleTitle || '').toLowerCase().includes(normalizedSearch) ||
        (c.authorName || '').toLowerCase().includes(normalizedSearch) ||
        (c.category || '').toLowerCase().includes(normalizedSearch)
    );
  }, [forgeCourses, normalizedSearch]);

  const filteredPulse = useMemo(() => {
    if (!normalizedSearch) return pulseArticles;
    return pulseArticles.filter(
      (a) =>
        (a.articleTitle || '').toLowerCase().includes(normalizedSearch) ||
        (a.authorName || '').toLowerCase().includes(normalizedSearch) ||
        (a.category || '').toLowerCase().includes(normalizedSearch)
    );
  }, [pulseArticles, normalizedSearch]);

  const filteredDecks = useMemo(() => {
    if (!normalizedSearch) return decks;
    return decks.filter(
      (d) =>
        (d.articleTitle || d.title || '').toLowerCase().includes(normalizedSearch) ||
        (d.authorName || '').toLowerCase().includes(normalizedSearch) ||
        (d.triggerKeyword || '').toLowerCase().includes(normalizedSearch)
    );
  }, [decks, normalizedSearch]);

  const filteredUsers = useMemo(() => {
    if (!normalizedSearch) return users;
    return users.filter(
      (u) =>
        (u.fullName || '').toLowerCase().includes(normalizedSearch) ||
        (u.email || '').toLowerCase().includes(normalizedSearch) ||
        (u.companyName || '').toLowerCase().includes(normalizedSearch)
    );
  }, [users, normalizedSearch]);

  const handleToggleFeatureArticle = async (id) => {
    setBusyId(id);
    try {
      const res = await fetch(`${API_URL}/super-admin/articles/${id}/feature`, {
        method: 'PATCH',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback(
        'success',
        data.isFeatured ? 'تم تثبيت المحتوى في الصدارة.' : 'تم إلغاء التثبيت.'
      );
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل تحديث التثبيت.');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleFeatureDeck = async (id) => {
    setBusyId(id);
    try {
      const res = await fetch(`${API_URL}/super-admin/decks/${id}/feature`, {
        method: 'PATCH',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback(
        'success',
        data.isFeatured
          ? 'تم تثبيت الكورس التطبيقي في الصدارة.'
          : 'تم إلغاء تثبيت الكورس.'
      );
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل تحديث تثبيت الكورس.');
    } finally {
      setBusyId('');
    }
  };

  const handleReassignAuthor = async (item, newAuthorId, isDeck = false) => {
    setBusyId(item._id);
    try {
      const endpoint = isDeck
        ? `${API_URL}/content/decks/${item._id}`
        : `${API_URL}/content/articles/${item._id}`;

      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ authorId: newAuthorId })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم تحديث إسناد المؤلف بنجاح.');
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل تغيير المؤلف.');
    } finally {
      setBusyId('');
    }
  };

  const handleEnrichDeck = async (deckId) => {
    setBusyId(deckId);
    try {
      const res = await fetch(`${API_URL}/content/decks/${deckId}/enrich`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ force: true })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم إعادة توليد وتعميق وحدات الكورس بالذكاء الاصطناعي.');
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'تعذر توليد التفاصيل الهندسية.');
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteArticle = async (id, title) => {
    if (!window.confirm(`هل أنت متأكد من حذف "${title}" نهائياً؟`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`${API_URL}/content/articles/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم حذف المحتوى نهائياً.');
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل الحذف.');
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteDeck = async (id, title) => {
    if (!window.confirm(`هل أنت متأكد من حذف الكورس التطبيقي "${title}" نهائياً؟`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`${API_URL}/super-admin/decks/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم حذف الكورس التطبيقي سيادياً.');
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل حذف الكورس التطبيقي.');
    } finally {
      setBusyId('');
    }
  };

  const openNewSystemModal = () => {
    setEditingSystemId('');
    setSystemForm({
      title: '',
      category: 'أنظمة ERP وإدارة المؤسسات',
      desc: '',
      results: '',
      tech: 'Node.js, React, MongoDB',
      iconType: 'erp'
    });
    setShowSystemModal(true);
  };

  const openEditSystemModal = (sys) => {
    setEditingSystemId(sys._id);
    setSystemForm({
      title: sys.title || '',
      category: sys.category || '',
      desc: sys.desc || '',
      results: sys.results || '',
      tech: Array.isArray(sys.tech) ? sys.tech.join(', ') : sys.tech || '',
      iconType: sys.iconType || 'erp'
    });
    setShowSystemModal(true);
  };

  const handleSaveSystem = async (e) => {
    e.preventDefault();
    try {
      const endpoint = editingSystemId
        ? `${API_URL}/content/systems/${editingSystemId}`
        : `${API_URL}/content/systems`;
      const method = editingSystemId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(systemForm)
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setShowSystemModal(false);
      showFeedback(
        'success',
        editingSystemId ? 'تم تحديث النظام البرمجي.' : 'تم إطلاق النظام البرمجي الجديد.'
      );
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'تعذر حفظ النظام.');
    }
  };

  const handleDeleteSystem = async (id, title) => {
    if (!window.confirm(`حذف النظام البرمجي "${title}"؟`)) return;
    try {
      const res = await fetch(`${API_URL}/content/systems/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم حذف النظام البرمجي.');
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل حذف النظام.');
    }
  };

  const handleChangeUserRole = async (userId, newRole) => {
    try {
      const res = await fetch(`${API_URL}/super-admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', `تم تحديث رتبة الحساب إلى ${newRole}.`);
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل تغيير الرتبة.');
    }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      const res = await fetch(`${API_URL}/super-admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback(
        'success',
        data.isActive ? 'تم إعادة تفعيل الحساب.' : 'تم تجميد الحساب.'
      );
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل تغيير حالة الحساب.');
    }
  };

  const handleDeleteUser = async (userId, email) => {
    if (!window.confirm(`حذف الحساب (${email}) نهائياً؟ لا يمكن التراجع عن هذا الإجراء.`))
      return;
    try {
      const res = await fetch(`${API_URL}/super-admin/users/${userId}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم حذف الحساب نهائياً.');
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل حذف الحساب.');
    }
  };

  const openUserModal = (userObj) => {
    setSelectedUserModal(userObj);
    setUserManageForm({
      exp: userObj.exp || 0,
      companyName: userObj.companyName || '',
      newPassword: '',
      licenseSystemName: ''
    });
  };

  const handleSaveUserManage = async (e) => {
    e.preventDefault();
    if (!selectedUserModal) return;
    try {
      const res = await fetch(
        `${API_URL}/super-admin/users/${selectedUserModal._id}/manage`,
        {
          method: 'PATCH',
          headers: getHeaders(),
          body: JSON.stringify({
            exp: userManageForm.exp,
            companyName: userManageForm.companyName,
            newPassword: userManageForm.newPassword
          })
        }
      );
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم تحديث بيانات الحساب السيادية.');
      setSelectedUserModal(null);
      await fetchOverview();
    } catch (err) {
      showFeedback('error', err.message || 'فشل التحديث.');
    }
  };

  const handleIssueLicense = async () => {
    if (!selectedUserModal || !userManageForm.licenseSystemName.trim()) return;
    try {
      const res = await fetch(
        `${API_URL}/super-admin/users/${selectedUserModal._id}/licenses`,
        {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ systemName: userManageForm.licenseSystemName.trim() })
        }
      );
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', `تم إصدار المفتاح: ${data.licenseKey}`);
      setUserManageForm((prev) => ({ ...prev, licenseSystemName: '' }));
      await fetchOverview();
      const updatedRes = await fetch(`${API_URL}/super-admin/overview`, {
        headers: getHeaders()
      });
      const updatedData = await updatedRes.json();
      if (updatedData.success) {
        const refreshedUser = updatedData.users.find(
          (u) => u._id === selectedUserModal._id
        );
        if (refreshedUser) setSelectedUserModal(refreshedUser);
      }
    } catch (err) {
      showFeedback('error', err.message || 'فشل إصدار الترخيص.');
    }
  };

  const handleRevokeLicense = async (userId, licenseId) => {
    try {
      const res = await fetch(
        `${API_URL}/super-admin/users/${userId}/licenses/${licenseId}`,
        {
          method: 'DELETE',
          headers: getHeaders()
        }
      );
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showFeedback('success', 'تم سحب وإلغاء الترخيص.');
      await fetchOverview();
      setSelectedUserModal((prev) =>
        prev
          ? {
              ...prev,
              licenses: (prev.licenses || []).filter((l) => l._id !== licenseId)
            }
          : null
      );
    } catch (err) {
      showFeedback('error', err.message || 'فشل سحب الترخيص.');
    }
  };

  const cardSurface = isLight
    ? 'bg-white border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)]'
    : 'bg-[#0B1120] border-slate-800/90';

  const inputSurface = isLight
    ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600'
    : 'bg-[#060913] border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500';

  if (loading) {
    return (
      <div
        dir="rtl"
        className={`min-h-screen flex items-center justify-center font-['Readex_Pro',sans-serif] transition-colors ${
          isLight ? 'bg-[#F4F6FA] text-slate-700' : 'bg-[#060913] text-slate-200'
        }`}
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
          <p className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            جاري تهيئة غرفة القيادة السيادية XERIV...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className={`min-h-screen pb-24 font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F4F6FA] text-slate-800' : 'bg-[#060913] text-slate-100'
      }`}
    >
      {/* الرأس السيادي */}
      <header
        className={`border-b pt-28 pb-6 px-4 sm:px-8 transition-colors ${
          isLight
            ? 'bg-white/95 border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.03)]'
            : 'bg-[#080D1B] border-slate-800/90'
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`p-3 rounded-2xl border ${
                  isLight
                    ? 'bg-amber-50 border-amber-200 text-amber-700'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                }`}
              >
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-xs font-black ${
                      isLight
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    SOVEREIGN COMMAND CENTER
                  </span>
                  <span className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    مرحباً، {currentUser?.fullName}
                  </span>
                </div>
                <h1
                  className={`heading-xeriv font-['Alexandria',sans-serif] text-2xl sm:text-3xl font-black mt-1 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  لوحة القيادة السيادية الشاملة (Super Admin)
                </h1>
              </div>
            </div>

            {/* أزرار الإنشاء السريع للمسارات الثلاثة */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/studio?type=crash_course"
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-['Alexandria',sans-serif] font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition"
              >
                <Compass className="w-4 h-4" />
                <span>+ كراش كورس Forge</span>
              </Link>
              <Link
                to="/studio?type=deck"
                className="px-4 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-['Alexandria',sans-serif] font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-purple-500/20 transition"
              >
                <Layers className="w-4 h-4" />
                <span>+ كورس تطبيقي Deck</span>
              </Link>
              <Link
                to="/studio?type=article"
                className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-['Alexandria',sans-serif] font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition"
              >
                <Plus className="w-4 h-4" />
                <span>+ مقال Pulse</span>
              </Link>
            </div>
          </div>

          {/* بطاقات الإحصائيات الشاملة */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <div
              className={`p-4 rounded-2xl border ${
                isLight
                  ? 'bg-emerald-50/50 border-emerald-200'
                  : 'bg-[#0B1120] border-emerald-500/25'
              }`}
            >
              <div
                className={`flex items-center justify-between mb-1 ${
                  isLight ? 'text-emerald-700' : 'text-emerald-400'
                }`}
              >
                <span className="text-xs font-bold">كراش كورسات Forge</span>
                <Compass className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {forgeCourses.length}
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                isLight
                  ? 'bg-purple-50/50 border-purple-200'
                  : 'bg-[#0B1120] border-purple-500/25'
              }`}
            >
              <div
                className={`flex items-center justify-between mb-1 ${
                  isLight ? 'text-purple-700' : 'text-purple-400'
                }`}
              >
                <span className="text-xs font-bold">كورسات Decks</span>
                <Layers className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {decks.length}
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                isLight
                  ? 'bg-cyan-50/50 border-cyan-200'
                  : 'bg-[#0B1120] border-cyan-500/25'
              }`}
            >
              <div
                className={`flex items-center justify-between mb-1 ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                <span className="text-xs font-bold">مقالات Pulse</span>
                <BookOpen className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {pulseArticles.length}
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120] border-slate-800'
              }`}
            >
              <div
                className={`flex items-center justify-between mb-1 ${
                  isLight ? 'text-blue-700' : 'text-blue-400'
                }`}
              >
                <span className="text-xs font-bold">الأنظمة البرمجية</span>
                <Cpu className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {systems.length}
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120] border-slate-800'
              }`}
            >
              <div
                className={`flex items-center justify-between mb-1 ${
                  isLight ? 'text-amber-700' : 'text-amber-400'
                }`}
              >
                <span className="text-xs font-bold">الحسابات</span>
                <Users className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {stats.totalUsers || users.length}
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0B1120] border-slate-800'
              }`}
            >
              <div
                className={`flex items-center justify-between mb-1 ${
                  isLight ? 'text-rose-700' : 'text-rose-400'
                }`}
              >
                <span className="text-xs font-bold">التراخيص B2B</span>
                <Key className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {stats.totalLicenses || 0}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 space-y-6">
        {/* إشعار العمليات */}
        {toast.text && (
          <div
            className={`p-4 rounded-2xl border flex items-center gap-3 font-bold text-sm ${
              toast.type === 'error'
                ? isLight
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                : isLight
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className={`w-5 h-5 shrink-0 ${isLight ? 'text-rose-600' : 'text-rose-400'}`} />
            ) : (
              <CheckCircle2 className={`w-5 h-5 shrink-0 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* شريط التبويبات والبحث */}
        <div
          className={`flex flex-wrap items-center justify-between gap-4 p-3 rounded-2xl border ${
            isLight
              ? 'bg-white border-slate-200/90 shadow-xs'
              : 'bg-[#0B1120] border-slate-800'
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setActiveTab('forge')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-['Alexandria',sans-serif] font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'forge'
                  ? 'bg-emerald-500 text-slate-950 shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>كراش كورسات Forge ({forgeCourses.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('decks')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-['Alexandria',sans-serif] font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'decks'
                  ? 'bg-purple-500 text-slate-950 shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>الكورسات التطبيقية Decks ({decks.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('articles')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-['Alexandria',sans-serif] font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'articles'
                  ? 'bg-cyan-500 text-slate-950 shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>مقالات Pulse ({pulseArticles.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('systems')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-['Alexandria',sans-serif] font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'systems'
                  ? 'bg-blue-500 text-slate-950 shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>الأنظمة ({systems.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-['Alexandria',sans-serif] font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>الحسابات والتراخيص ({users.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('audit')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-['Alexandria',sans-serif] font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'audit'
                  ? isLight
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-200 text-slate-950'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>سجل الرقابة</span>
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالعنوان، المؤلف، أو الوسم..."
              className={`w-full pr-10 pl-4 py-2 rounded-xl border text-xs focus:outline-none ${inputSurface}`}
            />
          </div>
        </div>

        {/* 1. تبويب كراش كورسات Forge */}
        {activeTab === 'forge' && (
          <section className="space-y-4">
            {filteredForge.length === 0 ? (
              <div className={`p-12 rounded-3xl border text-center space-y-3 ${cardSurface}`}>
                <Compass className={`w-10 h-10 mx-auto opacity-60 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                <p className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  لا توجد كراش كورسات Forge مطابقة حالياً.
                </p>
                <Link
                  to="/studio?type=crash_course"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>إنشاء أول كراش كورس في Forge</span>
                </Link>
              </div>
            ) : (
              filteredForge.map((course) => {
                const phasesCount =
                  course.courseBlueprint?.phases?.length ||
                  course.sections?.length ||
                  0;
                return (
                  <div
                    key={course._id}
                    className={`p-5 rounded-2xl border transition flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${cardSurface} ${
                      isLight ? 'hover:border-emerald-400' : 'hover:border-emerald-500/40'
                    }`}
                  >
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <CoverThumbnail
                        src={course.coverImage}
                        alt={course.articleTitle}
                        fallbackIcon={Compass}
                        accentClass={
                          isLight
                            ? 'text-emerald-700 border-emerald-200'
                            : 'text-emerald-400 border-emerald-500/20'
                        }
                        isLight={isLight}
                      />
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {course.isFeatured && (
                            <span
                              className={`px-2.5 py-0.5 rounded-full border text-[11px] font-black ${
                                isLight
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                              }`}
                            >
                              مثبت في الصدارة
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              isLight
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            {course.studioType === 'roadmap_steps'
                              ? 'خارطة تنفيذ'
                              : 'نظام SaaS متكامل'}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] ${
                              isLight
                                ? 'bg-slate-100 text-slate-700'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {phasesCount} مراحل تنفيذية
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              course.status === 'draft'
                                ? isLight
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-rose-500/15 text-rose-300'
                                : isLight
                                ? 'bg-cyan-50 text-cyan-800'
                                : 'bg-cyan-500/10 text-cyan-300'
                            }`}
                          >
                            {course.status === 'draft' ? 'مسودة' : 'منشور'}
                          </span>
                        </div>

                        <h3
                          className={`font-['Alexandria',sans-serif] text-lg font-black ${
                            isLight ? 'text-slate-900' : 'text-white'
                          }`}
                        >
                          {course.articleTitle}
                        </h3>

                        <p className={`text-xs line-clamp-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                          {course.articleExcerpt}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                          <span className={`flex items-center gap-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                            <UserCheck className={`w-3.5 h-3.5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                            <span>المؤلف:</span>
                          </span>
                          <select
                            value={
                              typeof course.author === 'object'
                                ? course.author?._id || 'autofactory'
                                : course.author || 'autofactory'
                            }
                            disabled={busyId === course._id}
                            onChange={(e) =>
                              handleReassignAuthor(
                                course,
                                e.target.value,
                                false
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg border text-xs ${inputSurface}`}
                          >
                            <option value="autofactory">
                              XERIV AutoFactory
                            </option>
                            {users.map((u) => (
                              <option key={u._id} value={u._id}>
                                {u.fullName}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link
                        to={`/forge/${course._id}`}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                          isLight
                            ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                            : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                        }`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>معاينة</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/studio?edit=${course._id}&type=crash_course`,
                            { state: { editItem: course } }
                          )
                        }
                        className={`px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                          isLight
                            ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800'
                            : 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/30 text-emerald-300'
                        }`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>تعديل المنهج</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyId === course._id}
                        onClick={() =>
                          handleToggleFeatureArticle(course._id)
                        }
                        className={`p-2 rounded-xl border transition cursor-pointer ${
                          course.isFeatured
                            ? 'bg-amber-500 text-slate-950 border-amber-400'
                            : isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-500 hover:text-amber-700'
                            : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-amber-300'
                        }`}
                        title="تثبيت في الصدارة"
                      >
                        <Pin className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        disabled={busyId === course._id}
                        onClick={() =>
                          handleDeleteArticle(
                            course._id,
                            course.articleTitle
                          )
                        }
                        className={`p-2 rounded-xl border cursor-pointer transition ${
                          isLight
                            ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                            : 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30 text-rose-400'
                        }`}
                        title="حذف نهائي"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        )}

        {/* 2. تبويب الكورسات التطبيقية المتدرجة (Decks) */}
        {activeTab === 'decks' && (
          <section className="space-y-4">
            {filteredDecks.length === 0 ? (
              <div className={`p-12 rounded-3xl border text-center space-y-3 ${cardSurface}`}>
                <Layers className={`w-10 h-10 mx-auto opacity-60 ${isLight ? 'text-purple-600' : 'text-purple-400'}`} />
                <p className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  لا توجد كورسات تطبيقية (Decks) مطابقة حالياً.
                </p>
                <Link
                  to="/studio?type=deck"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-500 text-slate-950 font-black text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>إنشاء كورس تطبيقي جديد</span>
                </Link>
              </div>
            ) : (
              filteredDecks.map((deck) => {
                const modulesCount =
                  deck.modulesCount ||
                  deck.course?.modules?.length ||
                  deck.slides?.length ||
                  0;
                return (
                  <div
                    key={deck._id}
                    className={`p-5 rounded-2xl border transition flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${cardSurface} ${
                      isLight ? 'hover:border-purple-400' : 'hover:border-purple-500/40'
                    }`}
                  >
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <CoverThumbnail
                        src={
                          deck.coverImage ||
                          deck.course?.hero?.coverImage ||
                          deck.images?.[0]
                        }
                        alt={deck.articleTitle || deck.title}
                        fallbackIcon={Layers}
                        accentClass={
                          isLight
                            ? 'text-purple-700 border-purple-200'
                            : 'text-purple-400 border-purple-500/20'
                        }
                        isLight={isLight}
                      />
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {deck.isFeatured && (
                            <span
                              className={`px-2.5 py-0.5 rounded-full border text-[11px] font-black ${
                                isLight
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                              }`}
                            >
                              مثبت في الصدارة
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              isLight
                                ? 'bg-purple-50 text-purple-800 border border-purple-200'
                                : 'bg-purple-500/15 text-purple-300'
                            }`}
                          >
                            {modulesCount} وحدات تطبيقية
                          </span>
                          {deck.triggerKeyword && (
                            <span
                              dir="ltr"
                              className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] ${
                                isLight
                                  ? 'bg-slate-100 text-cyan-800'
                                  : 'bg-slate-800 text-cyan-300'
                              }`}
                            >
                              #{deck.triggerKeyword}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              deck.status === 'draft'
                                ? isLight
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-rose-500/15 text-rose-300'
                                : isLight
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-emerald-500/10 text-emerald-300'
                            }`}
                          >
                            {deck.status === 'draft' ? 'مسودة' : 'منشور'}
                          </span>
                        </div>

                        <h3
                          className={`font-['Alexandria',sans-serif] text-lg font-black ${
                            isLight ? 'text-slate-900' : 'text-white'
                          }`}
                        >
                          {deck.articleTitle || deck.title}
                        </h3>

                        <p className={`text-xs line-clamp-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                          {deck.articleExcerpt || deck.excerpt}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                          <span className={`flex items-center gap-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                            <UserCheck className={`w-3.5 h-3.5 ${isLight ? 'text-purple-600' : 'text-purple-400'}`} />
                            <span>المؤلف:</span>
                          </span>
                          <select
                            value={
                              typeof deck.author === 'object'
                                ? deck.author?._id || 'autofactory'
                                : deck.author || 'autofactory'
                            }
                            disabled={busyId === deck._id}
                            onChange={(e) =>
                              handleReassignAuthor(
                                deck,
                                e.target.value,
                                true
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg border text-xs ${inputSurface}`}
                          >
                            <option value="autofactory">
                              XERIV AutoFactory
                            </option>
                            {users.map((u) => (
                              <option key={u._id} value={u._id}>
                                {u.fullName}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link
                        to={`/decks/${deck._id}`}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                          isLight
                            ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                            : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                        }`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>معاينة</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/studio?edit=${deck._id}&type=deck`,
                            { state: { editItem: deck } }
                          )
                        }
                        className={`px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                          isLight
                            ? 'bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-800'
                            : 'bg-purple-500/15 hover:bg-purple-500/25 border-purple-500/30 text-purple-300'
                        }`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>تعديل الوحدات</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyId === deck._id}
                        onClick={() => handleEnrichDeck(deck._id)}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
                          isLight
                            ? 'bg-cyan-50 hover:bg-cyan-100 border-cyan-200 text-cyan-800'
                            : 'bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/30 text-cyan-300'
                        }`}
                        title="تعميق وإثراء الشروحات بالذكاء الاصطناعي"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${
                            busyId === deck._id ? 'animate-spin' : ''
                          }`}
                        />
                        <span>AI إثراء</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyId === deck._id}
                        onClick={() => handleToggleFeatureDeck(deck._id)}
                        className={`p-2 rounded-xl border transition cursor-pointer ${
                          deck.isFeatured
                            ? 'bg-amber-500 text-slate-950 border-amber-400'
                            : isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-500 hover:text-amber-700'
                            : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-amber-300'
                        }`}
                        title="تثبيت في الصدارة"
                      >
                        <Pin className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        disabled={busyId === deck._id}
                        onClick={() =>
                          handleDeleteDeck(
                            deck._id,
                            deck.articleTitle || deck.title
                          )
                        }
                        className={`p-2 rounded-xl border cursor-pointer transition ${
                          isLight
                            ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                            : 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30 text-rose-400'
                        }`}
                        title="حذف نهائي"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        )}

        {/* 3. تبويب مقالات Pulse */}
        {activeTab === 'articles' && (
          <section className="space-y-4">
            {filteredPulse.length === 0 ? (
              <div className={`p-12 rounded-3xl border text-center space-y-3 ${cardSurface}`}>
                <BookOpen className={`w-10 h-10 mx-auto opacity-60 ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`} />
                <p className={`font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  لا توجد مقالات Pulse مطابقة حالياً.
                </p>
              </div>
            ) : (
              filteredPulse.map((art) => (
                <div
                  key={art._id}
                  className={`p-5 rounded-2xl border transition flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${cardSurface} ${
                    isLight ? 'hover:border-cyan-400' : 'hover:border-cyan-500/40'
                  }`}
                >
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <CoverThumbnail
                      src={art.coverImage}
                      alt={art.articleTitle}
                      fallbackIcon={BookOpen}
                      accentClass={
                        isLight
                          ? 'text-cyan-700 border-cyan-200'
                          : 'text-cyan-400 border-cyan-500/20'
                      }
                      isLight={isLight}
                    />
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {art.isFeatured && (
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-black ${
                              isLight
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            }`}
                          >
                            مثبت في الصدارة
                          </span>
                        )}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isLight
                              ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                              : 'bg-cyan-500/15 text-cyan-300'
                          }`}
                        >
                          {art.category}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {art.readingTime || 5} دقائق قراءة
                        </span>
                      </div>

                      <h3
                        className={`font-['Alexandria',sans-serif] text-lg font-black ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {art.articleTitle}
                      </h3>

                      <p className={`text-xs line-clamp-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                        {art.articleExcerpt}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                        <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>المؤلف:</span>
                        <select
                          value={
                            typeof art.author === 'object'
                              ? art.author?._id || 'autofactory'
                              : art.author || 'autofactory'
                          }
                          disabled={busyId === art._id}
                          onChange={(e) =>
                            handleReassignAuthor(
                              art,
                              e.target.value,
                              false
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg border text-xs ${inputSurface}`}
                        >
                          <option value="autofactory">
                            XERIV AutoFactory
                          </option>
                          {users.map((u) => (
                            <option key={u._id} value={u._id}>
                              {u.fullName}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/article/${art._id}`}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                        isLight
                          ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                          : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                      }`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>معاينة</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/studio?edit=${art._id}&type=article`,
                          { state: { editItem: art } }
                        )
                      }
                      className={`px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                        isLight
                          ? 'bg-cyan-50 hover:bg-cyan-100 border-cyan-200 text-cyan-800'
                          : 'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-500/30 text-cyan-300'
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>تعديل</span>
                    </button>

                    <button
                      type="button"
                      disabled={busyId === art._id}
                      onClick={() => handleToggleFeatureArticle(art._id)}
                      className={`p-2 rounded-xl border transition cursor-pointer ${
                        art.isFeatured
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-500 hover:text-amber-700'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-amber-300'
                      }`}
                    >
                      <Pin className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      disabled={busyId === art._id}
                      onClick={() =>
                        handleDeleteArticle(art._id, art.articleTitle)
                      }
                      className={`p-2 rounded-xl border cursor-pointer transition ${
                        isLight
                          ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                          : 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30 text-rose-400'
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {/* 4. تبويب الأنظمة البرمجية (Systems) */}
        {activeTab === 'systems' && (
          <section className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={openNewSystemModal}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-['Alexandria',sans-serif] font-black text-xs flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>إطلاق نظام برمجي جديد</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {systems.map((sys) => (
                <div
                  key={sys._id}
                  className={`p-5 rounded-2xl border space-y-3 ${cardSurface}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className={`text-xs font-bold ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>
                        {sys.category}
                      </span>
                      <h3
                        className={`font-['Alexandria',sans-serif] text-lg font-black mt-0.5 ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {sys.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditSystemModal(sys)}
                        className={`p-2 rounded-xl cursor-pointer transition ${
                          isLight
                            ? 'bg-slate-100 hover:bg-slate-200 text-cyan-700'
                            : 'bg-slate-800 hover:bg-slate-700 text-cyan-300'
                        }`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteSystem(sys._id, sys.title)
                        }
                        className={`p-2 rounded-xl cursor-pointer transition ${
                          isLight
                            ? 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                            : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    {sys.desc}
                  </p>
                  <p className={`text-xs font-bold ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                    الأثر المحقق: {sys.results}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. تبويب الحسابات والتراخيص B2B */}
        {activeTab === 'users' && (
          <section className="space-y-3">
            {filteredUsers.map((u) => (
              <div
                key={u._id}
                className={`p-5 rounded-2xl border flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${cardSurface}`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`font-['Alexandria',sans-serif] font-black text-base ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {u.fullName}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                        u.role === 'superadmin'
                          ? isLight
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : u.role === 'admin'
                          ? isLight
                            ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                            : 'bg-cyan-500/20 text-cyan-300'
                          : isLight
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {u.role}
                    </span>
                    {u.isActive === false && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          isLight ? 'bg-rose-50 text-rose-700' : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        حساب مجمد
                      </span>
                    )}
                  </div>
                  <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    {u.email} {u.companyName ? `• ${u.companyName}` : ''} •{' '}
                    <span className={`font-bold ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                      {u.exp || 0} EXP
                    </span>{' '}
                    • التراخيص النشطة: {u.licenses?.length || 0}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={u.role}
                    disabled={u._id === currentUser?._id}
                    onChange={(e) =>
                      handleChangeUserRole(u._id, e.target.value)
                    }
                    className={`px-3 py-2 rounded-xl border text-xs font-bold ${inputSurface}`}
                  >
                    <option value="client">Client</option>
                    <option value="admin">Admin</option>
                    <option value="superadmin">Super Admin</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => openUserModal(u)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                      isLight
                        ? 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800'
                        : 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/30 text-amber-300'
                    }`}
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>إدارة والتراخيص</span>
                  </button>

                  {u._id !== currentUser?._id && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleToggleUserStatus(u._id)}
                        className={`p-2 rounded-xl border cursor-pointer transition ${
                          isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-600 hover:text-amber-700'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-amber-300'
                        }`}
                        title={
                          u.isActive === false
                            ? 'إعادة تفعيل'
                            : 'تجميد الحساب'
                        }
                      >
                        {u.isActive === false ? (
                          <Unlock className={`w-4 h-4 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                        ) : (
                          <Lock className={`w-4 h-4 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u._id, u.email)}
                        className={`p-2 rounded-xl border cursor-pointer transition ${
                          isLight
                            ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                        }`}
                        title="حذف الحساب"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* 6. تبويب سجل الرقابة (Audit Logs) */}
        {activeTab === 'audit' && (
          <section className={`border rounded-3xl p-6 space-y-3 ${cardSurface}`}>
            <h3
              className={`font-['Alexandria',sans-serif] font-black text-base flex items-center gap-2 pb-2 border-b ${
                isLight
                  ? 'text-slate-900 border-slate-200'
                  : 'text-white border-slate-800'
              }`}
            >
              <Terminal className={`w-4 h-4 ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`} />
              <span>سجل العمليات السيادية الأخير (آخر 30 عملية)</span>
            </h3>
            {auditLogs.map((log) => (
              <div
                key={log._id}
                className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${
                  isLight
                    ? 'bg-slate-50 border-slate-200/80'
                    : 'bg-[#060913] border-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded font-bold ${
                      isLight
                        ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                        : 'bg-slate-800 text-cyan-300'
                    }`}
                  >
                    {log.actorName}
                  </span>
                  <span className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    {log.action}:
                  </span>
                  <span className={`font-bold ${isLight ? 'text-amber-700' : 'text-amber-300'}`}>
                    {log.target}
                  </span>
                </div>
                <span className="text-slate-500 font-mono">
                  {new Date(log.createdAt).toLocaleString('ar-DZ')}
                </span>
              </div>
            ))}
          </section>
        )}
      </main>

      {/* نافذة إضافة / تعديل نظام برمجي */}
      {showSystemModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSystem}
            className={`border rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0B1120] border-slate-700'
            }`}
          >
            <h3
              className={`font-['Alexandria',sans-serif] font-black text-lg ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {editingSystemId ? 'تعديل النظام البرمجي' : 'إطلاق نظام برمجي جديد'}
            </h3>
            <input
              type="text"
              required
              value={systemForm.title}
              onChange={(e) =>
                setSystemForm({ ...systemForm, title: e.target.value })
              }
              placeholder="اسم النظام البرمجي"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
            />
            <input
              type="text"
              required
              value={systemForm.category}
              onChange={(e) =>
                setSystemForm({ ...systemForm, category: e.target.value })
              }
              placeholder="التصنيف"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
            />
            <textarea
              rows={3}
              required
              value={systemForm.desc}
              onChange={(e) =>
                setSystemForm({ ...systemForm, desc: e.target.value })
              }
              placeholder="الوصف المعماري للنظام"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
            />
            <input
              type="text"
              required
              value={systemForm.results}
              onChange={(e) =>
                setSystemForm({ ...systemForm, results: e.target.value })
              }
              placeholder="النتائج والأثر التجاري"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                isLight
                  ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                  : 'bg-[#060913] border-slate-800 text-emerald-300'
              }`}
            />
            <input
              type="text"
              value={systemForm.tech}
              onChange={(e) =>
                setSystemForm({ ...systemForm, tech: e.target.value })
              }
              placeholder="التقنيات المستخدمة (مفصولة بفاصلة)"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSystemModal(false)}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-slate-300'
                }`}
              >
                إغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black cursor-pointer"
              >
                حفظ النظام
              </button>
            </div>
          </form>
        </div>
      )}

      {/* نافذة إدارة حساب مستخدم وإصدار التراخيص */}
      {selectedUserModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`border rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0B1120] border-slate-700'
            }`}
          >
            <div
              className={`flex items-center justify-between border-b pb-3 ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <div>
                <h3
                  className={`font-['Alexandria',sans-serif] font-black text-base ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  إدارة الحساب: {selectedUserModal.fullName}
                </h3>
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  {selectedUserModal.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUserModal(null)}
                className={`px-3 py-1 rounded-lg text-xs cursor-pointer ${
                  isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-slate-300'
                }`}
              >
                إغلاق
              </button>
            </div>

            <form onSubmit={handleSaveUserManage} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    نقاط الخبرة (EXP)
                  </label>
                  <input
                    type="number"
                    value={userManageForm.exp}
                    onChange={(e) =>
                      setUserManageForm({
                        ...userManageForm,
                        exp: e.target.value
                      })
                    }
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
                  />
                </div>
                <div>
                  <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    اسم المؤسسة / الشركة
                  </label>
                  <input
                    type="text"
                    value={userManageForm.companyName}
                    onChange={(e) =>
                      setUserManageForm({
                        ...userManageForm,
                        companyName: e.target.value
                      })
                    }
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
                  />
                </div>
              </div>
              <div>
                <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  تعيين كلمة مرور جديدة (اختياري)
                </label>
                <input
                  type="password"
                  value={userManageForm.newPassword}
                  onChange={(e) =>
                    setUserManageForm({
                      ...userManageForm,
                      newPassword: e.target.value
                    })
                  }
                  placeholder="اتركه فارغاً للإبقاء على كلمة المرور الحالية"
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none ${inputSurface}`}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-['Alexandria',sans-serif] font-black text-xs cursor-pointer"
              >
                حفظ تعديلات الحساب
              </button>
            </form>

            {/* قسم التراخيص B2B */}
            <div
              className={`pt-4 border-t space-y-3 ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <h4
                className={`text-xs font-black flex items-center gap-1.5 ${
                  isLight ? 'text-cyan-700' : 'text-cyan-300'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>التراخيص البرمجية المفعّلة</span>
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={userManageForm.licenseSystemName}
                  onChange={(e) =>
                    setUserManageForm({
                      ...userManageForm,
                      licenseSystemName: e.target.value
                    })
                  }
                  placeholder="اسم النظام لإصدار مفتاح ترخيص له..."
                  className={`flex-1 px-3.5 py-2 rounded-xl border text-xs focus:outline-none ${inputSurface}`}
                />
                <button
                  type="button"
                  onClick={handleIssueLicense}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
                >
                  إصدار مفتاح
                </button>
              </div>

              <div className="space-y-2 max-h-40 overflow-y-auto">
                {(selectedUserModal.licenses || []).map((lic) => (
                  <div
                    key={lic._id}
                    className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                      isLight
                        ? 'bg-slate-50 border-slate-200'
                        : 'bg-[#060913] border-slate-800'
                    }`}
                  >
                    <div>
                      <p className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {lic.systemName}
                      </p>
                      <p className={`font-mono text-[11px] ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                        {lic.licenseKey}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleRevokeLicense(
                          selectedUserModal._id,
                          lic._id
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                        isLight
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          : 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                      }`}
                    >
                      سحب
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

---

## `XERIV\src\pages\Systems.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart,
  Server,
  MonitorSmartphone,
  CheckCircle,
  Hexagon,
  Loader2,
  X,
  Send,
  CheckCircle2,
  Cpu,
  Shield,
  Gauge,
  ChevronDown,
  Zap,
  Lock,
  Wrench,
  Sparkles,
  Clock
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const SLOT_BY_PRODUCT_ID = {
  'default-1': 'systems_enterprise',
  'default-2': 'systems_fintech',
  'default-3': 'systems_vision'
};

const HERO_INSPECTOR_NODES = [
  {
    id: 'erp',
    code: 'NODE-01 // ERP & POS',
    name: 'XERIV Enterprise Kernel',
    stage: 'قيد التطوير والاختبار (75%)',
    progress: 75,
    latency: '< 0.1s Target',
    throughput: '12,400 tx/sec',
    metrics: [
      { label: 'قيود محاسبية ومخزنية', value: 'دقة عشرية صارمة' },
      { label: 'العمل بدون إنترنت', value: 'Offline-First' }
    ]
  },
  {
    id: 'algo',
    code: 'NODE-02 // QUANT FINTECH',
    name: 'Phoenix Algorithmic Engine',
    stage: 'قيد البناء الخوارزمي (55%)',
    progress: 55,
    latency: '0.02s Target',
    throughput: '50,000 ticks/sec',
    metrics: [
      { label: 'حماية رأس المال', value: 'Dynamic Risk Guard' },
      { label: 'بيئة الاختبار', value: 'Backtesting Lab' }
    ]
  },
  {
    id: 'vision',
    code: 'NODE-03 // NEURAL VISION',
    name: 'Vision & DSP Core',
    stage: 'مرحلة النمذجة الأولية (40%)',
    progress: 40,
    latency: '8ms Target',
    throughput: '120 FPS Stream',
    metrics: [
      { label: 'معالجة محلية على العتاد', value: 'Zero Cloud Leak' },
      { label: 'الحالة الحالية', value: 'R&D Prototype' }
    ]
  }
];

const BENCHMARK_ROWS = [
  {
    metric: 'زمن الاستجابة وتنفيذ المعاملات',
    xeriv: '< 0.1 ثانية (معمارية محلية فائقة السرعة)',
    legacy: '2.5 إلى 6 ثوانٍ (تأخير الخوادم السحابية)'
  },
  {
    metric: 'العمل عند انقطاع الإنترنت',
    xeriv: 'استمرارية 100% مع مزامنة تلقائية مشفرة',
    legacy: 'توقف كامل للعمليات ونقاط البيع'
  },
  {
    metric: 'سيادة البيانات والخصوصية',
    xeriv: 'ملكية كاملة للبيانات + تشفير RBAC صارم',
    legacy: 'بياناتك رهينة اشتراكات ومنصات خارجية'
  },
  {
    metric: 'التخصيص والأتمتة بالذكاء الاصطناعي',
    xeriv: 'نواة معيارية قابلة للتوسع والربط البرمجي',
    legacy: 'قوالب جامدة وتكاليف تعديل باهظة'
  }
];

const defaultProducts = [
  {
    _id: 'default-1',
    title: 'XERIV ERP & POS System',
    category: 'Desktop / Enterprise',
    tech: ['TypeScript', 'Node.js', 'React', 'SQLite / Prisma'],
    results: 'الهدف الهندسي: استجابة 0.1s مع دعم كامل للعمل بلا إنترنت (Offline-First).',
    desc: 'نظام إدارة موارد متكامل ونقاط بيع مخصص للشركات بمحرك قيود مالية ومخزنية دقيق وقاعدة بيانات محلية فائقة السرعة.',
    iconType: 'erp',
    authorName: 'XERIV Core',
    inDevelopment: true,
    progress: 75,
    statusLabel: 'قيد التطوير والاختبار',
    telemetryLabel: 'BUILD IN PROGRESS // 75%'
  },
  {
    _id: 'default-2',
    title: 'Phoenix Algorithmic Bot',
    category: 'FinTech / Quantitative AI',
    tech: ['Python', 'XGBoost', 'Binance API', 'MQL5'],
    results: 'الهدف الهندسي: أتمتة استراتيجيات (SMC & ICT) بسرعة استجابة 0.02 ثانية.',
    desc: 'محرك تداول خوارزمي لتحليل البيانات الزمنية وتنفيذ الأوامر آلياً بناءً على مؤشرات السيولة وإدارة المخاطر.',
    iconType: 'bot',
    authorName: 'XERIV Core',
    inDevelopment: true,
    progress: 55,
    statusLabel: 'قيد البناء الخوارزمي',
    telemetryLabel: 'ALGO LAB // 55%'
  },
  {
    _id: 'default-3',
    title: 'Vision & DSP Engines',
    category: 'AI Integration / Vision',
    tech: ['OpenCV', 'MediaPipe', 'Node.js', 'Python'],
    results: 'الهدف الهندسي: دقة تتجاوز 99% في التعرف على الإيماءات وتحليل الإشارات.',
    desc: 'محركات رؤية حاسوبية ومعالجة إشارات رقمية في الوقت الفعلي للأنظمة الصناعية والأمنية والطبية.',
    iconType: 'ai',
    authorName: 'XERIV Core',
    inDevelopment: true,
    progress: 40,
    statusLabel: 'مرحلة البحث والتطوير',
    telemetryLabel: 'R&D PIPELINE // 40%'
  }
];

const SystemViewportFallback = ({ product, isLight }) => (
  <div
    className={`relative w-full aspect-video rounded-2xl overflow-hidden border p-4 flex flex-col justify-between select-none ${
      isLight
        ? 'border-slate-200 bg-gradient-to-br from-slate-100 via-white to-cyan-50/60'
        : 'border-white/[0.08] bg-gradient-to-br from-[#060C1A] via-[#040812] to-[#02050B]'
    }`}
  >
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage: isLight
          ? 'linear-gradient(to right, rgba(8,145,178,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(8,145,178,0.16) 1px, transparent 1px)'
          : 'linear-gradient(to right, rgba(34,211,238,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.16) 1px, transparent 1px)',
        backgroundSize: '22px 22px'
      }}
    />
    <div
      className={`relative z-10 flex items-center justify-between text-[10px] font-mono ${
        isLight ? 'text-cyan-800' : 'text-cyan-400'
      }`}
      dir="ltr"
    >
      <span
        className={`px-2 py-0.5 rounded border font-bold ${
          isLight
            ? 'bg-cyan-50 border-cyan-200'
            : 'bg-cyan-500/10 border-cyan-500/25'
        }`}
      >
        {product.telemetryLabel || 'XERIV // IN_ENGINEERING'}
      </span>
      <span className={`font-bold ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
        ● IN DEVELOPMENT
      </span>
    </div>

    <div className="relative z-10 my-auto flex items-center justify-center">
      <div
        className={`px-4 py-2 rounded-xl border text-center ${
          isLight
            ? 'bg-white/95 border-amber-300 shadow-sm'
            : 'bg-slate-950/85 border-amber-500/25'
        }`}
      >
        <p className={`text-[11px] font-mono font-bold ${isLight ? 'text-slate-900' : 'text-slate-200'}`} dir="ltr">
          {product.title}
        </p>
        <p className={`text-[10px] mt-0.5 font-semibold ${isLight ? 'text-amber-700' : 'text-amber-300/90'}`}>
          {product.statusLabel || 'قيد التطوير الهندسي'}
        </p>
      </div>
    </div>

    <div
      className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-500"
      dir="ltr"
    >
      <span>ARCH: SOVEREIGN_B2B</span>
      <span>PRE-RELEASE</span>
    </div>
  </div>
);

const Systems = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [products, setProducts] = useState(defaultProducts);
  const [loading, setLoading] = useState(true);
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);
  const [consultOpen, setConsultOpen] = useState(false);
  const [consultForm, setConsultForm] = useState({
    name: '',
    contact: '',
    requestType: 'early_access',
    system: 'XERIV ERP & POS System',
    notes: ''
  });
  const [consultSubmitted, setConsultSubmitted] = useState(false);

  useEffect(() => {
    let isMounted = true;

    axios
      .get(`${API_URL}/systems`)
      .then((res) => {
        if (isMounted && res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setProducts([...res.data.data, ...defaultProducts]);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedNode = HERO_INSPECTOR_NODES[activeNodeIdx];

  const openEarlyAccessModal = (systemTitle = 'XERIV ERP & POS System', type = 'early_access') => {
    setConsultSubmitted(false);
    setConsultForm((prev) => ({
      ...prev,
      requestType: type,
      system: systemTitle
    }));
    setConsultOpen(true);
  };

  const renderIcon = (type) => {
    if (type === 'bot')
      return <BarChart className={isLight ? 'text-blue-700' : 'text-blue-400'} size={23} strokeWidth={1.6} />;
    if (type === 'ai')
      return <Server className={isLight ? 'text-indigo-700' : 'text-indigo-400'} size={23} strokeWidth={1.6} />;
    return <MonitorSmartphone className={isLight ? 'text-cyan-700' : 'text-cyan-400'} size={23} strokeWidth={1.6} />;
  };

  const normalizeTech = (tech) => {
    if (Array.isArray(tech)) return tech;
    if (typeof tech === 'string') {
      return tech
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }
    return [];
  };

  const handleConsultSubmit = (e) => {
    e.preventDefault();
    if (!consultForm.name.trim() || !consultForm.contact.trim()) return;
    setConsultSubmitted(true);
  };

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
        isLight ? 'bg-[#F8FAFC] text-slate-700' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      {/* ===================================================================== */}
      {/* 1. غرفة العمليات وخارطة التطوير (Sora-Grade Asymmetric Hero)          */}
      {/* ===================================================================== */}
      <section
        data-theme="dark"
        className={`relative w-full min-h-[88vh] flex items-center overflow-hidden pt-28 pb-16 bg-[#030712] border-b ${
          isLight ? 'border-slate-200/80' : 'border-white/[0.07]'
        }`}
        style={{ backgroundColor: '#030712' }}
      >
        {/* الفيديو الخلفي الحي بوضوح كامل في كلا الوضعين دون أي ضباب أبيض */}
        <XerivDynamicSlot
          slotId="systems_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-100 contrast-[1.04] saturate-[1.08]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
        />

        {/* تدرج خفيف خلف منطقة النص الأيمن لضمان قراءة فائقة الوضوح فوق إضاءة المشهد */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isLight
              ? 'linear-gradient(to left, rgba(3, 7, 18, 0.72) 0%, rgba(3, 7, 18, 0.28) 52%, transparent 100%)'
              : 'linear-gradient(to left, rgba(3, 7, 18, 0.88) 0%, rgba(3, 7, 18, 0.42) 55%, transparent 100%)'
          }}
        />

        {/* أقنعة الحواف السوداء في الوضع الليلي فقط */}
        {!isLight && (
          <>
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030712]/80 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#030712] via-[#030712]/65 to-transparent pointer-events-none" />
          </>
        )}

        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* الجانب الأيمن (7 أعمدة): رسالة تجارية مختصرة */}
          <div className="lg:col-span-7 space-y-6 text-right">
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold tracking-widest uppercase backdrop-blur-xl bg-[#030712]/80 border-cyan-400/45 text-cyan-300"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.8)',
                  borderColor: 'rgba(34, 211, 238, 0.45)',
                  color: '#67E8F9'
                }}
              >
                <Cpu size={14} className="text-cyan-400" />
                <span>XERIV SYSTEMS // B2B INFRASTRUCTURE</span>
              </div>

              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold backdrop-blur-xl bg-[#030712]/80 border-amber-400/45 text-amber-300"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.8)',
                  borderColor: 'rgba(251, 191, 36, 0.45)',
                  color: '#FCD34D'
                }}
              >
                <span className="w-2 h-2 rounded-full animate-ping bg-amber-400" />
                <span>Pre-Release</span>
              </div>
            </div>

            <h1
              className="heading-xeriv text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.38] text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.95)]"
              style={{ color: '#FFFFFF' }}
            >
              أنظمة تشغيل مؤسسية
              <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-l from-white via-cyan-200 to-sky-400">
                تُدار بالذكاء وتعمل بلا توقف
              </span>
            </h1>

            <p
              className="text-sm sm:text-base md:text-lg max-w-xl leading-[1.8] text-slate-200 font-normal drop-shadow-[0_2px_12px_rgba(3,7,18,0.95)]"
              style={{ color: '#E2E8F0' }}
            >
              نبني محركات ERP ونقاط بيع ومنصات تداول خوارزمية عالية الاعتمادية — مصممة لرفع كفاءة الشركات وحماية سيادة بياناتها بالكامل
            </p>

            {/* مؤشرات المعايير الهندسية */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold bg-[#030712]/80 border-white/20 text-slate-100"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.8)',
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  color: '#F1F5F9'
                }}
              >
                <Zap size={14} className="text-cyan-400" />
                استجابة &lt; 0.1s
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold bg-[#030712]/80 border-white/20 text-slate-100"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.8)',
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  color: '#F1F5F9'
                }}
              >
                <Shield size={14} className="text-emerald-400" />
                معمارية Offline-First
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold bg-[#030712]/80 border-amber-400/40 text-amber-200"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.8)',
                  borderColor: 'rgba(251, 191, 36, 0.4)',
                  color: '#FDE68A'
                }}
              >
                <Wrench size={14} className="text-amber-400" />
                سيادة كاملة للبيانات
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('systems-arsenal')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="px-7 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_35px_rgba(34,211,238,0.4)]"
                style={{ backgroundColor: '#22D3EE', color: '#020617' }}
              >
                <span>استكشف الأنظمة ({products.length})</span>
                <ChevronDown size={17} />
              </button>

              <button
                type="button"
                onClick={() => openEarlyAccessModal('XERIV ERP & POS System', 'early_access')}
                className="px-7 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all backdrop-blur-xl cursor-pointer bg-[#030712]/85 hover:bg-[#070D19] text-white border border-amber-400/50 hover:border-amber-300"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.85)',
                  borderColor: 'rgba(251, 191, 36, 0.5)',
                  color: '#FFFFFF'
                }}
              >
                <Sparkles size={16} className="text-amber-400" />
                <span>احجز الوصول المبكر</span>
              </button>
            </div>
          </div>

          {/* الجانب الأيسر (5 أعمدة): محاكي متابعة تقدم البناء الهندسي */}
          <div className="lg:col-span-5">
            <div
              className="backdrop-blur-2xl border rounded-3xl p-6 space-y-5 relative overflow-hidden transition-all bg-[#050A15]/85 border-cyan-400/40 shadow-[0_25px_75px_rgba(0,0,0,0.8)]"
              style={{
                backgroundColor: 'rgba(5, 10, 21, 0.86)',
                borderColor: 'rgba(34, 211, 238, 0.4)'
              }}
            >
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

              <div
                className="flex items-center justify-between border-b pb-3.5 border-white/15"
                style={{ borderColor: 'rgba(255, 255, 255, 0.15)' }}
              >
                <div className="flex items-center gap-2">
                  <Gauge size={16} className="text-cyan-400" />
                  <span
                    className="text-xs font-mono font-bold uppercase text-white"
                    dir="ltr"
                    style={{ color: '#FFFFFF' }}
                  >
                    BUILD MONITOR
                  </span>
                </div>
                <span
                  className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border text-amber-300 bg-amber-500/15 border-amber-400/40"
                  style={{
                    backgroundColor: 'rgba(245, 158, 11, 0.16)',
                    borderColor: 'rgba(251, 191, 36, 0.4)',
                    color: '#FCD34D'
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse bg-amber-400" />
                  IN_DEVELOPMENT
                </span>
              </div>

              {/* أزرار التبديل بين الأنظمة */}
              <div
                className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl border bg-[#030712]/85 border-white/15"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.85)',
                  borderColor: 'rgba(255, 255, 255, 0.15)'
                }}
              >
                {HERO_INSPECTOR_NODES.map((node, idx) => {
                  const isActive = activeNodeIdx === idx;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setActiveNodeIdx(idx)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-mono font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                      style={
                        isActive
                          ? { backgroundColor: '#22D3EE', color: '#020617' }
                          : { color: '#CBD5E1' }
                      }
                    >
                      {node.id.toUpperCase()}
                    </button>
                  );
                })}
              </div>

              {/* بيانات النظام المختار */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p
                      className="text-[10px] font-mono font-bold text-cyan-300"
                      dir="ltr"
                      style={{ color: '#67E8F9' }}
                    >
                      {selectedNode.code}
                    </p>
                    <h3
                      className="text-lg font-bold mt-0.5 text-white"
                      dir="ltr"
                      style={{ color: '#FFFFFF' }}
                    >
                      {selectedNode.name}
                    </h3>
                  </div>
                  <span
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg border shrink-0 text-amber-300 bg-amber-950/65 border-amber-400/40"
                    style={{
                      backgroundColor: 'rgba(69, 26, 3, 0.65)',
                      borderColor: 'rgba(251, 191, 36, 0.4)',
                      color: '#FCD34D'
                    }}
                  >
                    {selectedNode.progress}% مكتمل
                  </span>
                </div>

                {/* شريط تقدم البناء */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className="flex items-center gap-1 text-slate-200"
                      style={{ color: '#E2E8F0' }}
                    >
                      <Clock size={12} className="text-amber-400" />{' '}
                      {selectedNode.stage}
                    </span>
                    <span
                      className="font-mono font-bold text-amber-300"
                      style={{ color: '#FCD34D' }}
                    >
                      {selectedNode.progress}%
                    </span>
                  </div>
                  <div
                    className="w-full h-2 rounded-full overflow-hidden border bg-[#030712]/90 border-white/15"
                    style={{
                      backgroundColor: 'rgba(3, 7, 18, 0.9)',
                      borderColor: 'rgba(255, 255, 255, 0.15)'
                    }}
                  >
                    <div
                      className="h-full bg-gradient-to-l rounded-full transition-all duration-500 from-amber-400 to-cyan-400"
                      style={{ width: `${selectedNode.progress}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3" dir="ltr">
                  <div
                    className="border rounded-2xl p-3.5 bg-[#030712]/80 border-white/15"
                    style={{
                      backgroundColor: 'rgba(3, 7, 18, 0.8)',
                      borderColor: 'rgba(255, 255, 255, 0.15)'
                    }}
                  >
                    <span
                      className="text-[10px] font-mono text-slate-400 block"
                      style={{ color: '#94A3B8' }}
                    >
                      TARGET LATENCY
                    </span>
                    <span
                      className="text-base font-bold font-mono mt-0.5 block text-cyan-300"
                      style={{ color: '#67E8F9' }}
                    >
                      {selectedNode.latency}
                    </span>
                  </div>
                  <div
                    className="border rounded-2xl p-3.5 bg-[#030712]/80 border-white/15"
                    style={{
                      backgroundColor: 'rgba(3, 7, 18, 0.8)',
                      borderColor: 'rgba(255, 255, 255, 0.15)'
                    }}
                  >
                    <span
                      className="text-[10px] font-mono text-slate-400 block"
                      style={{ color: '#94A3B8' }}
                    >
                      THROUGHPUT
                    </span>
                    <span
                      className="text-sm font-bold font-mono mt-1 block text-white"
                      style={{ color: '#FFFFFF' }}
                    >
                      {selectedNode.throughput}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  {selectedNode.metrics.map((m, i) => (
                    <div
                      key={i}
                      className="border rounded-xl p-3 text-right bg-cyan-950/45 border-cyan-400/30"
                      style={{
                        backgroundColor: 'rgba(8, 51, 68, 0.45)',
                        borderColor: 'rgba(34, 211, 238, 0.3)'
                      }}
                    >
                      <span
                        className="text-[10px] block text-slate-300"
                        style={{ color: '#CBD5E1' }}
                      >
                        {m.label}
                      </span>
                      <span
                        className="text-xs font-bold mt-0.5 block text-cyan-300"
                        style={{ color: '#67E8F9' }}
                      >
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. ترسانة الأنظمة والبرمجيات قيد التطوير                              */}
      {/* ===================================================================== */}
      <div
        id="systems-arsenal"
        className={`w-full max-w-7xl mx-auto px-6 py-20 space-y-20 relative z-10 ${
          isLight ? '' : 'border-t border-white/[0.06]'
        }`}
      >
        <div className="space-y-8">
          <div
            className={`flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${
              isLight ? 'border-slate-200' : 'border-white/[0.08]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Hexagon className={isLight ? 'text-cyan-700' : 'text-cyan-400'} size={23} />
              <div>
                <h2
                  className={`heading-xeriv text-xl sm:text-2xl font-bold ${
                    isLight ? 'text-slate-950' : 'text-white'
                  }`}
                >
                  خارطة الأنظمة والبرمجيات
                </h2>
                <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  جميع الأنظمة أدناه تخضع حالياً للتطوير والاختبار المعماري قبل الإطلاق التجاري.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`text-xs font-bold border px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 ${
                  isLight
                    ? 'text-amber-800 bg-amber-50 border-amber-200'
                    : 'text-amber-300 bg-amber-500/10 border-amber-500/30'
                }`}
              >
                <Wrench size={13} />
                <span>قيد التطوير حالياً</span>
              </span>
              {loading && (
                <Loader2 size={20} className={`animate-spin ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`} />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {products.map((product) => {
              const slotId = product.slotId || SLOT_BY_PRODUCT_ID[product._id];
              const isInDev = product.inDevelopment !== false;
              const progress = typeof product.progress === 'number' ? product.progress : 60;

              return (
                <div
                  key={product._id}
                  className={`border rounded-3xl p-6 sm:p-7 transition-all duration-300 group flex flex-col h-full relative overflow-hidden ${
                    isLight
                      ? 'bg-white border-slate-200/90 hover:border-cyan-500/60 shadow-[0_8px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_18px_45px_rgba(8,145,178,0.1)]'
                      : 'bg-[#080E1C] border-white/[0.08] hover:border-cyan-500/50 hover:shadow-[0_20px_50px_rgba(6,182,212,0.12)]'
                  }`}
                >
                  <div
                    className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent ${
                      isLight ? 'via-cyan-600/60' : 'via-amber-400/50'
                    } to-transparent opacity-60 group-hover:opacity-100 transition-opacity`}
                  />

                  <div className="flex justify-between items-center gap-2 mb-5 relative z-10">
                    <div
                      className={`border p-3 rounded-2xl ${
                        isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      {renderIcon(product.iconType)}
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span
                        className={`text-[10px] font-mono font-bold tracking-wider uppercase px-3 py-1 rounded-full border ${
                          isLight
                            ? 'text-cyan-800 bg-cyan-50 border-cyan-200'
                            : 'text-cyan-300 bg-cyan-950/40 border-cyan-500/25'
                        }`}
                      >
                        {product.category}
                      </span>
                      {isInDev && (
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold border px-2.5 py-0.5 rounded-full ${
                            isLight
                              ? 'text-amber-800 bg-amber-50 border-amber-200'
                              : 'text-amber-300 bg-amber-500/15 border-amber-500/35'
                          }`}
                        >
                          <Lock size={10} />
                          <span>قيد التطوير ({progress}%)</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mb-5 relative z-10">
                    {slotId ? (
                      <XerivDynamicSlot
                        slotId={slotId}
                        variant="card"
                        className="w-full aspect-video"
                        fallback={<SystemViewportFallback product={product} isLight={isLight} />}
                      />
                    ) : (
                      <SystemViewportFallback product={product} isLight={isLight} />
                    )}
                  </div>

                  <div className="space-y-2 mb-6 flex-grow relative z-10">
                    <h3
                      className={`heading-xeriv text-lg sm:text-xl font-bold transition-colors ${
                        isLight
                          ? 'text-slate-950 group-hover:text-cyan-700'
                          : 'text-white group-hover:text-cyan-200'
                      }`}
                    >
                      {product.title}
                    </h3>
                    {product.authorName && (
                      <p
                        className={`text-[11px] font-mono ${
                          isLight ? 'text-cyan-700 font-semibold' : 'text-cyan-400/80'
                        }`}
                      >
                        فريق الهندسة: {product.authorName}
                      </p>
                    )}
                    <p
                      className={`text-sm leading-[1.75] pt-1 ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      {product.desc}
                    </p>
                  </div>

                  <div className="space-y-4 mt-auto relative z-10">
                    {isInDev && (
                      <div
                        className={`border rounded-2xl p-3.5 space-y-2 ${
                          isLight
                            ? 'bg-amber-50/60 border-amber-200'
                            : 'bg-[#040812] border-amber-500/20'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span
                            className={`font-bold flex items-center gap-1.5 ${
                              isLight ? 'text-amber-800' : 'text-amber-300'
                            }`}
                          >
                            <Wrench size={12} />
                            <span>{product.statusLabel || 'قيد التطوير والاختبار'}</span>
                          </span>
                          <span
                            className={`font-mono font-bold ${
                              isLight ? 'text-amber-800' : 'text-amber-300'
                            }`}
                          >
                            {progress}%
                          </span>
                        </div>
                        <div
                          className={`w-full h-1.5 rounded-full overflow-hidden ${
                            isLight ? 'bg-amber-200/60' : 'bg-slate-900'
                          }`}
                        >
                          <div
                            className={`h-full bg-gradient-to-l rounded-full ${
                              isLight ? 'from-amber-500 to-cyan-600' : 'from-amber-400 to-cyan-400'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div
                      className={`border rounded-2xl p-3.5 flex items-start gap-3 ${
                        isLight
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-[#040812] border-emerald-500/20'
                      }`}
                    >
                      <CheckCircle
                        className={`mt-0.5 shrink-0 ${
                          isLight ? 'text-emerald-700' : 'text-emerald-400'
                        }`}
                        size={16}
                      />
                      <span
                        className={`text-xs font-bold leading-relaxed ${
                          isLight ? 'text-slate-800' : 'text-slate-200'
                        }`}
                      >
                        {product.results}
                      </span>
                    </div>

                    <div
                      className={`flex flex-wrap gap-1.5 pt-2 border-t ${
                        isLight ? 'border-slate-100' : 'border-slate-800/70'
                      }`}
                    >
                      {normalizeTech(product.tech).map((t, index) => (
                        <span
                          key={index}
                          className={`text-[10px] font-mono px-2.5 py-1 rounded-md border ${
                            isLight
                              ? 'text-cyan-800 bg-cyan-50 border-cyan-200'
                              : 'text-cyan-200/80 bg-cyan-950/35 border-cyan-900/50'
                          }`}
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => openEarlyAccessModal(product.title, 'early_access')}
                      className={`w-full py-3 rounded-xl border font-bold text-xs transition-all cursor-pointer ${
                        isLight
                          ? 'bg-slate-950 hover:bg-cyan-700 text-white border-slate-950 hover:border-cyan-700'
                          : 'bg-slate-950 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border-cyan-500/30 hover:border-cyan-400'
                      }`}
                    >
                      سجّل اهتمامك للوصول المبكر ←
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* =================================================================== */}
        {/* 3. جدول المقارنة المعمارية (Benchmark Matrix)                       */}
        {/* =================================================================== */}
        <section className="space-y-6">
          <div className="space-y-2">
            <span
              className={`text-xs font-mono font-bold uppercase tracking-widest ${
                isLight ? 'text-cyan-700' : 'text-cyan-400'
              }`}
            >
              ARCHITECTURAL BENCHMARK
            </span>
            <h2
              className={`heading-xeriv text-xl sm:text-2xl font-bold ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              مقارنة الأداء والمعمارية
            </h2>
          </div>

          <div
            className={`overflow-x-auto rounded-3xl border ${
              isLight
                ? 'border-slate-200 bg-white shadow-sm'
                : 'border-white/[0.08] bg-[#080E1C]'
            }`}
          >
            <table className="w-full text-right border-collapse">
              <thead>
                <tr
                  className={`border-b text-xs font-bold ${
                    isLight
                      ? 'border-slate-200 bg-slate-50'
                      : 'border-slate-800 bg-[#050A14]'
                  }`}
                >
                  <th className={`p-5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    المعيار الهندسي
                  </th>
                  <th className={`p-5 ${isLight ? 'text-cyan-800' : 'text-cyan-300'}`}>
                    منظومة XERIV
                  </th>
                  <th className="p-5 text-slate-500">الأنظمة التقليدية</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y text-xs sm:text-sm ${
                  isLight ? 'divide-slate-200/80' : 'divide-slate-800/70'
                }`}
              >
                {BENCHMARK_ROWS.map((row, idx) => (
                  <tr
                    key={idx}
                    className={`transition-colors ${
                      isLight ? 'hover:bg-slate-50/80' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <td className={`p-5 font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                      {row.metric}
                    </td>
                    <td
                      className={`p-5 font-bold ${
                        isLight ? 'text-emerald-700' : 'text-emerald-300'
                      }`}
                    >
                      {row.xeriv}
                    </td>
                    <td className="p-5 text-slate-500">{row.legacy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* =================================================================== */}
        {/* 4. دعوة قائمة الوصول المبكر والتطوير المخصص                       */}
        {/* =================================================================== */}
        <div
          className={`border rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden ${
            isLight
              ? 'bg-gradient-to-br from-white via-amber-50/60 to-cyan-50/60 border-amber-200 shadow-[0_20px_55px_rgba(15,23,42,0.08)]'
              : 'bg-gradient-to-br from-[#080E1C] via-[#0B172A] to-[#071122] border-amber-500/30 shadow-[0_25px_70px_rgba(0,0,0,0.65)]'
          }`}
        >
          <div
            className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent ${
              isLight ? 'via-amber-500' : 'via-amber-400'
            } to-transparent opacity-80`}
          />
          <div className="md:w-2/3 space-y-2.5 relative z-10">
            <span
              className={`text-xs font-mono font-bold tracking-widest uppercase ${
                isLight ? 'text-amber-700' : 'text-amber-400'
              }`}
            >
              EARLY ACCESS
            </span>
            <h2
              className={`heading-xeriv text-xl md:text-3xl font-bold leading-snug ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              احجز مقعدك في الدفعة الأولى عند الإطلاق
            </h2>
            <p className={`leading-relaxed text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              سجّل شركتك في قائمة الوصول المبكر للحصول على أولوية التجربة والاشتراك فور جاهزية النظام.
            </p>
          </div>
          <div className="md:w-1/3 w-full flex justify-end relative z-10">
            <button
              type="button"
              onClick={() => openEarlyAccessModal('XERIV ERP & POS System', 'early_access')}
              className={`w-full sm:w-auto font-bold py-3.5 px-7 rounded-2xl flex items-center justify-center gap-2.5 transition-all hover:scale-[1.02] cursor-pointer text-sm ${
                isLight
                  ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-[0_10px_25px_rgba(15,23,42,0.18)]'
                  : 'bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 shadow-[0_0_30px_rgba(245,158,11,0.3)]'
              }`}
            >
              <Sparkles size={18} className={isLight ? 'text-amber-400' : ''} />
              <span>انضم لقائمة الوصول المبكر</span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 5. نافذة التسجيل في الوصول المبكر                                     */}
      {/* ===================================================================== */}
      {consultOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div
            className={`border rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative ${
              isLight
                ? 'bg-white border-slate-200'
                : 'bg-[#080E1C] border-amber-500/30'
            }`}
          >
            <div
              className={`flex items-center justify-between border-b pb-4 ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <div>
                <span
                  className={`text-[10px] font-mono uppercase tracking-widest font-bold ${
                    isLight ? 'text-amber-700' : 'text-amber-400'
                  }`}
                >
                  PRE-RELEASE PRIORITY LIST
                </span>
                <h3
                  className={`text-lg font-bold mt-0.5 ${
                    isLight ? 'text-slate-950' : 'text-white'
                  }`}
                >
                  التسجيل في قائمة الوصول المبكر
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConsultOpen(false)}
                className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer ${
                  isLight
                    ? 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-950'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <X size={18} />
              </button>
            </div>

            {consultSubmitted ? (
              <div className="py-8 text-center space-y-4">
                <div
                  className={`w-14 h-14 rounded-2xl border flex items-center justify-center mx-auto ${
                    isLight
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                  }`}
                >
                  <CheckCircle2 size={30} />
                </div>
                <h4 className={`text-lg font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                  تم تسجيلك في قائمة الأولوية بنجاح
                </h4>
                <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  سنُعلمك فور اكتمال تطوير واختبار{' '}
                  <strong className={isLight ? 'text-amber-700' : 'text-amber-300'}>
                    {consultForm.system}
                  </strong>{' '}
                  لمنحك أولوية التجربة والاشتراك.
                </p>
                <button
                  type="button"
                  onClick={() => setConsultOpen(false)}
                  className={`px-6 py-2.5 rounded-xl font-bold text-xs cursor-pointer ${
                    isLight ? 'bg-slate-950 text-white' : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  إغلاق النافذة
                </button>
              </div>
            ) : (
              <form onSubmit={handleConsultSubmit} className="space-y-4">
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                    الاسم الكامل أو اسم الشركة
                  </label>
                  <input
                    type="text"
                    required
                    value={consultForm.name}
                    onChange={(e) => setConsultForm({ ...consultForm, name: e.target.value })}
                    placeholder="مثال: شركة الأفق للتجارة / أحمد بن علي"
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 focus:border-cyan-600 text-slate-950'
                        : 'bg-[#030712] border-slate-800 focus:border-amber-400 text-white'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                    البريد الإلكتروني أو رقم واتساب
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={consultForm.contact}
                    onChange={(e) => setConsultForm({ ...consultForm, contact: e.target.value })}
                    placeholder="founder@company.com / +213..."
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none text-right ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 focus:border-cyan-600 text-slate-950'
                        : 'bg-[#030712] border-slate-800 focus:border-amber-400 text-white'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                    النظام المطلوب عند الإطلاق
                  </label>
                  <select
                    value={consultForm.system}
                    onChange={(e) => setConsultForm({ ...consultForm, system: e.target.value })}
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 focus:border-cyan-600 text-slate-950'
                        : 'bg-[#030712] border-slate-800 focus:border-amber-400 text-white'
                    }`}
                  >
                    <option value="XERIV ERP & POS System">XERIV ERP &amp; POS System (قيد التطوير)</option>
                    <option value="Phoenix Algorithmic Bot">Phoenix Algorithmic Bot (قيد التطوير)</option>
                    <option value="Vision & DSP Engines">Vision &amp; DSP Engines (قيد التطوير)</option>
                    <option value="Custom B2B System">طلب تطوير نظام مخصص لشركتي</option>
                  </select>
                </div>

                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                    ملاحظات أو متطلبات إضافية (اختياري)
                  </label>
                  <textarea
                    rows={3}
                    value={consultForm.notes}
                    onChange={(e) => setConsultForm({ ...consultForm, notes: e.target.value })}
                    placeholder="اذكر حجم فريقك أو الميزات التي تهمك أكثر..."
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 focus:border-cyan-600 text-slate-950'
                        : 'bg-[#030712] border-slate-800 focus:border-amber-400 text-white'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                    isLight
                      ? 'bg-slate-950 hover:bg-slate-800 text-white'
                      : 'bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950'
                  }`}
                >
                  <Send size={16} />
                  <span>تأكيد التسجيل في قائمة الأولوية</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Systems;
```

---

## `XERIV\src\pages\Vault.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Sparkles,
  GraduationCap,
  GalleryHorizontalEnd,
  CheckCircle2,
  Cpu,
  Layers,
  Workflow,
  Bell,
  ArrowUpLeft,
  Code2,
  KeyRound,
  Fingerprint,
  ChevronDown,
  SearchCheck
} from 'lucide-react';
import XerivDynamicSlot from '../components/XerivDynamicSlot';
import { useTheme } from '../contexts/ThemeContext';

const UPCOMING_CERTIFICATIONS = [
  {
    code: 'XRV-AI-01',
    title: 'مهندس أنظمة ووكلاء الذكاء الاصطناعي المستقلة',
    subtitle: 'Autonomous AI Systems & Multi-Model Routing Architect',
    description:
      'اعتماد هندسي يثبت القدرة على تصميم وبناء وكلاء ذكاء اصطناعي هجينين، إدارة الذاكرة، وتوجيه النماذج في بيئات الإنتاج الحقيقية.',
    deliverables: ['Multi-Agent Orchestrator', 'Memory & Context Engine', 'Production Guardrails'],
    icon: Cpu,
    accent: 'cyan',
    progress: 65
  },
  {
    code: 'XRV-SAAS-02',
    title: 'معماري منصات SaaS الإنتاجية المتكاملة',
    subtitle: 'Full-Stack Production SaaS & Multi-Tenant Architect',
    description:
      'شهادة تطبيقية مبنية على تسليم نظام متكامل من الصفر يشمل البنية التحتية، الأمان، الفوترة، وقابلية التوسع العالية.',
    deliverables: ['Multi-Tenant Isolation', 'RBAC & Audit Ledgers', 'Automated Billing'],
    icon: Layers,
    accent: 'amber',
    progress: 45
  },
  {
    code: 'XRV-AUTO-03',
    title: 'خبير الأتمتة الهندسية وهندسة البيانات',
    subtitle: 'Enterprise Automation & Data Pipeline Specialist',
    description:
      'اعتماد متخصص في بناء مصانع الأتمتة الذكية، ربط واجهات البرمجة المعقدة، وتحويل العمليات اليدوية إلى أنظمة ذاتية التشغيل.',
    deliverables: ['Event-Driven Pipelines', 'API Integration Mesh', 'Self-Healing Workers'],
    icon: Workflow,
    accent: 'emerald',
    progress: 30
  }
];

const STANDARDS = [
  {
    title: 'لا شهادات حضور شكلية',
    detail: 'كل شهادة تتطلب بناء مشروع إنتاجي حقيقي واجتياز مراجعة معمارية صارمة.'
  },
  {
    title: 'تحقق رقمي موثق SHA-256',
    detail: 'معرّف تحقق فريد وبصمة تشفيرية لكل شهادة تثبت المهارات الهندسية الفعلية أمام الشركات.'
  },
  {
    title: 'تحديث مستمر للمعايير',
    detail: 'مناهج مصممة وفق أحدث تقنيات الإنتاج وليس المحتوى النظري التقليدي.'
  }
];

const SAMPLE_CREDENTIALS = [
  {
    id: 'XRV-AI-01-2026-0042',
    track: 'Autonomous AI Systems Architect',
    status: 'SPECIMEN // VALIDATED'
  },
  {
    id: 'XRV-SAAS-02-2026-0108',
    track: 'Full-Stack Production SaaS Architect',
    status: 'SPECIMEN // VALIDATED'
  }
];

const ACCENT_STYLES = {
  cyan: {
    dark: {
      borderHover: 'hover:border-cyan-400/50 hover:shadow-[0_20px_50px_rgba(34,211,238,0.12)]',
      iconBox: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300',
      subtitle: 'text-cyan-400/85',
      pill: 'bg-cyan-950/40 text-cyan-300/90 border-cyan-900/50',
      bar: 'from-cyan-400 to-blue-400'
    },
    light: {
      borderHover: 'hover:border-cyan-500/60 hover:shadow-[0_18px_45px_rgba(8,145,178,0.1)]',
      iconBox: 'bg-cyan-50 border-cyan-200 text-cyan-700',
      subtitle: 'text-cyan-700',
      pill: 'bg-cyan-50 text-cyan-800 border-cyan-200',
      bar: 'from-cyan-600 to-blue-600'
    }
  },
  amber: {
    dark: {
      borderHover: 'hover:border-amber-400/50 hover:shadow-[0_20px_50px_rgba(245,158,11,0.12)]',
      iconBox: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
      subtitle: 'text-amber-400/85',
      pill: 'bg-amber-950/40 text-amber-300/90 border-amber-900/50',
      bar: 'from-amber-400 to-yellow-300'
    },
    light: {
      borderHover: 'hover:border-amber-500/60 hover:shadow-[0_18px_45px_rgba(217,119,6,0.1)]',
      iconBox: 'bg-amber-50 border-amber-200 text-amber-700',
      subtitle: 'text-amber-700',
      pill: 'bg-amber-50 text-amber-900 border-amber-200',
      bar: 'from-amber-500 to-yellow-500'
    }
  },
  emerald: {
    dark: {
      borderHover: 'hover:border-emerald-400/50 hover:shadow-[0_20px_50px_rgba(16,185,129,0.12)]',
      iconBox: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
      subtitle: 'text-emerald-400/85',
      pill: 'bg-emerald-950/40 text-emerald-300/90 border-emerald-900/50',
      bar: 'from-emerald-400 to-cyan-400'
    },
    light: {
      borderHover: 'hover:border-emerald-500/60 hover:shadow-[0_18px_45px_rgba(5,150,105,0.1)]',
      iconBox: 'bg-emerald-50 border-emerald-200 text-emerald-700',
      subtitle: 'text-emerald-700',
      pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      bar: 'from-emerald-600 to-cyan-600'
    }
  }
};

const computeSha256Hex = async (text) => {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(text);
    const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
};

const VaultAmbientBackdrop = () => (
  <div
    className="absolute inset-0 overflow-hidden pointer-events-none select-none bg-[#030712]"
    style={{ backgroundColor: '#030712' }}
  >
    <style>{`
      @keyframes vaultSpinSlow {
        from { transform: translate(-50%, -50%) rotate(0deg); }
        to { transform: translate(-50%, -50%) rotate(360deg); }
      }
      @keyframes vaultSpinReverse {
        from { transform: translate(-50%, -50%) rotate(360deg); }
        to { transform: translate(-50%, -50%) rotate(0deg); }
      }
      @keyframes vaultPulseGlow {
        0%, 100% { opacity: 0.28; transform: scale(1); }
        50% { opacity: 0.55; transform: scale(1.12); }
      }
      @keyframes vaultScanSweep {
        0% { transform: translateY(-100%); opacity: 0; }
        30% { opacity: 0.45; }
        70% { opacity: 0.45; }
        100% { transform: translateY(100vh); opacity: 0; }
      }
    `}</style>

    <div
      className="absolute top-1/4 right-1/4 w-[480px] h-[480px] rounded-full blur-[130px] bg-amber-500/20"
      style={{ animation: 'vaultPulseGlow 7s ease-in-out infinite' }}
    />
    <div
      className="absolute bottom-1/4 left-1/4 w-[440px] h-[440px] rounded-full blur-[130px] bg-cyan-500/15"
      style={{ animation: 'vaultPulseGlow 9s ease-in-out infinite 2s' }}
    />

    <div
      className="absolute top-1/2 left-1/2 w-[680px] h-[680px] rounded-full border border-dashed border-amber-400/20"
      style={{ animation: 'vaultSpinSlow 48s linear infinite' }}
    />
    <div
      className="absolute top-1/2 left-1/2 w-[480px] h-[480px] rounded-full border border-cyan-400/15"
      style={{ animation: 'vaultSpinReverse 34s linear infinite' }}
    />

    <div
      className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-transparent via-amber-400/10 to-transparent"
      style={{ animation: 'vaultScanSweep 8s linear infinite' }}
    />
  </div>
);

const Vault = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [credentialInput, setCredentialInput] = useState(SAMPLE_CREDENTIALS[0].id);
  const [sha256Digest, setSha256Digest] = useState('');

  useEffect(() => {
    let active = true;
    const clean = credentialInput.trim() || 'XRV-VAULT-ROOT';
    computeSha256Hex(`XERIV_VAULT::${clean}`).then((hex) => {
      if (active) setSha256Digest(hex);
    });
    return () => {
      active = false;
    };
  }, [credentialInput]);

  const matchedSample = SAMPLE_CREDENTIALS.find(
    (item) => item.id.toLowerCase() === credentialInput.trim().toLowerCase()
  );

  const handleNotifySubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
        isLight ? 'bg-[#F8FAFC] text-slate-700' : 'bg-[#030712] text-slate-100'
      }`}
      dir="rtl"
    >
      {/* ===================================================================== */}
      {/* 1. خزنة الاعتمادات الرقمية (Clean Cryptographic Sanctum Hero)         */}
      {/* ===================================================================== */}
      <section
        data-theme="dark"
        className={`relative w-full min-h-[88vh] flex items-center overflow-hidden pt-28 pb-16 bg-[#030712] border-b ${
          isLight ? 'border-slate-200/80' : 'border-white/[0.07]'
        }`}
        style={{ backgroundColor: '#030712' }}
      >
        {/* الفيديو الحي بوضوح كامل في كلا الوضعين دون أي ضباب أبيض */}
        <XerivDynamicSlot
          slotId="vault_hero"
          variant="background"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
            isLight
              ? 'opacity-100 contrast-[1.04] saturate-[1.08]'
              : 'opacity-90 contrast-[1.08] saturate-[1.15]'
          }`}
          fallback={<VaultAmbientBackdrop />}
        />

        {/* تدرج خفيف خلف منطقة النص الأيمن لضمان قراءة فائقة الوضوح فوق إضاءة المشهد */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isLight
              ? 'linear-gradient(to left, rgba(3, 7, 18, 0.72) 0%, rgba(3, 7, 18, 0.28) 52%, transparent 100%)'
              : 'linear-gradient(to left, rgba(3, 7, 18, 0.88) 0%, rgba(3, 7, 18, 0.42) 55%, transparent 100%)'
          }}
        />

        {/* أقنعة الحواف السوداء في الوضع الليلي فقط */}
        {!isLight && (
          <>
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030712]/80 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#030712] via-[#030712]/65 to-transparent pointer-events-none" />
          </>
        )}

        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* العمود الأيمن (7 أعمدة): ميثاق الاعتماد الهندسي المختصر */}
          <div className="lg:col-span-7 space-y-6 text-right">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold tracking-widest uppercase backdrop-blur-xl bg-[#030712]/80 border-amber-400/45 text-amber-300"
              style={{
                backgroundColor: 'rgba(3, 7, 18, 0.8)',
                borderColor: 'rgba(251, 191, 36, 0.45)',
                color: '#FCD34D'
              }}
            >
              <ShieldCheck size={15} className="text-amber-400" />
              <span>XERIV VAULT // VERIFIED CREDENTIALS</span>
            </div>

            <h1
              className="heading-xeriv text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.38] text-white drop-shadow-[0_4px_24px_rgba(3,7,18,0.95)]"
              style={{ color: '#FFFFFF' }}
            >
              اعتمادات هندسية موثقة
              <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-l from-white via-amber-200 to-cyan-300">
                تُثبت كفاءتك التقنية ببصمة تشفيرية
              </span>
            </h1>

            <p
              className="text-sm sm:text-base md:text-lg max-w-2xl leading-[1.8] text-slate-200 font-normal drop-shadow-[0_2px_12px_rgba(3,7,18,0.95)]"
              style={{ color: '#E2E8F0' }}
            >
              خزنة شهادات XERIV: اعتمادات مهنية مبنية على تسليم مشاريع إنتاجية حقيقية ومختومة ببصمة SHA-256 غير قابلة للتزوير
            </p>

            {/* أوسمة المعايير */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold bg-[#030712]/80 border-amber-400/40 text-amber-200"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.8)',
                  borderColor: 'rgba(251, 191, 36, 0.4)',
                  color: '#FDE68A'
                }}
              >
                <KeyRound size={14} className="text-amber-400" />
                بصمة تحقق SHA-256
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold bg-[#030712]/80 border-white/20 text-slate-100"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.8)',
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  color: '#F1F5F9'
                }}
              >
                <Code2 size={14} className="text-cyan-400" />
                تقييم مبني على الكود الإنتاجي
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold bg-[#030712]/80 border-white/20 text-slate-100"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.8)',
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  color: '#F1F5F9'
                }}
              >
                <Lock size={14} className="text-emerald-400" />
                03 مسارات اعتماد
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('vault-tracks')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="px-7 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer bg-gradient-to-l from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 shadow-[0_0_35px_rgba(245,158,11,0.4)]"
                style={{ color: '#020617' }}
              >
                <span>استكشف مسارات الاعتماد</span>
                <ChevronDown size={17} />
              </button>

              <Link
                to="/forge"
                className="px-7 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-all backdrop-blur-xl bg-[#030712]/85 hover:bg-[#070D19] text-white border border-white/25 hover:border-amber-400/60"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.85)',
                  borderColor: 'rgba(255, 255, 255, 0.25)',
                  color: '#FFFFFF'
                }}
              >
                <GraduationCap size={17} className="text-amber-400" />
                <span>ابدأ التحضير في Forge</span>
              </Link>
            </div>
          </div>

          {/* العمود الأيسر (5 أعمدة): مدقق الشهادات التشفيري الحي */}
          <div className="lg:col-span-5">
            <div
              className="backdrop-blur-2xl border rounded-3xl p-6 space-y-5 relative overflow-hidden transition-all bg-[#050A15]/85 border-amber-400/40 shadow-[0_25px_75px_rgba(0,0,0,0.8)]"
              style={{
                backgroundColor: 'rgba(5, 10, 21, 0.86)',
                borderColor: 'rgba(251, 191, 36, 0.4)'
              }}
            >
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

              <div
                className="flex items-center justify-between border-b pb-3.5 border-white/15"
                style={{ borderColor: 'rgba(255, 255, 255, 0.15)' }}
              >
                <div className="flex items-center gap-2">
                  <Fingerprint size={17} className="text-amber-400" />
                  <span
                    className="text-xs font-mono font-bold uppercase text-white"
                    dir="ltr"
                    style={{ color: '#FFFFFF' }}
                  >
                    CREDENTIAL VERIFIER
                  </span>
                </div>
                <span
                  className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border text-emerald-300 bg-emerald-500/15 border-emerald-400/40"
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.16)',
                    borderColor: 'rgba(52, 211, 153, 0.4)',
                    color: '#6EE7B7'
                  }}
                >
                  WEB CRYPTO LIVE
                </span>
              </div>

              <div className="space-y-2">
                <label
                  className="block text-xs font-bold text-slate-300"
                  style={{ color: '#CBD5E1' }}
                >
                  أدخل معرّف الشهادة أو جرّب نموذجاً للمعاينة:
                </label>
                <div className="relative">
                  <SearchCheck
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-400"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={credentialInput}
                    onChange={(e) => setCredentialInput(e.target.value)}
                    placeholder="XRV-AI-01-2026-0042"
                    className="w-full border rounded-xl pl-10 pr-3.5 py-3 text-xs font-mono outline-none transition-colors bg-[#030712]/90 border-white/20 focus:border-amber-400 text-white"
                    style={{
                      backgroundColor: 'rgba(3, 7, 18, 0.9)',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      color: '#FFFFFF'
                    }}
                  />
                </div>

                {/* أزرار نماذج الاختبار السريع */}
                <div className="flex flex-wrap gap-1.5 pt-1" dir="ltr">
                  {SAMPLE_CREDENTIALS.map((sample) => {
                    const isSelected =
                      credentialInput.trim().toLowerCase() === sample.id.toLowerCase();
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => setCredentialInput(sample.id)}
                        className={`text-[10px] font-mono px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-400/25 text-amber-200 border-amber-400/60'
                            : 'bg-[#030712]/80 text-slate-300 border-white/20 hover:text-white'
                        }`}
                        style={{
                          backgroundColor: isSelected
                            ? 'rgba(251, 191, 36, 0.24)'
                            : 'rgba(3, 7, 18, 0.82)',
                          borderColor: isSelected
                            ? 'rgba(251, 191, 36, 0.6)'
                            : 'rgba(255, 255, 255, 0.2)',
                          color: isSelected ? '#FDE68A' : '#CBD5E1'
                        }}
                      >
                        {sample.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* نتيجة الفحص والبصمة التشفيرية الحية */}
              <div
                className="border rounded-2xl p-4 space-y-3 bg-[#030712]/85 border-white/15"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.85)',
                  borderColor: 'rgba(255, 255, 255, 0.15)'
                }}
              >
                <div className="flex items-center justify-between text-[11px]" dir="ltr">
                  <span className="font-mono text-slate-400" style={{ color: '#94A3B8' }}>
                    STATUS:
                  </span>
                  {matchedSample ? (
                    <span
                      className="font-mono font-bold text-emerald-300"
                      style={{ color: '#6EE7B7' }}
                    >
                      ● {matchedSample.status}
                    </span>
                  ) : (
                    <span
                      className="font-mono font-bold text-amber-300"
                      style={{ color: '#FCD34D' }}
                    >
                      ● PRE-LAUNCH SANDBOX HASH
                    </span>
                  )}
                </div>

                {matchedSample && (
                  <div
                    className="text-xs font-bold border-t pt-2.5 text-white border-white/15"
                    style={{
                      color: '#FFFFFF',
                      borderColor: 'rgba(255, 255, 255, 0.15)'
                    }}
                  >
                    المسار المعتمد:{' '}
                    <span
                      className="font-mono text-amber-300"
                      dir="ltr"
                      style={{ color: '#FCD34D' }}
                    >
                      {matchedSample.track}
                    </span>
                  </div>
                )}

                <div className="space-y-1.5 pt-1" dir="ltr">
                  <span
                    className="text-[10px] font-mono text-slate-400 block"
                    style={{ color: '#94A3B8' }}
                  >
                    SHA-256 SIGNATURE DIGEST:
                  </span>
                  <p
                    className="text-[10px] font-mono break-all p-2.5 rounded-xl border leading-relaxed text-cyan-200 bg-[#030712] border-cyan-500/25"
                    style={{
                      backgroundColor: '#020617',
                      borderColor: 'rgba(34, 211, 238, 0.28)',
                      color: '#A5F3FC'
                    }}
                  >
                    {sha256Digest || 'Computing digest...'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div
        id="vault-tracks"
        className="max-w-7xl mx-auto px-6 py-20 space-y-16 relative z-10"
      >
        {/* شريط المعايير الثلاثة */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-right">
          {STANDARDS.map((item, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-3xl border space-y-2.5 ${
                isLight
                  ? 'bg-white border-slate-200/90 shadow-sm'
                  : 'bg-[#080E1C] border-white/[0.08]'
              }`}
            >
              <div
                className={`flex items-center gap-2 text-xs font-bold ${
                  isLight ? 'text-amber-700' : 'text-amber-300'
                }`}
              >
                <ShieldCheck size={17} />
                <span>{item.title}</span>
              </div>
              <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        {/* =================================================================== */}
        {/* 2. معاينة الشهادات قيد الإنجاز                                      */}
        {/* =================================================================== */}
        <section className="space-y-8">
          <div
            className={`flex flex-wrap items-end justify-between gap-4 border-b pb-5 ${
              isLight ? 'border-slate-200' : 'border-white/[0.08]'
            }`}
          >
            <div>
              <span
                className={`text-xs font-mono font-bold tracking-widest uppercase ${
                  isLight ? 'text-amber-700' : 'text-amber-400'
                }`}
              >
                CERTIFICATION TRACKS
              </span>
              <h2
                className={`heading-xeriv text-xl sm:text-2xl font-bold flex items-center gap-2.5 mt-1 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                <Sparkles size={21} className={isLight ? 'text-amber-600' : 'text-amber-400'} />
                <span>مسارات الاعتماد قيد التطوير حالياً</span>
              </h2>
              <p className={`text-xs sm:text-sm mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                نظرة أولية على الشهادات المهنية ومشاريع التخرج الخاصة بها
              </p>
            </div>
            <span
              dir="ltr"
              className={`text-xs font-mono font-bold border px-3.5 py-1.5 rounded-xl ${
                isLight
                  ? 'text-amber-800 bg-amber-50 border-amber-200'
                  : 'text-amber-300 bg-amber-500/10 border-amber-500/25'
              }`}
            >
              STATUS: IN_ENGINEERING
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {UPCOMING_CERTIFICATIONS.map((cert) => {
              const IconComponent = cert.icon;
              const accentGroup = ACCENT_STYLES[cert.accent] || ACCENT_STYLES.amber;
              const style = isLight ? accentGroup.light : accentGroup.dark;

              return (
                <div
                  key={cert.code}
                  className={`relative rounded-3xl border ${style.borderHover} p-7 flex flex-col justify-between space-y-6 overflow-hidden group transition-all duration-300 ${
                    isLight
                      ? 'bg-white border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.04)]'
                      : 'bg-[#080E1C] border-white/[0.08]'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${style.iconBox}`}
                      >
                        <IconComponent size={22} />
                      </div>
                      <span
                        dir="ltr"
                        className={`font-mono text-[11px] font-bold border px-3 py-1 rounded-lg ${
                          isLight
                            ? 'text-slate-700 bg-slate-50 border-slate-200'
                            : 'text-slate-300 bg-slate-950 border-slate-800'
                        }`}
                      >
                        {cert.code}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3
                        className={`heading-xeriv text-lg font-bold leading-snug ${
                          isLight ? 'text-slate-950' : 'text-white'
                        }`}
                      >
                        {cert.title}
                      </h3>
                      <p dir="ltr" className={`text-[11px] font-mono text-right ${style.subtitle}`}>
                        {cert.subtitle}
                      </p>
                    </div>

                    <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      {cert.description}
                    </p>

                    <div className="pt-2 space-y-2">
                      <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                        <Code2 size={12} /> مخرجات التقييم العملي:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {cert.deliverables.map((item) => (
                          <span
                            key={item}
                            dir="ltr"
                            className={`text-[10px] font-mono px-2.5 py-1 rounded-md border ${style.pill}`}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`space-y-3 pt-4 border-t ${
                      isLight ? 'border-slate-100' : 'border-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span
                        className={`font-bold flex items-center gap-1.5 ${
                          isLight ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      >
                        <Lock size={12} className={isLight ? 'text-amber-600' : 'text-amber-400'} />
                        <span>قيد الإنجاز والاختبار</span>
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          isLight ? 'text-amber-700' : 'text-amber-300'
                        }`}
                      >
                        {cert.progress}%
                      </span>
                    </div>
                    <div
                      className={`w-full h-2 rounded-full overflow-hidden border ${
                        isLight
                          ? 'bg-slate-100 border-slate-200'
                          : 'bg-slate-950 border-white/[0.05]'
                      }`}
                    >
                      <div
                        className={`h-full bg-gradient-to-l ${style.bar} rounded-full transition-all duration-700`}
                        style={{ width: `${cert.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* =================================================================== */}
        {/* 3. الإشعار عند الإطلاق + التحضير المسبق                            */}
        {/* =================================================================== */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          <div
            className={`lg:col-span-6 rounded-3xl border p-7 sm:p-9 flex flex-col justify-between space-y-6 ${
              isLight
                ? 'bg-white border-slate-200/90 shadow-sm'
                : 'bg-[#080E1C] border-white/[0.08]'
            }`}
          >
            <div className="space-y-2.5">
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                  isLight ? 'text-amber-700' : 'text-amber-300'
                }`}
              >
                <Bell size={15} />
                <span>قائمة الأولوية عند الافتتاح</span>
              </div>
              <h3
                className={`heading-xeriv text-lg sm:text-xl font-bold ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                كن أول من يعلم فور إطلاق أول شهادة مهنية
              </h3>
              <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                سجّل بريدك الإلكتروني ليصلك إشعار مباشر عند فتح باب التقديم لأول دفعة اعتماد في XERIV Vault
              </p>
            </div>

            {subscribed ? (
              <div
                className={`p-4 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2.5 ${
                  isLight
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                }`}
              >
                <CheckCircle2 size={18} className="shrink-0" />
                <span>تم تسجيل اهتمامك بنجاح. سنُعلمك فور جاهزية أول شهادة مهنية</span>
              </div>
            ) : (
              <form onSubmit={handleNotifySubmit} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="engineer@domain.com"
                  className={`flex-1 px-4 py-3.5 rounded-xl border text-sm focus:outline-none transition-colors ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-950 focus:border-amber-600'
                      : 'bg-[#030712] border-slate-800 text-white focus:border-amber-400'
                  }`}
                />
                <button
                  type="submit"
                  className={`px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all shrink-0 cursor-pointer ${
                    isLight
                      ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-sm'
                      : 'bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.25)]'
                  }`}
                >
                  أعلمني عند الإطلاق
                </button>
              </form>
            )}
          </div>

          <div
            className={`lg:col-span-6 rounded-3xl border p-7 sm:p-9 flex flex-col justify-between space-y-6 ${
              isLight
                ? 'bg-gradient-to-br from-cyan-50/80 via-white to-amber-50/50 border-cyan-200 shadow-sm'
                : 'bg-gradient-to-br from-cyan-950/35 via-[#080E1C] to-[#050A14] border-cyan-500/25'
            }`}
          >
            <div className="space-y-2.5">
              <span
                className={`text-xs font-mono font-bold uppercase tracking-wider ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                START PREPARING NOW
              </span>
              <h3
                className={`heading-xeriv text-lg sm:text-xl font-bold ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                ابنِ مهارتك التطبيقية ريثما تكتمل الشهادات
              </h3>
              <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                الكورسات التطبيقية ومخططات بناء الأنظمة المتاحة حالياً تُعدّك عملياً لاجتياز مشاريع التخرج الخاصة بشهادات Vault مستقبلاً
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/forge"
                className={`px-4 py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  isLight
                    ? 'bg-slate-950 hover:bg-cyan-700 text-white shadow-sm'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_25px_rgba(34,211,238,0.25)]'
                }`}
              >
                <GraduationCap size={17} />
                <span>مختبر XERIV Forge</span>
                <ArrowUpLeft size={14} />
              </Link>
              <Link
                to="/decks"
                className={`px-4 py-3.5 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 border-slate-300 hover:border-cyan-600 text-slate-900'
                    : 'bg-slate-950 hover:bg-slate-900 border-slate-700 hover:border-cyan-500/40 text-slate-200'
                }`}
              >
                <GalleryHorizontalEnd
                  size={16}
                  className={isLight ? 'text-cyan-700' : 'text-cyan-400'}
                />
                <span>المسارات التطبيقية Decks</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Vault;
```

---

## `xeriv-backend\package.json`

```json
{
  "name": "xeriv-backend",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "dependencies": {
    "axios": "^1.21.1",
    "bcryptjs": "^3.0.3",
    "cors": "^2.8.6",
    "dotenv": "^18.0.10",
    "express": "^5.3.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.13.1",
    "multer": "^2.5.0"
  }
}

```

---

## `xeriv-backend\server.js`

```javascript
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const Article = require('./models/Article');
const authRoutes = require('./routes/authRoutes');
const contentRoutes = require('./routes/contentRoutes');
const superAdminRoutes = require('./routes/superAdminRoutes');
const adminRoutes = require('./routes/adminRoutes');


if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error('🚨 خطأ قاتل: تأكد من تعريف MONGO_URI و JWT_SECRET داخل ملف .env');
    process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/media', require('./routes/mediaRoutes'));



app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use(['/api/superadmin', '/api/super-admin'], superAdminRoutes);
app.use('/api/content', contentRoutes);
app.use('/api', contentRoutes);

// ترحيل تلقائي لأي أدلة بصرية كانت محفوظة في xeriv_decks.json إلى MongoDB
const migrateLegacyDecks = async () => {
    try {
        const legacyFile = path.join(__dirname, 'xeriv_decks.json');
        if (!fs.existsSync(legacyFile)) return;
        const raw = JSON.parse(fs.readFileSync(legacyFile, 'utf8'));
        if (!Array.isArray(raw) || raw.length === 0) return;

        for (const item of raw) {
            const slug = item.slug || item.id;
            if (!slug || !Array.isArray(item.images) || item.images.length === 0) continue;

            await Article.findOneAndUpdate(
                { contentType: 'deck', slug },
                {
                    $setOnInsert: {
                        articleTitle: item.title || item.topic || 'دليل بصري',
                        slug,
                        articleExcerpt: item.excerpt || item.caption || '',
                        category: 'أدلة التنفيذ البصرية',
                        status: 'published',
                        contentType: 'deck',
                        studioType: 'visual_deck',
                        topic: item.topic || '',
                        triggerKeyword: item.triggerKeyword || 'XERIV',
                        caption: item.caption || '',
                        slides: item.slides || [],
                        images: item.images,
                        forgeCourseUrl: item.forgeCourseUrl || null,
                        pulseArticleUrl: item.pulseArticleUrl || null,
                        authorId: item.authorId || 'autofactory',
                        authorName: item.authorName || 'XERIV AutoFactory'
                    }
                },
                { upsert: true }
            );
        }
        console.log(`🔄 تم التحقق من ترحيل (${raw.length}) أدلة بصرية من الملف المحلي إلى MongoDB.`);
    } catch (err) {
        console.error('⚠️ تعذر ترحيل xeriv_decks.json:', err.message);
    }
};

mongoose
    .connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 30000,
        socketTimeoutMS: 45000
    })
    .then(async () => {
        console.log('✅ Connected to XERIV Database (MongoDB)');
        await migrateLegacyDecks();

        const PORT = process.env.PORT || 5001;
        app.listen(PORT, () => {
            console.log(`🚀 XERIV Sovereign Backend running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB Connection Error:', err);
        process.exit(1);
    });




app.use('/dynamic_media', express.static(path.join(__dirname, 'public', 'dynamic_media')));
app.use('/api/xeriv-media', require('./routes/xerivMediaRoutes'));
```

---

## `xeriv-backend\data\xeriv_media_manifest.json`

```json
{
  "activeSlots": {
    "landing_hero": {
      "id": "asset_1797006157927",
      "targetSlot": "landing_hero",
      "mediaType": "video",
      "mediaUrl": "https://res.cloudinary.com/dalp9dyi4/video/upload/v1797006155/xeriv_ecosystem/landing_hero/ycrfmeblwrgtzh9zeexh.mp4",
      "posterUrl": "https://res.cloudinary.com/dalp9dyi4/image/upload/v1797006156/xeriv_ecosystem/landing_hero/posters/cz5kvafqz13neiagglpb.jpg",
      "cloudinaryPublicId": "xeriv_ecosystem/landing_hero/ycrfmeblwrgtzh9zeexh",
      "title": "تجسيد الريادة المعرفية في كيان واحد",
      "linkedCourseSlug": "",
      "ctaText": "ابدأ رحلة القيادة ←",
      "ctaLink": "/auth/register",
      "publishedAt": "2026-12-11T16:22:37.927Z"
    },
    "vault_hero": {
      "id": "asset_1796947836170",
      "targetSlot": "vault_hero",
      "mediaType": "video",
      "mediaUrl": "https://res.cloudinary.com/dalp9dyi4/video/upload/v1796947833/xeriv_ecosystem/vault_hero/z5qafkoxwntmeciytssm.mp4",
      "posterUrl": "https://res.cloudinary.com/dalp9dyi4/image/upload/v1796947834/xeriv_ecosystem/vault_hero/posters/uwspwgggzgvmlyxdsm0c.jpg",
      "cloudinaryPublicId": "xeriv_ecosystem/vault_hero/z5qafkoxwntmeciytssm",
      "title": "دفء الباحث الليلي: سكون المعرفة",
      "linkedCourseSlug": "",
      "ctaText": "",
      "ctaLink": "",
      "publishedAt": "2026-12-11T00:10:36.170Z"
    },
    "forge_hero": {
      "id": "asset_1796949727139",
      "targetSlot": "forge_hero",
      "mediaType": "video",
      "mediaUrl": "https://res.cloudinary.com/dalp9dyi4/video/upload/v1796949724/xeriv_ecosystem/forge_hero/gwcmxi68nkm4ehli8txg.mp4",
      "posterUrl": "https://res.cloudinary.com/dalp9dyi4/image/upload/v1796949726/xeriv_ecosystem/forge_hero/posters/k69kuhwd4apuoc5sfucy.jpg",
      "cloudinaryPublicId": "xeriv_ecosystem/forge_hero/gwcmxi68nkm4ehli8txg",
      "title": "فضاء الصياغة المعمارية",
      "linkedCourseSlug": "",
      "ctaText": "دخل منطقة البناء ←",
      "ctaLink": "/forge/workspace",
      "publishedAt": "2026-12-11T00:42:07.139Z"
    },
    "systems_hero": {
      "id": "asset_1797008872244",
      "targetSlot": "systems_hero",
      "mediaType": "video",
      "mediaUrl": "https://res.cloudinary.com/dalp9dyi4/video/upload/v1797008869/xeriv_ecosystem/systems_hero/bo6fzzf7ewq10yfxnswk.mp4",
      "posterUrl": "https://res.cloudinary.com/dalp9dyi4/image/upload/v1797008871/xeriv_ecosystem/systems_hero/posters/topblcnufzi4fjtmasdg.jpg",
      "cloudinaryPublicId": "xeriv_ecosystem/systems_hero/bo6fzzf7ewq10yfxnswk",
      "title": "دقة التصنيع في الأنظمة الحرجة",
      "linkedCourseSlug": "",
      "ctaText": "تصفح المكونات الصلبة ←",
      "ctaLink": "/systems/hardware",
      "publishedAt": "2026-12-11T17:07:52.244Z"
    },
    "auth_hero": {
      "id": "asset_1797162371484",
      "targetSlot": "auth_hero",
      "mediaType": "video",
      "mediaUrl": "https://res.cloudinary.com/dalp9dyi4/video/upload/v1797162368/xeriv_ecosystem/auth_hero/mg63no71iguzhtsmuzts.mp4",
      "posterUrl": "https://res.cloudinary.com/dalp9dyi4/image/upload/v1797162369/xeriv_ecosystem/auth_hero/posters/txbpbnpppjjxa1tccc6g.jpg",
      "cloudinaryPublicId": "xeriv_ecosystem/auth_hero/mg63no71iguzhtsmuzts",
      "title": "رواق العبور المطلق",
      "linkedCourseSlug": "",
      "ctaText": "دخول الرواق السيادي",
      "ctaLink": "/auth/enter",
      "publishedAt": "2026-12-13T11:46:11.484Z"
    }
  },
  "history": [
    {
      "id": "asset_1797162371484",
      "targetSlot": "auth_hero",
      "mediaType": "video",
      "mediaUrl": "https://res.cloudinary.com/dalp9dyi4/video/upload/v1797162368/xeriv_ecosystem/auth_hero/mg63no71iguzhtsmuzts.mp4",
      "posterUrl": "https://res.cloudinary.com/dalp9dyi4/image/upload/v1797162369/xeriv_ecosystem/auth_hero/posters/txbpbnpppjjxa1tccc6g.jpg",
      "cloudinaryPublicId": "xeriv_ecosystem/auth_hero/mg63no71iguzhtsmuzts",
      "title": "رواق العبور المطلق",
      "linkedCourseSlug": "",
      "ctaText": "دخول الرواق السيادي",
      "ctaLink": "/auth/enter",
      "publishedAt": "2026-12-13T11:46:11.484Z"
    },
    {
      "id": "asset_1797008872244",
      "targetSlot": "systems_hero",
      "mediaType": "video",
      "mediaUrl": "https://res.cloudinary.com/dalp9dyi4/video/upload/v1797008869/xeriv_ecosystem/systems_hero/bo6fzzf7ewq10yfxnswk.mp4",
      "posterUrl": "https://res.cloudinary.com/dalp9dyi4/image/upload/v1797008871/xeriv_ecosystem/systems_hero/posters/topblcnufzi4fjtmasdg.jpg",
      "cloudinaryPublicId": "xeriv_ecosystem/systems_hero/bo6fzzf7ewq10yfxnswk",
      "title": "دقة التصنيع في الأنظمة الحرجة",
      "linkedCourseSlug": "",
      "ctaText": "تصفح المكونات الصلبة ←",
      "ctaLink": "/systems/hardware",
      "publishedAt": "2026-12-11T17:07:52.244Z"
    },
    {
      "id": "asset_1797006157927",
      "targetSlot": "landing_hero",
      "mediaType": "video",
      "mediaUrl": "https://res.cloudinary.com/dalp9dyi4/video/upload/v1797006155/xeriv_ecosystem/landing_hero/ycrfmeblwrgtzh9zeexh.mp4",
      "posterUrl": "https://res.cloudinary.com/dalp9dyi4/image/upload/v1797006156/xeriv_ecosystem/landing_hero/posters/cz5kvafqz13neiagglpb.jpg",
      "cloudinaryPublicId": "xeriv_ecosystem/landing_hero/ycrfmeblwrgtzh9zeexh",
      "title": "تجسيد الريادة المعرفية في كيان واحد",
      "linkedCourseSlug": "",
      "ctaText": "ابدأ رحلة القيادة ←",
      "ctaLink": "/auth/register",
      "publishedAt": "2026-12-11T16:22:37.927Z"
    },
    {
      "id": "asset_1796949727139",
      "targetSlot": "forge_hero",
      "mediaType": "video",
      "mediaUrl": "https://res.cloudinary.com/dalp9dyi4/video/upload/v1796949724/xeriv_ecosystem/forge_hero/gwcmxi68nkm4ehli8txg.mp4",
      "posterUrl": "https://res.cloudinary.com/dalp9dyi4/image/upload/v1796949726/xeriv_ecosystem/forge_hero/posters/k69kuhwd4apuoc5sfucy.jpg",
      "cloudinaryPublicId": "xeriv_ecosystem/forge_hero/gwcmxi68nkm4ehli8txg",
      "title": "فضاء الصياغة المعمارية",
      "linkedCourseSlug": "",
      "ctaText": "دخل منطقة البناء ←",
      "ctaLink": "/forge/workspace",
      "publishedAt": "2026-12-11T00:42:07.139Z"
    },
    {
      "id": "asset_1796947836170",
      "targetSlot": "vault_hero",
      "mediaType": "video",
      "mediaUrl": "https://res.cloudinary.com/dalp9dyi4/video/upload/v1796947833/xeriv_ecosystem/vault_hero/z5qafkoxwntmeciytssm.mp4",
      "posterUrl": "https://res.cloudinary.com/dalp9dyi4/image/upload/v1796947834/xeriv_ecosystem/vault_hero/posters/uwspwgggzgvmlyxdsm0c.jpg",
      "cloudinaryPublicId": "xeriv_ecosystem/vault_hero/z5qafkoxwntmeciytssm",
      "title": "دفء الباحث الليلي: سكون المعرفة",
      "linkedCourseSlug": "",
      "ctaText": "",
      "ctaLink": "",
      "publishedAt": "2026-12-11T00:10:36.170Z"
    },
    {
      "id": "asset_1796818918876",
      "targetSlot": "landing_hero",
      "mediaType": "video",
      "mediaUrl": "https://res.cloudinary.com/dalp9dyi4/video/upload/v1796818915/xeriv_ecosystem/landing_hero/r4kdielmlnulacelnbs4.mp4",
      "posterUrl": "https://res.cloudinary.com/dalp9dyi4/image/upload/v1796818917/xeriv_ecosystem/landing_hero/posters/aa5ycsfkdnpsnnedae03.jpg",
      "cloudinaryPublicId": "xeriv_ecosystem/landing_hero/r4kdielmlnulacelnbs4",
      "title": "XERIV: Monolithic Geometry",
      "linkedCourseSlug": "",
      "ctaText": "انضم للمنظومة ←",
      "ctaLink": "/join",
      "publishedAt": "2026-12-09T12:21:58.876Z"
    }
  ]
}
```

---

## `xeriv-backend\middleware\authMiddleware.js`

```javascript
const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, error: 'غير مصرح بالدخول، التوكن مفقود.' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = {
            ...decoded,
            id: decoded.id || decoded._id || decoded.userId
        };
        next();
    } catch (error) {
        return res.status(401).json({ success: false, error: 'جلسة الدخول منتهية أو غير صالحة.' });
    }
};

const optionalProtect = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        try {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = {
                ...decoded,
                id: decoded.id || decoded._id || decoded.userId
            };
        } catch (error) {
            req.user = null;
        }
    }
    next();
};

const adminOrSuper = (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.role === 'superadmin')) {
        return next();
    }
    return res.status(403).json({ success: false, error: 'صلاحيات الإدارة مطلوبة.' });
};

const superAdminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'superadmin') {
        return next();
    }
    return res.status(403).json({ success: false, error: 'صلاحيات السوبر أدمن مطلوبة.' });
};

module.exports = {
    protect,
    optionalProtect,
    adminOrSuper,
    adminOnly: adminOrSuper,
    superAdminOnly
};
```

---

## `xeriv-backend\models\Article.js`

```javascript
const mongoose = require('mongoose');

const ArticleSchema = new mongoose.Schema(
    {
        title: { type: String, default: '', trim: true },
        articleTitle: { type: String, required: true, trim: true },
        slug: { type: String, index: true, sparse: true, trim: true },
        excerpt: { type: String, default: '' },
        articleExcerpt: { type: String, default: '' },
        category: { type: String, default: 'هندسة النظم التقنية' },
        tags: { type: [String], default: [] },
        status: {
            type: String,
            enum: ['draft', 'published'],
            default: 'published'
        },
        readingTime: { type: Number, default: 5 },
        isFeatured: { type: Boolean, default: false },
        sections: { type: Array, default: [] },

        // نوع المحتوى الموحد (Pulse / Forge / Decks)
        contentType: {
            type: String,
            enum: ['article', 'crash_course', 'deck'],
            default: 'article'
        },
        studioType: { type: String, default: 'template_binary' },

        // حقول XERIV Forge (الكراش كورسات)
        courseBlueprint: { type: mongoose.Schema.Types.Mixed, default: null },

        // حقول XERIV Mastery Courses & Decks (الكورسات التطبيقية والأدلة البصرية)
        topic: { type: String, default: '' },
        triggerKeyword: { type: String, default: 'XERIV' },
        caption: { type: String, default: '' },
        coverImage: { type: String, default: '' },
        slides: { type: Array, default: [] },
        images: { type: [String], default: [] },
        course: { type: mongoose.Schema.Types.Mixed, default: null },
        courseMode: { type: String, default: 'build_track' },
        strategyType: { type: String, default: 'custom' },
        targetOutcome: { type: String, default: '' },
        modulesCount: { type: Number, default: 0 },
        blueprint: { type: mongoose.Schema.Types.Mixed, default: null },
        archetype: { type: String, default: 'build_track' },
        isEnriched: { type: Boolean, default: false },
        enrichedProvider: { type: String, default: '' },
        enrichedAt: { type: Date, default: null },

        forgeCourseUrl: { type: String, default: null },
        pulseArticleUrl: { type: String, default: null },
        campaignDraft: { type: mongoose.Schema.Types.Mixed, default: null },
        views: { type: Number, default: 0 },

        // حقول الإسناد والمؤلف
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        authorId: { type: String, default: 'autofactory' },
        authorName: { type: String, default: 'XERIV AutoFactory' },
        assignedBy: { type: String, default: 'XERIV AutoFactory' }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Article', ArticleSchema);
```

---

## `xeriv-backend\models\AuditLog.js`

```javascript
const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    actorName: { type: String, required: true },
    actorRole: { type: String, required: true },
    action: { type: String, required: true },
    target: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
```

---

## `xeriv-backend\models\Deck.js`

```javascript
const mongoose = require('mongoose');

const deckSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    articleTitle: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, index: true, trim: true },
    excerpt: { type: String, default: '' },
    articleExcerpt: { type: String, default: '' },
    topic: { type: String, default: '' },
    triggerKeyword: { type: String, default: '', index: true },
    caption: { type: String, default: '' },
    category: { type: String, default: 'كورسات وأدلة XERIV التطبيقية' },
    tags: [{ type: String }],
    coverImage: { type: String, default: '', trim: true },
    images: { type: [String], default: [] },
    slides: { type: [mongoose.Schema.Types.Mixed], default: [] },

    // هيكل الكورس التطبيقي الجديد (Zero-to-Hero Mastery Course)
    course: { type: mongoose.Schema.Types.Mixed, default: null },
    courseMode: { type: String, default: 'build_track' }, // 'build_track' | 'skill_bootcamp' | 'case_teardown' | 'tactical_playbook'
    strategyType: { type: String, default: 'custom' },
    targetOutcome: { type: String, default: '' },
    modulesCount: { type: Number, default: 0 },

    // التوافق العكسي مع المخططات السابقة
    blueprint: { type: mongoose.Schema.Types.Mixed, default: null },
    archetype: { type: String, default: 'build_track' },

    isEnriched: { type: Boolean, default: false },
    enrichedProvider: { type: String, default: '' },
    enrichedAt: { type: Date, default: null },
    forgeCourseUrl: { type: String, default: null },
    pulseArticleUrl: { type: String, default: null },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    authorName: { type: String, default: 'غربي محمد الشريف' },
    publishedAt: { type: Date, default: Date.now }
  },
  { timestamps: true, strict: false }
);

module.exports = mongoose.model('Deck', deckSchema);
```

---

## `xeriv-backend\models\System.js`

```javascript
const mongoose = require('mongoose');

const systemSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    desc: { type: String, required: true },
    results: { type: String, required: true },
    tech: [{ type: String }],
    iconType: { type: String, enum: ['erp', 'bot', 'ai'], default: 'erp' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('System', systemSchema);
```

---

## `xeriv-backend\models\User.js`

```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['client', 'admin', 'superadmin'], default: 'client' },
    isActive: { type: Boolean, default: true },
    companyName: { type: String, default: '' },
    exp: { type: Number, default: 100 },
    licenses: [{
        systemName: { type: String, required: true },
        licenseKey: { type: String, required: true },
        status: { type: String, enum: ['active', 'suspended'], default: 'active' },
        issuedAt: { type: Date, default: Date.now }
    }],
    savedArticles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Article' }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
```

---

## `xeriv-backend\models\server.js`

```javascript
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Article = require('./models/Article');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// الاتصال بقاعدة البيانات
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to XERIV Database (MongoDB)'))
  .catch((err) => console.error('❌ MongoDB Error:', err.message));

// 1. مسار استقبال المحتوى (مقالات Pulse أو كراش كورس Forge) من AutoFactory
app.post('/api/articles', async (req, res) => {
    try {
        const {
            articleTitle,
            articleExcerpt,
            sections,
            contentType,
            studioType,
            courseBlueprint,
            category,
            tags,
            authorId,
            authorName
        } = req.body;

        if (!articleTitle) return res.status(400).json({ error: 'العنوان مطلوب' });

        const isCrashCourse =
            contentType === 'crash_course' ||
            studioType === 'business_saas' ||
            studioType === 'roadmap_steps' ||
            Boolean(courseBlueprint);

        const resolvedContentType = isCrashCourse ? 'crash_course' : 'article';

        const newArticle = new Article({
            articleTitle,
            articleExcerpt: articleExcerpt || (
                isCrashCourse
                    ? 'كراش كورس تطبيقي متكامل من XERIV Forge'
                    : 'مقال تقني جديد من XERIV Pulse'
            ),
            sections: sections || [],
            contentType: resolvedContentType,
            studioType: studioType || 'template_binary',
            courseBlueprint: courseBlueprint || null,
            category: category || (isCrashCourse ? 'خرائط التنفيذ التقنية' : 'هندسة النظم التقنية'),
            tags: Array.isArray(tags) ? tags : [],
            authorId: authorId || 'autofactory',
            authorName: authorName || 'XERIV AutoFactory'
        });

        const savedArticle = await newArticle.save();
        console.log(`📥 تم استلام وحفظ [${resolvedContentType}] جديد: ${articleTitle} | المؤلف: ${savedArticle.authorName}`);

        res.status(201).json({
            success: true,
            articleId: savedArticle._id,
            contentType: savedArticle.contentType,
            data: savedArticle
        });
    } catch (error) {
        console.error('❌ خطأ في حفظ المحتوى:', error);
        res.status(500).json({ success: false, error: 'تعذر حفظ المحتوى' });
    }
});

// 2. مسار جلب آخر المحتويات (يدعم الفلترة الاختيارية عبر ?contentType=article أو ?contentType=crash_course)
app.get('/api/articles/latest', async (req, res) => {
    try {
        const filter = {};
        if (req.query.contentType) {
            filter.contentType = req.query.contentType;
        }
        const articles = await Article.find(filter).sort({ createdAt: -1 }).limit(50);
        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المحتوى' });
    }
});

// 3. مسار جلب مقال أو كراش كورس محدد بالـ ID
app.get('/api/articles/:id', async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود' });

        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المحتوى' });
    }
});

// ==========================================
// 🎴 مسارات جناح XERIV Decks
// ==========================================
const XERIV_DECKS_DB = path.join(__dirname, 'xeriv_decks.json');

const readXerivDecks = () => {
    try {
        if (!fs.existsSync(XERIV_DECKS_DB)) return [];
        return JSON.parse(fs.readFileSync(XERIV_DECKS_DB, 'utf8'));
    } catch {
        return [];
    }
};

// ==========================================
// 🎴 مسارات جناح XERIV Decks (MongoDB Storage - Port 5001)
// ==========================================
const deckSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        slug: { type: String, default: '' },
        excerpt: { type: String, default: '' },
        topic: { type: String, default: '' },
        triggerKeyword: { type: String, default: 'XERIV' },
        caption: { type: String, default: '' },
        slides: { type: Array, default: [] },
        images: { type: [String], default: [] },
        forgeCourseUrl: { type: String, default: null },
        pulseArticleUrl: { type: String, default: null },
        authorId: { type: String, default: 'autofactory' },
        authorName: { type: String, default: 'XERIV AutoFactory' },
        views: { type: Number, default: 0 }
    },
    { timestamps: true }
);

const Deck = mongoose.models.Deck || mongoose.model('Deck', deckSchema);

// 1. استقبال وحفظ Deck جديد في MongoDB
app.post('/api/decks', async (req, res) => {
    try {
        const {
            title,
            excerpt,
            topic,
            triggerKeyword,
            caption,
            slides,
            images,
            forgeCourseUrl,
            pulseArticleUrl,
            authorId,
            authorName
        } = req.body;

        if (!slides || !Array.isArray(slides) || slides.length === 0 || !images || images.length === 0) {
            return res.status(400).json({ success: false, error: 'بيانات الشرائح أو الصور ناقصة.' });
        }

        const newDeck = await Deck.create({
            title: title || topic || 'دليل بصري تفاعلي',
            excerpt: excerpt || '',
            topic: topic || title || '',
            triggerKeyword: triggerKeyword || 'XERIV',
            caption: caption || '',
            slides,
            images,
            forgeCourseUrl: forgeCourseUrl || null,
            pulseArticleUrl: pulseArticleUrl || null,
            authorId: authorId || 'autofactory',
            authorName: authorName || 'XERIV AutoFactory'
        });

        newDeck.slug = newDeck._id.toString();
        await newDeck.save();

        console.log(`🎴 [MongoDB] تم حفظ Deck جديد: "${newDeck.title}" | ID: ${newDeck._id}`);

        res.status(201).json({
            success: true,
            deck: newDeck,
            publicUrl: `http://localhost:5173/decks/${newDeck._id}`
        });
    } catch (error) {
        console.error('❌ خطأ في حفظ الـ Deck بقاعدة البيانات:', error.message);
        res.status(500).json({ success: false, error: 'تعذر حفظ الدليل البصري في قاعدة البيانات.' });
    }
});

// 2. جلب جميع الأدلة البصرية لصفحة /decks
app.get('/api/decks', async (req, res) => {
    try {
        const decks = await Deck.find().sort({ createdAt: -1 }).limit(100);
        res.json({ success: true, data: decks });
    } catch (error) {
        console.error('❌ خطأ في جلب قائمة الـ Decks:', error.message);
        res.status(500).json({ success: false, error: 'تعذر جلب الأدلة البصرية.' });
    }
});

// 3. جلب دليل بصري محدد عبر MongoDB _id أو slug
app.get('/api/decks/:id', async (req, res) => {
    try {
        const param = decodeURIComponent(req.params.id);
        let deck = null;

        if (mongoose.Types.ObjectId.isValid(param)) {
            deck = await Deck.findByIdAndUpdate(param, { $inc: { views: 1 } }, { new: true });
        }

        if (!deck) {
            deck = await Deck.findOneAndUpdate({ slug: param }, { $inc: { views: 1 } }, { new: true });
        }

        if (!deck) {
            return res.status(404).json({ success: false, error: 'هذا الدليل البصري غير موجود.' });
        }

        res.json({ success: true, data: deck });
    } catch (error) {
        console.error('❌ خطأ في جلب تفاصيل الـ Deck:', error.message);
        res.status(500).json({ success: false, error: 'حدث خطأ أثناء تحميل الدليل البصري.' });
    }
});


const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 XERIV Backend Server is running on port ${PORT}`);
});
```

---

## `xeriv-backend\routes\adminRoutes.js`

```javascript
const express = require('express');
const crypto = require('crypto');
const User = require('../models/User');
const Article = require('../models/Article');
const Deck = require('../models/Deck');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// حماية جميع مسارات الأدمن بطبقتي التحقق
router.use(protect, adminOnly);

// 1. إحصائيات النظام الشاملة
router.get('/stats', async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalAdmins = await User.countDocuments({ role: 'admin' });
        const totalArticles = await Article.countDocuments({ contentType: { $ne: 'deck' } });
        const deckModelCount = Deck ? await Deck.countDocuments().catch(() => 0) : 0;
        const articleDeckCount = await Article.countDocuments({ contentType: 'deck' });
        const totalDecks = deckModelCount + articleDeckCount;
        const usersWithLicenses = await User.find({ 'licenses.0': { $exists: true } });
        const totalLicenses = usersWithLicenses.reduce((acc, u) => acc + u.licenses.length, 0);

        res.json({
            success: true,
            stats: { totalUsers, totalAdmins, totalArticles, totalDecks, totalLicenses }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب الإحصائيات.' });
    }
});

// 2. جلب جميع المستخدمين
router.get('/users', async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json({ success: true, users });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب قائمة المستخدمين.' });
    }
});

// 3. تغيير صلاحية مستخدم (Client <-> Admin)
router.patch('/users/:id/role', async (req, res) => {
    try {
        const { role } = req.body;
        if (!['client', 'admin'].includes(role)) {
            return res.status(400).json({ success: false, error: 'صلاحية غير صالحة.' });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { returnDocument: 'after' }
        ).select('-password');

        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل تحديث الصلاحية.' });
    }
});

// 4. إصدار وتفعيل ترخيص B2B جديد لعميل
router.post('/users/:id/licenses', async (req, res) => {
    try {
        const { systemName } = req.body;
        if (!systemName) {
            return res.status(400).json({ success: false, error: 'اسم النظام مطلوب.' });
        }

        const randomBlock = crypto.randomBytes(3).toString('hex').toUpperCase();
        const licenseKey = `XRV-${Math.floor(1000 + Math.random() * 9000)}-${randomBlock}-2026`;

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, error: 'العميل غير موجود.' });

        user.licenses.push({ systemName, licenseKey, status: 'active' });
        user.exp += 500;
        await user.save();

        const userSafe = await User.findById(user._id).select('-password');
        res.json({ success: true, user: userSafe, licenseKey });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل إصدار الترخيص.' });
    }
});

// 5. حذف مقال أو كراش كورس من Pulse / Forge
router.delete('/articles/:id', async (req, res) => {
    try {
        await Article.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر حذف المحتوى.' });
    }
});

// 6. حذف كورس تطبيقي أو دليل بصري (Decks)
router.delete('/decks/:id', async (req, res) => {
    try {
        if (Deck) {
            const deletedDeck = await Deck.findByIdAndDelete(req.params.id);
            if (deletedDeck) return res.json({ success: true });
        }
        await Article.findOneAndDelete({ _id: req.params.id, contentType: 'deck' });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر حذف الكورس التطبيقي.' });
    }
});

module.exports = router;
```

---

## `xeriv-backend\routes\authRoutes.js`

```javascript
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.post('/register', async (req, res) => {
    try {
        const { fullName, email, password, companyName } = req.body;
        const normalizedEmail = String(email || '').trim().toLowerCase();

        if (!fullName || !normalizedEmail || !password) {
            return res.status(400).json({ success: false, error: 'يرجى ملء جميع الحقول المطلوبة.' });
        }

        const existingUser = await User.findOne({
            email: { $regex: new RegExp(`^${escapeRegex(normalizedEmail)}$`, 'i') }
        });
        if (existingUser) {
            return res.status(400).json({ success: false, error: 'هذا البريد الإلكتروني مسجل مسبقاً.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            fullName: String(fullName).trim(),
            email: normalizedEmail,
            password: hashedPassword,
            companyName: companyName || '',
            role: 'client',
            isActive: true,
            exp: 100
        });

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        const userSafe = await User.findById(user._id).select('-password');
        res.status(201).json({ success: true, token, user: userSafe });
    } catch (error) {
        console.error('❌ Register Error:', error.message);
        res.status(500).json({ success: false, error: 'حدث خطأ أثناء إنشاء الحساب.' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const normalizedEmail = String(email || '').trim().toLowerCase();

        if (!normalizedEmail || !password) {
            return res.status(400).json({ success: false, error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' });
        }

        const user = await User.findOne({
            email: { $regex: new RegExp(`^${escapeRegex(normalizedEmail)}$`, 'i') }
        });
        if (!user || !user.password) {
            return res.status(401).json({ success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
        }

        if (user.isActive === false) {
            return res.status(403).json({ success: false, error: 'تم تعليق هذا الحساب من قبل الإدارة.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        const userSafe = await User.findById(user._id).select('-password').populate('savedArticles');
        res.json({ success: true, token, user: userSafe });
    } catch (error) {
        console.error('❌ Login Error:', error.message);
        res.status(500).json({ success: false, error: 'حدث خطأ أثناء تسجيل الدخول.' });
    }
});

router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password').populate('savedArticles');
        if (!user || user.isActive === false) {
            return res.status(403).json({ success: false, error: 'الحساب غير متاح أو تم تعليقه.' });
        }
        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب بيانات الحساب.' });
    }
});

module.exports = router;
```

---

## `xeriv-backend\routes\contentRoutes.js`

```javascript
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Article = require('../models/Article');
const System = require('../models/System');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { protect, adminOrSuper } = require('../middleware/authMiddleware');
const Deck = require('../models/Deck');
const { enrichDeckSlides } = require('../services/deckEnricherService');


const router = express.Router();

const calculateReadingTime = (sections = []) => {
    const words = sections.reduce((acc, s) => {
        const text = `${s.heading || ''} ${s.body || ''} ${s.codeSnippet || ''}`;
        return acc + text.trim().split(/\s+/).length;
    }, 0);
    return Math.max(2, Math.ceil(words / 180));
};

const getUserDisplayName = (userDoc) => {
    if (!userDoc) return '';
    if (userDoc.fullName && String(userDoc.fullName).trim()) return String(userDoc.fullName).trim();
    if (userDoc.name && String(userDoc.name).trim()) return String(userDoc.name).trim();
    if (userDoc.username && String(userDoc.username).trim()) return String(userDoc.username).trim();
    if (userDoc.firstName) {
        return `${userDoc.firstName} ${userDoc.lastName || ''}`.trim();
    }
    if (userDoc.email) {
        return String(userDoc.email).split('@')[0];
    }
    return 'XERIV Engineer';
};

const resolveAuthorAttribution = async ({ authorId, authorEmail, fallbackAuthorName }) => {
    const cleanId = authorId ? String(authorId).trim() : '';

    if (cleanId && cleanId !== 'autofactory') {
        if (mongoose.Types.ObjectId.isValid(cleanId)) {
            const targetUser = await User.findById(cleanId);
            if (targetUser) {
                return { author: targetUser._id, authorName: getUserDisplayName(targetUser) };
            }
        }
        const userByName = await User.findOne({
            $or: [{ fullName: cleanId }, { name: cleanId }, { username: cleanId }]
        });
        if (userByName) {
            return { author: userByName._id, authorName: getUserDisplayName(userByName) };
        }
        throw new Error('تعذر العثور على حساب المؤلف المختار في قاعدة البيانات.');
    }

    if (authorEmail) {
        const targetUser = await User.findOne({ email: String(authorEmail).toLowerCase().trim() });
        if (targetUser) {
            return { author: targetUser._id, authorName: getUserDisplayName(targetUser) };
        }
    }

    return {
        author: null,
        authorName: fallbackAuthorName || 'غربي محمد الشريف'
    };
};

// ==========================================
// 📰 مسارات المحتوى (Articles Pulse & Crash Courses Forge)
// ==========================================

router.get('/articles/authors', async (req, res) => {
    try {
        const users = await User.find({ isActive: { $ne: false } })
            .select('_id fullName name username firstName lastName email role')
            .sort({ role: -1, createdAt: 1 });

        const formattedUsers = users.map((u) => ({
            _id: u._id,
            fullName: getUserDisplayName(u),
            email: u.email,
            role: u.role
        }));

        res.json({ success: true, data: formattedUsers });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب قائمة الحسابات.' });
    }
});

router.post('/articles', async (req, res) => {
    try {
        const {
            articleTitle,
            articleExcerpt,
            category,
            tags,
            status,
            sections,
            contentType,
            studioType,
            courseBlueprint,
            authorId,
            authorEmail,
            authorName: customAuthorName
        } = req.body;

        if (!articleTitle) {
            return res.status(400).json({ success: false, error: 'العنوان مطلوب.' });
        }

        let callerUser = null;
        let actorRole = 'automation';

        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            try {
                const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
                if (decoded.role !== 'admin' && decoded.role !== 'superadmin') {
                    return res.status(403).json({ success: false, error: 'غير مصرح لك بنشر المحتوى.' });
                }
                callerUser = await User.findById(decoded.id);
                actorRole = decoded.role;
            } catch {
                return res.status(401).json({ success: false, error: 'توكن غير صالح.' });
            }
        }

        let resolved = { author: null, authorName: 'XERIV AutoFactory' };
        let assignedBy = 'XERIV AutoFactory';

        if (callerUser) {
            assignedBy = getUserDisplayName(callerUser);
            if (actorRole === 'superadmin' && (authorId || authorEmail)) {
                resolved = await resolveAuthorAttribution({
                    authorId,
                    authorEmail,
                    fallbackAuthorName: customAuthorName || 'XERIV AutoFactory'
                });
            } else {
                resolved = { author: callerUser._id, authorName: assignedBy };
            }
        } else {
            resolved = await resolveAuthorAttribution({
                authorId,
                authorEmail,
                fallbackAuthorName: customAuthorName || 'XERIV AutoFactory'
            });
        }

        const isCrashCourse =
            contentType === 'crash_course' ||
            studioType === 'business_saas' ||
            studioType === 'roadmap_steps' ||
            Boolean(courseBlueprint);

        const resolvedContentType = isCrashCourse ? 'crash_course' : 'article';
        const resolvedStudioType = studioType || (isCrashCourse ? 'business_saas' : 'template_binary');

        const cleanTags = Array.isArray(tags)
            ? tags
            : String(tags || '').split(',').map(t => t.trim()).filter(Boolean);

        const parsedSections = Array.isArray(sections) && sections.length > 0 ? sections : [];

        const newArticle = await Article.create({
            articleTitle,
            articleExcerpt: articleExcerpt || (
                isCrashCourse
                    ? 'كراش كورس تطبيقي متكامل من أكاديمية XERIV Forge'
                    : 'تحليل تقني معمق من مرصد XERIV Pulse'
            ),
            category: category || (isCrashCourse ? 'خرائط التنفيذ التقنية' : 'هندسة النظم التقنية'),
            tags: cleanTags,
            status: status === 'draft' ? 'draft' : 'published',
            readingTime: calculateReadingTime(parsedSections),
            sections: parsedSections,
            contentType: resolvedContentType,
            studioType: resolvedStudioType,
            courseBlueprint: courseBlueprint || null,
            author: resolved.author,
            authorId: authorId || 'autofactory',
            authorName: resolved.authorName,
            assignedBy
        });

        await AuditLog.create({
            actorName: assignedBy,
            actorRole,
            action: `نشر ${isCrashCourse ? 'كراش كورس' : 'مقال'} مسند إلى (${resolved.authorName})`,
            target: newArticle.articleTitle
        });

        console.log(`📥 تم حفظ [${resolvedContentType}] بنجاح: "${newArticle.articleTitle}" | ID: ${newArticle._id}`);

        res.status(201).json({
            success: true,
            articleId: newArticle._id,
            contentType: newArticle.contentType,
            data: newArticle
        });
    } catch (error) {
        console.error('❌ خطأ في حفظ المحتوى:', error);
        res.status(500).json({ success: false, error: 'تعذر حفظ المحتوى.' });
    }
});

router.get('/articles/latest', async (req, res) => {
    try {
        const filter = { status: { $ne: 'draft' } };

        if (req.query.contentType === 'crash_course') {
            filter.$or = [
                { contentType: 'crash_course' },
                { studioType: { $in: ['business_saas', 'roadmap_steps'] } }
            ];
        } else if (req.query.contentType === 'deck') {
            filter.contentType = 'deck';
        } else if (req.query.contentType === 'article') {
            filter.contentType = { $nin: ['crash_course', 'deck'] };
            filter.studioType = { $nin: ['business_saas', 'roadmap_steps'] };
        } else {
            filter.contentType = { $ne: 'deck' };
        }

        const articles = await Article.find(filter)
            .sort({ isFeatured: -1, createdAt: -1 })
            .limit(50);

        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المحتوى.' });
    }
});

router.get('/articles/my', protect, adminOrSuper, async (req, res) => {
    try {
        const articles = await Article.find({
            author: req.user.id,
            contentType: { $ne: 'deck' }
        }).sort({ updatedAt: -1 });
        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب محتواك.' });
    }
});

router.get('/articles/:id', async (req, res) => {
    try {
        const param = String(req.params.id || '').trim();
        const query = mongoose.Types.ObjectId.isValid(param)
            ? { $or: [{ _id: param }, { slug: param }] }
            : { slug: param };

        const article = await Article.findOne(query);
        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });
        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المحتوى.' });
    }
});

router.put('/articles/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });

        const isOwner = article.author && article.author.toString() === req.user.id;
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية تعديل محتوى لا يخصك.' });
        }

        const {
            articleTitle,
            articleExcerpt,
            category,
            tags,
            status,
            sections,
            contentType,
            studioType,
            courseBlueprint,
            authorId
        } = req.body;

        const cleanTags = Array.isArray(tags)
            ? tags
            : String(tags || '').split(',').map(t => t.trim()).filter(Boolean);

        article.articleTitle = articleTitle || article.articleTitle;
        article.articleExcerpt = articleExcerpt || article.articleExcerpt;
        article.category = category || article.category;
        article.tags = cleanTags;
        if (status) article.status = status;
        if (contentType) article.contentType = contentType;
        if (studioType) article.studioType = studioType;
        if (courseBlueprint !== undefined) article.courseBlueprint = courseBlueprint;

        if (Array.isArray(sections)) {
            article.sections = sections;
            article.readingTime = calculateReadingTime(sections);
        }

        if (req.user.role === 'superadmin' && authorId !== undefined) {
            const resolved = await resolveAuthorAttribution({
                authorId,
                fallbackAuthorName: 'XERIV AutoFactory'
            });
            article.author = resolved.author;
            article.authorId = authorId || 'autofactory';
            article.authorName = resolved.authorName;
        }

        article.updatedAt = Date.now();
        await article.save();

        const actor = await User.findById(req.user.id);
        await AuditLog.create({
            actorName: actor?.fullName || 'Admin',
            actorRole: req.user.role,
            action: `تعديل محتوى (المؤلف: ${article.authorName})`,
            target: article.articleTitle
        });

        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر تحديث المحتوى.' });
    }
});

router.delete('/articles/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });

        const isOwner = article.author && article.author.toString() === req.user.id;
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية حذف محتوى لم تقم بنشره.' });
        }

        const title = article.articleTitle;
        await article.deleteOne();

        const actor = await User.findById(req.user.id);
        await AuditLog.create({
            actorName: actor?.fullName || 'Admin',
            actorRole: req.user.role,
            action: 'حذف محتوى',
            target: title
        });

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر حذف المحتوى.' });
    }
});

// ==========================================
// 💻 مسارات الأنظمة والبرمجيات (Systems)
// ==========================================

router.get('/systems', async (req, res) => {
    try {
        const systems = await System.find().sort({ createdAt: -1 });
        res.json({ success: true, data: systems });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب الأنظمة.' });
    }
});

router.get('/systems/my', protect, adminOrSuper, async (req, res) => {
    try {
        const systems = await System.find({ author: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, data: systems });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب أنظمتك.' });
    }
});

router.post('/systems', protect, adminOrSuper, async (req, res) => {
    try {
        const { title, category, desc, results, tech, iconType } = req.body;
        if (!title || !category || !desc || !results) {
            return res.status(400).json({ success: false, error: 'يرجى ملء جميع حقول النظام.' });
        }

        const authorUser = await User.findById(req.user.id);
        const newSystem = await System.create({
            title,
            category,
            desc,
            results,
            tech: Array.isArray(tech) ? tech : String(tech || '').split(',').map(t => t.trim()).filter(Boolean),
            iconType: iconType || 'erp',
            author: req.user.id,
            authorName: authorUser ? authorUser.fullName : 'XERIV Engineer'
        });

        await AuditLog.create({
            actorName: authorUser?.fullName || 'Admin',
            actorRole: req.user.role,
            action: 'إطلاق نظام برمجي',
            target: newSystem.title
        });

        res.status(201).json({ success: true, data: newSystem });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر إضافة النظام.' });
    }
});

router.put('/systems/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const system = await System.findById(req.params.id);
        if (!system) return res.status(404).json({ success: false, error: 'النظام غير موجود.' });

        const isOwner = system.author && system.author.toString() === req.user.id;
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية تعديل هذا البرنامج.' });
        }

        const { title, category, desc, results, tech, iconType } = req.body;
        system.title = title || system.title;
        system.category = category || system.category;
        system.desc = desc || system.desc;
        system.results = results || system.results;
        if (iconType) system.iconType = iconType;
        if (tech !== undefined) {
            system.tech = Array.isArray(tech) ? tech : String(tech).split(',').map(t => t.trim()).filter(Boolean);
        }

        await system.save();

        const actor = await User.findById(req.user.id);
        await AuditLog.create({
            actorName: actor?.fullName || 'Admin',
            actorRole: req.user.role,
            action: 'تحديث نظام برمجي',
            target: system.title
        });

        res.json({ success: true, data: system });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر تحديث النظام.' });
    }
});

router.delete('/systems/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const system = await System.findById(req.params.id);
        if (!system) return res.status(404).json({ success: false, error: 'النظام غير موجود.' });

        const isOwner = system.author && system.author.toString() === req.user.id;
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية حذف برنامج لم تقم بنشره.' });
        }

        const sysTitle = system.title;
        await system.deleteOne();

        const actor = await User.findById(req.user.id);
        await AuditLog.create({
            actorName: actor?.fullName || 'Admin',
            actorRole: req.user.role,
            action: 'حذف نظام برمجي',
            target: sysTitle
        });

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر حذف النظام.' });
    }
});

// ==========================================
// 🎓 مسارات الكورسات التطبيقية والأدلة البصرية (XERIV Mastery Courses & Decks)
// ==========================================

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildDeckSlug = (rawSlug, title) => {
    const base = String(rawSlug || title || 'xeriv-course')
        .trim()
        .toLowerCase()
        .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '');

    if (rawSlug && String(rawSlug).trim() && base) return base;
    const suffix = Math.floor(10000 + Math.random() * 90000);
    return `${base || 'course'}-${suffix}`;
};

const mapModuleToSlideDeepDive = (mod, fallbackSubtitle = '') => {
    if (!mod) return null;
    const steps = Array.isArray(mod.stepByStepExecution)
        ? mod.stepByStepExecution.map((st) =>
              typeof st === 'string'
                  ? st
                  : `${st.title ? `${st.title}: ` : ''}${st.instruction || ''}`
          )
        : [];

    return {
        deepExplanation:
            mod.zeroToHeroConcept?.simpleExplanation || mod.goal || mod.deliverableSummary || '',
        realWorldScenario:
            mod.zeroToHeroConcept?.realWorldAnalogy || fallbackSubtitle || '',
        actionableSteps: steps,
        blueprintTitle:
            mod.practicalAsset?.filename || mod.practicalAsset?.title || mod.title || '',
        blueprintCode: mod.practicalAsset?.content || '',
        proPitfall: mod.masteryPitfall?.commonMistake
            ? `${mod.masteryPitfall.commonMistake} — الحل: ${mod.masteryPitfall.proSolution || ''}`
            : ''
    };
};

const formatDeckResponse = (doc) => {
    if (!doc) return null;
    const obj = doc.toObject ? doc.toObject() : doc;
    const resolvedCourse =
        obj.course || (obj.blueprint?.version === '2.0-course' ? obj.blueprint : null);
    const modules = Array.isArray(resolvedCourse?.modules) ? resolvedCourse.modules : [];
    const safeImages = Array.isArray(obj.images) ? obj.images.filter(Boolean) : [];
    const resolvedCoverImage =
        obj.coverImage ||
        resolvedCourse?.hero?.coverImage ||
        safeImages[0] ||
        '';

    return {
        ...obj,
        _id: obj._id,
        id: obj._id,
        contentType: 'deck',
        title: obj.articleTitle || obj.title || resolvedCourse?.hero?.title || obj.topic || 'كورس تطبيقي',
        articleTitle:
            obj.articleTitle || obj.title || resolvedCourse?.hero?.title || obj.topic || 'كورس تطبيقي',
        excerpt:
            obj.articleExcerpt ||
            obj.excerpt ||
            resolvedCourse?.hero?.subtitle ||
            obj.caption ||
            '',
        articleExcerpt:
            obj.articleExcerpt ||
            obj.excerpt ||
            resolvedCourse?.hero?.subtitle ||
            obj.caption ||
            '',
        triggerKeyword:
            obj.triggerKeyword ||
            resolvedCourse?.hero?.keyword ||
            resolvedCourse?.keyword ||
            'XERIV',
        coverImage: resolvedCoverImage,
        course: resolvedCourse,
        courseMode:
            obj.courseMode || resolvedCourse?.courseMode || obj.archetype || 'build_track',
        strategyType: obj.strategyType || resolvedCourse?.strategyType || 'custom',
        targetOutcome: obj.targetOutcome || resolvedCourse?.hero?.targetOutcome || '',
        modulesCount: obj.modulesCount || modules.length,
        images: safeImages,
        slides: Array.isArray(obj.slides) ? obj.slides : [],
        publishedAt: obj.publishedAt || obj.createdAt
    };
};

const findDeckDocument = async (rawIdOrSlug) => {
    let rawParam = String(rawIdOrSlug || '').trim();
    try {
        rawParam = decodeURIComponent(rawParam);
    } catch (_) {}

    const orConditions = [
        { slug: rawParam },
        { slug: { $regex: new RegExp(`^${escapeRegex(rawParam)}$`, 'i') } }
    ];

    if (mongoose.Types.ObjectId.isValid(rawParam)) {
        orConditions.unshift({ _id: rawParam });
    }

    const tailMatch = rawParam.match(/([a-z0-9-]+-\d+)$/i) || rawParam.match(/(-\d+)$/);
    if (tailMatch && tailMatch[1]) {
        orConditions.push({
            slug: { $regex: new RegExp(`${escapeRegex(tailMatch[1])}$`, 'i') }
        });
    }

    const baseSlug = rawParam.replace(/-\d+$/, '');
    if (baseSlug) {
        orConditions.push({
            slug: { $regex: new RegExp(`^${escapeRegex(baseSlug)}(-\\d+)?$`, 'i') }
        });

        const titlePattern = baseSlug
            .split('-')
            .filter(Boolean)
            .map(escapeRegex)
            .join('\\s+');

        if (titlePattern) {
            const titleRegex = new RegExp(titlePattern, 'i');
            orConditions.push(
                { articleTitle: titleRegex },
                { title: titleRegex },
                { topic: titleRegex }
            );
        }
    }

    if (Deck) {
        try {
            const fromDeck = await Deck.findOne({ $or: orConditions }).sort({ createdAt: -1 }).lean();
            if (fromDeck) return { doc: fromDeck, model: Deck, rawParam };
        } catch (_) {}
    }

    const fromArticle = await Article.findOne({ contentType: 'deck', $or: orConditions })
        .sort({ createdAt: -1 })
        .lean();

    if (fromArticle) return { doc: fromArticle, model: Article, rawParam };

    return { doc: null, model: null, rawParam };
};

// 1. جلب جميع الكورسات والأدلة التطبيقية المنشورة
router.get('/decks', async (req, res) => {
    try {
        let fromDecks = [];
        if (Deck) {
            try {
                fromDecks = await Deck.find({ status: { $ne: 'draft' } })
                    .sort({ isFeatured: -1, createdAt: -1 })
                    .limit(50)
                    .lean();
            } catch (_) {
                fromDecks = [];
            }
        }

        const fromArticles = await Article.find({
            contentType: 'deck',
            status: { $ne: 'draft' }
        })
            .sort({ isFeatured: -1, createdAt: -1 })
            .limit(50)
            .lean();

        const mergedMap = new Map();
        [...fromDecks, ...fromArticles].forEach((item) => {
            mergedMap.set(String(item._id), formatDeckResponse(item));
        });

        res.json({
            success: true,
            data: Array.from(mergedMap.values())
        });
    } catch (error) {
        console.error('❌ خطأ في جلب الكورسات والأدلة التطبيقية:', error);
        res.status(500).json({ success: false, error: 'تعذر جلب الكورسات التطبيقية.' });
    }
});

// 2. جلب الكورسات التطبيقية الخاصة بالمؤلف الحالي (للوحة الأدمن والاستوديو)
router.get('/decks/my', protect, adminOrSuper, async (req, res) => {
    try {
        let fromDecks = [];
        if (Deck) {
            try {
                fromDecks = await Deck.find({ author: req.user.id })
                    .sort({ updatedAt: -1, createdAt: -1 })
                    .lean();
            } catch (_) {
                fromDecks = [];
            }
        }

        const fromArticles = await Article.find({
            author: req.user.id,
            contentType: 'deck'
        })
            .sort({ updatedAt: -1, createdAt: -1 })
            .lean();

        const mergedMap = new Map();
        [...fromDecks, ...fromArticles].forEach((item) => {
            mergedMap.set(String(item._id), formatDeckResponse(item));
        });

        res.json({
            success: true,
            data: Array.from(mergedMap.values())
        });
    } catch (error) {
        console.error('❌ خطأ في جلب كورساتك التطبيقية:', error);
        res.status(500).json({ success: false, error: 'تعذر جلب كورساتك التطبيقية.' });
    }
});

// 3. استقبال ونشر كورس تطبيقي متكامل (من الاستوديو أو جسر AutoFactory)
router.post('/decks', async (req, res) => {
    try {
        const {
            title,
            articleTitle,
            sourceTitle,
            slug,
            excerpt,
            articleExcerpt,
            topic,
            keyword,
            triggerKeyword,
            caption,
            category,
            tags,
            slides,
            images,
            coverImage,
            course,
            courseMode,
            strategyType,
            blueprint,
            archetype,
            isEnriched,
            enrichedProvider,
            forgeCourseUrl,
            pulseArticleUrl,
            campaignDraft,
            status,
            authorId,
            authorEmail,
            author,
            authorName: customAuthorName
        } = req.body;

        const resolvedCourse =
            course || (blueprint?.version === '2.0-course' || Array.isArray(blueprint?.modules) ? blueprint : null);

        const resolvedTitle =
            title ||
            articleTitle ||
            resolvedCourse?.hero?.title ||
            blueprint?.hero?.title ||
            sourceTitle ||
            topic;

        if (!resolvedTitle) {
            return res.status(400).json({ success: false, error: 'عنوان الكورس أو الدليل مطلوب.' });
        }

        const safeImages = Array.isArray(images) ? images.filter(Boolean) : [];
        const resolvedCoverImage =
            (coverImage ? String(coverImage).trim() : '') ||
            resolvedCourse?.hero?.coverImage ||
            safeImages[0] ||
            '';

        if (resolvedCourse && resolvedCourse.hero && !resolvedCourse.hero.coverImage && resolvedCoverImage) {
            resolvedCourse.hero.coverImage = resolvedCoverImage;
        }

        let safeSlides = Array.isArray(slides) ? slides : [];
        const courseModules = Array.isArray(resolvedCourse?.modules) ? resolvedCourse.modules : [];

        if (courseModules.length > 0) {
            if (safeSlides.length === 0) {
                safeSlides = courseModules.map((mod, idx) => ({
                    slideNumber: mod.sourceSlideNumber || idx + 1,
                    title: mod.title,
                    text: mod.goal || mod.deliverableSummary || '',
                    deepDive: mapModuleToSlideDeepDive(mod, resolvedCourse?.hero?.subtitle || '')
                }));
            } else {
                safeSlides = safeSlides.map((slide, idx) => {
                    const matchedModule =
                        courseModules.find((m) => Number(m.sourceSlideNumber) === Number(slide.slideNumber)) ||
                        courseModules[idx] ||
                        null;

                    if (matchedModule && !slide.deepDive) {
                        return {
                            ...slide,
                            deepDive: mapModuleToSlideDeepDive(matchedModule, resolvedCourse?.hero?.subtitle || '')
                        };
                    }
                    return slide;
                });
            }
        } else if (safeSlides.length === 0 && blueprint && Array.isArray(blueprint.phases)) {
            const arsenal = Array.isArray(blueprint.copyPasteArsenal) ? blueprint.copyPasteArsenal : [];
            safeSlides = blueprint.phases.map((phase, idx) => {
                const tasks = Array.isArray(phase.tasks) ? phase.tasks : [];
                const steps = tasks.map((t) => (typeof t === 'string' ? t : t.title || '')).filter(Boolean);
                const art = arsenal[idx] || null;
                return {
                    title: phase.timeframe ? `${phase.timeframe} — ${phase.title}` : (phase.title || `المرحلة ${idx + 1}`),
                    text: phase.subtitle || phase.summary || phase.description || '',
                    deepDive: {
                        deepExplanation: phase.description || phase.summary || phase.title || '',
                        realWorldScenario: blueprint.hero?.subtitle || '',
                        actionableSteps: steps,
                        blueprintTitle: art?.title || '',
                        blueprintCode: art?.code || art?.prompt || art?.template || art?.content || '',
                        proPitfall: phase.pitfall || ''
                    }
                };
            });
        }

        if (safeImages.length === 0 && safeSlides.length === 0 && !resolvedCourse && !blueprint && !resolvedCoverImage) {
            return res.status(400).json({
                success: false,
                error: 'بيانات الكورس ناقصة: يجب توفير وحدات الكورس (course) أو الشرائح (slides).'
            });
        }

        const resolvedSlug = buildDeckSlug(slug, resolvedTitle);
        const resolvedKeyword =
            triggerKeyword ||
            keyword ||
            resolvedCourse?.hero?.keyword ||
            resolvedCourse?.keyword ||
            blueprint?.hero?.keyword ||
            'XERIV';

        const resolvedCourseMode =
            courseMode ||
            resolvedCourse?.courseMode ||
            archetype ||
            blueprint?.archetype ||
            'build_track';

        const resolvedStrategyType =
            strategyType || resolvedCourse?.strategyType || 'custom';

        const resolvedTargetOutcome =
            resolvedCourse?.hero?.targetOutcome || '';

        const incomingAuthorName =
            customAuthorName ||
            (typeof author === 'string' ? author : author?.name) ||
            'غربي محمد الشريف';

        let callerUser = null;
        let actorRole = 'automation';

        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            try {
                const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
                if (decoded.role !== 'admin' && decoded.role !== 'superadmin') {
                    return res.status(403).json({ success: false, error: 'غير مصرح لك بنشر الكورسات.' });
                }
                callerUser = await User.findById(decoded.id);
                actorRole = decoded.role;
            } catch {
                return res.status(401).json({ success: false, error: 'توكن غير صالح.' });
            }
        }

        let resolved = { author: null, authorName: incomingAuthorName };
        let assignedBy = incomingAuthorName;

        if (callerUser) {
            assignedBy = getUserDisplayName(callerUser);
            if (actorRole === 'superadmin' && (authorId || authorEmail)) {
                resolved = await resolveAuthorAttribution({
                    authorId,
                    authorEmail,
                    fallbackAuthorName: incomingAuthorName
                });
            } else {
                resolved = { author: callerUser._id, authorName: assignedBy };
            }
        } else {
            resolved = await resolveAuthorAttribution({
                authorId,
                authorEmail,
                fallbackAuthorName: incomingAuthorName
            });
        }

        const cleanTags = Array.isArray(tags)
            ? tags
            : String(tags || '').split(',').map((t) => t.trim()).filter(Boolean);

        const slidesAlreadyEnriched =
            Boolean(isEnriched) ||
            courseModules.length > 0 ||
            (safeSlides.length > 0 &&
                safeSlides.every(
                    (s) =>
                        s?.deepDive &&
                        typeof s.deepDive.deepExplanation === 'string' &&
                        s.deepDive.deepExplanation.length > 5
                ));

        const resolvedExcerpt =
            excerpt ||
            articleExcerpt ||
            resolvedCourse?.hero?.subtitle ||
            blueprint?.hero?.subtitle ||
            caption ||
            topic ||
            'كورس تطبيقي متدرج من الصفر حتى الاحتراف على منصة XERIV';

        const payload = {
            title: resolvedTitle,
            articleTitle: resolvedTitle,
            slug: resolvedSlug,
            excerpt: resolvedExcerpt,
            articleExcerpt: resolvedExcerpt,
            category: category || 'كورسات وأدلة XERIV التطبيقية',
            tags: cleanTags,
            status: status === 'draft' ? 'draft' : 'published',
            contentType: 'deck',
            studioType: 'visual_deck',
            topic: topic || sourceTitle || resolvedKeyword || resolvedTitle,
            triggerKeyword: resolvedKeyword,
            caption: caption || '',
            slides: safeSlides,
            images: safeImages,
            coverImage: resolvedCoverImage,

            course: resolvedCourse,
            courseMode: resolvedCourseMode,
            strategyType: resolvedStrategyType,
            targetOutcome: resolvedTargetOutcome,
            modulesCount: courseModules.length,

            blueprint: blueprint || resolvedCourse || null,
            archetype: resolvedCourseMode,

            isEnriched: slidesAlreadyEnriched,
            enrichedProvider: slidesAlreadyEnriched
                ? enrichedProvider || (courseModules.length > 0 ? 'xeriv-course-compiler-v2' : 'autofactory-blueprint')
                : '',
            enrichedAt: slidesAlreadyEnriched ? new Date() : null,
            forgeCourseUrl: forgeCourseUrl || null,
            pulseArticleUrl: pulseArticleUrl || null,
            campaignDraft: campaignDraft || null,
            author: resolved.author,
            authorId: authorId || 'autofactory',
            authorName: resolved.authorName,
            assignedBy
        };

        let deckDoc = null;
        if (Deck) {
            try {
                deckDoc = await Deck.create(payload);
            } catch (deckErr) {
                console.warn('⚠️ تعذر الحفظ في Deck، جاري الحفظ في Article:', deckErr.message);
            }
        }
        if (!deckDoc) {
            deckDoc = await Article.create(payload);
        }

        try {
            await AuditLog.create({
                actorName: assignedBy,
                actorRole,
                action: `نشر كورس تطبيقي (${resolvedCourseMode}) مسند إلى (${resolved.authorName})`,
                target: resolvedTitle
            });
        } catch (auditErr) {
            console.warn('⚠️ تعذر تسجيل AuditLog:', auditErr.message);
        }

        const formattedDeck = formatDeckResponse(deckDoc);
        console.log(
            `🎓 تم حفظ [XERIV Course] بنجاح في MongoDB: "${resolvedTitle}" | الوحدات: ${courseModules.length} | ID: ${deckDoc._id}`
        );

        res.status(201).json({
            success: true,
            articleId: deckDoc._id,
            deckId: deckDoc._id,
            slug: resolvedSlug,
            deck: formattedDeck,
            data: formattedDeck,
            deckUrl: `http://localhost:5173/decks/${deckDoc._id}`,
            publicUrl: `http://localhost:5173/decks/${deckDoc._id}`
        });
    } catch (error) {
        console.error('❌ خطأ في حفظ الكورس التطبيقي:', error);
        res.status(500).json({ success: false, error: error.message || 'تعذر حفظ الكورس التطبيقي.' });
    }
});

// 4. جلب كورس أو دليل بصري واحد (يجب أن يأتي بعد /decks/my)
router.get('/decks/:id', async (req, res) => {
    try {
        const { doc, rawParam } = await findDeckDocument(req.params.id);

        if (!doc) {
            console.warn(`⚠️ [404 Course/Deck Not Found] Param: "${rawParam}"`);
            return res.status(404).json({
                success: false,
                error: `الكورس أو الدليل غير موجود: ${rawParam}`
            });
        }

        res.json({ success: true, data: formatDeckResponse(doc) });
    } catch (error) {
        console.error('❌ خطأ في جلب تفاصيل الكورس:', error);
        res.status(500).json({ success: false, error: 'تعذر جلب تفاصيل الكورس.' });
    }
});

// 5. تعديل كورس تطبيقي أو دليل بصري بالكامل (من الاستوديو أو لوحة السوبر أدمن)
router.put('/decks/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const { doc, model, rawParam } = await findDeckDocument(req.params.id);
        if (!doc || !model) {
            return res.status(404).json({ success: false, error: `الكورس أو الدليل غير موجود: ${rawParam}` });
        }

        const isOwner = doc.author && String(doc.author) === String(req.user.id);
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية تعديل كورس لا يخصك.' });
        }

        const {
            title,
            articleTitle,
            excerpt,
            articleExcerpt,
            category,
            tags,
            status,
            topic,
            keyword,
            triggerKeyword,
            caption,
            slides,
            images,
            coverImage,
            course,
            courseMode,
            strategyType,
            targetOutcome,
            blueprint,
            forgeCourseUrl,
            pulseArticleUrl,
            campaignDraft,
            authorId,
            authorEmail,
            authorName: customAuthorName
        } = req.body;

        const resolvedCourse =
            course !== undefined
                ? course
                : blueprint !== undefined && (blueprint?.version === '2.0-course' || Array.isArray(blueprint?.modules))
                ? blueprint
                : doc.course || (doc.blueprint?.version === '2.0-course' ? doc.blueprint : null);

        const courseModules = Array.isArray(resolvedCourse?.modules) ? resolvedCourse.modules : [];

        const resolvedTitle =
            title ||
            articleTitle ||
            resolvedCourse?.hero?.title ||
            doc.articleTitle ||
            doc.title;

        const resolvedExcerpt =
            excerpt !== undefined
                ? excerpt
                : articleExcerpt !== undefined
                ? articleExcerpt
                : resolvedCourse?.hero?.subtitle || doc.articleExcerpt || doc.excerpt || '';

        const resolvedKeyword =
            triggerKeyword ||
            keyword ||
            resolvedCourse?.hero?.keyword ||
            doc.triggerKeyword ||
            'XERIV';

        const resolvedCourseMode =
            courseMode || resolvedCourse?.courseMode || doc.courseMode || 'build_track';

        const resolvedStrategyType =
            strategyType || resolvedCourse?.strategyType || doc.strategyType || 'custom';

        const resolvedTargetOutcome =
            targetOutcome !== undefined
                ? targetOutcome
                : resolvedCourse?.hero?.targetOutcome || doc.targetOutcome || '';

        const safeImages = Array.isArray(images)
            ? images.filter(Boolean)
            : Array.isArray(doc.images)
            ? doc.images.filter(Boolean)
            : [];

        const resolvedCoverImage =
            coverImage !== undefined
                ? String(coverImage || '').trim()
                : resolvedCourse?.hero?.coverImage ||
                  doc.coverImage ||
                  safeImages[0] ||
                  '';

        if (resolvedCourse && resolvedCourse.hero && !resolvedCourse.hero.coverImage && resolvedCoverImage) {
            resolvedCourse.hero.coverImage = resolvedCoverImage;
        }

        let safeSlides = Array.isArray(slides) ? slides : Array.isArray(doc.slides) ? doc.slides : [];
        if (courseModules.length > 0) {
            if (Array.isArray(slides) && slides.length > 0) {
                safeSlides = slides.map((slide, idx) => {
                    const matchedModule =
                        courseModules.find((m) => Number(m.sourceSlideNumber) === Number(slide.slideNumber)) ||
                        courseModules[idx] ||
                        null;
                    if (matchedModule) {
                        return {
                            ...slide,
                            title: slide.title || matchedModule.title,
                            text: slide.text || matchedModule.goal || matchedModule.deliverableSummary || '',
                            deepDive: slide.deepDive || mapModuleToSlideDeepDive(matchedModule, resolvedExcerpt)
                        };
                    }
                    return slide;
                });
            } else {
                safeSlides = courseModules.map((mod, idx) => ({
                    slideNumber: mod.sourceSlideNumber || idx + 1,
                    title: mod.title,
                    text: mod.goal || mod.deliverableSummary || '',
                    deepDive: mapModuleToSlideDeepDive(mod, resolvedExcerpt)
                }));
            }
        }

        const cleanTags =
            tags !== undefined
                ? Array.isArray(tags)
                    ? tags
                    : String(tags || '').split(',').map((t) => t.trim()).filter(Boolean)
                : doc.tags || [];

        const updatePayload = {
            title: resolvedTitle,
            articleTitle: resolvedTitle,
            excerpt: resolvedExcerpt,
            articleExcerpt: resolvedExcerpt,
            category: category || doc.category || 'كورسات وأدلة XERIV التطبيقية',
            tags: cleanTags,
            status: status || doc.status || 'published',
            topic: topic || resolvedTitle,
            triggerKeyword: resolvedKeyword,
            caption: caption !== undefined ? caption : doc.caption || '',
            slides: safeSlides,
            images: safeImages,
            coverImage: resolvedCoverImage,
            course: resolvedCourse,
            courseMode: resolvedCourseMode,
            strategyType: resolvedStrategyType,
            targetOutcome: resolvedTargetOutcome,
            modulesCount: courseModules.length,
            blueprint: blueprint !== undefined ? blueprint : resolvedCourse,
            archetype: resolvedCourseMode,
            isEnriched: courseModules.length > 0 ? true : doc.isEnriched,
            updatedAt: new Date()
        };

        if (forgeCourseUrl !== undefined) updatePayload.forgeCourseUrl = forgeCourseUrl;
        if (pulseArticleUrl !== undefined) updatePayload.pulseArticleUrl = pulseArticleUrl;
        if (campaignDraft !== undefined) updatePayload.campaignDraft = campaignDraft;

        if (req.user.role === 'superadmin' && (authorId !== undefined || authorEmail !== undefined)) {
            const resolvedAuth = await resolveAuthorAttribution({
                authorId,
                authorEmail,
                fallbackAuthorName: customAuthorName || doc.authorName || 'XERIV AutoFactory'
            });
            updatePayload.author = resolvedAuth.author;
            updatePayload.authorId = authorId || 'autofactory';
            updatePayload.authorName = resolvedAuth.authorName;
        }

        const updatedDoc = await model
            .findByIdAndUpdate(doc._id, { $set: updatePayload }, { new: true, strict: false })
            .lean();

        const actor = await User.findById(req.user.id);
        await AuditLog.create({
            actorName: getUserDisplayName(actor) || 'Admin',
            actorRole: req.user.role,
            action: `تعديل كورس تطبيقي (المؤلف: ${updatePayload.authorName || doc.authorName})`,
            target: resolvedTitle
        });

        res.json({ success: true, data: formatDeckResponse(updatedDoc) });
    } catch (error) {
        console.error('❌ خطأ في تحديث الكورس التطبيقي:', error);
        res.status(500).json({ success: false, error: error.message || 'تعذر تحديث الكورس التطبيقي.' });
    }
});

// 6. حذف كورس تطبيقي أو دليل بصري
router.delete('/decks/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const { doc, model, rawParam } = await findDeckDocument(req.params.id);
        if (!doc || !model) {
            return res.status(404).json({ success: false, error: `الكورس أو الدليل غير موجود: ${rawParam}` });
        }

        const isOwner = doc.author && String(doc.author) === String(req.user.id);
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية حذف كورس لم تقم بنشره.' });
        }

        const targetTitle = doc.articleTitle || doc.title || 'كورس تطبيقي';
        await model.findByIdAndDelete(doc._id);

        const actor = await User.findById(req.user.id);
        await AuditLog.create({
            actorName: getUserDisplayName(actor) || 'Admin',
            actorRole: req.user.role,
            action: 'حذف كورس تطبيقي',
            target: targetTitle
        });

        res.json({ success: true });
    } catch (error) {
        console.error('❌ خطأ في حذف الكورس التطبيقي:', error);
        res.status(500).json({ success: false, error: 'تعذر حذف الكورس التطبيقي.' });
    }
});

// 7. تعميق الشرائح القديمة أو إعادة التوليد بالذكاء الاصطناعي
const activeEnrichments = new Map();

router.post('/decks/:id/enrich', async (req, res) => {
    try {
        const force = Boolean(req.body?.force);
        const { doc, model, rawParam } = await findDeckDocument(req.params.id);

        if (!doc || !model) {
            return res.status(404).json({ success: false, error: `الدليل غير موجود: ${rawParam}` });
        }

        if (doc.course && Array.isArray(doc.course.modules) && doc.course.modules.length > 0 && !force) {
            return res.json({ success: true, cached: true, data: formatDeckResponse(doc) });
        }

        const existingSlides = Array.isArray(doc.slides) ? doc.slides : [];
        if (existingSlides.length === 0) {
            return res.status(400).json({ success: false, error: 'لا توجد نصوص شرائح (slides) لتعميقها.' });
        }

        const alreadyEnriched = existingSlides.every(
            (s) => s?.deepDive && typeof s.deepDive.deepExplanation === 'string' && s.deepDive.deepExplanation.length > 10
        );

        if (alreadyEnriched && !force) {
            return res.json({ success: true, cached: true, data: formatDeckResponse(doc) });
        }

        const lockKey = String(doc._id);
        if (activeEnrichments.has(lockKey)) {
            const sharedResult = await activeEnrichments.get(lockKey);
            return res.json(sharedResult);
        }

        const enrichmentPromise = (async () => {
            const { enrichedSlides, provider } = await enrichDeckSlides({
                title: doc.articleTitle || doc.title || doc.topic,
                topic: doc.topic,
                category: doc.category,
                excerpt: doc.articleExcerpt || doc.excerpt || doc.caption,
                slides: existingSlides
            });

            const updatedDoc = await model
                .findByIdAndUpdate(
                    doc._id,
                    {
                        $set: {
                            slides: enrichedSlides,
                            isEnriched: true,
                            enrichedProvider: provider,
                            enrichedAt: new Date()
                        }
                    },
                    { new: true, strict: false }
                )
                .lean();

            console.log(`🧠 [Deck Enriched] "${doc.articleTitle || doc.title}" | Provider: ${provider}`);
            return {
                success: true,
                cached: false,
                provider,
                data: formatDeckResponse(updatedDoc || { ...doc, slides: enrichedSlides })
            };
        })();

        activeEnrichments.set(lockKey, enrichmentPromise);
        try {
            const result = await enrichmentPromise;
            return res.json(result);
        } finally {
            activeEnrichments.delete(lockKey);
        }
    } catch (error) {
        console.error('❌ خطأ في المسار التوليدي لتعميق الشرائح:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'تعذر توليد التفاصيل الهندسية للشرائح.'
        });
    }
});

module.exports = router;
```

---

## `xeriv-backend\routes\mediaRoutes.js`

```javascript
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();
const uploadDir = path.join(__dirname, '..', 'uploads', 'decks');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    cb(null, `xeriv_${Date.now()}_${Math.round(Math.random() * 1e5)}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }
});

router.post('/upload', upload.array('files', 15), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ success: false, error: 'لم يتم إرفاق أي صور.' });
  }
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const urls = req.files.map((f) => `${baseUrl}/uploads/decks/${f.filename}`);
  res.json({ success: true, urls });
});

module.exports = router;
```

---

## `xeriv-backend\routes\superAdminRoutes.js`

```javascript
const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Article = require('../models/Article');
const System = require('../models/System');
const AuditLog = require('../models/AuditLog');
const { protect, superAdminOnly } = require('../middleware/authMiddleware');

let Deck = null;
try {
    Deck = require('../models/Deck');
} catch (_) {
    try {
        Deck = require('../models/VisualDeck');
    } catch (__) {
        Deck = null;
    }
}

const router = express.Router();

router.use(protect, superAdminOnly);

const normalizeDeckForAdmin = (doc) => {
    const obj = doc.toObject ? doc.toObject() : doc;
    const resolvedCourse =
        obj.course || (obj.blueprint?.version === '2.0-course' ? obj.blueprint : null);
    const modules = Array.isArray(resolvedCourse?.modules) ? resolvedCourse.modules : [];

    return {
        ...obj,
        _id: obj._id,
        contentType: 'deck',
        title: obj.articleTitle || obj.title || resolvedCourse?.hero?.title || obj.topic || 'كورس تطبيقي',
        articleTitle: obj.articleTitle || obj.title || resolvedCourse?.hero?.title || obj.topic || 'كورس تطبيقي',
        articleExcerpt: obj.articleExcerpt || obj.excerpt || resolvedCourse?.hero?.subtitle || obj.caption || '',
        course: resolvedCourse,
        courseMode: obj.courseMode || resolvedCourse?.courseMode || obj.archetype || 'build_track',
        modulesCount: obj.modulesCount || modules.length
    };
};

// 1. نظرة شاملة + سجل المراقبة
router.get('/overview', async (req, res) => {
    try {
        let deckCollectionDocs = [];
        if (Deck) {
            try {
                deckCollectionDocs = await Deck.find().sort({ isFeatured: -1, createdAt: -1 }).lean();
            } catch (_) {
                deckCollectionDocs = [];
            }
        }

        const [users, allArticles, systems, auditLogs] = await Promise.all([
            User.find().select('-password').sort({ createdAt: -1 }),
            Article.find().sort({ isFeatured: -1, createdAt: -1 }).lean(),
            System.find().sort({ createdAt: -1 }),
            AuditLog ? AuditLog.find().sort({ createdAt: -1 }).limit(30) : Promise.resolve([])
        ]);

        const articleDecks = allArticles.filter((a) => a.contentType === 'deck');
        const articles = allArticles.filter((a) => a.contentType !== 'deck');

        const mergedDecksMap = new Map();
        [...deckCollectionDocs, ...articleDecks].forEach((d) => {
            mergedDecksMap.set(String(d._id), normalizeDeckForAdmin(d));
        });
        const decks = Array.from(mergedDecksMap.values());

        const totalLicenses = users.reduce((acc, u) => acc + (u.licenses?.length || 0), 0);
        const adminsCount = users.filter((u) => u.role === 'admin' || u.role === 'superadmin').length;
        const crashCoursesCount = articles.filter(
            (a) =>
                a.contentType === 'crash_course' ||
                a.studioType === 'business_saas' ||
                a.studioType === 'roadmap_steps'
        ).length;

        res.json({
            success: true,
            stats: {
                totalUsers: users.length,
                adminsCount,
                totalArticles: articles.length,
                totalCrashCourses: crashCoursesCount,
                totalDecks: decks.length,
                totalSystems: systems.length,
                totalLicenses
            },
            users,
            articles,
            decks,
            systems,
            auditLogs
        });
    } catch (error) {
        console.error('❌ Overview Error:', error);
        res.status(500).json({ success: false, error: 'فشل جلب بيانات القيادة المركزية.' });
    }
});

// 2. تثبيت أو إلغاء تثبيت مقال / كراش كورس في الصدارة
router.patch('/articles/:id/feature', async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });

        const nextState = !article.isFeatured;
        if (nextState) {
            await Article.updateMany({ contentType: { $ne: 'deck' } }, { isFeatured: false });
        }
        article.isFeatured = nextState;
        await article.save();

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: nextState ? 'تثبيت محتوى في الصدارة' : 'إلغاء تثبيت محتوى',
                target: article.articleTitle
            });
        }

        res.json({ success: true, isFeatured: article.isFeatured });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل تحديث حالة التثبيت.' });
    }
});

// 2B. تثبيت أو إلغاء تثبيت كورس تطبيقي / دليل بصري (Deck) في الصدارة
router.patch('/decks/:id/feature', async (req, res) => {
    try {
        let targetDoc = null;
        let targetModel = null;

        if (Deck) {
            targetDoc = await Deck.findById(req.params.id);
            if (targetDoc) targetModel = Deck;
        }
        if (!targetDoc) {
            targetDoc = await Article.findOne({ _id: req.params.id, contentType: 'deck' });
            if (targetDoc) targetModel = Article;
        }

        if (!targetDoc || !targetModel) {
            return res.status(404).json({ success: false, error: 'الكورس أو الدليل البصري غير موجود.' });
        }

        const nextState = !targetDoc.isFeatured;
        if (nextState) {
            if (Deck) await Deck.updateMany({}, { isFeatured: false });
            await Article.updateMany({ contentType: 'deck' }, { isFeatured: false });
        }

        targetDoc.isFeatured = nextState;
        await targetDoc.save();

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: nextState ? 'تثبيت كورس تطبيقي في الصدارة' : 'إلغاء تثبيت كورس تطبيقي',
                target: targetDoc.articleTitle || targetDoc.title
            });
        }

        res.json({ success: true, isFeatured: targetDoc.isFeatured });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل تحديث حالة تثبيت الكورس التطبيقي.' });
    }
});

// 2C. حذف كورس تطبيقي / دليل بصري سيادياً
router.delete('/decks/:id', async (req, res) => {
    try {
        let deletedTitle = '';
        let deleted = false;

        if (Deck) {
            const deckDoc = await Deck.findById(req.params.id);
            if (deckDoc) {
                deletedTitle = deckDoc.articleTitle || deckDoc.title;
                await deckDoc.deleteOne();
                deleted = true;
            }
        }

        if (!deleted) {
            const artDeck = await Article.findOne({ _id: req.params.id, contentType: 'deck' });
            if (artDeck) {
                deletedTitle = artDeck.articleTitle || artDeck.title;
                await artDeck.deleteOne();
                deleted = true;
            }
        }

        if (!deleted) {
            return res.status(404).json({ success: false, error: 'الكورس التطبيقي غير موجود.' });
        }

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: 'حذف كورس تطبيقي سيادياً',
                target: deletedTitle
            });
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل حذف الكورس التطبيقي.' });
    }
});

// 3. تغيير رتبة أي حساب
router.patch('/users/:id/role', async (req, res) => {
    try {
        const { role } = req.body;
        if (!['client', 'admin', 'superadmin'].includes(role)) {
            return res.status(400).json({ success: false, error: 'رتبة غير صالحة.' });
        }
        if (req.params.id === req.user.id) {
            return res.status(400).json({ success: false, error: 'لا يمكنك خفض رتبة حسابك السيادي بنفسك.' });
        }

        const updated = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { returnDocument: 'after' }
        ).select('-password');

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: `تغيير رتبة إلى ${role}`,
                target: updated.email
            });
        }

        res.json({ success: true, user: updated });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل تحديث الرتبة.' });
    }
});

// 4. تعديل بيانات حساب (EXP / الشركة / إعادة تعيين كلمة المرور)
router.patch('/users/:id/manage', async (req, res) => {
    try {
        const { exp, companyName, newPassword } = req.body;
        const targetUser = await User.findById(req.params.id);
        if (!targetUser) return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });

        if (exp !== undefined && !isNaN(Number(exp))) {
            targetUser.exp = Number(exp);
        }
        if (companyName !== undefined) {
            targetUser.companyName = companyName;
        }
        if (newPassword && newPassword.trim().length >= 6) {
            const salt = await bcrypt.genSalt(10);
            targetUser.password = await bcrypt.hash(newPassword.trim(), salt);
        }

        await targetUser.save();

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: 'تعديل سيادي لبيانات حساب',
                target: targetUser.email
            });
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر تحديث بيانات المستخدم.' });
    }
});

// 5. تجميد أو تفعيل حساب
router.patch('/users/:id/status', async (req, res) => {
    try {
        if (req.params.id === req.user.id) {
            return res.status(400).json({ success: false, error: 'لا يمكنك تجميد حسابك الشخصي.' });
        }

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });

        user.isActive = !user.isActive;
        await user.save();

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: user.isActive ? 'إعادة تفعيل حساب' : 'تجميد حساب',
                target: user.email
            });
        }

        res.json({ success: true, isActive: user.isActive });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل تغيير حالة الحساب.' });
    }
});

// 6. حذف حساب نهائياً
router.delete('/users/:id', async (req, res) => {
    try {
        if (req.params.id === req.user.id) {
            return res.status(400).json({ success: false, error: 'لا يمكنك حذف حسابك السيادي.' });
        }
        const target = await User.findById(req.params.id);
        await User.findByIdAndDelete(req.params.id);

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: 'حذف حساب نهائياً',
                target: target?.email || req.params.id
            });
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل حذف الحساب.' });
    }
});

// 7. إصدار ترخيص B2B لأي مستخدم
router.post('/users/:id/licenses', async (req, res) => {
    try {
        const { systemName } = req.body;
        if (!systemName) return res.status(400).json({ success: false, error: 'اسم النظام مطلوب.' });

        const randomBlock = crypto.randomBytes(3).toString('hex').toUpperCase();
        const licenseKey = `XRV-${Math.floor(1000 + Math.random() * 9000)}-${randomBlock}-2026`;

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });

        user.licenses.push({ systemName, licenseKey, status: 'active' });
        user.exp += 500;
        await user.save();

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: `إصدار ترخيص (${systemName})`,
                target: user.email
            });
        }

        res.json({ success: true, licenseKey });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل إصدار الترخيص.' });
    }
});

// 8. سحب وإلغاء ترخيص محدد من مستخدم
router.delete('/users/:userId/licenses/:licenseId', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        if (!user) return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });

        user.licenses = user.licenses.filter((l) => l._id.toString() !== req.params.licenseId);
        await user.save();

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: 'سحب ترخيص برمجي',
                target: user.email
            });
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل سحب الترخيص.' });
    }
});

module.exports = router;
```

---

## `xeriv-backend\routes\xerivMediaRoutes.js`

```javascript
// xeriv-platform/routes/xerivMediaRoutes.js
const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const MANIFEST_PATH = path.join(__dirname, '..', 'data', 'xeriv_media_manifest.json');
if (!fs.existsSync(path.dirname(MANIFEST_PATH))) {
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
}

const sseClients = new Set();

function readManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) return { activeSlots: {}, history: [] };
  try {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  } catch {
    return { activeSlots: {}, history: [] };
  }
}

function writeManifest(data) {
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(data, null, 2), 'utf8');
  const payload = `data: ${JSON.stringify({ type: 'MANIFEST_UPDATED', activeSlots: data.activeSlots })}\n\n`;
  sseClients.forEach((client) => client.write(payload));
}

router.get('/manifest', (_, res) => {
  const manifest = readManifest();
  res.json({ success: true, activeSlots: manifest.activeSlots, history: manifest.history.slice(0, 25) });
});

router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  sseClients.add(res);
  req.on('close', () => sseClients.delete(res));
});

// استقبال رابط Cloudinary وتحديث المنفذ المستهدف فوراً
router.post('/publish', (req, res) => {
  try {
    const {
      targetSlot = 'landing_hero',
      mediaType = 'video',
      mediaUrl,
      posterUrl = '',
      cloudinaryPublicId = '',
      title = '',
      linkedCourseSlug = '',
      ctaText = '',
      ctaLink = ''
    } = req.body;

    if (!mediaUrl) {
      return res.status(400).json({ success: false, error: 'رابط Cloudinary مفقود' });
    }

    const assetRecord = {
      id: `asset_${Date.now()}`,
      targetSlot,
      mediaType,
      mediaUrl,
      posterUrl: posterUrl || mediaUrl,
      cloudinaryPublicId,
      title,
      linkedCourseSlug,
      ctaText,
      ctaLink,
      publishedAt: new Date().toISOString()
    };

    const manifest = readManifest();
    manifest.activeSlots[targetSlot] = assetRecord;
    manifest.history.unshift(assetRecord);
    manifest.history = manifest.history.slice(0, 50);

    writeManifest(manifest);
    res.json({ success: true, asset: assetRecord });
  } catch (err) {
    console.error('xeriv-media publish error:', err.message);
    res.status(500).json({ success: false, error: 'فشل تحديث الوسائط في XERIV' });
  }
});

router.post('/rollback/:assetId', (req, res) => {
  const manifest = readManifest();
  const target = manifest.history.find((item) => item.id === req.params.assetId);
  if (!target) return res.status(404).json({ success: false, error: 'النسخة غير موجودة' });

  manifest.activeSlots[target.targetSlot] = { ...target, restoredAt: new Date().toISOString() };
  writeManifest(manifest);
  res.json({ success: true, asset: manifest.activeSlots[target.targetSlot] });
});

module.exports = router;
```

---

## `xeriv-backend\services\deckEnricherService.js`

```javascript
/**
 * XERIV Deep-Dive Deck Enricher Service
 * مسار توليدي مستقل يحوّل شرائح السوشيال ميديا المختصرة إلى ملفات تنفيذية هندسية عميقة.
 * يدعم تلقائياً: Gemini / OpenRouter / OpenAI / Groq عبر Native Fetch بدون أي حزم خارجية.
 */

const extractJsonPayload = (rawText) => {
    if (!rawText || typeof rawText !== 'string') {
        throw new Error('استجابة فارغة من النموذج التوليدي.');
    }

    const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

    try {
        return JSON.parse(cleaned);
    } catch (_) {
        const firstBrace = cleaned.indexOf('{');
        const lastBrace = cleaned.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace > firstBrace) {
            return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
        }
        throw new Error('تعذر تحليل مخرجات JSON من النموذج التوليدي.');
    }
};

const buildPrompt = ({ title, topic, category, excerpt, slides }) => {
    const compactSlides = slides.map((s, idx) => ({
        index: idx,
        title: String(s.title || `المرحلة ${idx + 1}`).replace(/\*/g, ''),
        hookText: String(s.text || '').replace(/\*/g, '')
    }));

    return `أنت كبير مهندسي النظم (Principal Systems Architect) في شركة تقنية رائدة في وادي السيليكون.
مهمتك: تحويل شرائح عرض مختصرة (مصممة أصلاً للسوشيال ميديا) إلى دليل هندسي تنفيذي عميق وعالي القيمة لمهندسي البرمجيات والمؤسسين التقنيين على منصة XERIV.

معلومات الدليل:
- العنوان: ${title}
- الموضوع: ${topic || title}
- التصنيف: ${category || 'هندسة البرمجيات والذكاء الاصطناعي'}
- الملخص: ${excerpt || ''}

الشرائح الخام المطلوب تعميقها (${compactSlides.length} شرائح):
${JSON.stringify(compactSlides, null, 2)}

القواعد الصارمة:
1. اكتب باللغة العربية التقنية الرصينة والمباشرة (استخدم المصطلحات الهندسية الإنجليزية الدقيقة بين قوسين عند الحاجة).
2. ممنوع تماماً تكرار نفس جملة الشريحة الخام أو كتابة كلام إنشائي عام؛ أعطِ القارئ تفاصيل حقيقية تجعله يخرج بفائدة هندسية ملموسة.
3. لكل شريحة من الشرائح أعلاه، أنشئ كائناً يحتوي على الحقول التالية بدقة:
   - "index": رقم الشريحة (مطابق تماماً لـ index المدخل).
   - "deepExplanation": شرح هندسي معمق (3 إلى 4 جمل مركزة تشرح الميكانيكية التقنية ولماذا ينجح أو يفشل هذا النهج).
   - "realWorldScenario": مثال عملي أو مقارنة رقمية ملموسة (مثلاً: كيف يتم ذلك بالطريقة التقليدية مقابل البنية الحديثة).
   - "actionableSteps": مصفوفة من 3 خطوات تنفيذية محددة وواضحة يمكن تطبيقها فوراً.
   - "blueprintTitle": عنوان قصير للقالب التطبيقي (مثال: "بنية النظام / System Prompt / مثال كود").
   - "blueprintCode": مقتطف عملي جاهز للنسخ (كود برمجي مختصر، أو معادلة معمارية، أو Prompt هندسي احترافي).
   - "proPitfall": تحذير هندسي من خطأ شائع (Anti-Pattern) يدمّر النتيجة في هذه المرحلة.

أعد النتيجة بصيغة JSON فقط بدون أي نص إضافي خارج الكائن، بهذا الهيكل حصراً:
{
  "slides": [
    {
      "index": 0,
      "deepExplanation": "...",
      "realWorldScenario": "...",
      "actionableSteps": ["...", "...", "..."],
      "blueprintTitle": "...",
      "blueprintCode": "...",
      "proPitfall": "..."
    }
  ]
}`;
};

const callGemini = async (prompt, apiKey) => {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `[https://generativelanguage.googleapis.com/v1beta/models/$](https://generativelanguage.googleapis.com/v1beta/models/$){model}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.4,
                responseMimeType: 'application/json'
            }
        })
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Gemini HTTP ${response.status}: ${errText.slice(0, 200)}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return extractJsonPayload(text);
};

const callOpenAICompatible = async ({ prompt, apiKey, baseUrl, model, extraHeaders = {} }) => {
    const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
            ...extraHeaders
        },
        body: JSON.stringify({
            model,
            temperature: 0.4,
            response_format: { type: 'json_object' },
            messages: [
                {
                    role: 'system',
                    content: 'You are a Principal Silicon Valley Software Architect. Always respond with valid strict JSON only.'
                },
                { role: 'user', content: prompt }
            ]
        })
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`LLM HTTP ${response.status}: ${errText.slice(0, 200)}`);
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;
    return extractJsonPayload(text);
};

const buildDeterministicFallback = (slides, deckTitle) => {
    return slides.map((s, idx) => {
        const cleanTitle = String(s.title || `المرحلة ${idx + 1}`).replace(/\*/g, '');
        const cleanHook = String(s.text || '').replace(/\*/g, '');
        return {
            deepExplanation: `في سياق "${deckTitle}"، تمثل مرحلة (${cleanTitle}) نقطة تحول معمارية: ${cleanHook}. الاعتماد على التنفيذ المعياري هنا يقلل التعقيد التشغيلي (Operational Overhead) ويمنع تكرار الأخطاء الهندسية الشائعة.`,
            realWorldScenario: `الفرق الهندسية التي تطبق منهجية (${cleanTitle}) تختصر دورة التطوير الأولية من أسابيع إلى ساعات عبر عزل المنطق الأساسي (Core Logic) عن البنية التحتية المتكررة.`,
            actionableSteps: [
                `حدّد المدخلات والمخرجات القياسية لمرحلة "${cleanTitle}" قبل كتابة أي كود.`,
                'استخدم قوالب معيارية (Modular Templates) مع التحقق الصارم من العقود البرمجية (Schema Validation).',
                'قس زمن الاستجابة ونسبة الأخطاء بعد التطبيق مباشرة لضمان الجاهزية الإنتاجية.'
            ],
            blueprintTitle: `مخطط تنفيذ: ${cleanTitle}`,
            blueprintCode: `// Phase ${String(idx + 1).padStart(2, '0')}: ${cleanTitle}\nconst executePhase = async (context) => {\n  const validated = validateContract(context);\n  return await runModularPipeline(validated);\n};`,
            proPitfall: 'تجنب بناء هذه المرحلة ككتلة متشابكة (Monolithic Coupling) يصعب اختبارها أو استبدالها مستقبلاً.',
            generatedBy: 'local-fallback'
        };
    });
};

const enrichDeckSlides = async ({ title, topic, category, excerpt, slides = [] }) => {
    if (!Array.isArray(slides) || slides.length === 0) {
        return { enrichedSlides: [], provider: 'none' };
    }

    const prompt = buildPrompt({ title, topic, category, excerpt, slides });
    let parsed = null;
    let usedProvider = 'none';

    const providers = [];

    if (process.env.GEMINI_API_KEY) {
        providers.push({
            name: 'gemini',
            run: () => callGemini(prompt, process.env.GEMINI_API_KEY)
        });
    }
    if (process.env.OPENROUTER_API_KEY) {
        providers.push({
            name: 'openrouter',
            run: () =>
                callOpenAICompatible({
                    prompt,
                    apiKey: process.env.OPENROUTER_API_KEY,
                    baseUrl: '[https://openrouter.ai/api/v1](https://openrouter.ai/api/v1)',
                    model: process.env.OPENROUTER_MODEL || 'google/gemini-2.5-flash',
                    extraHeaders: { 'HTTP-Referer': '[https://xeriv.dev](https://xeriv.dev)', 'X-Title': 'XERIV Decks' }
                })
        });
    }
    if (process.env.OPENAI_API_KEY) {
        providers.push({
            name: 'openai',
            run: () =>
                callOpenAICompatible({
                    prompt,
                    apiKey: process.env.OPENAI_API_KEY,
                    baseUrl: '[https://api.openai.com/v1](https://api.openai.com/v1)',
                    model: process.env.OPENAI_MODEL || 'gpt-4o-mini'
                })
        });
    }
    if (process.env.GROQ_API_KEY) {
        providers.push({
            name: 'groq',
            run: () =>
                callOpenAICompatible({
                    prompt,
                    apiKey: process.env.GROQ_API_KEY,
                    baseUrl: '[https://api.groq.com/openai/v1](https://api.groq.com/openai/v1)',
                    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'
                })
        });
    }

    for (const provider of providers) {
        try {
            parsed = await provider.run();
            if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
                usedProvider = provider.name;
                break;
            }
        } catch (err) {
            console.warn(`⚠️ [DeckEnricher] تعذر المزود (${provider.name}):`, err.message);
        }
    }

    if (!parsed || !Array.isArray(parsed.slides)) {
        const fallbackList = buildDeterministicFallback(slides, title);
        return {
            provider: 'local-fallback',
            enrichedSlides: slides.map((s, idx) => ({
                ...s,
                deepDive: fallbackList[idx]
            }))
        };
    }

    const enrichedSlides = slides.map((origSlide, idx) => {
        const match =
            parsed.slides.find((item) => Number(item.index) === idx) ||
            parsed.slides[idx] ||
            {};

        return {
            ...origSlide,
            deepDive: {
                deepExplanation: String(match.deepExplanation || '').trim(),
                realWorldScenario: String(match.realWorldScenario || '').trim(),
                actionableSteps: Array.isArray(match.actionableSteps)
                    ? match.actionableSteps.map((st) => String(st).trim()).filter(Boolean)
                    : [],
                blueprintTitle: String(match.blueprintTitle || 'قالب التنفيذ').trim(),
                blueprintCode: String(match.blueprintCode || '').trim(),
                proPitfall: String(match.proPitfall || '').trim(),
                generatedBy: usedProvider
            }
        };
    });

    return { enrichedSlides, provider: usedProvider };
};

module.exports = { enrichDeckSlides };
```

---

