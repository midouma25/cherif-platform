# Project Structure

```text
platformauto/
    ├── extract_code.py
    ├── xeriv.md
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
            ├── Footer.jsx
            ├── Navbar.jsx
            ├── RichArticleRenderer.jsx
            ├── RouteGuards.jsx
            ├── SectionContentEditor.jsx
        ├── contexts/
            ├── AuthContext.jsx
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

OUTPUT_FILE = "xeriv8-12.md"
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

## `xeriv.md`

```markdown
# Project Structure

```text
platformauto/
    ├── extract_code.py
    ├── xeriv.md
├── XERIV/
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
            ├── Footer.jsx
            ├── Navbar.jsx
        ├── contexts/
        ├── layouts/
            ├── MainLayout.jsx
        ├── pages/
            ├── ArticleDetails.jsx
            ├── Auth.jsx
            ├── Dashboard.jsx
            ├── LandingPage.jsx
            ├── Pulse.jsx
            ├── Systems.jsx
        ├── utils/
├── models/
├── xeriv-backend/
    ├── .env
    ├── package.json
    ├── server.js
    ├── middleware/
        ├── authMiddleware.js
    ├── models/
        ├── Article.js
        ├── User.js
        ├── server.js
    ├── routes/
        ├── authRoutes.js
```


---

# Source Code

## `extract_code.py`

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

## `xeriv.md`

```markdown

```

---

## `XERIV\README.md`

```markdown
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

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
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>xeriv</title>
  </head>
  <body>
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
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})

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
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import LandingPage from './pages/LandingPage';
import Systems from './pages/Systems';
import Pulse from './pages/Pulse';
import ArticleDetails from './pages/ArticleDetails';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard'; // 👈 استيراد لوحة القيادة المركزية

const App = () => {
  return (
    <Router>
      <div 
        className="bg-[#030712] min-h-screen text-slate-300 font-sans flex flex-col overflow-x-hidden selection:bg-cyan-500/30 selection:text-cyan-100" 
        dir="rtl"
      >
        <MainLayout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/systems" element={<Systems />} />
            <Route path="/pulse" element={<Pulse />} />
            <Route path="/article/:id" element={<ArticleDetails />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<Dashboard />} /> {/* 👈 مسار لوحة القيادة */}
          </Routes>
        </MainLayout>
      </div>
    </Router>
  );
};

export default App;
```

---

## `XERIV\src\index.css`

```css
@import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@400;600;700;800;900&family=Readex+Pro:wght@300;400;500;600;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-[#030712] text-slate-300 font-sans antialiased overflow-x-hidden;
    font-family: 'Readex Pro', sans-serif;
  }
  
  h1, h2, h3, h4, h5, h6, .heading-xeriv {
    font-family: 'Alexandria', sans-serif;
  }

  ::selection {
    @apply bg-cyan-500/30 text-cyan-100;
  }
}

@layer utilities {
  .animate-fade-in-up {
    animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
  
  .glass-panel {
    @apply bg-[#0b1120]/80 backdrop-blur-xl border border-slate-800 shadow-2xl;
  }
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: #030712; }
::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
::-webkit-scrollbar-thumb:hover { background: #06b6d4; }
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

## `XERIV\src\components\Footer.jsx`

```javascript
import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-[#030712] border-t border-slate-800/50 py-8 text-center text-slate-500 text-xs font-bold">
      <p>جميع الحقوق محفوظة © {new Date().getFullYear()} - إمبراطورية XERIV.</p>
    </footer>
  );
};

export default Footer;
```

---

## `XERIV\src\components\Navbar.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Hexagon, Layers, Activity, User, ChevronLeft } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { path: '/systems', name: 'Systems', desc: 'الأنظمة والحلول', icon: <Layers size={16} /> },
    { path: '/pulse', name: 'Pulse', desc: 'المرصد والمقالات', icon: <Activity size={16} /> },
  ];

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-[#030712]/80 backdrop-blur-xl border-b border-slate-800/80 py-3' : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex justify-between items-center">
        
        {/* اللوجو - XERIV */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative flex items-center justify-center">
            <Hexagon size={32} className="text-cyan-500 group-hover:text-cyan-400 transition-colors" strokeWidth={1.5} />
            <div className="absolute w-2 h-2 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,211,238,0.8)]"></div>
          </div>
          <span className="text-2xl font-black text-white tracking-[0.2em] font-mono mt-1">
            XERIV
          </span>
        </Link>

        {/* الروابط المركزية (لشاشات الديسكتوب) */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = location.pathname.includes(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className="group flex items-center gap-2 relative"
              >
                <div className={`transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-300'}`}>
                  {link.icon}
                </div>
                <span className={`text-sm font-black uppercase tracking-widest transition-colors ${isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                  {link.name}
                </span>
                {isActive && (
                  <div className="absolute -bottom-3 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
                )}
              </Link>
            );
          })}
        </div>

        {/* بوابة العملاء (SSO) */}
        <Link 
          to="/auth" 
          className="bg-slate-900/50 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-white px-5 py-2.5 rounded-full font-bold text-xs flex items-center gap-2 transition-all shadow-lg backdrop-blur-sm group"
        >
          <User size={16} className="text-cyan-400" />
          <span className="tracking-wide">بوابة العملاء</span>
          <ChevronLeft size={14} className="text-slate-500 group-hover:text-white group-hover:-translate-x-1 transition-all" />
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
```

---

## `XERIV\src\layouts\MainLayout.jsx`

```javascript
import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const MainLayout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen" dir="rtl">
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

## `XERIV\src\pages\ArticleDetails.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Clock, User, Share2, MonitorSmartphone, Zap, CheckCircle2, Hexagon, Loader2 } from 'lucide-react';

const ArticleDetails = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchArticle = async () => {
      try {
        const res = await axios.get(`http://localhost:5001/api/articles/${id}`);
        if (res.data.success) {
          setArticle(res.data.data);
        }
      } catch (error) {
        console.error("Error fetching article:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-32 text-cyan-500">
        <Loader2 size={48} className="animate-spin mb-4" />
        <h2 className="heading-xeriv text-xl text-white">جاري تحميل المعرفة...</h2>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-32">
        <h2 className="heading-xeriv text-3xl text-rose-500">المقال غير موجود أو تم حذفه!</h2>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-96 bg-indigo-900/10 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="w-full max-w-4xl mx-auto relative z-10">
        
        {/* ترويسة المقال */}
        <div className="mb-12 space-y-6 border-b border-slate-800/80 pb-10">
          <Link to="/pulse" className="inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors font-bold text-sm">
            <ArrowRight size={16} /> العودة لمرصد Pulse
          </Link>
          
          <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
            <span className="uppercase tracking-wider text-indigo-400">هندسة النظم التقنية</span>
            <span>•</span>
            <span className="flex items-center gap-1"><Clock size={14} /> مقال دسم</span>
            <span>•</span>
            <span>{formatDate(article.createdAt)}</span>
          </div>

          <h1 className="heading-xeriv text-4xl md:text-5xl font-black text-white leading-tight">
            {article.articleTitle}
          </h1>
          <p className="text-xl text-slate-400 font-medium leading-relaxed">
            {article.articleExcerpt}
          </p>

          <div className="flex items-center justify-between pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-cyan-900/40 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-black">MC</div>
              <div>
                <p className="text-white font-bold text-sm">مهندس الذكاء الاصطناعي</p>
                <p className="text-xs text-slate-400">المحرر التقني - XERIV Pulse</p>
              </div>
            </div>
            <button className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 w-10 h-10 rounded-full flex items-center justify-center transition-colors">
              <Share2 size={16} />
            </button>
          </div>
        </div>

        {/* محتوى المقال (الفصول) */}
        <div className="text-slate-300 text-lg leading-[2.2] space-y-8 font-medium">
          {article.sections.map((section, idx) => (
            <div key={idx} className="mb-10">
              <h2 className="heading-xeriv text-2xl font-black text-white mb-6 text-cyan-400">
                {section.heading}
              </h2>
              <p className="whitespace-pre-line text-slate-300">
                {section.body}
              </p>
              
              {/* الفخ التسويقي يظهر بعد الفصل الثاني كفاصل استراتيجي */}
              {idx === 1 && (
                <div className="my-14 bg-gradient-to-r from-[#0b1120] to-[#071324] border border-cyan-500/30 rounded-3xl p-8 md:p-10 shadow-[0_0_40px_rgba(34,211,238,0.1)] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-cyan-400 to-blue-600"></div>
                  <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-cyan-500/20 transition-all"></div>
                  <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    <div className="w-20 h-20 shrink-0 bg-cyan-950/50 border border-cyan-500/30 rounded-2xl flex items-center justify-center text-cyan-400 shadow-inner">
                      <MonitorSmartphone size={40} strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 text-center md:text-right space-y-3">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-black tracking-widest uppercase text-cyan-400 bg-cyan-950/50 px-3 py-1 rounded-full mb-1">
                        <Zap size={12} className="animate-pulse" /> حلول جاهزة للشركات
                      </div>
                      <h3 className="heading-xeriv text-2xl font-black text-white">لماذا تكتفي بالأدوات إذا كان يمكنك امتلاك النظام بالكامل؟</h3>
                      <p className="text-sm text-slate-400 leading-relaxed max-w-lg">
                        نحن في XERIV نبني أنظمة ERP و POS متكاملة باستخدام أحدث التقنيات لعام 2026. أنظمة مصممة للعمل تحت الضغط وتتضمن أقوى محركات الذكاء الاصطناعي.
                      </p>
                    </div>
                    <div className="shrink-0 w-full md:w-auto">
                      <Link to="/systems" className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 text-white font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(8,145,178,0.4)] hover:scale-105">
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
        <div className="mt-16 pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-400">التصنيفات:</span>
            <span className="text-xs bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-lg font-mono">XERIV Pulse 2026</span>
            <span className="text-xs bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-lg font-mono">AI Ecosystem</span>
          </div>
          <Link to="/auth" className="text-sm font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-2 transition-colors">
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
import React, { useState } from 'react';
import { Hexagon, Mail, Lock, User, LogIn, UserPlus, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      navigate('/dashboard');
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      
      {/* ========================================= */}
      {/* فيديو الخلفية السينمائي */}
      {/* ========================================= */}
      <video 
        autoPlay 
        loop 
        muted 
        playsInline 
        className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-screen"
      >
        <source src="https://cdn.coverr.co/videos/coverr-server-room-4712/1080p.mp4" type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-[#030712]/80"></div>
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-900/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 bg-[#0b1120]/60 backdrop-blur-3xl border border-slate-800/80 rounded-[2rem] shadow-[0_0_50px_rgba(8,145,178,0.15)] overflow-hidden relative z-10 animate-fade-in-up">
        
        {/* ========================================= */}
        {/* القسم الأيمن: الرسالة التسويقية والهوية */}
        {/* ========================================= */}
        <div className="p-10 md:p-14 flex flex-col justify-center relative overflow-hidden border-b md:border-b-0 md:border-l border-slate-800/50">
          
          <Link to="/" className="inline-flex items-center gap-2 mb-10 group w-fit relative z-10">
            <Hexagon size={28} className="text-cyan-400 group-hover:text-cyan-300 transition-colors" strokeWidth={1.5} />
            <span className="text-xl font-black text-white tracking-[0.2em] font-mono">XERIV</span>
          </Link>

          <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white leading-tight mb-6 relative z-10">
            مرحباً بك في <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">
              مركز القيادة الموحد.
            </span>
          </h2>
          
          <p className="text-slate-400 text-sm leading-relaxed mb-8 relative z-10">
            حساب واحد يمنحك وصولاً كاملاً لإمبراطورية XERIV. أدر أنظمتك، اقرأ تحليلاتنا الحصرية، واستعد لانطلاق أكاديمية المهندسين.
          </p>

          <div className="space-y-4 relative z-10">
            <div className="flex items-center gap-3 text-sm text-slate-300 font-medium bg-slate-900/40 p-4 rounded-xl border border-slate-800/50 backdrop-blur-md">
              <ShieldCheck className="text-emerald-400 shrink-0" size={20} />
              <span>تشفير عسكري (End-to-End Encryption) لبياناتك.</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-300 font-medium bg-slate-900/40 p-4 rounded-xl border border-slate-800/50 backdrop-blur-md">
              <Zap className="text-amber-400 shrink-0" size={20} />
              <span>وصول فوري لتراخيص أنظمة (B2B) والمقالات المدفوعة.</span>
            </div>
          </div>
        </div>

        {/* ========================================= */}
        {/* القسم الأيسر: نموذج الدخول / التسجيل */}
        {/* ========================================= */}
        <div className="p-10 md:p-14 flex flex-col justify-center bg-[#050810]/80">
          
          <div className="flex bg-slate-900/80 border border-slate-800/80 p-1.5 rounded-2xl mb-10 relative">
            <button 
              onClick={() => setIsLogin(true)} 
              className={`flex-1 py-3 rounded-xl text-sm font-black transition-all z-10 ${isLogin ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              تسجيل الدخول
            </button>
            <button 
              onClick={() => setIsLogin(false)} 
              className={`flex-1 py-3 rounded-xl text-sm font-black transition-all z-10 ${!isLogin ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              حساب جديد
            </button>
            <div 
              className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-slate-800 border border-slate-700/50 rounded-xl shadow-md transition-all duration-300 ease-in-out`}
              style={{
                transform: isLogin ? 'translateX(0)' : 'translateX(-100%)',
                right: '6px'
              }}
            ></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 flex flex-col items-center">
            {!isLogin && (
              <div className="space-y-1.5 animate-fade-in-up w-full max-w-sm" style={{animationDuration: '0.3s'}}>
                <label className="text-[11px] font-black tracking-wider text-slate-500 uppercase w-full text-right block">الاسم الكامل</label>
                <div className="relative group w-full">
                  <User className="absolute right-4 top-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                  <input 
                    type="text" 
                    required 
                    placeholder="مثال: أحمد عبد الله"
                    className="w-full bg-slate-900/60 border border-slate-800/80 text-white rounded-xl py-3.5 pr-12 pl-4 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600 backdrop-blur-sm"
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5 w-full max-w-sm">
              <label className="text-[11px] font-black tracking-wider text-slate-500 uppercase w-full text-right block">البريد الإلكتروني</label>
              <div className="relative group w-full">
                <Mail className="absolute right-4 top-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                <input 
                  type="email" 
                  required 
                  dir="ltr"
                  placeholder="name@company.com"
                  className="w-full bg-slate-900/60 border border-slate-800/80 text-white rounded-xl py-3.5 pl-4 pr-12 text-left focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600 backdrop-blur-sm"
                  value={formData.email} 
                  onChange={(e) => setFormData({...formData, email: e.target.value})} 
                />
              </div>
            </div>

            <div className="space-y-1.5 w-full max-w-sm">
              <div className="flex justify-between items-center w-full">
                <label className="text-[11px] font-black tracking-wider text-slate-500 uppercase text-right">كلمة المرور</label>
                {isLogin && <a href="#" className="text-[11px] font-bold text-cyan-500 hover:text-cyan-400 transition-colors">نسيت الكلمة؟</a>}
              </div>
              <div className="relative group w-full">
                <Lock className="absolute right-4 top-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                <input 
                  type="password" 
                  required 
                  placeholder="••••••••"
                  className="w-full bg-slate-900/60 border border-slate-800/80 text-white rounded-xl py-3.5 pr-12 pl-4 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600 tracking-widest backdrop-blur-sm"
                  value={formData.password} 
                  onChange={(e) => setFormData({...formData, password: e.target.value})} 
                />
              </div>
            </div>

            <button 
              disabled={isLoading} 
              type="submit" 
              className="w-full max-w-sm bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-black py-4 rounded-xl transition-all flex justify-center items-center gap-2 mt-6 shadow-[0_0_20px_rgba(8,145,178,0.3)] hover:shadow-[0_0_30px_rgba(8,145,178,0.5)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  جاري المصادقة...
                </span>
              ) : isLogin ? (
                <>الدخول للنظام <LogIn size={18} className="transform scale-x-[-1]" /></>
              ) : (
                <>إنشاء حسابي الموحد <UserPlus size={18} className="transform scale-x-[-1]" /></>
              )}
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <Link to="/" className="text-xs font-bold text-slate-500 hover:text-white transition-colors flex items-center justify-center gap-1">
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

## `XERIV\src\pages\Dashboard.jsx`

```javascript
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  LayoutDashboard, Terminal, Activity, BookOpen, ShieldCheck, 
  Settings, LogOut, Bell, Search, Hexagon, Zap, ArrowUpLeft, 
  Clock, CheckCircle2, AlertTriangle, CreditCard, ChevronLeft,
  MonitorSmartphone // 👈 تم إضافة الأيقونة المفقودة هنا
} from 'lucide-react';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // بيانات العميل الوهمية (سيتم ربطها بـ Backend لاحقاً)
  const user = {
    name: "أحمد عبد الله",
    role: "Enterprise Member",
    exp: 2450,
    joinDate: "نوفمبر 2026"
  };

  const sidebarLinks = [
    { id: 'overview', name: 'نظرة عامة', icon: <LayoutDashboard size={18} /> },
    { id: 'licenses', name: 'تراخيص الأنظمة (B2B)', icon: <Terminal size={18} /> },
    { id: 'reading', name: 'مكتبة Pulse', icon: <Activity size={18} /> },
    { id: 'academy', name: 'الأكاديمية (قريباً)', icon: <BookOpen size={18} /> },
    { id: 'billing', name: 'الفواتير والاشتراكات', icon: <CreditCard size={18} /> },
    { id: 'settings', name: 'الإعدادات', icon: <Settings size={18} /> },
  ];

  return (
    // حاوية تمتد على كامل الشاشة (تخفي الـ Navbar العادي للموقع وتصنع App Shell خاص بها)
    <div className="fixed inset-0 bg-[#030712] text-slate-300 flex overflow-hidden z-[100]" dir="rtl">
      
      {/* ========================================= */}
      {/* 1. الشريط الجانبي (Sidebar) */}
      {/* ========================================= */}
      <aside className="w-72 bg-[#0b1120] border-l border-slate-800/80 flex flex-col relative z-20 shadow-[0_0_50px_rgba(0,0,0,0.5)] shrink-0">
        
        {/* اللوجو والهوية */}
        <div className="h-20 flex items-center px-6 border-b border-slate-800/80">
          <Link to="/" className="flex items-center gap-2.5 group w-fit">
            <Hexagon size={24} className="text-cyan-400 group-hover:text-cyan-300 transition-colors" strokeWidth={1.5} />
            <span className="text-xl font-black text-white tracking-[0.2em] font-mono mt-1">XERIV</span>
          </Link>
        </div>

        {/* بطاقة المستخدم السريعة */}
        <div className="p-6 border-b border-slate-800/50 bg-slate-900/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center text-white font-black text-lg shadow-[0_0_15px_rgba(8,145,178,0.4)] border border-cyan-400/30">
              {user.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-white text-sm truncate">{user.name}</h3>
              <p className="text-xs text-cyan-400 font-mono mt-0.5">{user.role}</p>
            </div>
          </div>
          <div className="mt-4 bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
              <Zap size={14} className="animate-pulse" /> رصيد الخبرة:
            </div>
            <span className="font-mono text-white text-xs">{user.exp} EXP</span>
          </div>
        </div>

        {/* روابط التنقل (Navigation) */}
        <nav className="flex-1 overflow-y-auto custom-scrollbar py-6 px-4 space-y-2">
          <p className="px-3 text-[10px] font-black tracking-widest text-slate-500 uppercase mb-2">لوحة القيادة</p>
          {sidebarLinks.map(link => (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === link.id 
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-inner' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                {link.icon}
                <span>{link.name}</span>
              </div>
              {activeTab === link.id && <ChevronLeft size={16} className="text-cyan-500" />}
            </button>
          ))}
        </nav>

        {/* تذييل الشريط الجانبي (تسجيل الخروج) */}
        <div className="p-4 border-t border-slate-800/80">
          <Link to="/" className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors">
            <LogOut size={18} />
            <span>تسجيل الخروج</span>
          </Link>
        </div>
      </aside>

      {/* ========================================= */}
      {/* 2. منطقة المحتوى الرئيسية (Main Content) */}
      {/* ========================================= */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[#030712]">
        
        {/* إضاءة خلفية ناعمة */}
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none"></div>

        {/* شريط الأدوات العلوي (Topbar) */}
        <header className="h-20 border-b border-slate-800/80 bg-[#0b1120]/50 backdrop-blur-xl flex items-center justify-between px-8 relative z-10 shrink-0">
          <div className="flex items-center gap-4 w-full max-w-md">
            <div className="relative w-full group">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={16} />
              <input 
                type="text" 
                placeholder="ابحث عن نظام، ترخيص، أو مقال..." 
                className="w-full bg-slate-900 border border-slate-800 rounded-full py-2.5 pr-11 pl-4 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span className="text-[11px] font-bold text-emerald-300 tracking-wider">الاتصال مشفر وآمن</span>
            </div>
            <button className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-600 transition-all relative">
              <Bell size={18} />
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse border border-slate-900"></span>
            </button>
          </div>
        </header>

        {/* المحتوى المتغير (Dynamic Content) */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 relative z-10 custom-scrollbar">
          
          {activeTab === 'overview' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
              
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="heading-xeriv text-3xl font-black text-white">نظرة عامة على الأنظمة</h2>
                  <p className="text-sm text-slate-400 mt-2">إليك ملخص سريع لحالة حسابك وتراخيصك الحالية.</p>
                </div>
                <Link to="/systems" className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-[0_0_15px_rgba(8,145,178,0.3)] flex items-center gap-2 w-fit">
                  تصفح أنظمة جديدة <ArrowUpLeft size={16} />
                </Link>
              </div>

              {/* بطاقات الإحصائيات (Stats Widgets) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-cyan-500/10 rounded-xl text-cyan-400"><Terminal size={20} /></div>
                    <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">مُفعّل</span>
                  </div>
                  <p className="text-3xl font-black text-white font-mono">1</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">تراخيص الأنظمة النشطة (B2B)</p>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400"><Activity size={20} /></div>
                  </div>
                  <p className="text-3xl font-black text-white font-mono">14</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">المقالات والتحليلات المحفوظة</p>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400"><Zap size={20} /></div>
                  </div>
                  <p className="text-3xl font-black text-white font-mono">{user.exp}</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">رصيد الخبرة (EXP)</p>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-rose-500/10 rounded-xl text-rose-400"><AlertTriangle size={20} /></div>
                  </div>
                  <p className="text-lg font-black text-white mt-1.5">لا توجد تنبيهات</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">حالة الأمان والمدفوعات</p>
                </div>
              </div>

              {/* تراخيصي (My Licenses) + أحدث المقالات (Recent Pulse) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
                
                {/* قائمة التراخيص النشطة */}
                <div className="lg:col-span-8 bg-[#0b1120]/80 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col">
                  <h3 className="text-lg font-black text-white mb-6 flex items-center gap-2">
                    <Terminal className="text-cyan-400" size={20} /> تراخيص الأنظمة الخاصة بي
                  </h3>
                  
                  <div className="bg-slate-900/50 border border-slate-800 hover:border-cyan-500/30 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-6 transition-all group mt-auto mb-auto">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                      <div className="w-14 h-14 bg-cyan-950/50 border border-cyan-500/30 rounded-xl flex items-center justify-center text-cyan-400 shrink-0">
                        <MonitorSmartphone size={24} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="heading-xeriv font-black text-white text-base">XERIV ERP & POS</h4>
                          <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                            <CheckCircle2 size={10} /> نشط
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 font-mono tracking-wider">License: XRV-9942-AXB-2026</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto">
                      <button className="flex-1 md:flex-none bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors">
                        تحميل (v2.1)
                      </button>
                      <button className="flex-1 md:flex-none bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black px-4 py-2.5 rounded-lg transition-colors shadow-lg">
                        لوحة النظام
                      </button>
                    </div>
                  </div>
                </div>

                {/* أحدث ما تم رصده في Pulse */}
                <div className="lg:col-span-4 bg-[#0b1120]/80 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                      <Activity className="text-indigo-400" size={20} /> مقالات محفوظة
                    </h3>
                    <Link to="/pulse" className="text-xs font-bold text-indigo-400 hover:text-indigo-300">المرصد كامل ➔</Link>
                  </div>

                  <div className="space-y-4 flex-1">
                    <Link to="/article/1" className="block bg-slate-900 hover:bg-slate-800 border border-slate-800/80 p-4 rounded-2xl transition-all">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 mb-1.5">
                        <Clock size={12} /> منذ يومين
                      </div>
                      <h4 className="text-sm font-bold text-slate-200 line-clamp-2 leading-snug">
                        كيف تبني نظام POS متكامل بـ Electron.js وتتجاوز مشكلة الاتصال بالإنترنت؟
                      </h4>
                    </Link>
                    <div className="block bg-slate-900 border border-slate-800/80 p-4 rounded-2xl opacity-60">
                      <h4 className="text-sm font-bold text-slate-400 line-clamp-2 leading-snug">
                        وداعاً للاشتراكات: كيف تبني AI Agent خاصاً بشركتك بـ 5 دولارات شهرياً
                      </h4>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* الرسالة التحذيرية المؤقتة للأجنحة التي لم تبرمج بعد داخل لوحة القيادة */}
          {activeTab !== 'overview' && (
            <div className="h-full flex flex-col items-center justify-center text-center animate-fade-in-up mt-20">
              <Hexagon size={64} className="text-slate-700 mb-6" strokeWidth={1} />
              <h2 className="heading-xeriv text-3xl font-black text-white mb-2">جاري تجهيز هذا الجناح</h2>
              <p className="text-slate-400 max-w-md">أنت تحاول الوصول إلى جناح ( {sidebarLinks.find(l => l.id === activeTab)?.name} ) وهو حالياً قيد التطوير في مركز الهندسة. سيتم إطلاقه قريباً.</p>
              <button onClick={() => setActiveTab('overview')} className="mt-8 bg-cyan-600/10 text-cyan-400 border border-cyan-500/30 px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-cyan-600 hover:text-white transition-all">
                العودة للوحة الرئيسية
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

## `XERIV\src\pages\LandingPage.jsx`

```javascript
import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, Activity, BookOpen, ShieldCheck, ArrowUpLeft, ChevronDown } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      
      {/* ========================================= */}
      {/* 1. الحاوية السينمائية (The Cinematic Hero) */}
      {/* ========================================= */}
      <div className="relative w-full h-screen flex items-center justify-center overflow-hidden">
        
{/* فيديو الخلفية التكنولوجي */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-screen"
        >
          {/* رابط فيديو احترافي ومستقر للخوادم والبيانات */}
          <source src="https://cdn.coverr.co/videos/coverr-server-room-4712/1080p.mp4" type="video/mp4" />
        </video>

        {/* طبقات التدرج اللوني (Overlays) لدمج الفيديو مع الخلفية وإبراز النص */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/90 via-[#030712]/50 to-[#030712]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-transparent to-transparent"></div>

        {/* المحتوى المركزي */}
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto flex flex-col items-center animate-fade-in-up mt-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-black tracking-widest uppercase mb-8 backdrop-blur-md shadow-[0_0_20px_rgba(34,211,238,0.1)]">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse"></span>
            Xeriv Ecosystem 1.0
          </div>
          
          <h1 className="heading-xeriv text-5xl md:text-7xl font-black text-white leading-[1.2] mb-6 tracking-tight">
            نهندس أنظمة الأعمال، <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500">
              ونبني عقول المستقبل.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10 font-medium">
            نحن لسنا مجرد وكالة برمجيات؛ نحن بيئة متكاملة. من أنظمة الإدارة المعقدة (B2B) التي تضاعف أرباحك، إلى المرصد التقني الذي يبقيك في صدارة وادي السيليكون.
          </p>

          <button 
            onClick={() => document.getElementById('ecosystem').scrollIntoView({ behavior: 'smooth' })}
            className="bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-4 rounded-full font-black flex items-center gap-2 transition-all shadow-[0_0_30px_rgba(8,145,178,0.4)] hover:scale-105"
          >
            استكشف الأجنحة <ChevronDown size={18} />
          </button>
        </div>
      </div>

      {/* ========================================= */}
      {/* 2. شبكة النظام البيئي (Ecosystem Grid) */}
      {/* ========================================= */}
      <div id="ecosystem" className="relative bg-[#030712] py-24 px-6 z-20 border-t border-slate-800/50">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-sm font-black text-cyan-500 tracking-[0.2em] uppercase font-mono">The Infrastructure</h2>
            <h3 className="heading-xeriv text-3xl md:text-4xl font-black text-white">اختر الجناح الذي تريده</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* 1. Systems (مفتوح) */}
            <Link to="/systems" className="group relative bg-[#0b1120] border border-slate-800 hover:border-cyan-500/50 rounded-3xl p-8 md:p-10 overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(8,145,178,0.15)] flex flex-col justify-between h-[320px]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-cyan-500/20 transition-all"></div>
              
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Layers size={28} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group-hover:bg-cyan-500 group-hover:text-slate-900 group-hover:border-cyan-400 transition-all">
                  <ArrowUpLeft size={20} />
                </div>
              </div>
              
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-cyan-400 tracking-widest uppercase font-mono">Xeriv Systems</span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-emerald-500/30">Live</span>
                </div>
                <h4 className="heading-xeriv text-2xl font-black text-white">أنظمة وحلول الأعمال (B2B)</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  ترسانة من البرمجيات القوية (Mini ERP, POS, Trading Bots) مصممة لتسريع نمو شركتك وأتمتة عملياتك بالكامل.
                </p>
              </div>
            </Link>

            {/* 2. Pulse (مفتوح) */}
            <Link to="/pulse" className="group relative bg-[#0b1120] border border-slate-800 hover:border-indigo-500/50 rounded-3xl p-8 md:p-10 overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(99,102,241,0.15)] flex flex-col justify-between h-[320px]">
              <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-indigo-500/20 transition-all"></div>
              
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Activity size={28} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group-hover:bg-indigo-500 group-hover:text-white group-hover:border-indigo-400 transition-all">
                  <ArrowUpLeft size={20} />
                </div>
              </div>
              
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-indigo-400 tracking-widest uppercase font-mono">Xeriv Pulse</span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-emerald-500/30">Live</span>
                </div>
                <h4 className="heading-xeriv text-2xl font-black text-white">المرصد والمقالات التقنية</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  نبض وادي السيليكون في شاشتك. تحليلات عميقة، أدوات ذكاء اصطناعي، ومقالات تفصيلية تنقل معرفتك للمستوى التالي.
                </p>
              </div>
            </Link>

            {/* 3. Forge (قريباً) */}
            <div className="relative bg-[#050914] border border-slate-800/50 rounded-3xl p-8 md:p-10 flex flex-col justify-between h-[320px] opacity-60 cursor-not-allowed">
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-slate-800/50 border border-slate-700 flex items-center justify-center text-slate-500">
                  <BookOpen size={28} strokeWidth={1.5} />
                </div>
              </div>
              
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-slate-500 tracking-widest uppercase font-mono">Xeriv Forge</span>
                  <span className="bg-amber-500/10 text-amber-500 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-amber-500/20">Coming Soon</span>
                </div>
                <h4 className="heading-xeriv text-2xl font-black text-slate-300">أكاديمية المهندسين</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  مصنع العقول. شهادات مهنية خارقة وكراش كورسات تبنيك من الصفر المطلق إلى الاحتراف المعماري. (جاري التجهيز).
                </p>
              </div>
            </div>

            {/* 4. Prime (قريباً) */}
            <div className="relative bg-[#050914] border border-slate-800/50 rounded-3xl p-8 md:p-10 flex flex-col justify-between h-[320px] opacity-60 cursor-not-allowed">
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-slate-800/50 border border-slate-700 flex items-center justify-center text-slate-500">
                  <ShieldCheck size={28} strokeWidth={1.5} />
                </div>
              </div>
              
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-slate-500 tracking-widest uppercase font-mono">Xeriv Prime</span>
                  <span className="bg-amber-500/10 text-amber-500 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-amber-500/20">Coming Soon</span>
                </div>
                <h4 className="heading-xeriv text-2xl font-black text-slate-300">مركز الاعتماد والتقييم</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  امتحانات تحديد المستوى، وشارات رقمية مشفرة تثبت كفاءتك التقنية للشركات العالمية. (جاري التجهيز).
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
      
    </div>
  );
};

export default LandingPage;
```

---

## `XERIV\src\pages\Pulse.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Activity, Clock, ArrowUpLeft, Zap, Sparkles, BookOpen, Loader2 } from 'lucide-react';

const Pulse = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res = await axios.get('http://localhost:5001/api/articles/latest');
        if (res.data.success) {
          setArticles(res.data.data);
        }
      } catch (error) {
        console.error("Error fetching articles:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticles();
  }, []);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('ar-EG', options);
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative overflow-hidden">
      <div className="absolute top-20 right-10 w-[400px] h-[400px] bg-indigo-900/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-7xl mx-auto space-y-16 relative z-10">
        
        {/* الترويسة */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-slate-800/80 pb-8">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase text-indigo-400">
              <Activity size={14} className="animate-pulse" />
              <span>XERIV Pulse — The Radar</span>
            </div>
            <h1 className="heading-xeriv text-4xl md:text-5xl font-black text-white leading-tight">
              نبض <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">التكنولوجيا.</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              تحليلات هندسية، أدلة تطبيقية، وأسرار وادي السيليكون التقنية. هنا نكتب بشغف للمهندسين والمؤسسين الذين يرفضون السطحية.
            </p>
          </div>
          <div className="bg-[#0b1120] border border-slate-800 rounded-2xl p-5 flex flex-col justify-center shrink-0 w-full md:w-64">
            <span className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">النشرة البريدية</span>
            <p className="text-white font-bold text-sm mb-4">انضم لـ 500+ مطور يستقبلون شفراتنا الأسبوعية.</p>
            <Link to="/auth" className="w-full bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold py-2.5 rounded-xl transition-colors flex justify-center items-center gap-2">
              <Sparkles size={14} className="text-cyan-400" /> اشترك مجاناً
            </Link>
          </div>
        </div>

        {/* شبكة المقالات */}
        {loading ? (
          <div className="flex justify-center items-center py-20 text-indigo-400">
            <Loader2 size={40} className="animate-spin" />
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-20 text-slate-500 font-bold text-xl">
            لا توجد مقالات حالياً. استخدم AutoFactory لتوليد المقالات!
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* المقال الرئيسي (الأحدث) */}
            <div className="lg:col-span-8">
              <Link to={`/article/${articles[0]._id}`} className="group block bg-[#0b1120] border border-slate-800 hover:border-indigo-500/40 rounded-3xl p-6 md:p-10 transition-all duration-300 h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-indigo-500/20 transition-all"></div>
                <div className="relative z-10 flex flex-col h-full justify-between gap-8">
                  <div className="flex justify-between items-start gap-4">
                    <span className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 text-xs font-black px-3 py-1.5 rounded-lg border border-indigo-500/30">
                      <Zap size={14} className="text-amber-400" /> مقال مميز (أحدث إصدار)
                    </span>
                    <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-indigo-500 group-hover:text-white group-hover:border-indigo-400 transition-all">
                      <ArrowUpLeft size={18} />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
                      <span className="uppercase tracking-wider text-cyan-400">XERIV Exclusive</span>
                      <span>•</span>
                      <span>{formatDate(articles[0].createdAt)}</span>
                    </div>
                    <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white leading-tight group-hover:text-indigo-100 transition-colors">
                      {articles[0].articleTitle}
                    </h2>
                    <p className="text-slate-400 text-base md:text-lg leading-relaxed">
                      {articles[0].articleExcerpt}
                    </p>
                  </div>
                </div>
              </Link>
            </div>

            {/* باقي المقالات القائمة الجانبية */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <h3 className="text-sm font-black text-slate-400 tracking-widest uppercase mb-2 flex items-center gap-2">
                <BookOpen size={16} className="text-cyan-400" /> أرشيف المقالات
              </h3>
              {articles.slice(1).map((article) => (
                <Link key={article._id} to={`/article/${article._id}`} className="group block bg-[#0b1120] border border-slate-800/80 hover:border-slate-600 rounded-2xl p-5 transition-all hover:bg-slate-900/80">
                  <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500 mb-3">
                    <span className="uppercase text-indigo-400">Tech & Auto</span>
                    <span>•</span>
                    <span>{formatDate(article.createdAt)}</span>
                  </div>
                  <h4 className="heading-xeriv text-lg font-bold text-slate-200 mb-2 group-hover:text-white transition-colors leading-snug">
                    {article.articleTitle}
                  </h4>
                  <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">
                    {article.articleExcerpt}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Pulse;
```

---

## `XERIV\src\pages\Systems.jsx`

```javascript
import React from 'react';
import { Briefcase, BarChart, Server, MonitorSmartphone, Calendar, CheckCircle, Hexagon, Terminal, ArrowUpLeft } from 'lucide-react';

const Systems = () => {
  const products = [
    {
      id: 1,
      title: "XERIV ERP & POS System",
      category: "Desktop / Enterprise",
      tech: ["Electron", "React", "SQLite", "Tailwind"],
      results: "سرعة تنفيذ 0.1s مع دعم كامل للعمل بلا إنترنت (Offline-First).",
      desc: "نظام إدارة موارد متكامل ونقاط بيع مخصص للشركات. يتميز بمحرك قيود مخصص، قاعدة بيانات محلية فائقة السرعة، وتصميم زجاجي (Glassmorphism) يسهل على الموظفين استخدامه بدون تدريب.",
      icon: <MonitorSmartphone className="text-cyan-400" size={28} strokeWidth={1.5} />,
      glow: "group-hover:bg-cyan-500/20",
      border: "hover:border-cyan-500/50"
    },
    {
      id: 2,
      title: "Phoenix Algorithmic Bot",
      category: "FinTech / Quantitative AI",
      tech: ["Python", "XGBoost", "Binance API", "MQL5"],
      results: "أتمتة استراتيجيات (SMC & ICT) بسرعة استجابة 0.02 ثانية.",
      desc: "بوت تداول خوارزمي متقدم يعمل على تحليل البيانات الزمنية (Time-Series) وتنفيذ أوامر التداول آلياً بناءً على مؤشرات زلازل الأسعار (Z-Score) وإدارة مخاطر صارمة لحماية رأس المال.",
      icon: <BarChart className="text-blue-400" size={28} strokeWidth={1.5} />,
      glow: "group-hover:bg-blue-500/20",
      border: "hover:border-blue-500/50"
    },
    {
      id: 3,
      title: "Vision & DSP Engines",
      category: "AI Integration / Vision",
      tech: ["OpenCV", "MediaPipe", "Node.js", "Python"],
      results: "دقة 99% في التعرف على الإيماءات وتحليل الإشارات المعقدة.",
      desc: "محركات ذكاء اصطناعي مخصصة قادرة على قراءة حركات الجسم في الوقت الفعلي، ومعالجة الصوت الرقمي المتقدم للأنظمة الأمنية والطبية والصناعية.",
      icon: <Server className="text-indigo-400" size={28} strokeWidth={1.5} />,
      glow: "group-hover:bg-indigo-500/20",
      border: "hover:border-indigo-500/50"
    }
  ];

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative overflow-hidden flex flex-col items-center">
      
      {/* إضاءات الخلفية */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[150px] pointer-events-none"></div>
      
      <div className="w-full max-w-7xl mx-auto space-y-20 relative z-10">
        
        {/* ========================================= */}
        {/* الترويسة (Hero Section) */}
        {/* ========================================= */}
        <div className="text-center space-y-6 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 bg-[#0b1120] border border-cyan-500/30 px-4 py-2 rounded-full text-xs font-black tracking-widest uppercase text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.15)]">
            <Terminal size={14} />
            <span>XERIV Systems — B2B Solutions</span>
          </div>
          
          <h1 className="heading-xeriv text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight max-w-4xl mx-auto">
            نحن لا نكتب الكود فحسب.. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400">
              نحن نهندس أنظمة تضاعف أرباحك.
            </span>
          </h1>
          
          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
            من أنظمة إدارة الموارد (ERP) المعقدة، إلى بوتات التداول الكمي ومحركات الذكاء الاصطناعي. 
            نوفر لشركتك بنية تحتية برمجية صلبة، سريعة، وقابلة للتوسع اللانهائي.
          </p>
        </div>

        {/* ========================================= */}
        {/* معرض الأنظمة والبرمجيات (Products Catalog) */}
        {/* ========================================= */}
        <div>
          <div className="flex items-center gap-3 mb-10 border-b border-slate-800/80 pb-4">
            <Hexagon className="text-cyan-500" size={24} />
            <h2 className="heading-xeriv text-2xl font-black text-white">
              ترسانة الأنظمة والبرمجيات (Software Arsenal)
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div 
                key={product.id} 
                className={`bg-[#0b1120] border border-slate-800 rounded-3xl p-8 transition-all duration-300 group flex flex-col h-full relative overflow-hidden ${product.border} hover:shadow-[0_0_35px_rgba(34,211,238,0.1)]`}
              >
                {/* توهج داخلي عند المرور */}
                <div className={`absolute -bottom-20 -right-20 w-64 h-64 rounded-full blur-[80px] pointer-events-none transition-all duration-500 opacity-0 group-hover:opacity-100 ${product.glow}`}></div>
                
                <div className="flex justify-between items-start mb-6 relative z-10">
                  <div className="bg-slate-900/80 border border-slate-700/50 p-4 rounded-2xl shadow-inner">
                    {product.icon}
                  </div>
                  <span className="text-[10px] font-black tracking-wider uppercase text-slate-400 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800">
                    {product.category}
                  </span>
                </div>
                
                <h3 className="heading-xeriv text-2xl font-black text-white mb-3 relative z-10">
                  {product.title}
                </h3>
                
                <p className="text-slate-400 text-sm leading-[1.8] mb-8 flex-grow relative z-10">
                  {product.desc}
                </p>
                
                <div className="space-y-5 mt-auto relative z-10">
                  <div className="bg-[#030712]/50 border border-slate-800 rounded-xl p-4 flex items-start gap-3">
                    <CheckCircle className="text-emerald-400 mt-0.5 shrink-0" size={16} />
                    <span className="text-xs font-bold text-slate-300 leading-relaxed">{product.results}</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/60">
                    {product.tech.map((t, index) => (
                      <span key={index} className="text-[10px] font-mono text-cyan-200/70 bg-cyan-950/30 px-2.5 py-1 rounded-md border border-cyan-900/50">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ========================================= */}
        {/* الدعوة لاتخاذ إجراء (B2B CTA Booking) */}
        {/* ========================================= */}
        <div className="bg-gradient-to-r from-[#0b1120] to-[#0a192f] border border-cyan-900/50 rounded-3xl p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-10 shadow-2xl relative overflow-hidden">
          {/* خط علوي مضيء */}
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-70"></div>
          
          <div className="md:w-2/3 space-y-4 relative z-10">
            <span className="text-xs font-black text-cyan-400 tracking-widest uppercase">XERIV Enterprise Consulting</span>
            <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white leading-tight">
              هل يواجه مشروعك تعقيدات هندسية؟
            </h2>
            <p className="text-slate-400 leading-relaxed text-sm md:text-base">
              توقف عن إضاعة الوقت والميزانية مع الهواة. احجز جلسة استشارية تقنية لنناقش المعمارية البرمجية الصحيحة لمشروعك، وكيف نحوله إلى نظام قوي قابل للتوسع.
            </p>
          </div>
          
          <div className="md:w-1/3 w-full flex justify-end relative z-10">
            <button className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 text-white font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_0_25px_rgba(8,145,178,0.4)] hover:scale-105 hover:-translate-y-1">
              <Calendar size={20} />
              احجز مكالمة استشارية
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Systems;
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
    "mongoose": "^9.13.1"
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
const Article = require('./models/Article');
const authRoutes = require('./routes/authRoutes');

// التحقق الصارم من متغيرات البيئة قبل الإقلاع
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error('🚨 خطأ قاتل: تأكد من تعريف MONGO_URI و JWT_SECRET داخل ملف .env');
    process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// الاتصال بقاعدة البيانات
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to XERIV Database (MongoDB)'))
  .catch((err) => console.error('❌ MongoDB Error:', err.message));

// مسارات المصادقة وبوابة العملاء
app.use('/api/auth', authRoutes);

// 1. مسار استقبال المقالات من AutoFactory
app.post('/api/articles', async (req, res) => {
    try {
        const { articleTitle, articleExcerpt, sections } = req.body;
        
        if (!articleTitle) return res.status(400).json({ error: 'العنوان مطلوب' });

        const newArticle = new Article({
            articleTitle,
            articleExcerpt: articleExcerpt || 'مقال تقني جديد من XERIV Pulse',
            sections: sections || []
        });

        const savedArticle = await newArticle.save();
        console.log(`📥 تم استلام وحفظ مقال جديد: ${articleTitle}`);
        
        res.status(201).json({ success: true, articleId: savedArticle._id });
    } catch (error) {
        console.error('❌ خطأ في حفظ المقال:', error);
        res.status(500).json({ success: false, error: 'تعذر حفظ المقال' });
    }
});

// 2. مسار جلب آخر المقالات لصفحة Pulse
app.get('/api/articles/latest', async (req, res) => {
    try {
        const articles = await Article.find().sort({ createdAt: -1 }).limit(10);
        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المقالات' });
    }
});

// 3. مسار جلب مقال محدد بالـ ID لصفحة Article Details
app.get('/api/articles/:id', async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المقال غير موجود' });
        
        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المقال' });
    }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 XERIV Backend Server is running on port ${PORT}`);
});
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
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ success: false, error: 'جلسة الدخول منتهية أو غير صالحة.' });
    }
};

module.exports = { protect };
```

---

## `xeriv-backend\models\Article.js`

```javascript
const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
    articleTitle: { type: String, required: true },
    articleExcerpt: { type: String, required: true },
    sections: [{
        heading: { type: String },
        body: { type: String }
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Article', articleSchema);
```

---

## `xeriv-backend\models\User.js`

```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['client', 'admin'], default: 'client' },
    companyName: { type: String, default: '' },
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
const Article = require('./models/Article');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// الاتصال بقاعدة البيانات
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to XERIV Database (MongoDB)'))
  .catch((err) => console.error('❌ MongoDB Error:', err.message));

// 1. مسار استقبال المقالات من AutoFactory
app.post('/api/articles', async (req, res) => {
    try {
        const { articleTitle, articleExcerpt, sections } = req.body;
        
        if (!articleTitle) return res.status(400).json({ error: 'العنوان مطلوب' });

        const newArticle = new Article({
            articleTitle,
            articleExcerpt: articleExcerpt || 'مقال تقني جديد من XERIV Pulse',
            sections: sections || []
        });

        const savedArticle = await newArticle.save();
        console.log(`📥 تم استلام وحفظ مقال جديد: ${articleTitle}`);
        
        res.status(201).json({ success: true, articleId: savedArticle._id });
    } catch (error) {
        console.error('❌ خطأ في حفظ المقال:', error);
        res.status(500).json({ success: false, error: 'تعذر حفظ المقال' });
    }
});

// 2. مسار جلب آخر المقالات لصفحة Pulse
app.get('/api/articles/latest', async (req, res) => {
    try {
        const articles = await Article.find().sort({ createdAt: -1 }).limit(10);
        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المقالات' });
    }
});

// 3. مسار جلب مقال محدد بالـ ID لصفحة Article Details
app.get('/api/articles/:id', async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المقال غير موجود' });
        
        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المقال' });
    }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 XERIV Backend Server is running on port ${PORT}`);
});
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

// إنشاء حساب جديد (Register)
router.post('/register', async (req, res) => {
    try {
        const { fullName, email, password, companyName } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({ success: false, error: 'يرجى ملء جميع الحقول المطلوبة.' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, error: 'هذا البريد الإلكتروني مسجل مسبقاً.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            fullName,
            email,
            password: hashedPassword,
            companyName
        });

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                companyName: user.companyName
            }
        });
    } catch (error) {
        console.error('❌ Register Error:', error.message);
        res.status(500).json({ success: false, error: 'حدث خطأ أثناء إنشاء الحساب.' });
    }
});

// تسجيل الدخول (Login)
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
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

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                companyName: user.companyName
            }
        });
    } catch (error) {
        console.error('❌ Login Error:', error.message);
        res.status(500).json({ success: false, error: 'حدث خطأ أثناء تسجيل الدخول.' });
    }
});

// جلب بيانات المستخدم الحالي (Protected Route)
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب بيانات الحساب.' });
    }
});

module.exports = router;
```

---


```

---

## `xeriv8-12.md`

```markdown
# Project Structure

```text
platformauto/
    ├── extract_code.py
    ├── xeriv.md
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
            ├── Footer.jsx
            ├── Navbar.jsx
            ├── RichArticleRenderer.jsx
            ├── RouteGuards.jsx
            ├── SectionContentEditor.jsx
        ├── contexts/
            ├── AuthContext.jsx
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

OUTPUT_FILE = "xeriv8-12.md"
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

## `xeriv.md`

```markdown
# Project Structure

```text
platformauto/
    ├── extract_code.py
    ├── xeriv.md
├── XERIV/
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
            ├── Footer.jsx
            ├── Navbar.jsx
        ├── contexts/
        ├── layouts/
            ├── MainLayout.jsx
        ├── pages/
            ├── ArticleDetails.jsx
            ├── Auth.jsx
            ├── Dashboard.jsx
            ├── LandingPage.jsx
            ├── Pulse.jsx
            ├── Systems.jsx
        ├── utils/
├── models/
├── xeriv-backend/
    ├── .env
    ├── package.json
    ├── server.js
    ├── middleware/
        ├── authMiddleware.js
    ├── models/
        ├── Article.js
        ├── User.js
        ├── server.js
    ├── routes/
        ├── authRoutes.js
```


---

# Source Code

## `extract_code.py`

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

## `xeriv.md`

```markdown

```

---

## `XERIV\README.md`

```markdown
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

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
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>xeriv</title>
  </head>
  <body>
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
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})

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
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import LandingPage from './pages/LandingPage';
import Systems from './pages/Systems';
import Pulse from './pages/Pulse';
import ArticleDetails from './pages/ArticleDetails';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard'; // 👈 استيراد لوحة القيادة المركزية

const App = () => {
  return (
    <Router>
      <div 
        className="bg-[#030712] min-h-screen text-slate-300 font-sans flex flex-col overflow-x-hidden selection:bg-cyan-500/30 selection:text-cyan-100" 
        dir="rtl"
      >
        <MainLayout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/systems" element={<Systems />} />
            <Route path="/pulse" element={<Pulse />} />
            <Route path="/article/:id" element={<ArticleDetails />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<Dashboard />} /> {/* 👈 مسار لوحة القيادة */}
          </Routes>
        </MainLayout>
      </div>
    </Router>
  );
};

export default App;
```

---

## `XERIV\src\index.css`

```css
@import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@400;600;700;800;900&family=Readex+Pro:wght@300;400;500;600;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-[#030712] text-slate-300 font-sans antialiased overflow-x-hidden;
    font-family: 'Readex Pro', sans-serif;
  }
  
  h1, h2, h3, h4, h5, h6, .heading-xeriv {
    font-family: 'Alexandria', sans-serif;
  }

  ::selection {
    @apply bg-cyan-500/30 text-cyan-100;
  }
}

@layer utilities {
  .animate-fade-in-up {
    animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
  
  .glass-panel {
    @apply bg-[#0b1120]/80 backdrop-blur-xl border border-slate-800 shadow-2xl;
  }
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: #030712; }
::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
::-webkit-scrollbar-thumb:hover { background: #06b6d4; }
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

## `XERIV\src\components\Footer.jsx`

```javascript
import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-[#030712] border-t border-slate-800/50 py-8 text-center text-slate-500 text-xs font-bold">
      <p>جميع الحقوق محفوظة © {new Date().getFullYear()} - إمبراطورية XERIV.</p>
    </footer>
  );
};

export default Footer;
```

---

## `XERIV\src\components\Navbar.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Hexagon, Layers, Activity, User, ChevronLeft } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { path: '/systems', name: 'Systems', desc: 'الأنظمة والحلول', icon: <Layers size={16} /> },
    { path: '/pulse', name: 'Pulse', desc: 'المرصد والمقالات', icon: <Activity size={16} /> },
  ];

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-[#030712]/80 backdrop-blur-xl border-b border-slate-800/80 py-3' : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex justify-between items-center">
        
        {/* اللوجو - XERIV */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative flex items-center justify-center">
            <Hexagon size={32} className="text-cyan-500 group-hover:text-cyan-400 transition-colors" strokeWidth={1.5} />
            <div className="absolute w-2 h-2 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,211,238,0.8)]"></div>
          </div>
          <span className="text-2xl font-black text-white tracking-[0.2em] font-mono mt-1">
            XERIV
          </span>
        </Link>

        {/* الروابط المركزية (لشاشات الديسكتوب) */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = location.pathname.includes(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className="group flex items-center gap-2 relative"
              >
                <div className={`transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-300'}`}>
                  {link.icon}
                </div>
                <span className={`text-sm font-black uppercase tracking-widest transition-colors ${isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                  {link.name}
                </span>
                {isActive && (
                  <div className="absolute -bottom-3 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
                )}
              </Link>
            );
          })}
        </div>

        {/* بوابة العملاء (SSO) */}
        <Link 
          to="/auth" 
          className="bg-slate-900/50 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-white px-5 py-2.5 rounded-full font-bold text-xs flex items-center gap-2 transition-all shadow-lg backdrop-blur-sm group"
        >
          <User size={16} className="text-cyan-400" />
          <span className="tracking-wide">بوابة العملاء</span>
          <ChevronLeft size={14} className="text-slate-500 group-hover:text-white group-hover:-translate-x-1 transition-all" />
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
```

---

## `XERIV\src\layouts\MainLayout.jsx`

```javascript
import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const MainLayout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen" dir="rtl">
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

## `XERIV\src\pages\ArticleDetails.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Clock, User, Share2, MonitorSmartphone, Zap, CheckCircle2, Hexagon, Loader2 } from 'lucide-react';

const ArticleDetails = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchArticle = async () => {
      try {
        const res = await axios.get(`http://localhost:5001/api/articles/${id}`);
        if (res.data.success) {
          setArticle(res.data.data);
        }
      } catch (error) {
        console.error("Error fetching article:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-32 text-cyan-500">
        <Loader2 size={48} className="animate-spin mb-4" />
        <h2 className="heading-xeriv text-xl text-white">جاري تحميل المعرفة...</h2>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-32">
        <h2 className="heading-xeriv text-3xl text-rose-500">المقال غير موجود أو تم حذفه!</h2>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-96 bg-indigo-900/10 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="w-full max-w-4xl mx-auto relative z-10">
        
        {/* ترويسة المقال */}
        <div className="mb-12 space-y-6 border-b border-slate-800/80 pb-10">
          <Link to="/pulse" className="inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors font-bold text-sm">
            <ArrowRight size={16} /> العودة لمرصد Pulse
          </Link>
          
          <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
            <span className="uppercase tracking-wider text-indigo-400">هندسة النظم التقنية</span>
            <span>•</span>
            <span className="flex items-center gap-1"><Clock size={14} /> مقال دسم</span>
            <span>•</span>
            <span>{formatDate(article.createdAt)}</span>
          </div>

          <h1 className="heading-xeriv text-4xl md:text-5xl font-black text-white leading-tight">
            {article.articleTitle}
          </h1>
          <p className="text-xl text-slate-400 font-medium leading-relaxed">
            {article.articleExcerpt}
          </p>

          <div className="flex items-center justify-between pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-cyan-900/40 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-black">MC</div>
              <div>
                <p className="text-white font-bold text-sm">مهندس الذكاء الاصطناعي</p>
                <p className="text-xs text-slate-400">المحرر التقني - XERIV Pulse</p>
              </div>
            </div>
            <button className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 w-10 h-10 rounded-full flex items-center justify-center transition-colors">
              <Share2 size={16} />
            </button>
          </div>
        </div>

        {/* محتوى المقال (الفصول) */}
        <div className="text-slate-300 text-lg leading-[2.2] space-y-8 font-medium">
          {article.sections.map((section, idx) => (
            <div key={idx} className="mb-10">
              <h2 className="heading-xeriv text-2xl font-black text-white mb-6 text-cyan-400">
                {section.heading}
              </h2>
              <p className="whitespace-pre-line text-slate-300">
                {section.body}
              </p>
              
              {/* الفخ التسويقي يظهر بعد الفصل الثاني كفاصل استراتيجي */}
              {idx === 1 && (
                <div className="my-14 bg-gradient-to-r from-[#0b1120] to-[#071324] border border-cyan-500/30 rounded-3xl p-8 md:p-10 shadow-[0_0_40px_rgba(34,211,238,0.1)] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-cyan-400 to-blue-600"></div>
                  <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-cyan-500/20 transition-all"></div>
                  <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    <div className="w-20 h-20 shrink-0 bg-cyan-950/50 border border-cyan-500/30 rounded-2xl flex items-center justify-center text-cyan-400 shadow-inner">
                      <MonitorSmartphone size={40} strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 text-center md:text-right space-y-3">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-black tracking-widest uppercase text-cyan-400 bg-cyan-950/50 px-3 py-1 rounded-full mb-1">
                        <Zap size={12} className="animate-pulse" /> حلول جاهزة للشركات
                      </div>
                      <h3 className="heading-xeriv text-2xl font-black text-white">لماذا تكتفي بالأدوات إذا كان يمكنك امتلاك النظام بالكامل؟</h3>
                      <p className="text-sm text-slate-400 leading-relaxed max-w-lg">
                        نحن في XERIV نبني أنظمة ERP و POS متكاملة باستخدام أحدث التقنيات لعام 2026. أنظمة مصممة للعمل تحت الضغط وتتضمن أقوى محركات الذكاء الاصطناعي.
                      </p>
                    </div>
                    <div className="shrink-0 w-full md:w-auto">
                      <Link to="/systems" className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 text-white font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(8,145,178,0.4)] hover:scale-105">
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
        <div className="mt-16 pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-400">التصنيفات:</span>
            <span className="text-xs bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-lg font-mono">XERIV Pulse 2026</span>
            <span className="text-xs bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-lg font-mono">AI Ecosystem</span>
          </div>
          <Link to="/auth" className="text-sm font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-2 transition-colors">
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
import React, { useState } from 'react';
import { Hexagon, Mail, Lock, User, LogIn, UserPlus, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      navigate('/dashboard');
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      
      {/* ========================================= */}
      {/* فيديو الخلفية السينمائي */}
      {/* ========================================= */}
      <video 
        autoPlay 
        loop 
        muted 
        playsInline 
        className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-screen"
      >
        <source src="https://cdn.coverr.co/videos/coverr-server-room-4712/1080p.mp4" type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-[#030712]/80"></div>
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-900/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 bg-[#0b1120]/60 backdrop-blur-3xl border border-slate-800/80 rounded-[2rem] shadow-[0_0_50px_rgba(8,145,178,0.15)] overflow-hidden relative z-10 animate-fade-in-up">
        
        {/* ========================================= */}
        {/* القسم الأيمن: الرسالة التسويقية والهوية */}
        {/* ========================================= */}
        <div className="p-10 md:p-14 flex flex-col justify-center relative overflow-hidden border-b md:border-b-0 md:border-l border-slate-800/50">
          
          <Link to="/" className="inline-flex items-center gap-2 mb-10 group w-fit relative z-10">
            <Hexagon size={28} className="text-cyan-400 group-hover:text-cyan-300 transition-colors" strokeWidth={1.5} />
            <span className="text-xl font-black text-white tracking-[0.2em] font-mono">XERIV</span>
          </Link>

          <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white leading-tight mb-6 relative z-10">
            مرحباً بك في <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">
              مركز القيادة الموحد.
            </span>
          </h2>
          
          <p className="text-slate-400 text-sm leading-relaxed mb-8 relative z-10">
            حساب واحد يمنحك وصولاً كاملاً لإمبراطورية XERIV. أدر أنظمتك، اقرأ تحليلاتنا الحصرية، واستعد لانطلاق أكاديمية المهندسين.
          </p>

          <div className="space-y-4 relative z-10">
            <div className="flex items-center gap-3 text-sm text-slate-300 font-medium bg-slate-900/40 p-4 rounded-xl border border-slate-800/50 backdrop-blur-md">
              <ShieldCheck className="text-emerald-400 shrink-0" size={20} />
              <span>تشفير عسكري (End-to-End Encryption) لبياناتك.</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-300 font-medium bg-slate-900/40 p-4 rounded-xl border border-slate-800/50 backdrop-blur-md">
              <Zap className="text-amber-400 shrink-0" size={20} />
              <span>وصول فوري لتراخيص أنظمة (B2B) والمقالات المدفوعة.</span>
            </div>
          </div>
        </div>

        {/* ========================================= */}
        {/* القسم الأيسر: نموذج الدخول / التسجيل */}
        {/* ========================================= */}
        <div className="p-10 md:p-14 flex flex-col justify-center bg-[#050810]/80">
          
          <div className="flex bg-slate-900/80 border border-slate-800/80 p-1.5 rounded-2xl mb-10 relative">
            <button 
              onClick={() => setIsLogin(true)} 
              className={`flex-1 py-3 rounded-xl text-sm font-black transition-all z-10 ${isLogin ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              تسجيل الدخول
            </button>
            <button 
              onClick={() => setIsLogin(false)} 
              className={`flex-1 py-3 rounded-xl text-sm font-black transition-all z-10 ${!isLogin ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              حساب جديد
            </button>
            <div 
              className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-slate-800 border border-slate-700/50 rounded-xl shadow-md transition-all duration-300 ease-in-out`}
              style={{
                transform: isLogin ? 'translateX(0)' : 'translateX(-100%)',
                right: '6px'
              }}
            ></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 flex flex-col items-center">
            {!isLogin && (
              <div className="space-y-1.5 animate-fade-in-up w-full max-w-sm" style={{animationDuration: '0.3s'}}>
                <label className="text-[11px] font-black tracking-wider text-slate-500 uppercase w-full text-right block">الاسم الكامل</label>
                <div className="relative group w-full">
                  <User className="absolute right-4 top-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                  <input 
                    type="text" 
                    required 
                    placeholder="مثال: أحمد عبد الله"
                    className="w-full bg-slate-900/60 border border-slate-800/80 text-white rounded-xl py-3.5 pr-12 pl-4 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600 backdrop-blur-sm"
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5 w-full max-w-sm">
              <label className="text-[11px] font-black tracking-wider text-slate-500 uppercase w-full text-right block">البريد الإلكتروني</label>
              <div className="relative group w-full">
                <Mail className="absolute right-4 top-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                <input 
                  type="email" 
                  required 
                  dir="ltr"
                  placeholder="name@company.com"
                  className="w-full bg-slate-900/60 border border-slate-800/80 text-white rounded-xl py-3.5 pl-4 pr-12 text-left focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600 backdrop-blur-sm"
                  value={formData.email} 
                  onChange={(e) => setFormData({...formData, email: e.target.value})} 
                />
              </div>
            </div>

            <div className="space-y-1.5 w-full max-w-sm">
              <div className="flex justify-between items-center w-full">
                <label className="text-[11px] font-black tracking-wider text-slate-500 uppercase text-right">كلمة المرور</label>
                {isLogin && <a href="#" className="text-[11px] font-bold text-cyan-500 hover:text-cyan-400 transition-colors">نسيت الكلمة؟</a>}
              </div>
              <div className="relative group w-full">
                <Lock className="absolute right-4 top-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                <input 
                  type="password" 
                  required 
                  placeholder="••••••••"
                  className="w-full bg-slate-900/60 border border-slate-800/80 text-white rounded-xl py-3.5 pr-12 pl-4 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600 tracking-widest backdrop-blur-sm"
                  value={formData.password} 
                  onChange={(e) => setFormData({...formData, password: e.target.value})} 
                />
              </div>
            </div>

            <button 
              disabled={isLoading} 
              type="submit" 
              className="w-full max-w-sm bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-black py-4 rounded-xl transition-all flex justify-center items-center gap-2 mt-6 shadow-[0_0_20px_rgba(8,145,178,0.3)] hover:shadow-[0_0_30px_rgba(8,145,178,0.5)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  جاري المصادقة...
                </span>
              ) : isLogin ? (
                <>الدخول للنظام <LogIn size={18} className="transform scale-x-[-1]" /></>
              ) : (
                <>إنشاء حسابي الموحد <UserPlus size={18} className="transform scale-x-[-1]" /></>
              )}
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <Link to="/" className="text-xs font-bold text-slate-500 hover:text-white transition-colors flex items-center justify-center gap-1">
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

## `XERIV\src\pages\Dashboard.jsx`

```javascript
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  LayoutDashboard, Terminal, Activity, BookOpen, ShieldCheck, 
  Settings, LogOut, Bell, Search, Hexagon, Zap, ArrowUpLeft, 
  Clock, CheckCircle2, AlertTriangle, CreditCard, ChevronLeft,
  MonitorSmartphone // 👈 تم إضافة الأيقونة المفقودة هنا
} from 'lucide-react';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // بيانات العميل الوهمية (سيتم ربطها بـ Backend لاحقاً)
  const user = {
    name: "أحمد عبد الله",
    role: "Enterprise Member",
    exp: 2450,
    joinDate: "نوفمبر 2026"
  };

  const sidebarLinks = [
    { id: 'overview', name: 'نظرة عامة', icon: <LayoutDashboard size={18} /> },
    { id: 'licenses', name: 'تراخيص الأنظمة (B2B)', icon: <Terminal size={18} /> },
    { id: 'reading', name: 'مكتبة Pulse', icon: <Activity size={18} /> },
    { id: 'academy', name: 'الأكاديمية (قريباً)', icon: <BookOpen size={18} /> },
    { id: 'billing', name: 'الفواتير والاشتراكات', icon: <CreditCard size={18} /> },
    { id: 'settings', name: 'الإعدادات', icon: <Settings size={18} /> },
  ];

  return (
    // حاوية تمتد على كامل الشاشة (تخفي الـ Navbar العادي للموقع وتصنع App Shell خاص بها)
    <div className="fixed inset-0 bg-[#030712] text-slate-300 flex overflow-hidden z-[100]" dir="rtl">
      
      {/* ========================================= */}
      {/* 1. الشريط الجانبي (Sidebar) */}
      {/* ========================================= */}
      <aside className="w-72 bg-[#0b1120] border-l border-slate-800/80 flex flex-col relative z-20 shadow-[0_0_50px_rgba(0,0,0,0.5)] shrink-0">
        
        {/* اللوجو والهوية */}
        <div className="h-20 flex items-center px-6 border-b border-slate-800/80">
          <Link to="/" className="flex items-center gap-2.5 group w-fit">
            <Hexagon size={24} className="text-cyan-400 group-hover:text-cyan-300 transition-colors" strokeWidth={1.5} />
            <span className="text-xl font-black text-white tracking-[0.2em] font-mono mt-1">XERIV</span>
          </Link>
        </div>

        {/* بطاقة المستخدم السريعة */}
        <div className="p-6 border-b border-slate-800/50 bg-slate-900/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center text-white font-black text-lg shadow-[0_0_15px_rgba(8,145,178,0.4)] border border-cyan-400/30">
              {user.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-white text-sm truncate">{user.name}</h3>
              <p className="text-xs text-cyan-400 font-mono mt-0.5">{user.role}</p>
            </div>
          </div>
          <div className="mt-4 bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
              <Zap size={14} className="animate-pulse" /> رصيد الخبرة:
            </div>
            <span className="font-mono text-white text-xs">{user.exp} EXP</span>
          </div>
        </div>

        {/* روابط التنقل (Navigation) */}
        <nav className="flex-1 overflow-y-auto custom-scrollbar py-6 px-4 space-y-2">
          <p className="px-3 text-[10px] font-black tracking-widest text-slate-500 uppercase mb-2">لوحة القيادة</p>
          {sidebarLinks.map(link => (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === link.id 
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-inner' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                {link.icon}
                <span>{link.name}</span>
              </div>
              {activeTab === link.id && <ChevronLeft size={16} className="text-cyan-500" />}
            </button>
          ))}
        </nav>

        {/* تذييل الشريط الجانبي (تسجيل الخروج) */}
        <div className="p-4 border-t border-slate-800/80">
          <Link to="/" className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors">
            <LogOut size={18} />
            <span>تسجيل الخروج</span>
          </Link>
        </div>
      </aside>

      {/* ========================================= */}
      {/* 2. منطقة المحتوى الرئيسية (Main Content) */}
      {/* ========================================= */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[#030712]">
        
        {/* إضاءة خلفية ناعمة */}
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none"></div>

        {/* شريط الأدوات العلوي (Topbar) */}
        <header className="h-20 border-b border-slate-800/80 bg-[#0b1120]/50 backdrop-blur-xl flex items-center justify-between px-8 relative z-10 shrink-0">
          <div className="flex items-center gap-4 w-full max-w-md">
            <div className="relative w-full group">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={16} />
              <input 
                type="text" 
                placeholder="ابحث عن نظام، ترخيص، أو مقال..." 
                className="w-full bg-slate-900 border border-slate-800 rounded-full py-2.5 pr-11 pl-4 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span className="text-[11px] font-bold text-emerald-300 tracking-wider">الاتصال مشفر وآمن</span>
            </div>
            <button className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-600 transition-all relative">
              <Bell size={18} />
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse border border-slate-900"></span>
            </button>
          </div>
        </header>

        {/* المحتوى المتغير (Dynamic Content) */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 relative z-10 custom-scrollbar">
          
          {activeTab === 'overview' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
              
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="heading-xeriv text-3xl font-black text-white">نظرة عامة على الأنظمة</h2>
                  <p className="text-sm text-slate-400 mt-2">إليك ملخص سريع لحالة حسابك وتراخيصك الحالية.</p>
                </div>
                <Link to="/systems" className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-[0_0_15px_rgba(8,145,178,0.3)] flex items-center gap-2 w-fit">
                  تصفح أنظمة جديدة <ArrowUpLeft size={16} />
                </Link>
              </div>

              {/* بطاقات الإحصائيات (Stats Widgets) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-cyan-500/10 rounded-xl text-cyan-400"><Terminal size={20} /></div>
                    <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">مُفعّل</span>
                  </div>
                  <p className="text-3xl font-black text-white font-mono">1</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">تراخيص الأنظمة النشطة (B2B)</p>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400"><Activity size={20} /></div>
                  </div>
                  <p className="text-3xl font-black text-white font-mono">14</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">المقالات والتحليلات المحفوظة</p>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400"><Zap size={20} /></div>
                  </div>
                  <p className="text-3xl font-black text-white font-mono">{user.exp}</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">رصيد الخبرة (EXP)</p>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-rose-500/10 rounded-xl text-rose-400"><AlertTriangle size={20} /></div>
                  </div>
                  <p className="text-lg font-black text-white mt-1.5">لا توجد تنبيهات</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">حالة الأمان والمدفوعات</p>
                </div>
              </div>

              {/* تراخيصي (My Licenses) + أحدث المقالات (Recent Pulse) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
                
                {/* قائمة التراخيص النشطة */}
                <div className="lg:col-span-8 bg-[#0b1120]/80 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col">
                  <h3 className="text-lg font-black text-white mb-6 flex items-center gap-2">
                    <Terminal className="text-cyan-400" size={20} /> تراخيص الأنظمة الخاصة بي
                  </h3>
                  
                  <div className="bg-slate-900/50 border border-slate-800 hover:border-cyan-500/30 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-6 transition-all group mt-auto mb-auto">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                      <div className="w-14 h-14 bg-cyan-950/50 border border-cyan-500/30 rounded-xl flex items-center justify-center text-cyan-400 shrink-0">
                        <MonitorSmartphone size={24} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="heading-xeriv font-black text-white text-base">XERIV ERP & POS</h4>
                          <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                            <CheckCircle2 size={10} /> نشط
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 font-mono tracking-wider">License: XRV-9942-AXB-2026</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto">
                      <button className="flex-1 md:flex-none bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors">
                        تحميل (v2.1)
                      </button>
                      <button className="flex-1 md:flex-none bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black px-4 py-2.5 rounded-lg transition-colors shadow-lg">
                        لوحة النظام
                      </button>
                    </div>
                  </div>
                </div>

                {/* أحدث ما تم رصده في Pulse */}
                <div className="lg:col-span-4 bg-[#0b1120]/80 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                      <Activity className="text-indigo-400" size={20} /> مقالات محفوظة
                    </h3>
                    <Link to="/pulse" className="text-xs font-bold text-indigo-400 hover:text-indigo-300">المرصد كامل ➔</Link>
                  </div>

                  <div className="space-y-4 flex-1">
                    <Link to="/article/1" className="block bg-slate-900 hover:bg-slate-800 border border-slate-800/80 p-4 rounded-2xl transition-all">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 mb-1.5">
                        <Clock size={12} /> منذ يومين
                      </div>
                      <h4 className="text-sm font-bold text-slate-200 line-clamp-2 leading-snug">
                        كيف تبني نظام POS متكامل بـ Electron.js وتتجاوز مشكلة الاتصال بالإنترنت؟
                      </h4>
                    </Link>
                    <div className="block bg-slate-900 border border-slate-800/80 p-4 rounded-2xl opacity-60">
                      <h4 className="text-sm font-bold text-slate-400 line-clamp-2 leading-snug">
                        وداعاً للاشتراكات: كيف تبني AI Agent خاصاً بشركتك بـ 5 دولارات شهرياً
                      </h4>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* الرسالة التحذيرية المؤقتة للأجنحة التي لم تبرمج بعد داخل لوحة القيادة */}
          {activeTab !== 'overview' && (
            <div className="h-full flex flex-col items-center justify-center text-center animate-fade-in-up mt-20">
              <Hexagon size={64} className="text-slate-700 mb-6" strokeWidth={1} />
              <h2 className="heading-xeriv text-3xl font-black text-white mb-2">جاري تجهيز هذا الجناح</h2>
              <p className="text-slate-400 max-w-md">أنت تحاول الوصول إلى جناح ( {sidebarLinks.find(l => l.id === activeTab)?.name} ) وهو حالياً قيد التطوير في مركز الهندسة. سيتم إطلاقه قريباً.</p>
              <button onClick={() => setActiveTab('overview')} className="mt-8 bg-cyan-600/10 text-cyan-400 border border-cyan-500/30 px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-cyan-600 hover:text-white transition-all">
                العودة للوحة الرئيسية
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

## `XERIV\src\pages\LandingPage.jsx`

```javascript
import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, Activity, BookOpen, ShieldCheck, ArrowUpLeft, ChevronDown } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      
      {/* ========================================= */}
      {/* 1. الحاوية السينمائية (The Cinematic Hero) */}
      {/* ========================================= */}
      <div className="relative w-full h-screen flex items-center justify-center overflow-hidden">
        
{/* فيديو الخلفية التكنولوجي */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-screen"
        >
          {/* رابط فيديو احترافي ومستقر للخوادم والبيانات */}
          <source src="https://cdn.coverr.co/videos/coverr-server-room-4712/1080p.mp4" type="video/mp4" />
        </video>

        {/* طبقات التدرج اللوني (Overlays) لدمج الفيديو مع الخلفية وإبراز النص */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/90 via-[#030712]/50 to-[#030712]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-transparent to-transparent"></div>

        {/* المحتوى المركزي */}
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto flex flex-col items-center animate-fade-in-up mt-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-black tracking-widest uppercase mb-8 backdrop-blur-md shadow-[0_0_20px_rgba(34,211,238,0.1)]">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse"></span>
            Xeriv Ecosystem 1.0
          </div>
          
          <h1 className="heading-xeriv text-5xl md:text-7xl font-black text-white leading-[1.2] mb-6 tracking-tight">
            نهندس أنظمة الأعمال، <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500">
              ونبني عقول المستقبل.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10 font-medium">
            نحن لسنا مجرد وكالة برمجيات؛ نحن بيئة متكاملة. من أنظمة الإدارة المعقدة (B2B) التي تضاعف أرباحك، إلى المرصد التقني الذي يبقيك في صدارة وادي السيليكون.
          </p>

          <button 
            onClick={() => document.getElementById('ecosystem').scrollIntoView({ behavior: 'smooth' })}
            className="bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-4 rounded-full font-black flex items-center gap-2 transition-all shadow-[0_0_30px_rgba(8,145,178,0.4)] hover:scale-105"
          >
            استكشف الأجنحة <ChevronDown size={18} />
          </button>
        </div>
      </div>

      {/* ========================================= */}
      {/* 2. شبكة النظام البيئي (Ecosystem Grid) */}
      {/* ========================================= */}
      <div id="ecosystem" className="relative bg-[#030712] py-24 px-6 z-20 border-t border-slate-800/50">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-sm font-black text-cyan-500 tracking-[0.2em] uppercase font-mono">The Infrastructure</h2>
            <h3 className="heading-xeriv text-3xl md:text-4xl font-black text-white">اختر الجناح الذي تريده</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* 1. Systems (مفتوح) */}
            <Link to="/systems" className="group relative bg-[#0b1120] border border-slate-800 hover:border-cyan-500/50 rounded-3xl p-8 md:p-10 overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(8,145,178,0.15)] flex flex-col justify-between h-[320px]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-cyan-500/20 transition-all"></div>
              
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Layers size={28} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group-hover:bg-cyan-500 group-hover:text-slate-900 group-hover:border-cyan-400 transition-all">
                  <ArrowUpLeft size={20} />
                </div>
              </div>
              
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-cyan-400 tracking-widest uppercase font-mono">Xeriv Systems</span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-emerald-500/30">Live</span>
                </div>
                <h4 className="heading-xeriv text-2xl font-black text-white">أنظمة وحلول الأعمال (B2B)</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  ترسانة من البرمجيات القوية (Mini ERP, POS, Trading Bots) مصممة لتسريع نمو شركتك وأتمتة عملياتك بالكامل.
                </p>
              </div>
            </Link>

            {/* 2. Pulse (مفتوح) */}
            <Link to="/pulse" className="group relative bg-[#0b1120] border border-slate-800 hover:border-indigo-500/50 rounded-3xl p-8 md:p-10 overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(99,102,241,0.15)] flex flex-col justify-between h-[320px]">
              <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-indigo-500/20 transition-all"></div>
              
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Activity size={28} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group-hover:bg-indigo-500 group-hover:text-white group-hover:border-indigo-400 transition-all">
                  <ArrowUpLeft size={20} />
                </div>
              </div>
              
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-indigo-400 tracking-widest uppercase font-mono">Xeriv Pulse</span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-emerald-500/30">Live</span>
                </div>
                <h4 className="heading-xeriv text-2xl font-black text-white">المرصد والمقالات التقنية</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  نبض وادي السيليكون في شاشتك. تحليلات عميقة، أدوات ذكاء اصطناعي، ومقالات تفصيلية تنقل معرفتك للمستوى التالي.
                </p>
              </div>
            </Link>

            {/* 3. Forge (قريباً) */}
            <div className="relative bg-[#050914] border border-slate-800/50 rounded-3xl p-8 md:p-10 flex flex-col justify-between h-[320px] opacity-60 cursor-not-allowed">
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-slate-800/50 border border-slate-700 flex items-center justify-center text-slate-500">
                  <BookOpen size={28} strokeWidth={1.5} />
                </div>
              </div>
              
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-slate-500 tracking-widest uppercase font-mono">Xeriv Forge</span>
                  <span className="bg-amber-500/10 text-amber-500 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-amber-500/20">Coming Soon</span>
                </div>
                <h4 className="heading-xeriv text-2xl font-black text-slate-300">أكاديمية المهندسين</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  مصنع العقول. شهادات مهنية خارقة وكراش كورسات تبنيك من الصفر المطلق إلى الاحتراف المعماري. (جاري التجهيز).
                </p>
              </div>
            </div>

            {/* 4. Prime (قريباً) */}
            <div className="relative bg-[#050914] border border-slate-800/50 rounded-3xl p-8 md:p-10 flex flex-col justify-between h-[320px] opacity-60 cursor-not-allowed">
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-slate-800/50 border border-slate-700 flex items-center justify-center text-slate-500">
                  <ShieldCheck size={28} strokeWidth={1.5} />
                </div>
              </div>
              
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-slate-500 tracking-widest uppercase font-mono">Xeriv Prime</span>
                  <span className="bg-amber-500/10 text-amber-500 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-amber-500/20">Coming Soon</span>
                </div>
                <h4 className="heading-xeriv text-2xl font-black text-slate-300">مركز الاعتماد والتقييم</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  امتحانات تحديد المستوى، وشارات رقمية مشفرة تثبت كفاءتك التقنية للشركات العالمية. (جاري التجهيز).
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
      
    </div>
  );
};

export default LandingPage;
```

---

## `XERIV\src\pages\Pulse.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Activity, Clock, ArrowUpLeft, Zap, Sparkles, BookOpen, Loader2 } from 'lucide-react';

const Pulse = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res = await axios.get('http://localhost:5001/api/articles/latest');
        if (res.data.success) {
          setArticles(res.data.data);
        }
      } catch (error) {
        console.error("Error fetching articles:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticles();
  }, []);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('ar-EG', options);
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative overflow-hidden">
      <div className="absolute top-20 right-10 w-[400px] h-[400px] bg-indigo-900/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-7xl mx-auto space-y-16 relative z-10">
        
        {/* الترويسة */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-slate-800/80 pb-8">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase text-indigo-400">
              <Activity size={14} className="animate-pulse" />
              <span>XERIV Pulse — The Radar</span>
            </div>
            <h1 className="heading-xeriv text-4xl md:text-5xl font-black text-white leading-tight">
              نبض <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">التكنولوجيا.</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              تحليلات هندسية، أدلة تطبيقية، وأسرار وادي السيليكون التقنية. هنا نكتب بشغف للمهندسين والمؤسسين الذين يرفضون السطحية.
            </p>
          </div>
          <div className="bg-[#0b1120] border border-slate-800 rounded-2xl p-5 flex flex-col justify-center shrink-0 w-full md:w-64">
            <span className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">النشرة البريدية</span>
            <p className="text-white font-bold text-sm mb-4">انضم لـ 500+ مطور يستقبلون شفراتنا الأسبوعية.</p>
            <Link to="/auth" className="w-full bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold py-2.5 rounded-xl transition-colors flex justify-center items-center gap-2">
              <Sparkles size={14} className="text-cyan-400" /> اشترك مجاناً
            </Link>
          </div>
        </div>

        {/* شبكة المقالات */}
        {loading ? (
          <div className="flex justify-center items-center py-20 text-indigo-400">
            <Loader2 size={40} className="animate-spin" />
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-20 text-slate-500 font-bold text-xl">
            لا توجد مقالات حالياً. استخدم AutoFactory لتوليد المقالات!
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* المقال الرئيسي (الأحدث) */}
            <div className="lg:col-span-8">
              <Link to={`/article/${articles[0]._id}`} className="group block bg-[#0b1120] border border-slate-800 hover:border-indigo-500/40 rounded-3xl p-6 md:p-10 transition-all duration-300 h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-indigo-500/20 transition-all"></div>
                <div className="relative z-10 flex flex-col h-full justify-between gap-8">
                  <div className="flex justify-between items-start gap-4">
                    <span className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 text-xs font-black px-3 py-1.5 rounded-lg border border-indigo-500/30">
                      <Zap size={14} className="text-amber-400" /> مقال مميز (أحدث إصدار)
                    </span>
                    <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-indigo-500 group-hover:text-white group-hover:border-indigo-400 transition-all">
                      <ArrowUpLeft size={18} />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
                      <span className="uppercase tracking-wider text-cyan-400">XERIV Exclusive</span>
                      <span>•</span>
                      <span>{formatDate(articles[0].createdAt)}</span>
                    </div>
                    <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white leading-tight group-hover:text-indigo-100 transition-colors">
                      {articles[0].articleTitle}
                    </h2>
                    <p className="text-slate-400 text-base md:text-lg leading-relaxed">
                      {articles[0].articleExcerpt}
                    </p>
                  </div>
                </div>
              </Link>
            </div>

            {/* باقي المقالات القائمة الجانبية */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <h3 className="text-sm font-black text-slate-400 tracking-widest uppercase mb-2 flex items-center gap-2">
                <BookOpen size={16} className="text-cyan-400" /> أرشيف المقالات
              </h3>
              {articles.slice(1).map((article) => (
                <Link key={article._id} to={`/article/${article._id}`} className="group block bg-[#0b1120] border border-slate-800/80 hover:border-slate-600 rounded-2xl p-5 transition-all hover:bg-slate-900/80">
                  <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500 mb-3">
                    <span className="uppercase text-indigo-400">Tech & Auto</span>
                    <span>•</span>
                    <span>{formatDate(article.createdAt)}</span>
                  </div>
                  <h4 className="heading-xeriv text-lg font-bold text-slate-200 mb-2 group-hover:text-white transition-colors leading-snug">
                    {article.articleTitle}
                  </h4>
                  <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">
                    {article.articleExcerpt}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Pulse;
```

---

## `XERIV\src\pages\Systems.jsx`

```javascript
import React from 'react';
import { Briefcase, BarChart, Server, MonitorSmartphone, Calendar, CheckCircle, Hexagon, Terminal, ArrowUpLeft } from 'lucide-react';

const Systems = () => {
  const products = [
    {
      id: 1,
      title: "XERIV ERP & POS System",
      category: "Desktop / Enterprise",
      tech: ["Electron", "React", "SQLite", "Tailwind"],
      results: "سرعة تنفيذ 0.1s مع دعم كامل للعمل بلا إنترنت (Offline-First).",
      desc: "نظام إدارة موارد متكامل ونقاط بيع مخصص للشركات. يتميز بمحرك قيود مخصص، قاعدة بيانات محلية فائقة السرعة، وتصميم زجاجي (Glassmorphism) يسهل على الموظفين استخدامه بدون تدريب.",
      icon: <MonitorSmartphone className="text-cyan-400" size={28} strokeWidth={1.5} />,
      glow: "group-hover:bg-cyan-500/20",
      border: "hover:border-cyan-500/50"
    },
    {
      id: 2,
      title: "Phoenix Algorithmic Bot",
      category: "FinTech / Quantitative AI",
      tech: ["Python", "XGBoost", "Binance API", "MQL5"],
      results: "أتمتة استراتيجيات (SMC & ICT) بسرعة استجابة 0.02 ثانية.",
      desc: "بوت تداول خوارزمي متقدم يعمل على تحليل البيانات الزمنية (Time-Series) وتنفيذ أوامر التداول آلياً بناءً على مؤشرات زلازل الأسعار (Z-Score) وإدارة مخاطر صارمة لحماية رأس المال.",
      icon: <BarChart className="text-blue-400" size={28} strokeWidth={1.5} />,
      glow: "group-hover:bg-blue-500/20",
      border: "hover:border-blue-500/50"
    },
    {
      id: 3,
      title: "Vision & DSP Engines",
      category: "AI Integration / Vision",
      tech: ["OpenCV", "MediaPipe", "Node.js", "Python"],
      results: "دقة 99% في التعرف على الإيماءات وتحليل الإشارات المعقدة.",
      desc: "محركات ذكاء اصطناعي مخصصة قادرة على قراءة حركات الجسم في الوقت الفعلي، ومعالجة الصوت الرقمي المتقدم للأنظمة الأمنية والطبية والصناعية.",
      icon: <Server className="text-indigo-400" size={28} strokeWidth={1.5} />,
      glow: "group-hover:bg-indigo-500/20",
      border: "hover:border-indigo-500/50"
    }
  ];

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative overflow-hidden flex flex-col items-center">
      
      {/* إضاءات الخلفية */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[150px] pointer-events-none"></div>
      
      <div className="w-full max-w-7xl mx-auto space-y-20 relative z-10">
        
        {/* ========================================= */}
        {/* الترويسة (Hero Section) */}
        {/* ========================================= */}
        <div className="text-center space-y-6 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 bg-[#0b1120] border border-cyan-500/30 px-4 py-2 rounded-full text-xs font-black tracking-widest uppercase text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.15)]">
            <Terminal size={14} />
            <span>XERIV Systems — B2B Solutions</span>
          </div>
          
          <h1 className="heading-xeriv text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight max-w-4xl mx-auto">
            نحن لا نكتب الكود فحسب.. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400">
              نحن نهندس أنظمة تضاعف أرباحك.
            </span>
          </h1>
          
          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
            من أنظمة إدارة الموارد (ERP) المعقدة، إلى بوتات التداول الكمي ومحركات الذكاء الاصطناعي. 
            نوفر لشركتك بنية تحتية برمجية صلبة، سريعة، وقابلة للتوسع اللانهائي.
          </p>
        </div>

        {/* ========================================= */}
        {/* معرض الأنظمة والبرمجيات (Products Catalog) */}
        {/* ========================================= */}
        <div>
          <div className="flex items-center gap-3 mb-10 border-b border-slate-800/80 pb-4">
            <Hexagon className="text-cyan-500" size={24} />
            <h2 className="heading-xeriv text-2xl font-black text-white">
              ترسانة الأنظمة والبرمجيات (Software Arsenal)
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div 
                key={product.id} 
                className={`bg-[#0b1120] border border-slate-800 rounded-3xl p-8 transition-all duration-300 group flex flex-col h-full relative overflow-hidden ${product.border} hover:shadow-[0_0_35px_rgba(34,211,238,0.1)]`}
              >
                {/* توهج داخلي عند المرور */}
                <div className={`absolute -bottom-20 -right-20 w-64 h-64 rounded-full blur-[80px] pointer-events-none transition-all duration-500 opacity-0 group-hover:opacity-100 ${product.glow}`}></div>
                
                <div className="flex justify-between items-start mb-6 relative z-10">
                  <div className="bg-slate-900/80 border border-slate-700/50 p-4 rounded-2xl shadow-inner">
                    {product.icon}
                  </div>
                  <span className="text-[10px] font-black tracking-wider uppercase text-slate-400 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800">
                    {product.category}
                  </span>
                </div>
                
                <h3 className="heading-xeriv text-2xl font-black text-white mb-3 relative z-10">
                  {product.title}
                </h3>
                
                <p className="text-slate-400 text-sm leading-[1.8] mb-8 flex-grow relative z-10">
                  {product.desc}
                </p>
                
                <div className="space-y-5 mt-auto relative z-10">
                  <div className="bg-[#030712]/50 border border-slate-800 rounded-xl p-4 flex items-start gap-3">
                    <CheckCircle className="text-emerald-400 mt-0.5 shrink-0" size={16} />
                    <span className="text-xs font-bold text-slate-300 leading-relaxed">{product.results}</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/60">
                    {product.tech.map((t, index) => (
                      <span key={index} className="text-[10px] font-mono text-cyan-200/70 bg-cyan-950/30 px-2.5 py-1 rounded-md border border-cyan-900/50">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ========================================= */}
        {/* الدعوة لاتخاذ إجراء (B2B CTA Booking) */}
        {/* ========================================= */}
        <div className="bg-gradient-to-r from-[#0b1120] to-[#0a192f] border border-cyan-900/50 rounded-3xl p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-10 shadow-2xl relative overflow-hidden">
          {/* خط علوي مضيء */}
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-70"></div>
          
          <div className="md:w-2/3 space-y-4 relative z-10">
            <span className="text-xs font-black text-cyan-400 tracking-widest uppercase">XERIV Enterprise Consulting</span>
            <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white leading-tight">
              هل يواجه مشروعك تعقيدات هندسية؟
            </h2>
            <p className="text-slate-400 leading-relaxed text-sm md:text-base">
              توقف عن إضاعة الوقت والميزانية مع الهواة. احجز جلسة استشارية تقنية لنناقش المعمارية البرمجية الصحيحة لمشروعك، وكيف نحوله إلى نظام قوي قابل للتوسع.
            </p>
          </div>
          
          <div className="md:w-1/3 w-full flex justify-end relative z-10">
            <button className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 text-white font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_0_25px_rgba(8,145,178,0.4)] hover:scale-105 hover:-translate-y-1">
              <Calendar size={20} />
              احجز مكالمة استشارية
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Systems;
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
    "mongoose": "^9.13.1"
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
const Article = require('./models/Article');
const authRoutes = require('./routes/authRoutes');

// التحقق الصارم من متغيرات البيئة قبل الإقلاع
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error('🚨 خطأ قاتل: تأكد من تعريف MONGO_URI و JWT_SECRET داخل ملف .env');
    process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// الاتصال بقاعدة البيانات
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to XERIV Database (MongoDB)'))
  .catch((err) => console.error('❌ MongoDB Error:', err.message));

// مسارات المصادقة وبوابة العملاء
app.use('/api/auth', authRoutes);

// 1. مسار استقبال المقالات من AutoFactory
app.post('/api/articles', async (req, res) => {
    try {
        const { articleTitle, articleExcerpt, sections } = req.body;
        
        if (!articleTitle) return res.status(400).json({ error: 'العنوان مطلوب' });

        const newArticle = new Article({
            articleTitle,
            articleExcerpt: articleExcerpt || 'مقال تقني جديد من XERIV Pulse',
            sections: sections || []
        });

        const savedArticle = await newArticle.save();
        console.log(`📥 تم استلام وحفظ مقال جديد: ${articleTitle}`);
        
        res.status(201).json({ success: true, articleId: savedArticle._id });
    } catch (error) {
        console.error('❌ خطأ في حفظ المقال:', error);
        res.status(500).json({ success: false, error: 'تعذر حفظ المقال' });
    }
});

// 2. مسار جلب آخر المقالات لصفحة Pulse
app.get('/api/articles/latest', async (req, res) => {
    try {
        const articles = await Article.find().sort({ createdAt: -1 }).limit(10);
        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المقالات' });
    }
});

// 3. مسار جلب مقال محدد بالـ ID لصفحة Article Details
app.get('/api/articles/:id', async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المقال غير موجود' });
        
        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المقال' });
    }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 XERIV Backend Server is running on port ${PORT}`);
});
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
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ success: false, error: 'جلسة الدخول منتهية أو غير صالحة.' });
    }
};

module.exports = { protect };
```

---

## `xeriv-backend\models\Article.js`

```javascript
const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
    articleTitle: { type: String, required: true },
    articleExcerpt: { type: String, required: true },
    sections: [{
        heading: { type: String },
        body: { type: String }
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Article', articleSchema);
```

---

## `xeriv-backend\models\User.js`

```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['client', 'admin'], default: 'client' },
    companyName: { type: String, default: '' },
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
const Article = require('./models/Article');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// الاتصال بقاعدة البيانات
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to XERIV Database (MongoDB)'))
  .catch((err) => console.error('❌ MongoDB Error:', err.message));

// 1. مسار استقبال المقالات من AutoFactory
app.post('/api/articles', async (req, res) => {
    try {
        const { articleTitle, articleExcerpt, sections } = req.body;
        
        if (!articleTitle) return res.status(400).json({ error: 'العنوان مطلوب' });

        const newArticle = new Article({
            articleTitle,
            articleExcerpt: articleExcerpt || 'مقال تقني جديد من XERIV Pulse',
            sections: sections || []
        });

        const savedArticle = await newArticle.save();
        console.log(`📥 تم استلام وحفظ مقال جديد: ${articleTitle}`);
        
        res.status(201).json({ success: true, articleId: savedArticle._id });
    } catch (error) {
        console.error('❌ خطأ في حفظ المقال:', error);
        res.status(500).json({ success: false, error: 'تعذر حفظ المقال' });
    }
});

// 2. مسار جلب آخر المقالات لصفحة Pulse
app.get('/api/articles/latest', async (req, res) => {
    try {
        const articles = await Article.find().sort({ createdAt: -1 }).limit(10);
        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المقالات' });
    }
});

// 3. مسار جلب مقال محدد بالـ ID لصفحة Article Details
app.get('/api/articles/:id', async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المقال غير موجود' });
        
        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المقال' });
    }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 XERIV Backend Server is running on port ${PORT}`);
});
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

// إنشاء حساب جديد (Register)
router.post('/register', async (req, res) => {
    try {
        const { fullName, email, password, companyName } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({ success: false, error: 'يرجى ملء جميع الحقول المطلوبة.' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, error: 'هذا البريد الإلكتروني مسجل مسبقاً.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            fullName,
            email,
            password: hashedPassword,
            companyName
        });

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                companyName: user.companyName
            }
        });
    } catch (error) {
        console.error('❌ Register Error:', error.message);
        res.status(500).json({ success: false, error: 'حدث خطأ أثناء إنشاء الحساب.' });
    }
});

// تسجيل الدخول (Login)
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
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

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                companyName: user.companyName
            }
        });
    } catch (error) {
        console.error('❌ Login Error:', error.message);
        res.status(500).json({ success: false, error: 'حدث خطأ أثناء تسجيل الدخول.' });
    }
});

// جلب بيانات المستخدم الحالي (Protected Route)
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب بيانات الحساب.' });
    }
});

module.exports = router;
```

---


```

---

## `XERIV\README.md`

```markdown
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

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
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>xeriv</title>
  </head>
  <body>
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
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute, AdminRoute, SuperAdminRoute } from './components/RouteGuards';
import MainLayout from './layouts/MainLayout';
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
    <AuthProvider>
      <Router>
        <div
          className="bg-[#030712] min-h-screen text-slate-300 font-sans flex flex-col overflow-x-hidden selection:bg-cyan-500/30 selection:text-cyan-100"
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
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
```

---

## `XERIV\src\index.css`

```css
@import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@400;600;700;800;900&family=Readex+Pro:wght@300;400;500;600;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-[#030712] text-slate-300 font-sans antialiased overflow-x-hidden;
    font-family: 'Readex Pro', sans-serif;
  }
  
  h1, h2, h3, h4, h5, h6, .heading-xeriv {
    font-family: 'Alexandria', sans-serif;
  }

  ::selection {
    @apply bg-cyan-500/30 text-cyan-100;
  }
}

@layer utilities {
  .animate-fade-in-up {
    animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
  
  .glass-panel {
    @apply bg-[#0b1120]/80 backdrop-blur-xl border border-slate-800 shadow-2xl;
  }
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: #030712; }
::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
::-webkit-scrollbar-thumb:hover { background: #06b6d4; }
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

## `XERIV\src\components\Footer.jsx`

```javascript
import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-[#030712] border-t border-slate-800/50 py-8 text-center text-slate-500 text-xs font-bold">
      <p>جميع الحقوق محفوظة © {new Date().getFullYear()} - إمبراطورية XERIV.</p>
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

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // إخفاء شريط التنقل العام داخل الاستوديو لمنع تداخله مع شريط أدوات التحرير
  if (location.pathname.startsWith('/studio')) {
    return null;
  }

const navLinks = [
  { path: '/systems', name: 'Systems', icon: <Layers size={16} /> },
  { path: '/decks', name: 'Decks', icon: <GalleryHorizontalEnd size={16} /> },
  { path: '/pulse', name: 'Pulse', icon: <Activity size={16} /> },
  { path: '/forge', name: 'Forge', icon: <GraduationCap size={16} /> },
  { path: '/vault', name: 'Vault', icon: <Award size={16} /> },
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
        icon: <Crown size={15} />,
        style: 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
      };
    }
    if (user?.role === 'admin') {
      return {
        to: '/studio',
        label: 'استوديو الأدمن',
        icon: <PenTool size={15} />,
        style: 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/25'
      };
    }

    const safeName = (user?.fullName || user?.email?.split('@')[0] || 'العميل').trim().split(' ')[0];

    return {
      to: '/dashboard',
      label: safeName,
      icon: <LayoutDashboard size={15} />,
      style: 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/20'
    };
  };

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-[#030712]/80 backdrop-blur-xl border-b border-slate-800/80 py-3' : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative flex items-center justify-center">
            <Hexagon size={32} className="text-cyan-500 group-hover:text-cyan-400 transition-colors" strokeWidth={1.5} />
            <div className="absolute w-2 h-2 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,211,238,0.8)]"></div>
          </div>
          <span className="text-2xl font-black text-white tracking-[0.2em] font-mono mt-1">XERIV</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = location.pathname.includes(link.path);
            return (
              <Link key={link.path} to={link.path} className="group flex items-center gap-2 relative">
                <div className={`transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-300'}`}>
                  {link.icon}
                </div>
                <span className={`text-sm font-black uppercase tracking-widest transition-colors ${isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                  {link.name}
                </span>
                {isActive && (
                  <div className="absolute -bottom-3 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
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
              onClick={handleLogout}
              title="تسجيل الخروج"
              className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors"
            >
              <LogOut size={15} />
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            className="bg-slate-900/50 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-white px-5 py-2.5 rounded-full font-bold text-xs flex items-center gap-2 transition-all shadow-lg backdrop-blur-sm group"
          >
            <User size={16} className="text-cyan-400" />
            <span className="tracking-wide">بوابة العملاء</span>
            <ChevronLeft size={14} className="text-slate-500 group-hover:text-white group-hover:-translate-x-1 transition-all" />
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
import { ExternalLink, Copy, Check, Lightbulb, Sparkles, Terminal } from 'lucide-react';

function getCleanDomain(url) {
  try {
    const normalized = url.startsWith('http') ? url : `https://${url}`;
    const parts = new URL(normalized).hostname.replace(/^www\./, '').split('.');
    return parts.length > 2 ? parts.slice(-2).join('.') : parts.join('.');
  } catch {
    return '';
  }
}

function renderInlineContent(text) {
  if (!text) return null;

  const tokenRegex = /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s|<]+|\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = String(text).split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    const mdLinkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (mdLinkMatch) {
      const [, label, href] = mdLinkMatch;
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 underline decoration-cyan-500/40 underline-offset-4 font-bold transition-colors mx-0.5"
        >
          <span>{label}</span>
          <ExternalLink className="shrink-0" size={13} />
        </a>
      );
    }

    if (/^https?:\/\/[^\s|<]+$/.test(part)) {
      const cleanUrl = part.replace(/[.,،؛:!?)]+$/, '');
      const domain = getCleanDomain(cleanUrl);
      return (
        <a
          key={idx}
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          dir="ltr"
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 mx-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-mono transition-all align-middle"
        >
          {domain && (
            <img
              src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
              alt=""
              className="w-3.5 h-3.5 rounded-sm"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          )}
          <span>{domain || cleanUrl}</span>
          <ExternalLink size={11} />
        </a>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="text-white font-extrabold">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          dir="ltr"
          className="px-2 py-0.5 mx-1 rounded-md bg-slate-900 border border-slate-700/80 text-emerald-300 font-mono text-xs"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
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
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isSeparatorRow(lines[i + 1])) &&
      !/^#{2,4}\s+/.test(lines[i].trim()) &&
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

function TableCellContent({ cell, headerText, colIdx }) {
  const cleanCell = String(cell || '').trim();
  const cleanHeader = String(headerText || '');

  const mdLink = cleanCell.match(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/);
  const rawUrl = cleanCell.match(/(https?:\/\/[^\s|]+)/);

  if (mdLink || rawUrl) {
    const href = mdLink ? mdLink[2] : rawUrl[1];
    const domain = getCleanDomain(href);
    const label = mdLink ? mdLink[1] : (domain || 'الرابط الرسمي');

    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-500/30 text-xs font-black transition-all shadow-sm whitespace-nowrap"
      >
        {domain && (
          <img
            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
            alt=""
            className="w-4 h-4 rounded-sm bg-white/90 p-0.5"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        )}
        <span>{label}</span>
        <ExternalLink size={13} />
      </a>
    );
  }

  if (colIdx === 0) {
    return <span className="font-extrabold text-white">{renderInlineContent(cleanCell)}</span>;
  }

  if (cleanHeader.includes('❌') || cleanCell.includes('❌')) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs sm:text-sm font-semibold">
        {renderInlineContent(cleanCell)}
      </span>
    );
  }

  if (cleanHeader.includes('🟡') || cleanCell.includes('🟡')) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs sm:text-sm font-semibold">
        {renderInlineContent(cleanCell)}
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
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm font-black shadow-sm">
        {renderInlineContent(cleanCell)}
      </span>
    );
  }

  return <span className="text-slate-200">{renderInlineContent(cleanCell)}</span>;
}

function TerminalCodeBox({ code, label = 'Production Code' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-6 rounded-2xl overflow-hidden border border-slate-700/90 bg-[#030712] shadow-xl" dir="ltr">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/95 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          <span className="text-[11px] font-mono text-cyan-300 ml-2 flex items-center gap-1.5 uppercase">
            <Terminal size={12} /> {label}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="text-xs font-bold text-slate-300 hover:text-cyan-400 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {copied ? <><Check size={13} className="text-emerald-400" /> Copied</> : <><Copy size={13} /> Copy Code</>}
        </button>
      </div>
      <pre className="p-4 sm:p-5 text-xs sm:text-sm font-mono text-emerald-300 overflow-x-auto custom-scrollbar leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

const RichArticleRenderer = ({ section }) => {
  if (!section || typeof section !== 'object') return null;

  const blocks = parseBodyBlocks(section.body);

  return (
    <div className="space-y-5 text-slate-300 text-base sm:text-lg leading-[2.05] font-medium">
      {blocks.map((block, bIdx) => {
        if (block.type === 'codeblock') {
          return <TerminalCodeBox key={bIdx} code={block.code} label={block.lang} />;
        }

        if (block.type === 'table') {
          return (
            <div
              key={bIdx}
              className="my-7 overflow-hidden rounded-2xl border border-slate-700/80 bg-[#070d19] shadow-[0_10px_35px_rgba(0,0,0,0.45)]"
            >
              <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-black text-amber-400 flex items-center gap-1.5 tracking-wide">
                  <Sparkles size={13} /> مصفوفة الهندسة والتنفيذ المعماري
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  {block.rows.length} صفوف
                </span>
              </div>
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-900/70 border-b border-slate-800">
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          className="py-3.5 px-4 text-xs sm:text-sm font-black text-slate-200 whitespace-nowrap"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-sm">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-900/50 transition-colors">
                        {block.headers.map((header, cIdx) => (
                          <td key={cIdx} className="py-3.5 px-4 align-middle">
                            <TableCellContent
                              cell={row[cIdx] || ''}
                              headerText={header}
                              colIdx={cIdx}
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
              className="text-lg sm:text-xl font-black text-white pt-4 flex items-center gap-2.5 border-t border-slate-800/50"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
              <span>{renderInlineContent(block.text)}</span>
            </h3>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={bIdx} className="space-y-3 pr-2">
              {block.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-cyan-400/80 mt-3 shrink-0" />
                  <span className="flex-1 leading-[1.95]">{renderInlineContent(item)}</span>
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
                  <span className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-black flex items-center justify-center mt-1.5 shrink-0 font-mono">
                    {idx + 1}
                  </span>
                  <span className="flex-1 leading-[1.95]">{renderInlineContent(item)}</span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={bIdx} className="whitespace-pre-line text-slate-300 leading-[2.05]">
            {renderInlineContent(block.text)}
          </p>
        );
      })}

      {section.codeSnippet && section.codeSnippet.trim() && (
        <TerminalCodeBox code={section.codeSnippet} label={section.snippetLanguage || 'Production Implementation'} />
      )}

      {section.callout && section.callout.trim() && (
        <div className="my-6 bg-amber-500/10 border-r-4 border-amber-400 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
          <Lightbulb size={20} className="text-amber-400 shrink-0 mt-1" />
          <div className="text-sm sm:text-base text-amber-100 font-bold leading-relaxed">
            {renderInlineContent(section.callout)}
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

## `XERIV\src\contexts\AuthContext.jsx`

```javascript
import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import axios from 'axios';

const AuthContext = createContext();
const API_URL = 'http://localhost:5001/api';
const TOKEN_KEY = 'xeriv_token';

// فحص مبدئي لصيغة JWT وصلاحيته الزمنية قبل إرساله للسيرفر
const isValidJwtFormat = (token) => {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return false; // التوكن منتهي الصلاحية زمنياً
    }
    return true;
  } catch {
    return false;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (isValidJwtFormat(saved)) return saved;
    localStorage.removeItem(TOKEN_KEY);
    return null;
  });

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const skipNextVerify = useRef(false);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  // نسخة Axios محصّنة ومستقرة مع اعتراض تلقائي لانتهاء الجلسة أو تجميد الحساب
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
        // طرد فوري إذا انتهى التوكن (401) أو تم تعليق الحساب (403)
        if (status === 401 || (status === 403 && msg.includes('تعليق'))) {
          logout();
        }
        return Promise.reject(error);
      }
    );

    return instance;
  }, [token, logout]);

  // التحقق من صحة الجلسة مع السيرفر عند تحميل التطبيق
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

  // مزامنة تسجيل الخروج عبر جميع تبويبات المتصفح المفتوحة
  useEffect(() => {
    const handleStorageSync = (e) => {
      if (e.key === TOKEN_KEY && !e.newValue) {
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

## `XERIV\src\layouts\MainLayout.jsx`

```javascript
import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const MainLayout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen" dir="rtl">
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
    accentClass = 'text-cyan-400 border-slate-800'
}) => {
    const [failed, setFailed] = useState(false);
    const resolved = resolveMediaUrl(src);

    useEffect(() => {
        setFailed(false);
    }, [resolved]);

    if (resolved && !failed) {
        return (
            <div className="w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl overflow-hidden border border-slate-700/80 bg-[#060913] shrink-0">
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
            className={`w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl bg-[#060913] border flex items-center justify-center shrink-0 ${accentClass}`}
        >
            <FallbackIcon className="w-6 h-6 opacity-70" />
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
                className="min-h-screen bg-[#060913] text-slate-200 flex items-center justify-center"
            >
                <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div dir="rtl" className="min-h-screen bg-[#060913] text-slate-100 pb-24">
            {/* الرأس */}
            <header className="bg-[#080D1B] border-b border-slate-800/90 pt-28 pb-6 px-4 sm:px-8">
                <div className="max-w-7xl mx-auto space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                                <LayoutDashboard className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 text-xs font-black">
                                        ENGINEER & ADMIN WORKSPACE
                                    </span>
                                    {currentUser?.role === 'superadmin' && (
                                        <Link
                                            to="/super-admin"
                                            className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1"
                                        >
                                            <Shield className="w-3 h-3" />
                                            <span>القيادة السيادية</span>
                                        </Link>
                                    )}
                                </div>
                                <h1 className="text-2xl font-black text-white mt-1">
                                    لوحة إدارة الإنتاج الهندسي — {currentUser?.fullName}
                                </h1>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                to="/studio?type=crash_course"
                                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5"
                            >
                                <Compass className="w-4 h-4" />
                                <span>+ كراش كورس Forge</span>
                            </Link>
                            <Link
                                to="/studio?type=deck"
                                className="px-4 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-black text-xs flex items-center gap-1.5"
                            >
                                <Layers className="w-4 h-4" />
                                <span>+ كورس تطبيقي Deck</span>
                            </Link>
                            <Link
                                to="/studio?type=article"
                                className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-1.5"
                            >
                                <Plus className="w-4 h-4" />
                                <span>+ مقال Pulse</span>
                            </Link>
                        </div>
                    </div>

                    {/* الإحصائيات */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-emerald-500/20">
                            <span className="text-xs text-emerald-400 font-bold">
                                كراش كورساتي (Forge)
                            </span>
                            <p className="text-2xl font-black text-white mt-1">
                                {myForgeCourses.length}
                            </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-purple-500/20">
                            <span className="text-xs text-purple-400 font-bold">
                                كورساتي التطبيقية (Decks)
                            </span>
                            <p className="text-2xl font-black text-white mt-1">
                                {myDecks.length}
                            </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-cyan-500/20">
                            <span className="text-xs text-cyan-400 font-bold">
                                مقالاتي (Pulse)
                            </span>
                            <p className="text-2xl font-black text-white mt-1">
                                {myPulseArticles.length}
                            </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-slate-800">
                            <span className="text-xs text-blue-400 font-bold">أنظمتي</span>
                            <p className="text-2xl font-black text-white mt-1">
                                {mySystems.length}
                            </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-slate-800">
                            <span className="text-xs text-amber-400 font-bold">
                                إجمالي التراخيص B2B
                            </span>
                            <p className="text-2xl font-black text-white mt-1">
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
                                ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        }`}
                    >
                        {toast.type === 'error' ? (
                            <AlertCircle className="w-5 h-5 text-rose-400" />
                        ) : (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        )}
                        <span>{toast.text}</span>
                    </div>
                )}

                {/* التبويبات */}
                <div className="flex flex-wrap items-center gap-2 bg-[#0B1120] p-3 rounded-2xl border border-slate-800">
                    <button
                        onClick={() => setActiveTab('forge')}
                        className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 ${
                            activeTab === 'forge'
                                ? 'bg-emerald-500 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Compass className="w-4 h-4" />
                        <span>كراش كورسات Forge ({myForgeCourses.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('decks')}
                        className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 ${
                            activeTab === 'decks'
                                ? 'bg-purple-500 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Layers className="w-4 h-4" />
                        <span>الكورسات التطبيقية Decks ({myDecks.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('articles')}
                        className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 ${
                            activeTab === 'articles'
                                ? 'bg-cyan-500 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <BookOpen className="w-4 h-4" />
                        <span>مقالات Pulse ({myPulseArticles.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('systems')}
                        className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 ${
                            activeTab === 'systems'
                                ? 'bg-blue-500 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Cpu className="w-4 h-4" />
                        <span>أنظمتي البرمجية ({mySystems.length})</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('users')}
                        className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 ${
                            activeTab === 'users'
                                ? 'bg-amber-500 text-slate-950'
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
                            <div className="p-10 rounded-3xl bg-[#0B1120] border border-slate-800 text-center space-y-3">
                                <p className="text-slate-400 text-sm font-bold">
                                    لم تقم بنشر أي كراش كورس في Forge بعد.
                                </p>
                                <Link
                                    to="/studio?type=crash_course"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>ابدأ بناء كراش كورس</span>
                                </Link>
                            </div>
                        ) : (
                            myForgeCourses.map((course) => (
                                <div
                                    key={course._id}
                                    className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                >
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <CoverThumbnail
                                            src={course.coverImage}
                                            alt={course.articleTitle}
                                            fallbackIcon={Compass}
                                            accentClass="text-emerald-400 border-emerald-500/20"
                                        />
                                        <div className="space-y-1.5 min-w-0 flex-1">
                                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-bold">
                                                {course.studioType === 'roadmap_steps'
                                                    ? 'خارطة تنفيذ'
                                                    : 'نظام SaaS'}
                                            </span>
                                            <h3 className="text-lg font-black text-white">
                                                {course.articleTitle}
                                            </h3>
                                            <p className="text-xs text-slate-400 line-clamp-2">
                                                {course.articleExcerpt}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Link
                                            to={`/forge/${course._id}`}
                                            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1"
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
                                            className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black flex items-center gap-1.5"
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
                                            className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400"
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
                            <div className="p-10 rounded-3xl bg-[#0B1120] border border-slate-800 text-center space-y-3">
                                <p className="text-slate-400 text-sm font-bold">
                                    لم تقم بنشر أي كورس تطبيقي (Deck) بعد.
                                </p>
                                <Link
                                    to="/studio?type=deck"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500 text-slate-950 font-black text-xs"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>إنشاء كورس تطبيقي</span>
                                </Link>
                            </div>
                        ) : (
                            myDecks.map((deck) => (
                                <div
                                    key={deck._id}
                                    className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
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
                                            accentClass="text-purple-400 border-purple-500/20"
                                        />
                                        <div className="space-y-1.5 min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 text-[11px] font-bold">
                                                    {deck.modulesCount ||
                                                        deck.course?.modules?.length ||
                                                        deck.slides?.length ||
                                                        0}{' '}
                                                    وحدات
                                                </span>
                                                {deck.triggerKeyword && (
                                                    <span
                                                        dir="ltr"
                                                        className="text-xs font-mono text-cyan-400"
                                                    >
                                                        #{deck.triggerKeyword}
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-lg font-black text-white">
                                                {deck.articleTitle || deck.title}
                                            </h3>
                                            <p className="text-xs text-slate-400 line-clamp-2">
                                                {deck.articleExcerpt || deck.excerpt}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        <Link
                                            to={`/decks/${deck._id}`}
                                            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1"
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
                                            className="px-3.5 py-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-black flex items-center gap-1.5"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                            <span>تعديل</span>
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyId === deck._id}
                                            onClick={() => handleEnrichDeck(deck._id)}
                                            className="px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center gap-1"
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
                                            className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400"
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
                            <div className="p-10 rounded-3xl bg-[#0B1120] border border-slate-800 text-center">
                                <p className="text-slate-400 text-sm font-bold">
                                    لا توجد مقالات منشورة في حسابك بعد.
                                </p>
                            </div>
                        ) : (
                            myPulseArticles.map((art) => (
                                <div
                                    key={art._id}
                                    className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                >
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <CoverThumbnail
                                            src={art.coverImage}
                                            alt={art.articleTitle}
                                            fallbackIcon={BookOpen}
                                            accentClass="text-cyan-400 border-cyan-500/20"
                                        />
                                        <div className="space-y-1.5 min-w-0 flex-1">
                                            <span className="text-xs font-bold text-cyan-400">
                                                {art.category}
                                            </span>
                                            <h3 className="text-lg font-black text-white">
                                                {art.articleTitle}
                                            </h3>
                                            <p className="text-xs text-slate-400 line-clamp-2">
                                                {art.articleExcerpt}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Link
                                            to={`/pulse/${art._id}`}
                                            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1"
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
                                            className="px-3.5 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-black flex items-center gap-1.5"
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
                                            className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400"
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
                                className="px-4 py-2 rounded-xl bg-blue-500 text-slate-950 font-black text-xs flex items-center gap-1.5"
                            >
                                <Plus className="w-4 h-4" />
                                <span>+ إضافة نظام برمجي</span>
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {mySystems.map((sys) => (
                                <div
                                    key={sys._id}
                                    className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800 space-y-2"
                                >
                                    <div className="flex items-start justify-between">
                                        <h3 className="font-black text-white text-base">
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
                                                className="p-1.5 rounded-lg bg-slate-800 text-cyan-300"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteSystem(sys._id, sys.title)
                                                }
                                                className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-400">{sys.desc}</p>
                                    <p className="text-xs text-emerald-400 font-bold">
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
                                className="p-4 rounded-2xl bg-[#0B1120] border border-slate-800 flex flex-wrap items-center justify-between gap-4"
                            >
                                <div>
                                    <h4 className="font-black text-white text-sm">{u.fullName}</h4>
                                    <p className="text-xs text-slate-400">
                                        {u.email} • التراخيص: {u.licenses?.length || 0}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setLicenseTargetUser(u);
                                        setLicenseSystemName('');
                                    }}
                                    className="px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-black flex items-center gap-1.5"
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
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
                    <form
                        onSubmit={handleSaveSystem}
                        className="bg-[#0B1120] border border-slate-700 rounded-3xl max-w-lg w-full p-6 space-y-4"
                    >
                        <h3 className="font-black text-white text-base">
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
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                        />
                        <input
                            type="text"
                            required
                            value={systemForm.category}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, category: e.target.value })
                            }
                            placeholder="التصنيف"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                        />
                        <textarea
                            rows={3}
                            required
                            value={systemForm.desc}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, desc: e.target.value })
                            }
                            placeholder="الوصف"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                        />
                        <input
                            type="text"
                            required
                            value={systemForm.results}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, results: e.target.value })
                            }
                            placeholder="النتائج المحققة"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-emerald-300"
                        />
                        <input
                            type="text"
                            value={systemForm.tech}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, tech: e.target.value })
                            }
                            placeholder="التقنيات"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-slate-300"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowSystemModal(false)}
                                className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                            >
                                إلغاء
                            </button>
                            <button
                                type="submit"
                                className="px-5 py-2 rounded-xl bg-blue-500 text-slate-950 text-xs font-black"
                            >
                                حفظ
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* نافذة إصدار ترخيص */}
            {licenseTargetUser && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
                    <form
                        onSubmit={handleIssueClientLicense}
                        className="bg-[#0B1120] border border-slate-700 rounded-3xl max-w-md w-full p-6 space-y-4"
                    >
                        <h3 className="font-black text-white text-base">
                            إصدار ترخيص لـ {licenseTargetUser.fullName}
                        </h3>
                        <input
                            type="text"
                            required
                            value={licenseSystemName}
                            onChange={(e) => setLicenseSystemName(e.target.value)}
                            placeholder="اسم النظام البرمجي المرخص..."
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setLicenseTargetUser(null)}
                                className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                            >
                                إلغاء
                            </button>
                            <button
                                type="submit"
                                className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black"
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

    // نوع المحتوى النشط: 'article' | 'crash_course' | 'deck'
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

    // الحقول المشتركة لجميع المسارات
    const [title, setTitle] = useState('');
    const [excerpt, setExcerpt] = useState('');
    const [category, setCategory] = useState('هندسة النظم التقنية');
    const [tags, setTags] = useState('');
    const [status, setStatus] = useState('published');
    const [selectedAuthorId, setSelectedAuthorId] = useState('');
    const [coverImage, setCoverImage] = useState('');
    const [coverUrlInput, setCoverUrlInput] = useState('');

    // حقول المقال وكراش كورس Forge
    const [sections, setSections] = useState([createEmptySection()]);
    const [studioType, setStudioType] = useState('business_saas');
    const [difficulty, setDifficulty] = useState('من الصفر حتى الإطلاق الإنتاجي');
    const [estimatedDuration, setEstimatedDuration] = useState('3 ساعات تطبيقية');
    const [forgeTargetOutcome, setForgeTargetOutcome] = useState('');
    const [prerequisites, setPrerequisites] = useState('');
    const [phases, setPhases] = useState([createEmptyPhase(0)]);
    const [copyPasteArsenal, setCopyPasteArsenal] = useState([createEmptyArsenalItem()]);

    // حقول الكورس التطبيقي المتدرج / الدليل البصري (Decks)
    const [triggerKeyword, setTriggerKeyword] = useState('XERIV');
    const [courseMode, setCourseMode] = useState('build_track');
    const [strategyType, setStrategyType] = useState('zero_to_hero');
    const [deckTargetOutcome, setDeckTargetOutcome] = useState('');
    const [modules, setModules] = useState([createEmptyModule(0)]);
    const [deckImages, setDeckImages] = useState([]);
    const [newImageUrl, setNewImageUrl] = useState('');
    const [expandedModules, setExpandedModules] = useState({ 0: true });

    // نافذة استيراد / تصدير JSON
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

    // ==========================================
    // دالة رفع الملفات إلى السيرفر (/api/media/upload)
    // ==========================================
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

    // 1. التحقق من هوية المستخدم وجلب قائمة المؤلفين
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

    // 2. تعبئة البيانات في حالة التعديل (Edit Mode)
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

    // تبديل نوع المحتوى في وضع الإنشاء الجديد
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

    // ==========================================
    // دوال إدارة الأقسام (Sections)
    // ==========================================
    const updateSection = (idx, field, value) => {
        setSections((prev) =>
            prev.map((sec, i) => (i === idx ? { ...sec, [field]: value } : sec))
        );
    };

    const addSection = () => setSections((prev) => [...prev, createEmptySection()]);

    const removeSection = (idx) => {
        setSections((prev) => prev.filter((_, i) => i !== idx));
    };

    // ==========================================
    // دوال إدارة مراحل كراش كورس Forge (Phases & Arsenal)
    // ==========================================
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

    // ==========================================
    // دوال إدارة وحدات الكورس التطبيقي (Decks Modules)
    // ==========================================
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

    // ==========================================
    // بناء الحمولات (Payloads) والحفظ
    // ==========================================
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

    // إعادة تعميق الشرائح بالذكاء الاصطناعي لكورس موجود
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

    // استيراد / تصدير JSON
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

    if (loadingInitial) {
        return (
            <div
                dir="rtl"
                className="min-h-screen bg-[#060913] text-slate-200 flex items-center justify-center"
            >
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
                    <p className="text-slate-400 font-medium">
                        جاري تحميل بيئة التحرير الهندسية...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div dir="rtl" className="min-h-screen bg-[#060913] text-slate-100 pb-24">
            {/* الشريط العلوي الثابت */}
            <header className="sticky top-0 z-40 bg-[#080D1B]/95 backdrop-blur-xl border-b border-slate-800/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link
                            to={dashboardBackPath}
                            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400 transition"
                            title="العودة للوحة القيادة"
                        >
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                                    XERIV STUDIO v2.6
                                </span>
                                {editId && (
                                    <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                        وضع التعديل المباشر
                                    </span>
                                )}
                            </div>
                            <h1 className="text-lg sm:text-xl font-black text-white mt-1">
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
                            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 text-xs sm:text-sm font-semibold flex items-center gap-2 transition"
                        >
                            <FileCode className="w-4 h-4 text-purple-400" />
                            <span>JSON استيراد / تصدير</span>
                        </button>

                        {editId && contentMode === 'deck' && (
                            <button
                                type="button"
                                onClick={handleAiEnrichDeck}
                                disabled={enriching}
                                className="px-3.5 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs sm:text-sm font-semibold flex items-center gap-2 transition disabled:opacity-50"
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
                            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-sm font-semibold text-slate-200 focus:outline-none focus:border-cyan-500"
                        >
                            <option value="published">منشور مباشرة (Published)</option>
                            <option value="draft">مسودة مخفية (Draft)</option>
                        </select>

                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={saving || uploadingCover || uploadingSlides}
                            className="px-5 py-2.5 rounded-xl bg-gradient-to-l from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition disabled:opacity-50"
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
                                ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        }`}
                    >
                        <div className="flex items-center gap-3">
                            {feedback.type === 'error' ? (
                                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                            ) : (
                                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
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

                {/* محول المسارات الثلاثة (يظهر في وضع الإنشاء الجديد) */}
                {!editId && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button
                            type="button"
                            onClick={() => handleSwitchMode('article')}
                            className={`p-5 rounded-2xl border text-right transition flex items-start gap-4 ${
                                contentMode === 'article'
                                    ? 'bg-cyan-500/10 border-cyan-500 shadow-lg shadow-cyan-500/10'
                                    : 'bg-[#0B1120] border-slate-800 hover:border-slate-700'
                            }`}
                        >
                            <div className="p-3 rounded-xl bg-cyan-500/15 text-cyan-400">
                                <BookOpen className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-black text-white text-base">
                                    مقال تقني (XERIV Pulse)
                                </h3>
                                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                    تحليلات هندسية معمقة، مقارنات معمارية، ومقتطفات برمجية موثقة.
                                </p>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => handleSwitchMode('crash_course')}
                            className={`p-5 rounded-2xl border text-right transition flex items-start gap-4 ${
                                contentMode === 'crash_course'
                                    ? 'bg-emerald-500/10 border-emerald-500 shadow-lg shadow-emerald-500/10'
                                    : 'bg-[#0B1120] border-slate-800 hover:border-slate-700'
                            }`}
                        >
                            <div className="p-3 rounded-xl bg-emerald-500/15 text-emerald-400">
                                <Compass className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-black text-white text-base">
                                    كراش كورس (XERIV Forge)
                                </h3>
                                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                    مخططات بناء SaaS وخرائط تنفيذ مرحلية مع ترسانة أكواد جاهزة للنسخ.
                                </p>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => handleSwitchMode('deck')}
                            className={`p-5 rounded-2xl border text-right transition flex items-start gap-4 ${
                                contentMode === 'deck'
                                    ? 'bg-purple-500/10 border-purple-500 shadow-lg shadow-purple-500/10'
                                    : 'bg-[#0B1120] border-slate-800 hover:border-slate-700'
                            }`}
                        >
                            <div className="p-3 rounded-xl bg-purple-500/15 text-purple-400">
                                <Layers className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-black text-white text-base">
                                    كورس تطبيقي متدرج (Decks)
                                </h3>
                                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                    وحدات تعليمية من الصفر للاحتراف، خطوات عملية، وأصول قابلة للتحميل.
                                </p>
                            </div>
                        </button>
                    </div>
                )}

                {/* البطاقة الأساسية: الهوية والبيانات الوصفية + صورة الغلاف لجميع المسارات */}
                <section className="bg-[#0B1120] border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                        <div className="flex items-center gap-2.5">
                            <Sparkles className="w-5 h-5 text-cyan-400" />
                            <h2 className="text-lg font-black text-white">
                                الهوية الأساسية والبيانات التعريفية
                            </h2>
                        </div>
                        <span className="text-xs font-mono text-slate-500">
                            TYPE: {contentMode.toUpperCase()}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="lg:col-span-2">
                            <label className="block text-xs font-bold text-slate-400 mb-2">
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
                                className="w-full px-4 py-3.5 rounded-xl bg-[#060913] border border-slate-800 text-white font-bold focus:outline-none focus:border-cyan-500"
                            />
                        </div>

                        <div className="lg:col-span-2">
                            <label className="block text-xs font-bold text-slate-400 mb-2">
                                الملخص التنفيذي / الوصف التمهيدي
                            </label>
                            <textarea
                                rows={3}
                                value={excerpt}
                                onChange={(e) => setExcerpt(e.target.value)}
                                placeholder="وصف مركز يوضح القيمة الهندسية والنتيجة العملية التي سيحصل عليها القارئ أو المتدرب..."
                                className="w-full px-4 py-3 rounded-xl bg-[#060913] border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-cyan-500"
                            />
                        </div>

                        {/* قسم رفع صورة الغلاف لجميع المسارات (Pulse / Forge / Decks) */}
                        <div className="lg:col-span-2 p-5 rounded-2xl bg-[#060913] border border-slate-800/90 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <label className="flex items-center gap-2 text-xs font-black text-cyan-300">
                                    <ImageIcon className="w-4 h-4 text-cyan-400" />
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
                                        className="text-xs font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1"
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
                                {/* معاينة صورة الغلاف */}
                                <div className="md:col-span-5">
                                    {previewCoverUrl ? (
                                        <div className="relative group aspect-video rounded-2xl overflow-hidden border border-slate-700 bg-slate-950">
                                            <img
                                                src={previewCoverUrl}
                                                alt="Cover Preview"
                                                className="w-full h-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => coverFileInputRef.current?.click()}
                                                    className="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-black"
                                                >
                                                    تغيير الصورة
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setCoverImage('')}
                                                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-black"
                                                >
                                                    حذف
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => coverFileInputRef.current?.click()}
                                            className="aspect-video rounded-2xl border-2 border-dashed border-slate-800 hover:border-cyan-500/50 bg-[#0B1120]/60 flex flex-col items-center justify-center gap-2 cursor-pointer transition p-4 text-center"
                                        >
                                            {uploadingCover ? (
                                                <>
                                                    <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" />
                                                    <span className="text-xs font-bold text-cyan-300">
                                                        جاري رفع صورة الغلاف...
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <Upload className="w-7 h-7 text-slate-500" />
                                                    <span className="text-xs font-bold text-slate-300">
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

                                {/* أزرار الرفع وإدخال الرابط البديل */}
                                <div className="md:col-span-7 space-y-3">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <button
                                            type="button"
                                            disabled={uploadingCover}
                                            onClick={() => coverFileInputRef.current?.click()}
                                            className="px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 text-xs font-black flex items-center gap-2 transition disabled:opacity-50"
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
                                                className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleApplyCoverUrl}
                                                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition"
                                            >
                                                تعيين الرابط
                                            </button>
                                        </div>
                                    </div>

                                    {coverImage && (
                                        <p
                                            dir="ltr"
                                            className="text-[11px] font-mono text-emerald-400/90 truncate bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800/80"
                                        >
                                            {coverImage}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">
                                التصنيف (Category)
                            </label>
                            <input
                                type="text"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-[#060913] border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-cyan-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">
                                الوسوم (Tags — مفصولة بفاصلة)
                            </label>
                            <input
                                type="text"
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                placeholder="AI Agents, Node.js, Architecture, Automation"
                                className="w-full px-4 py-3 rounded-xl bg-[#060913] border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-cyan-500"
                            />
                        </div>

                        {/* إسناد المؤلف للسوبر أدمن */}
                        {isSuperAdmin && (
                            <div className="lg:col-span-2 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
                                <label className="flex items-center gap-2 text-xs font-bold text-amber-300 mb-2">
                                    <UserCheck className="w-4 h-4" />
                                    <span>إسناد الملكية والتأليف (صلاحية السوبر أدمن السيادية)</span>
                                </label>
                                <select
                                    value={selectedAuthorId}
                                    onChange={(e) => setSelectedAuthorId(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl bg-[#060913] border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-amber-500"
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

                {/* ========================================================== */}
                {/* القسم الخاص بـ: كراش كورس تطبيقي (XERIV Forge)            */}
                {/* ========================================================== */}
                {contentMode === 'crash_course' && (
                    <section className="bg-[#0B1120] border border-emerald-500/30 rounded-3xl p-6 sm:p-8 space-y-8">
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                            <div className="flex items-center gap-2.5">
                                <Compass className="w-5 h-5 text-emerald-400" />
                                <h2 className="text-lg font-black text-white">
                                    هندسة مخطط الكراش كورس (Forge Blueprint)
                                </h2>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setStudioType('business_saas')}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                                        studioType === 'business_saas'
                                            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                            : 'bg-slate-900 text-slate-400 border-slate-800'
                                    }`}
                                >
                                    بناء نظام SaaS متكامل
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setStudioType('roadmap_steps')}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                                        studioType === 'roadmap_steps'
                                            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                            : 'bg-slate-900 text-slate-400 border-slate-800'
                                    }`}
                                >
                                    خارطة تنفيذ مرحلية
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    مستوى الكورس
                                </label>
                                <input
                                    type="text"
                                    value={difficulty}
                                    onChange={(e) => setDifficulty(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    المدة المقدرة للإنجاز
                                </label>
                                <input
                                    type="text"
                                    value={estimatedDuration}
                                    onChange={(e) => setEstimatedDuration(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    المتطلبات المسبقة (مفصولة بفاصلة)
                                </label>
                                <input
                                    type="text"
                                    value={prerequisites}
                                    onChange={(e) => setPrerequisites(e.target.value)}
                                    placeholder="Node.js, حساب OpenRouter, أساسيات REST API"
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                />
                            </div>
                            <div className="md:col-span-3">
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    المخرج النهائي الملموس (Target Deliverable)
                                </label>
                                <input
                                    type="text"
                                    value={forgeTargetOutcome}
                                    onChange={(e) => setForgeTargetOutcome(e.target.value)}
                                    placeholder="امتلاك نظام إنتاجي يعمل بكامل طاقته وقابل للتوسع والبيع..."
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                />
                            </div>
                        </div>

                        {/* مراحل التنفيذ (Phases) */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-black text-emerald-300 text-base">
                                    مراحل التنفيذ العملي ({phases.length})
                                </h3>
                                <button
                                    type="button"
                                    onClick={addPhase}
                                    className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>إضافة مرحلة جديدة</span>
                                </button>
                            </div>

                            {phases.map((phase, pIdx) => (
                                <div
                                    key={pIdx}
                                    className="p-5 rounded-2xl bg-[#060913] border border-slate-800 space-y-4"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-black">
                                            المرحلة #{pIdx + 1}
                                        </span>
                                        {phases.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removePhase(pIdx)}
                                                className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-xs text-slate-400 mb-1">
                                                الإطار الزمني / الترقيم
                                            </label>
                                            <input
                                                type="text"
                                                value={phase.timeframe}
                                                onChange={(e) =>
                                                    updatePhase(pIdx, 'timeframe', e.target.value)
                                                }
                                                placeholder="اليوم 1 - 2"
                                                className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-white"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs text-slate-400 mb-1">
                                                عنوان المرحلة
                                            </label>
                                            <input
                                                type="text"
                                                value={phase.title}
                                                onChange={(e) =>
                                                    updatePhase(pIdx, 'title', e.target.value)
                                                }
                                                placeholder="تأسيس البنية التحتية وقاعدة البيانات"
                                                className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-white font-bold"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs text-slate-400 mb-1">
                                            الشرح الهندسي للمرحلة
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={phase.description}
                                            onChange={(e) =>
                                                updatePhase(pIdx, 'description', e.target.value)
                                            }
                                            className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-slate-200"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs text-slate-400 mb-1">
                                                المخرج القابل للتسليم في نهاية المرحلة
                                            </label>
                                            <input
                                                type="text"
                                                value={phase.deliverable}
                                                onChange={(e) =>
                                                    updatePhase(pIdx, 'deliverable', e.target.value)
                                                }
                                                className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-emerald-300"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-slate-400 mb-1">
                                                تحذير هندسي (Pitfall لتجنبه)
                                            </label>
                                            <input
                                                type="text"
                                                value={phase.pitfall}
                                                onChange={(e) =>
                                                    updatePhase(pIdx, 'pitfall', e.target.value)
                                                }
                                                className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-amber-300"
                                            />
                                        </div>
                                    </div>

                                    {/* مهام المرحلة */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-slate-400">
                                                قائمة المهام التطبيقية
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => addPhaseTask(pIdx)}
                                                className="text-xs text-cyan-400 hover:underline flex items-center gap-1"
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
                                                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-slate-200"
                                                />
                                                {phase.tasks.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removePhaseTask(pIdx, tIdx)
                                                        }
                                                        className="p-2 text-slate-500 hover:text-rose-400"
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

                        {/* ترسانة الأكواد والقوالب الجاهزة (Copy-Paste Arsenal) */}
                        <div className="space-y-4 pt-4 border-t border-slate-800">
                            <div className="flex items-center justify-between">
                                <h3 className="font-black text-cyan-300 text-base flex items-center gap-2">
                                    <Terminal className="w-4 h-4" />
                                    <span>
                                        ترسانة الأكواد والقوالب الجاهزة للنسخ ({copyPasteArsenal.length})
                                    </span>
                                </h3>
                                <button
                                    type="button"
                                    onClick={addArsenalItem}
                                    className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>إضافة قالب / كود</span>
                                </button>
                            </div>

                            {copyPasteArsenal.map((item, aIdx) => (
                                <div
                                    key={aIdx}
                                    className="p-5 rounded-2xl bg-[#060913] border border-slate-800 space-y-3"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <input
                                            type="text"
                                            value={item.title}
                                            onChange={(e) =>
                                                updateArsenalItem(aIdx, 'title', e.target.value)
                                            }
                                            placeholder="عنوان القالب أو الملف (مثال: System Prompt للمحلل المالي)"
                                            className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-white font-bold"
                                        />
                                        <select
                                            value={item.type}
                                            onChange={(e) =>
                                                updateArsenalItem(aIdx, 'type', e.target.value)
                                            }
                                            className="px-3 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-slate-300"
                                        >
                                            <option value="code">Code / Script</option>
                                            <option value="prompt">AI Prompt</option>
                                            <option value="config">JSON / Config</option>
                                            <option value="checklist">Checklist</option>
                                        </select>
                                        <button
                                            type="button"
                                            onClick={() => removeArsenalItem(aIdx)}
                                            className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg"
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
                                        className="w-full px-4 py-3 rounded-xl bg-[#04070F] border border-slate-800 text-xs font-mono text-emerald-300 focus:outline-none focus:border-cyan-500"
                                    />
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* ========================================================== */}
                {/* القسم الخاص بـ: الكورس التطبيقي المتدرج (XERIV Decks)       */}
                {/* ========================================================== */}
                {contentMode === 'deck' && (
                    <section className="bg-[#0B1120] border border-purple-500/30 rounded-3xl p-6 sm:p-8 space-y-8">
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                            <div className="flex items-center gap-2.5">
                                <Layers className="w-5 h-5 text-purple-400" />
                                <h2 className="text-lg font-black text-white">
                                    بناء منهج الكورس التطبيقي المتدرج (Zero-to-Hero Modules)
                                </h2>
                            </div>
                            <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 text-xs font-bold">
                                إجمالي الوحدات: {modules.length}
                            </span>
                        </div>

                        {/* إعدادات الكورس التطبيقي */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    الكلمة المفتاحية (Trigger Keyword)
                                </label>
                                <input
                                    type="text"
                                    dir="ltr"
                                    value={triggerKeyword}
                                    onChange={(e) => setTriggerKeyword(e.target.value)}
                                    placeholder="AGENT-OS"
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm font-mono text-purple-300"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    نمط المسار التعليمي
                                </label>
                                <select
                                    value={courseMode}
                                    onChange={(e) => setCourseMode(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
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
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    الاستراتيجية التعليمية
                                </label>
                                <select
                                    value={strategyType}
                                    onChange={(e) => setStrategyType(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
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
                                <label className="block text-xs font-bold text-slate-400 mb-2">
                                    النتيجة النهائية للمتدرب (Target Outcome)
                                </label>
                                <input
                                    type="text"
                                    value={deckTargetOutcome}
                                    onChange={(e) => setDeckTargetOutcome(e.target.value)}
                                    placeholder="ماذا سيمتلك المتدرب أو ينجز بنهاية الوحدة الأخيرة؟"
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                />
                            </div>
                        </div>

                        {/* الوحدات التعليمية المتدرجة */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-black text-purple-300 text-base">
                                    وحدات الكورس التطبيقي
                                </h3>
                                <button
                                    type="button"
                                    onClick={addModule}
                                    className="px-4 py-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 text-xs font-bold flex items-center gap-1.5"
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
                                        className="rounded-2xl bg-[#060913] border border-slate-800 overflow-hidden"
                                    >
                                        {/* رأس الوحدة القابل للطي */}
                                        <div
                                            onClick={() => toggleModuleExpand(mIdx)}
                                            className="p-4 sm:p-5 bg-slate-900/50 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-900/80 transition"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30 font-black text-xs flex items-center justify-center">
                                                    {mIdx + 1}
                                                </span>
                                                <div>
                                                    <h4 className="font-bold text-white text-sm sm:text-base">
                                                        {mod.title || `الوحدة التعليمية #${mIdx + 1}`}
                                                    </h4>
                                                    {mod.goal && (
                                                        <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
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
                                                        className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                                                        title="حذف الوحدة"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => toggleModuleExpand(mIdx)}
                                                    className="p-2 text-slate-400 hover:text-white"
                                                >
                                                    {isExpanded ? (
                                                        <ChevronUp className="w-5 h-5" />
                                                    ) : (
                                                        <ChevronDown className="w-5 h-5" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>

                                        {/* تفاصيل الوحدة */}
                                        {isExpanded && (
                                            <div className="p-5 sm:p-6 space-y-5 border-t border-slate-800/80">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="md:col-span-2">
                                                        <label className="block text-xs font-bold text-slate-400 mb-1.5">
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
                                                            className="w-full px-4 py-2.5 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-white font-bold"
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-400 mb-1.5">
                                                            <Target className="w-3.5 h-3.5 text-cyan-400" />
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
                                                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-slate-200"
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-400 mb-1.5">
                                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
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
                                                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-emerald-300"
                                                        />
                                                    </div>
                                                </div>

                                                {/* مفهوم Zero-to-Hero */}
                                                <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/20 space-y-3">
                                                    <h5 className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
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
                                                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-xs text-slate-200"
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
                                                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-xs text-cyan-200"
                                                    />
                                                </div>

                                                {/* خطوات التنفيذ العملي */}
                                                <div className="space-y-2.5">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-black text-slate-300 flex items-center gap-1.5">
                                                            <Wrench className="w-3.5 h-3.5 text-purple-400" />
                                                            <span>
                                                                خطوات التنفيذ العملي (Step-by-Step)
                                                            </span>
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => addModuleStep(mIdx)}
                                                            className="text-xs text-purple-300 hover:underline flex items-center gap-1"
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
                                                                className="sm:col-span-4 px-3 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-xs font-bold text-purple-300"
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
                                                                className="sm:col-span-7 px-3 py-2 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-slate-200"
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
                                                                        className="p-2 text-slate-500 hover:text-rose-400"
                                                                    >
                                                                        <Trash2 className="w-3.5 h-3.5" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* الأصل العملي الجاهز للنسخ */}
                                                <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-3">
                                                    <h5 className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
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
                                                            className="px-3.5 py-2 rounded-xl bg-[#060913] border border-slate-800 text-xs text-white"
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
                                                            className="px-3.5 py-2 rounded-xl bg-[#060913] border border-slate-800 text-xs font-mono text-emerald-300"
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
                                                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#04070F] border border-slate-800 text-xs font-mono text-emerald-300"
                                                    />
                                                </div>

                                                {/* الخطأ الشائع والحل الاحترافي */}
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-xs font-bold text-rose-300 mb-1">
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
                                                            className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-rose-500/20 text-xs text-slate-200"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-emerald-300 mb-1">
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
                                                            className="w-full px-3.5 py-2 rounded-xl bg-[#0B1120] border border-emerald-500/20 text-xs text-slate-200"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* الشرائح البصرية المرافقة: رفع مباشر من الجهاز + روابط */}
                        <div className="pt-4 border-t border-slate-800 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <label className="flex items-center gap-2 text-xs font-black text-purple-300">
                                    <ImageIcon className="w-4 h-4 text-purple-400" />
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
                                    className="px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 text-xs font-black flex items-center gap-2 transition disabled:opacity-50"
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
                                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-xs text-slate-200"
                                />
                                <button
                                    type="button"
                                    onClick={addDeckImage}
                                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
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
                                                className={`relative group aspect-[4/5] rounded-2xl overflow-hidden border bg-slate-950 ${
                                                    isCover
                                                        ? 'border-amber-400 ring-2 ring-amber-400/30'
                                                        : 'border-slate-700'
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
                                                        className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 text-[10px] font-black flex items-center gap-1 transition"
                                                        title="تعيين كغلاف رئيسي"
                                                    >
                                                        <Star className="w-3 h-3" />
                                                        <span>غلاف</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeDeckImage(iIdx)}
                                                        className="p-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-500 transition"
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

                {/* ========================================================== */}
                {/* الأقسام التحريرية (تظهر للمقالات وكراش كورسات Forge)       */}
                {/* ========================================================== */}
                {contentMode !== 'deck' && (
                    <section className="bg-[#0B1120] border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-6">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                            <div className="flex items-center gap-2.5">
                                <BookOpen className="w-5 h-5 text-cyan-400" />
                                <h2 className="text-lg font-black text-white">
                                    {contentMode === 'crash_course'
                                        ? 'الأقسام المرجعية والشرح المعمق (اختياري)'
                                        : 'أقسام ومحتوى المقال الهندسي'}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={addSection}
                                className="px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5"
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
                                        className="p-5 rounded-2xl bg-[#060913] border border-slate-800 space-y-4"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="px-3 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 text-xs font-black">
                                                القسم #{idx + 1}
                                            </span>
                                            {(contentMode === 'crash_course' ||
                                                sections.length > 1) && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeSection(idx)}
                                                    className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 mb-1.5">
                                                عنوان القسم
                                            </label>
                                            <input
                                                type="text"
                                                value={sec.heading}
                                                onChange={(e) =>
                                                    updateSection(idx, 'heading', e.target.value)
                                                }
                                                placeholder="مثال: البنية المعمارية لطبقة المعالجة"
                                                className="w-full px-4 py-2.5 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-white font-bold"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 mb-1.5">
                                                المحتوى التفصيلي
                                            </label>
                                            <textarea
                                                rows={5}
                                                value={sec.body}
                                                onChange={(e) =>
                                                    updateSection(idx, 'body', e.target.value)
                                                }
                                                placeholder="اكتب التحليل الهندسي والشرح العملي هنا..."
                                                className="w-full px-4 py-3 rounded-xl bg-[#0B1120] border border-slate-800 text-sm text-slate-200 leading-relaxed"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 mb-1.5">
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
                                                className="w-full px-4 py-3 rounded-xl bg-[#04070F] border border-slate-800 text-xs font-mono text-cyan-300"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 mb-1.5">
                                                خلاصة هندسية بارزة (Callout — اختياري)
                                            </label>
                                            <input
                                                type="text"
                                                value={sec.callout}
                                                onChange={(e) =>
                                                    updateSection(idx, 'callout', e.target.value)
                                                }
                                                placeholder="قاعدة ذهبية أو تنبيه معماري مهم..."
                                                className="w-full px-4 py-2.5 rounded-xl bg-[#0B1120] border border-slate-800 text-xs text-amber-300"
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
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-[#0B1120] border border-slate-700 rounded-3xl max-w-3xl w-full p-6 space-y-4 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                            <h3 className="font-black text-white text-base flex items-center gap-2">
                                <FileCode className="w-5 h-5 text-purple-400" />
                                <span>استيراد أو تصدير هيكل JSON (AutoFactory Bridge)</span>
                            </h3>
                            <button
                                type="button"
                                onClick={handleCopyJson}
                                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5"
                            >
                                {copiedJson ? (
                                    <>
                                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                                        <span className="text-emerald-400">تم النسخ</span>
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
                            className="w-full p-4 rounded-2xl bg-[#04070F] border border-slate-800 text-xs font-mono text-emerald-300 focus:outline-none focus:border-purple-500"
                        />

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowJsonModal(false)}
                                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                            >
                                إغلاق
                            </button>
                            <button
                                type="button"
                                onClick={handleApplyJson}
                                className="px-5 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 text-xs font-black flex items-center gap-1.5"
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
import RichArticleRenderer from '../components/RichArticleRenderer';

const ArticleDetails = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedShare, setCopiedShare] = useState(false);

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
      <div className="min-h-screen flex flex-col items-center justify-center pt-32 text-cyan-500">
        <Loader2 size={48} className="animate-spin mb-4" />
        <h2 className="heading-xeriv text-xl text-white">جاري تحميل المعرفة...</h2>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-32">
        <h2 className="heading-xeriv text-3xl text-rose-500">المقال غير موجود أو تم حذفه!</h2>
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
    <div className="min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative" dir="rtl">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-96 bg-indigo-900/10 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="w-full max-w-4xl mx-auto relative z-10">
        {/* ترويسة المقال */}
        <div className="mb-10 space-y-6 border-b border-slate-800/80 pb-10">
          <Link
            to="/pulse"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors font-bold text-sm"
          >
            <ArrowRight size={16} /> العودة لمرصد Pulse
          </Link>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-500">
            <span className="uppercase tracking-wider text-indigo-400">
              {article.category || 'هندسة النظم التقنية'}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-slate-400">
              <Clock size={14} className="text-cyan-400" /> {estimatedMinutes} دقائق قراءة
            </span>
            <span>•</span>
            <span>{formatDate(article.createdAt)}</span>
          </div>

          <h1 className="heading-xeriv text-3xl sm:text-4xl md:text-5xl font-black text-white leading-tight">
            {article.articleTitle}
          </h1>
          <p className="text-lg sm:text-xl text-slate-400 font-medium leading-relaxed">
            {article.articleExcerpt}
          </p>

          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-cyan-900/40 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-black uppercase">
                {(article.authorName || 'XA').slice(0, 2)}
              </div>
              <div>
                <p className="text-white font-bold text-sm">
                  {article.authorName || 'XERIV AutoFactory'}
                </p>
                <p className="text-xs text-slate-400">
                  {article.authorName && article.authorName !== 'XERIV AutoFactory'
                    ? 'مهندس نظم ومؤلف معتمد - XERIV Pulse'
                    : 'محرك النشر الآلي - XERIV Pulse'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 px-3.5 h-10 rounded-full flex items-center justify-center gap-2 text-xs font-bold transition-colors cursor-pointer"
            >
              {copiedShare ? (
                <>
                  <Check size={15} className="text-emerald-400" />
                  <span className="text-emerald-300">تم نسخ الرابط</span>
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
          <div className="mb-12 bg-[#0b1120]/90 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-black text-cyan-400">
              <ListTree size={16} /> محاور وفصول المقال ({article.sections.length}):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {article.sections.map((sec, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToSection(idx)}
                  className="text-right text-xs text-slate-300 hover:text-cyan-300 bg-slate-900/70 hover:bg-slate-800/90 border border-slate-800/80 rounded-xl px-3.5 py-2.5 transition-all flex items-center gap-2.5 truncate cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-md bg-cyan-500/15 text-cyan-400 font-mono text-[11px] font-black flex items-center justify-center shrink-0">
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
              className="scroll-mt-28 pb-6 border-b border-slate-800/40 last:border-b-0"
            >
              <h2 className="heading-xeriv text-2xl sm:text-3xl font-black text-cyan-400 mb-6 leading-snug">
                {section.heading}
              </h2>

              <RichArticleRenderer section={section} />

              {/* الفخ التسويقي بعد الفصل الثاني */}
              {idx === 1 && (
                <div className="my-14 bg-gradient-to-r from-[#0b1120] to-[#071324] border border-cyan-500/30 rounded-3xl p-8 md:p-10 shadow-[0_0_40px_rgba(34,211,238,0.1)] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-cyan-400 to-blue-600"></div>
                  <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-cyan-500/20 transition-all"></div>
                  <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    <div className="w-20 h-20 shrink-0 bg-cyan-950/50 border border-cyan-500/30 rounded-2xl flex items-center justify-center text-cyan-400 shadow-inner">
                      <MonitorSmartphone size={40} strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 text-center md:text-right space-y-3">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-black tracking-widest uppercase text-cyan-400 bg-cyan-950/50 px-3 py-1 rounded-full mb-1">
                        <Zap size={12} className="animate-pulse" /> حلول جاهزة للشركات
                      </div>
                      <h3 className="heading-xeriv text-2xl font-black text-white">
                        لماذا تكتفي بالأدوات إذا كان يمكنك امتلاك النظام بالكامل؟
                      </h3>
                      <p className="text-sm text-slate-400 leading-relaxed max-w-lg">
                        نحن في XERIV نبني أنظمة ERP و POS ومنصات أتمتة متكاملة باستخدام أحدث التقنيات لعام 2026، مصممة للعمل تحت الضغط ومدعومة بمحركات الذكاء الاصطناعي.
                      </p>
                    </div>
                    <div className="shrink-0 w-full md:w-auto">
                      <Link
                        to="/systems"
                        className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 text-white font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(8,145,178,0.4)] hover:scale-105"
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
        <div className="mt-16 pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-slate-400 ml-1">التصنيفات:</span>
            {tagsList.map((tag, i) => (
              <span
                key={i}
                className="text-xs bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-lg font-mono"
              >
                {tag}
              </span>
            ))}
          </div>
          <Link
            to="/auth"
            className="text-sm font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-2 transition-colors"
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
import React, { useState, useEffect } from 'react';
import { Hexagon, Mail, Lock, User, LogIn, UserPlus, ArrowRight, ShieldCheck, Zap, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const getHomeRouteByRole = (role) => {
  if (role === 'superadmin') return '/super-admin';
  if (role === 'admin') return '/studio';
  return '/dashboard';
};

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate(getHomeRouteByRole(user.role), { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const loggedUser = isLogin
        ? await login(formData.email, formData.password)
        : await register(formData.name, formData.email, formData.password);

      navigate(getHomeRouteByRole(loggedUser?.role));
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'تعذر الاتصال بسيرفر المصادقة (تأكد من تشغيل Port 5001).');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-screen">
        <source src="https://cdn.coverr.co/videos/coverr-server-room-4712/1080p.mp4" type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-[#030712]/80"></div>
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-900/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 bg-[#0b1120]/60 backdrop-blur-3xl border border-slate-800/80 rounded-[2rem] shadow-[0_0_50px_rgba(8,145,178,0.15)] overflow-hidden relative z-10 animate-fade-in-up">
        <div className="p-10 md:p-14 flex flex-col justify-center relative overflow-hidden border-b md:border-b-0 md:border-l border-slate-800/50">
          <Link to="/" className="inline-flex items-center gap-2 mb-10 group w-fit relative z-10">
            <Hexagon size={28} className="text-cyan-400 group-hover:text-cyan-300 transition-colors" strokeWidth={1.5} />
            <span className="text-xl font-black text-white tracking-[0.2em] font-mono">XERIV</span>
          </Link>

          <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white leading-tight mb-6 relative z-10">
            مرحباً بك في <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">
              مركز القيادة الموحد.
            </span>
          </h2>
          
          <p className="text-slate-400 text-sm leading-relaxed mb-8 relative z-10">
            بوابة دخول ذكية تتعرف على صلاحياتك تلقائياً: مساحة العملاء، استوديو المهندسين والناشرين، أو القيادة السيادية.
          </p>

          <div className="space-y-4 relative z-10">
            <div className="flex items-center gap-3 text-sm text-slate-300 font-medium bg-slate-900/40 p-4 rounded-xl border border-slate-800/50 backdrop-blur-md">
              <ShieldCheck className="text-emerald-400 shrink-0" size={20} />
              <span>تشفير كامل وعزل صارم للصلاحيات (RBAC).</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-300 font-medium bg-slate-900/40 p-4 rounded-xl border border-slate-800/50 backdrop-blur-md">
              <Zap className="text-amber-400 shrink-0" size={20} />
              <span>وصول فوري لتراخيص الأنظمة ومنظومة النشر.</span>
            </div>
          </div>
        </div>

        <div className="p-10 md:p-14 flex flex-col justify-center bg-[#050810]/80">
          <div className="flex bg-slate-900/80 border border-slate-800/80 p-1.5 rounded-2xl mb-8 relative">
            <button
              type="button"
              onClick={() => { setIsLogin(true); setErrorMsg(''); }}
              className={`flex-1 py-3 rounded-xl text-sm font-black transition-all z-10 ${isLogin ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => { setIsLogin(false); setErrorMsg(''); }}
              className={`flex-1 py-3 rounded-xl text-sm font-black transition-all z-10 ${!isLogin ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              حساب جديد
            </button>
            <div
              className="absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-slate-800 border border-slate-700/50 rounded-xl shadow-md transition-all duration-300 ease-in-out"
              style={{ transform: isLogin ? 'translateX(0)' : 'translateX(-100%)', right: '6px' }}
            ></div>
          </div>

          {errorMsg && (
            <div className="mb-6 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold p-3.5 rounded-xl flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 flex flex-col items-center">
            {!isLogin && (
              <div className="space-y-1.5 animate-fade-in-up w-full max-w-sm">
                <label className="text-[11px] font-black tracking-wider text-slate-500 uppercase w-full text-right block">الاسم الكامل</label>
                <div className="relative group w-full">
                  <User className="absolute right-4 top-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                  <input
                    type="text"
                    required
                    placeholder="مثال: أحمد عبد الله"
                    className="w-full bg-slate-900/60 border border-slate-800/80 text-white rounded-xl py-3.5 pr-12 pl-4 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5 w-full max-w-sm">
              <label className="text-[11px] font-black tracking-wider text-slate-500 uppercase w-full text-right block">البريد الإلكتروني</label>
              <div className="relative group w-full">
                <Mail className="absolute right-4 top-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                <input
                  type="email"
                  required
                  dir="ltr"
                  placeholder="name@company.com"
                  className="w-full bg-slate-900/60 border border-slate-800/80 text-white rounded-xl py-3.5 pl-4 pr-12 text-left focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5 w-full max-w-sm">
              <label className="text-[11px] font-black tracking-wider text-slate-500 uppercase w-full text-right block">كلمة المرور</label>
              <div className="relative group w-full">
                <Lock className="absolute right-4 top-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  className="w-full bg-slate-900/60 border border-slate-800/80 text-white rounded-xl py-3.5 pr-12 pl-4 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600 tracking-widest"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            <button
              disabled={isLoading}
              type="submit"
              className="w-full max-w-sm bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-black py-4 rounded-xl transition-all flex justify-center items-center gap-2 mt-6 shadow-[0_0_20px_rgba(8,145,178,0.3)] disabled:opacity-50"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  جاري المصادقة...
                </span>
              ) : isLogin ? (
                <>الدخول للنظام <LogIn size={18} className="transform scale-x-[-1]" /></>
              ) : (
                <>إنشاء حسابي الموحد <UserPlus size={18} className="transform scale-x-[-1]" /></>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <Link to="/" className="text-xs font-bold text-slate-500 hover:text-white transition-colors flex items-center justify-center gap-1">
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

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [latestArticles, setLatestArticles] = useState([]);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:5001/api/articles/latest')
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
    <div className="fixed inset-0 bg-[#030712] text-slate-300 flex overflow-hidden z-[100]" dir="rtl">
      <aside className="w-72 bg-[#0b1120] border-l border-slate-800/80 flex flex-col relative z-20 shadow-[0_0_50px_rgba(0,0,0,0.5)] shrink-0">
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/80">
          <Link to="/" className="flex items-center gap-2.5 group w-fit">
            <Hexagon size={24} className="text-cyan-400 group-hover:text-cyan-300 transition-colors" strokeWidth={1.5} />
            <span className="text-xl font-black text-white tracking-[0.2em] font-mono mt-1">XERIV</span>
          </Link>
          {user?.role === 'admin' && (
            <Link to="/admin" className="text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2.5 py-1 rounded-lg flex items-center gap-1">
              <ShieldAlert size={12} /> الإدارة
            </Link>
          )}
        </div>

        <div className="p-6 border-b border-slate-800/50 bg-slate-900/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center text-white font-black text-lg shadow-[0_0_15px_rgba(8,145,178,0.4)] border border-cyan-400/30">
              {user?.fullName?.charAt(0) || 'X'}
            </div>
            <div className="overflow-hidden">
              <h3 className="font-bold text-white text-sm truncate">{user?.fullName}</h3>
              <p className="text-xs text-cyan-400 font-mono mt-0.5 truncate">{user?.email}</p>
            </div>
          </div>
          <div className="mt-4 bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
              <Zap size={14} className="animate-pulse" /> رصيد الخبرة:
            </div>
            <span className="font-mono text-white text-xs">{user?.exp || 100} EXP</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto custom-scrollbar py-6 px-4 space-y-2">
          <p className="px-3 text-[10px] font-black tracking-widest text-slate-500 uppercase mb-2">لوحة العميل</p>
          {sidebarLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === link.id
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-inner'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                {link.icon}
                <span>{link.name}</span>
              </div>
              {activeTab === link.id && <ChevronLeft size={16} className="text-cyan-500" />}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/80">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
          >
            <LogOut size={18} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden bg-[#030712]">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none"></div>

        <header className="h-20 border-b border-slate-800/80 bg-[#0b1120]/50 backdrop-blur-xl flex items-center justify-between px-8 relative z-10 shrink-0">
          <div className="flex items-center gap-4 w-full max-w-md">
            <div className="relative w-full group">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input
                type="text"
                placeholder="ابحث في مساحتك الخاصة..."
                className="w-full bg-slate-900 border border-slate-800 rounded-full py-2.5 pr-11 pl-4 text-sm text-white focus:outline-none focus:border-cyan-500/50"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span className="text-[11px] font-bold text-emerald-300 tracking-wider">حساب موثّق</span>
            </div>
            <button className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-8 relative z-10 custom-scrollbar">
          {activeTab === 'overview' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="heading-xeriv text-3xl font-black text-white">أهلاً بك، {user?.fullName}</h2>
                  <p className="text-sm text-slate-400 mt-2">ملخص تراخيصك البرمجية وآخر إصدارات مرصد XERIV Pulse.</p>
                </div>
                <Link to="/systems" className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 w-fit">
                  تصفح الأنظمة <ArrowUpLeft size={16} />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-cyan-500/10 rounded-xl text-cyan-400"><Terminal size={20} /></div>
                    <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">مُفعّل</span>
                  </div>
                  <p className="text-3xl font-black text-white font-mono">{licenses.length}</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">تراخيص الأنظمة النشطة (B2B)</p>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400"><Activity size={20} /></div>
                  </div>
                  <p className="text-3xl font-black text-white font-mono">{latestArticles.length}</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">مقالات متاحة في Pulse</p>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400"><Zap size={20} /></div>
                  </div>
                  <p className="text-3xl font-black text-white font-mono">{user?.exp || 100}</p>
                  <p className="text-xs text-slate-400 font-bold mt-1">رصيد الخبرة (EXP)</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
                <div className="lg:col-span-7 bg-[#0b1120]/80 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col">
                  <h3 className="text-lg font-black text-white mb-6 flex items-center gap-2">
                    <Terminal className="text-cyan-400" size={20} /> تراخيص الأنظمة الخاصة بي
                  </h3>

                  {licenses.length === 0 ? (
                    <div className="bg-slate-900/40 border border-dashed border-slate-800 rounded-2xl p-8 text-center my-auto">
                      <p className="text-slate-400 text-sm font-bold mb-3">لا توجد تراخيص برمجية مرتبطة بحسابك حالياً.</p>
                      <Link to="/systems" className="text-xs font-black text-cyan-400 hover:underline">اطلب ترخيص نظام الآن ←</Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {licenses.map((lic, idx) => (
                        <div key={idx} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-cyan-950/50 border border-cyan-500/30 rounded-xl flex items-center justify-center text-cyan-400">
                              <MonitorSmartphone size={22} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="heading-xeriv font-black text-white text-sm">{lic.systemName}</h4>
                                <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded flex items-center gap-1">
                                  <CheckCircle2 size={10} /> نشط
                                </span>
                              </div>
                              <p className="text-xs text-slate-400 font-mono">{lic.licenseKey}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 bg-[#0b1120]/80 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                      <Activity className="text-indigo-400" size={20} /> أحدث مقالات Pulse
                    </h3>
                    <Link to="/pulse" className="text-xs font-bold text-indigo-400 hover:text-indigo-300">المرصد ➔</Link>
                  </div>

                  <div className="space-y-3 flex-1">
                    {latestArticles.length === 0 ? (
                      <p className="text-xs text-slate-500">لا توجد مقالات منشورة بعد.</p>
                    ) : (
                      latestArticles.map((art) => (
                        <Link key={art._id} to={`/article/${art._id}`} className="block bg-slate-900 hover:bg-slate-800 border border-slate-800/80 p-4 rounded-2xl transition-all">
                          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 mb-1">
                            <Clock size={12} /> {new Date(art.createdAt).toLocaleDateString('ar-EG')}
                          </div>
                          <h4 className="text-sm font-bold text-slate-200 line-clamp-2">{art.articleTitle}</h4>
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
              <Hexagon size={64} className="text-slate-700 mb-6" strokeWidth={1} />
              <h2 className="heading-xeriv text-3xl font-black text-white mb-2">قسم {sidebarLinks.find((l) => l.id === activeTab)?.name}</h2>
              <p className="text-slate-400 max-w-md">يمكنك إدارة كافة بياناتك الأساسية من تبويب النظرة العامة حالياً.</p>
              <button onClick={() => setActiveTab('overview')} className="mt-8 bg-cyan-600/10 text-cyan-400 border border-cyan-500/30 px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-cyan-600 hover:text-white transition-all">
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

const renderHighlightedText = (text) => {
  if (!text || typeof text !== 'string') return null;
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="text-white font-black">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <span
          key={idx}
          className="inline-block text-cyan-300 font-black bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded-md mx-0.5"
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
    <div className="relative w-full aspect-[4/5] bg-gradient-to-br from-[#070D19] via-[#050912] to-[#020408] p-7 flex flex-col justify-between overflow-hidden select-none">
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
          {renderHighlightedText(slide?.text || '')}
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
      <div className="min-h-screen bg-[#030712] pt-28 pb-20 px-4 sm:px-8" dir="rtl">
        <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 w-64 bg-slate-900 rounded-xl" />
          <div className="h-36 w-full bg-slate-900/80 rounded-3xl border border-slate-800" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 h-[520px] bg-slate-900/70 rounded-3xl border border-slate-800" />
            <div className="lg:col-span-8 h-[520px] bg-slate-900/70 rounded-3xl border border-slate-800" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !deck || totalItems === 0) {
    return (
      <div className="min-h-screen bg-[#030712] pt-32 px-6 text-center space-y-5" dir="rtl">
        <AlertCircle size={46} className="mx-auto text-rose-400" />
        <h2 className="text-2xl font-black text-white">هذا الكورس أو الدليل غير موجود أو تم حذفه</h2>
        <p className="text-slate-400 text-sm max-w-md mx-auto">
          تأكد من صحة الرابط أو ارجع إلى مكتبة الكورسات والأدلة التطبيقية لتصفح أحدث المسارات المنشورة.
        </p>
        <Link
          to="/decks"
          className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-6 py-3 rounded-xl text-sm transition-all"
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
        className="min-h-screen bg-[#030712] text-slate-100 pt-24 pb-24 px-4 sm:px-8 relative overflow-hidden"
        dir="rtl"
      >
        <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-[950px] h-[360px] bg-emerald-500/5 blur-[140px] rounded-full" />

        <div className="max-w-7xl mx-auto space-y-8 relative z-10">
          {/* 1. شريط التنقل العلوي */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
            <Link
              to="/decks"
              className="text-xs font-bold text-slate-400 hover:text-emerald-400 flex items-center gap-1.5 transition-colors"
            >
              <ArrowRight size={15} /> العودة إلى مكتبة الكورسات والأدلة
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="bg-slate-900/90 border border-slate-800 p-1 rounded-xl flex items-center gap-1">
                <button
                  onClick={() => setViewMode('focus')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all ${
                    viewMode === 'focus'
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <GraduationCap size={14} /> قاعة التطبيق
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all ${
                    viewMode === 'grid'
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid size={13} /> خريطة المنهج ({courseModules.length})
                </button>
              </div>

              <button
                onClick={handleCopyFullBrief}
                className="bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 text-xs font-bold text-slate-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all"
              >
                {copiedBrief ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                {copiedBrief ? 'تم نسخ الكورس كاملاً' : 'نسخ المنهج والأكواد'}
              </button>

              <button
                onClick={handleShareLink}
                className="bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 text-xs font-bold text-slate-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all"
              >
                {copiedLink ? <CheckCircle2 size={14} className="text-emerald-400" /> : <Share2 size={14} />}
                {copiedLink ? 'تم النسخ' : 'مشاركة'}
              </button>
            </div>
          </div>

          {/* 2. بطاقة الترحيب وتحقيق الوعد (Hero & Promise Banner) */}
          <div className="bg-gradient-to-l from-slate-900/95 via-slate-900/75 to-[#060D19] border border-slate-800/90 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              <div className="space-y-3.5 max-w-3xl flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-emerald-500/15 border border-emerald-500/35 text-emerald-300">
                    <Sparkles size={12} /> {course.courseModeLabel || 'مسار تطبيقي من الصفر'}
                  </span>
                  {triggerKeyword && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-amber-500/15 border border-amber-500/35 text-amber-300">
                      💬 كلمة التفعيل: "{triggerKeyword}"
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-950 border border-slate-800 text-cyan-400">
                    {course.hero?.difficulty || 'من الصفر المطلق إلى الاحتراف'}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight tracking-tight">
                  {deckTitle.replace(/\*/g, '')}
                </h1>

                {deckExcerpt && (
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                    {deckExcerpt.replace(/\*/g, '')}
                  </p>
                )}

                {course.hero?.promiseBanner && (
                  <div className="p-3.5 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 text-xs sm:text-sm text-cyan-200 leading-relaxed">
                    🎯 {course.hero.promiseBanner}
                  </div>
                )}

                {course.hero?.targetOutcome && (
                  <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-xs sm:text-sm text-emerald-200 flex items-start gap-2.5">
                    <Target size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-emerald-300">المخرج النهائي الملموس الذي ستبنيه بيدك: </strong>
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
                    className="group relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 cursor-pointer shadow-lg aspect-video lg:aspect-[16/10]"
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

                <div className="flex-1 bg-slate-950/95 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-500 font-bold">إشراف وهندسة المسار</div>
                    <div className="text-sm font-black text-white">
                      {deck.authorName || 'م. غربي محمد الشريف'}
                    </div>
                    <div className="text-[11px] text-emerald-400">
                      {course.hero?.estimatedTime || `${courseModules.length} وحدات تطبيقية`}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-bold">تقدمك في الكورس</span>
                      <span className="font-mono font-black text-emerald-400">
                        {completedModules.length}/{courseModules.length} ({progressPercent}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden">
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
              <div className="pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setShowZeroRoadmap((v) => !v)}
                  className="text-xs font-black text-slate-300 hover:text-white flex items-center gap-2 mb-3"
                >
                  <Compass size={15} className="text-cyan-400" />
                  <span>
                    {showZeroRoadmap
                      ? 'إخفاء متطلبات البداية من الصفر ومخرجات الإتقان ▲'
                      : 'عرض متطلبات البداية من الصفر ومخرجات الإتقان ▼'}
                  </span>
                </button>

                {showZeroRoadmap && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {course.prerequisitesFromZero?.length > 0 && (
                      <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 space-y-2">
                        <div className="text-xs font-black text-cyan-400">
                          🟢 نقطة الانطلاق (بدون خبرة مسبقة):
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-300">
                          {course.prerequisitesFromZero.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-cyan-400 font-bold">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {course.masteryMilestones?.length > 0 && (
                      <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 space-y-2">
                        <div className="text-xs font-black text-emerald-400">
                          🏆 ما ستتقنه وتمتلكه بنهاية الكورس:
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-300">
                          {course.masteryMilestones.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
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
                    className={`cursor-pointer rounded-3xl p-6 border transition-all flex flex-col justify-between space-y-4 shadow-xl hover:-translate-y-1 ${
                      isDone
                        ? 'bg-emerald-950/20 border-emerald-500/40'
                        : 'bg-slate-900/75 border-slate-800 hover:border-cyan-500/50'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-cyan-400">
                          الوحدة {String(mod.moduleNumber || idx + 1).padStart(2, '0')}
                        </span>
                        {isDone ? (
                          <span className="text-[11px] font-black text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 size={14} /> مكتملة
                          </span>
                        ) : (
                          <span className="text-[11px] font-mono text-slate-500">
                            {mod.duration || '20 دقيقة'}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-black text-white leading-snug">{mod.title}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">{mod.goal}</p>

                      {mod.deliverableSummary && (
                        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-[11px] text-emerald-300">
                          <strong>المخرج العملي:</strong> {mod.deliverableSummary}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-bold">
                      <span className="text-purple-300 font-mono text-[11px]">
                        {mod.practicalAsset?.assetType || 'PRACTICAL'}
                      </span>
                      <span className="text-cyan-400">ابدأ الوحدة ◄</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* العمود الأيمن: فهرس وحدات الكورس + الشريحة المرجعية */}
              <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
                <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-4 space-y-3 shadow-xl">
                  <div className="flex items-center justify-between px-2 pt-1">
                    <span className="text-xs font-black text-white flex items-center gap-2">
                      <Layers size={15} className="text-emerald-400" />
                      فهرس الوحدات التطبيقية
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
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
                          className={`w-full text-right p-3 rounded-2xl border transition-all flex items-start gap-3 ${
                            isActive
                              ? 'bg-emerald-500/15 border-emerald-500/50 text-white shadow-md'
                              : isDone
                              ? 'bg-slate-950/60 border-emerald-500/25 text-slate-300 hover:border-emerald-500/40'
                              : 'bg-slate-950/80 border-slate-800/90 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isDone ? (
                              <CheckCircle2 size={17} className="text-emerald-400" />
                            ) : (
                              <Circle
                                size={17}
                                className={isActive ? 'text-emerald-400' : 'text-slate-600'}
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-mono text-cyan-400 font-bold">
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
                  <div className="bg-slate-900/70 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
                    <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-[11px] font-bold text-slate-400">
                      <span>الشريحة المرجعية من المنشور</span>
                      {hasLinkedImage && (
                        <button
                          onClick={() => setLightboxSrc(linkedImage)}
                          className="text-cyan-400 hover:underline flex items-center gap-1"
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
                <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-7 shadow-2xl">
                  {/* رأس الوحدة */}
                  <div className="space-y-3 border-b border-slate-800/80 pb-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                        الوحدة 0{activeModule.moduleNumber || safeActiveIdx + 1} من {courseModules.length}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        {activeModule.duration || 'تطبيق عملي'}
                      </span>
                    </div>

                    <h2 className="text-2xl md:text-3xl font-black text-white leading-snug">
                      {activeModule.title}
                    </h2>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                      <span className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl">
                        <strong className="text-cyan-400">الهدف:</strong> {activeModule.goal}
                      </span>
                      {activeModule.deliverableSummary && (
                        <span className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl">
                          <strong className="text-emerald-400">المخرج:</strong>{' '}
                          {activeModule.deliverableSummary}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* الطبقة 1: الشرح من الصفر المطلق */}
                  {activeModule.zeroToHeroConcept && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm font-black text-cyan-400">
                        <Lightbulb size={17} />
                        <span>1. الفهم من الصفر المطلق (Zero-to-Hero Concept)</span>
                      </div>

                      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-3.5">
                        <p className="text-sm sm:text-[15px] text-slate-200 leading-loose">
                          {renderHighlightedText(activeModule.zeroToHeroConcept.simpleExplanation)}
                        </p>

                        {activeModule.zeroToHeroConcept.realWorldAnalogy && (
                          <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-500/30 text-xs sm:text-sm text-indigo-200 leading-relaxed">
                            <strong>💡 تشبيه واقعي يرسّخ الفكرة: </strong>
                            {activeModule.zeroToHeroConcept.realWorldAnalogy}
                          </div>
                        )}

                        {activeModule.zeroToHeroConcept.whyItMatters && (
                          <div className="text-xs text-slate-400">
                            <strong className="text-emerald-400">لماذا هذه الخطوة أساسية؟ </strong>
                            {activeModule.zeroToHeroConcept.whyItMatters}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* الطبقة 2: التجهيز والأدوات */}
                  {activeModule.prerequisitesAndSetup && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm font-black text-amber-400">
                        <Wrench size={16} />
                        <span>2. التجهيز والأدوات المطلوبة للبدء</span>
                      </div>

                      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-3">
                        {Array.isArray(activeModule.prerequisitesAndSetup.toolsNeeded) &&
                          activeModule.prerequisitesAndSetup.toolsNeeded.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs text-slate-400 font-bold">الأدوات:</span>
                              {activeModule.prerequisitesAndSetup.toolsNeeded.map((tool, tIdx) => (
                                <span
                                  key={tIdx}
                                  className="text-xs font-bold bg-slate-900 border border-slate-700 text-slate-200 px-2.5 py-1 rounded-lg"
                                >
                                  {tool}
                                </span>
                              ))}
                            </div>
                          )}

                        {activeModule.prerequisitesAndSetup.setupCommandOrAction && (
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[11px] text-slate-400">
                              <span>أمر التجهيز أو الإجراء التحضيري:</span>
                              <button
                                onClick={() =>
                                  handleCopySnippet(
                                    activeModule.prerequisitesAndSetup.setupCommandOrAction,
                                    `setup_${safeActiveIdx}`
                                  )
                                }
                                className="text-cyan-400 hover:underline flex items-center gap-1"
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
                              className="p-3 rounded-xl bg-[#03060C] border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap"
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
                                  className="text-[11px] font-mono bg-purple-500/10 border border-purple-500/30 text-purple-300 px-2 py-0.5 rounded"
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
                          <div className="flex items-center gap-2 text-sm font-black text-emerald-400">
                            <Activity size={17} />
                            <span>
                              3. التنفيذ العملي خطوة بخطوة (اضغط على كل خطوة عند إنجازها)
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400">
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
                                    ? 'bg-emerald-950/20 border-emerald-500/40'
                                    : 'bg-slate-950/85 border-slate-800 hover:border-slate-700'
                                }`}
                              >
                                <div className="mt-0.5 shrink-0">
                                  {stepDone ? (
                                    <CheckCircle2 size={20} className="text-emerald-400" />
                                  ) : (
                                    <span className="w-6 h-6 rounded-lg bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 font-mono text-xs font-black flex items-center justify-center">
                                      {st.stepNumber || sIdx + 1}
                                    </span>
                                  )}
                                </div>

                                <div className="space-y-1.5 flex-1">
                                  <div
                                    className={`text-sm font-black ${
                                      stepDone
                                        ? 'text-emerald-300 line-through opacity-80'
                                        : 'text-white'
                                    }`}
                                  >
                                    {st.title}
                                  </div>
                                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                                    {renderHighlightedText(st.instruction)}
                                  </p>
                                  {st.expectedResult && (
                                    <div className="text-[11px] text-cyan-300 bg-cyan-950/30 border border-cyan-500/25 px-3 py-1.5 rounded-lg inline-block">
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
                        <div className="flex items-center gap-2 text-sm font-black text-purple-300">
                          <Code2 size={17} />
                          <span>
                            4. {activeModule.practicalAsset.title || 'الأصل التطبيقي الكامل'}
                          </span>
                          {activeModule.practicalAsset.filename && (
                            <span
                              dir="ltr"
                              className="text-xs font-mono bg-purple-500/15 border border-purple-500/30 text-purple-200 px-2.5 py-0.5 rounded-lg"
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
                            className="text-xs font-bold text-slate-200 hover:text-white bg-slate-950 border border-slate-700 hover:border-purple-500/50 px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all"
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
                            className="text-xs font-black text-slate-950 bg-emerald-400 hover:bg-emerald-300 px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all"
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
                        className="p-5 rounded-2xl bg-[#03050A] border border-slate-800 text-xs sm:text-[13px] font-mono text-cyan-100 overflow-x-auto leading-relaxed whitespace-pre-wrap max-h-[460px]"
                      >
                        {activeModule.practicalAsset.content}
                      </pre>

                      {Array.isArray(activeModule.practicalAsset.keyTakeaways) &&
                        activeModule.practicalAsset.keyTakeaways.length > 0 && (
                          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 space-y-1.5">
                            <div className="text-xs font-black text-purple-300">
                              📌 نقاط هندسية مهمة في هذا الأصل:
                            </div>
                            <ul className="space-y-1 text-xs text-slate-300">
                              {activeModule.practicalAsset.keyTakeaways.map((kt, kIdx) => (
                                <li key={kIdx} className="flex items-start gap-2">
                                  <span className="text-purple-400 font-bold">•</span>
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
                      <div className="flex items-center gap-2 text-sm font-black text-cyan-300">
                        <ShieldCheck size={17} />
                        <span>
                          5. {activeModule.verificationTest.title || 'اختبار التحقق الميداني'}
                        </span>
                      </div>

                      <div className="bg-cyan-950/20 border border-cyan-500/30 rounded-2xl p-5 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl space-y-1">
                            <div className="font-black text-cyan-400">كيف تختبر عملك الآن؟</div>
                            <p className="text-slate-200 leading-relaxed">
                              {activeModule.verificationTest.howToTest}
                            </p>
                          </div>
                          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl space-y-1">
                            <div className="font-black text-emerald-400">
                              المخرج الصحيح المتوقع:
                            </div>
                            <p className="text-slate-200 leading-relaxed">
                              {activeModule.verificationTest.expectedOutput}
                            </p>
                          </div>
                        </div>

                        {activeModule.verificationTest.quickQuizQuestion && (
                          <div className="pt-3 border-t border-cyan-500/20 space-y-2.5">
                            <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-white">
                              <HelpCircle size={17} className="text-amber-400 shrink-0 mt-0.5" />
                              <span>
                                سؤال تثبيت المعلومة:{' '}
                                {activeModule.verificationTest.quickQuizQuestion}
                              </span>
                            </div>

                            {revealedQuizzes[safeActiveIdx] ? (
                              <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs sm:text-sm text-emerald-200">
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
                                className="text-xs font-black text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all"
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
                    <div className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-5 flex items-start gap-3.5">
                      <AlertTriangle size={20} className="text-amber-400 shrink-0 mt-0.5" />
                      <div className="space-y-1.5 text-xs sm:text-sm">
                        <div className="font-black text-amber-300">
                          ⚠️ فخ شائع يقع فيه المبتدئون: {activeModule.masteryPitfall.commonMistake}
                        </div>
                        {activeModule.masteryPitfall.whyItHappens && (
                          <p className="text-amber-100/80">
                            <strong>لماذا يحدث؟ </strong>
                            {activeModule.masteryPitfall.whyItHappens}
                          </p>
                        )}
                        {activeModule.masteryPitfall.proSolution && (
                          <p className="text-emerald-300 font-bold">
                            <strong>✅ حل المحترفين: </strong>
                            {activeModule.masteryPitfall.proSolution}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* شريط التنقل وإتمام الوحدة */}
                  <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                    <button
                      onClick={() => setActiveIdx((prev) => Math.max(prev - 1, 0))}
                      disabled={safeActiveIdx === 0}
                      className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 hover:border-slate-600 disabled:opacity-30 flex items-center gap-1.5 transition-all"
                    >
                      <ChevronRight size={15} /> الوحدة السابقة
                    </button>

                    <button
                      onClick={() => toggleModuleComplete(safeActiveIdx)}
                      className={`px-6 py-3 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 transition-all shadow-lg ${
                        isCurrentModuleDone
                          ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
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
                      ? 'bg-gradient-to-l from-emerald-950/50 via-slate-900 to-[#060C18] border-emerald-500/50 shadow-[0_0_40px_rgba(16,185,129,0.15)]'
                      : 'bg-gradient-to-l from-slate-900/90 to-[#060C18] border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400 shrink-0">
                      <Award size={24} />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-black text-amber-400 uppercase">
                        {isAllCompleted
                          ? '🎉 تهانينا! لقد أتممت جميع وحدات الكورس التطبيقي'
                          : 'الخطوة التالية بعد التطبيق العملي'}
                      </div>
                      <h3 className="text-lg font-black text-white">
                        {course.finalGraduation?.headline ||
                          'واصل البناء والتوسع داخل منظومة XERIV'}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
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
                      className="bg-slate-950 hover:bg-slate-900 border border-cyan-500/40 text-cyan-300 font-bold text-xs sm:text-sm py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 transition-all"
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
              className="absolute top-6 left-6 w-11 h-11 rounded-full bg-slate-900 border border-slate-700 text-white flex items-center justify-center hover:border-cyan-400 transition-colors"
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
      className="min-h-screen bg-[#030712] text-slate-100 pt-24 pb-24 px-4 sm:px-8 relative overflow-hidden"
      dir="rtl"
    >
      <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-[900px] h-[340px] bg-cyan-500/5 blur-[130px] rounded-full" />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <Link
            to="/decks"
            className="text-xs font-bold text-slate-400 hover:text-cyan-400 flex items-center gap-1.5 transition-colors"
          >
            <ArrowRight size={15} /> العودة إلى غرفة الأدلة البصرية
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="bg-slate-900/90 border border-slate-800 p-1 rounded-xl flex items-center gap-1">
              <button
                onClick={() => setViewMode('focus')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all ${
                  viewMode === 'focus'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Crosshair size={13} /> غرفة القيادة
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all ${
                  viewMode === 'grid'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid size={13} /> الخريطة الكاملة ({totalItems})
              </button>
            </div>

            <button
              onClick={() => triggerDeepEnrichment(deck._id || deckParam, true)}
              disabled={enriching}
              className="bg-slate-900/90 border border-cyan-500/30 hover:border-cyan-400 text-xs font-black text-cyan-300 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              <RefreshCw size={13} className={enriching ? 'animate-spin' : ''} />
              {enriching ? 'جاري التعميق...' : 'تعميق بالذكاء الاصطناعي'}
            </button>

            <button
              onClick={handleCopyFullBrief}
              className="bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 text-xs font-bold text-slate-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all"
            >
              {copiedBrief ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              {copiedBrief ? 'تم نسخ الملف الكامل' : 'نسخ الملف الهندسي'}
            </button>

            <button
              onClick={handleShareLink}
              className="bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 text-xs font-bold text-slate-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all"
            >
              {copiedLink ? <CheckCircle2 size={14} className="text-emerald-400" /> : <Share2 size={14} />}
              {copiedLink ? 'تم النسخ' : 'مشاركة'}
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-l from-slate-900/90 via-slate-900/60 to-[#060B16] border border-slate-800/90 rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <Terminal size={12} /> TACTICAL PLAYBOOK • {totalItems} PHASES
              </span>
              {deck.category && (
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-950 border border-slate-800 text-cyan-400">
                  {deck.category}
                </span>
              )}
              {triggerKeyword && (
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  💬 "{triggerKeyword}"
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight tracking-tight">
              {deckTitle.replace(/\*/g, '')}
            </h1>

            {deckExcerpt && (
              <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">
                {deckExcerpt.replace(/\*/g, '')}
              </p>
            )}
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-3 min-w-[230px]">
            {hasValidCoverImage && (
              <div
                onClick={() => setLightboxSrc(deckCoverImage)}
                className="group relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 cursor-pointer shadow-lg aspect-video"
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

            <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-bold">نسبة الاستيعاب</span>
                <span className="font-mono font-black text-cyan-400">
                  {safeActiveIdx + 1}/{totalItems} ({Math.round(((safeActiveIdx + 1) / totalItems) * 100)}%)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-l from-cyan-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${((safeActiveIdx + 1) / totalItems) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {enrichError && (
          <div className="bg-amber-950/30 border border-amber-500/30 rounded-2xl px-5 py-3 text-xs font-bold text-amber-300">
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
                  className={`cursor-pointer rounded-3xl overflow-hidden border transition-all flex flex-col justify-between shadow-xl hover:-translate-y-1 ${
                    idx === safeActiveIdx
                      ? 'bg-cyan-950/20 border-cyan-500/50'
                      : 'bg-slate-900/75 border-slate-800 hover:border-cyan-500/40'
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

                  <div className="p-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="font-black text-white truncate max-w-[200px]">
                      {(s?.title || `المرحلة ${idx + 1}`).replace(/\*/g, '')}
                    </span>
                    <span className="text-cyan-400 font-bold shrink-0">عرض التفاصيل ◄</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col items-center space-y-4">
              <div className="relative w-full max-w-[440px] rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-[#05070A]">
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
                      className="absolute top-3 left-3 px-2.5 py-1.5 rounded-xl bg-slate-950/85 border border-slate-700 text-[11px] font-bold text-cyan-300 flex items-center gap-1 hover:border-cyan-400 transition-colors"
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-slate-950/85 border border-slate-700 text-white flex items-center justify-center disabled:opacity-20"
                >
                  <ChevronRight size={20} />
                </button>

                <button
                  onClick={() => setActiveIdx((prev) => Math.min(prev + 1, totalItems - 1))}
                  disabled={safeActiveIdx === totalItems - 1}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-slate-950/85 border border-slate-700 text-white flex items-center justify-center disabled:opacity-20"
                >
                  <ChevronLeft size={20} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="bg-slate-900/75 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl">
                {currentSlide && (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-black text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 rounded-full">
                        المرحلة {String(safeActiveIdx + 1).padStart(2, '0')} من{' '}
                        {String(totalItems).padStart(2, '0')}
                      </span>
                    </div>

                    <h2 className="text-2xl md:text-3xl font-black text-white leading-snug">
                      {(currentSlide.title || `المرحلة ${safeActiveIdx + 1}`).replace(/\*/g, '')}
                    </h2>

                    {currentSlide.text && (
                      <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 text-sm text-slate-300 leading-relaxed">
                        {renderHighlightedText(currentSlide.text)}
                      </div>
                    )}

                    {deepDive?.deepExplanation && (
                      <div className="space-y-2">
                        <div className="text-xs font-black text-cyan-400 flex items-center gap-1.5">
                          <Lightbulb size={15} /> التحليل الهندسي المعمّق
                        </div>
                        <p className="text-sm text-slate-200 leading-loose bg-slate-950/60 border border-slate-800 p-4 rounded-2xl">
                          {renderHighlightedText(deepDive.deepExplanation)}
                        </p>
                      </div>
                    )}

                    {deepDive?.realWorldScenario && (
                      <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 text-xs sm:text-sm text-indigo-200 leading-relaxed">
                        <strong>💡 سيناريو تطبيقي واقعي: </strong>
                        {renderHighlightedText(deepDive.realWorldScenario)}
                      </div>
                    )}

                    {Array.isArray(deepDive?.actionableSteps) &&
                      deepDive.actionableSteps.length > 0 && (
                        <div className="space-y-2.5">
                          <div className="text-xs font-black text-emerald-400 flex items-center gap-1.5">
                            <Activity size={15} /> خطوات التنفيذ العملية
                          </div>
                          <ul className="space-y-2 bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
                            {deepDive.actionableSteps.map((st, k) => (
                              <li
                                key={k}
                                className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200"
                              >
                                <span className="w-5 h-5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                                  {k + 1}
                                </span>
                                <span>{renderHighlightedText(String(st))}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {deepDive?.blueprintCode && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-purple-300">
                            {deepDive.blueprintTitle || 'قالب التطبيق'}
                          </span>
                          <button
                            onClick={() =>
                              handleCopySnippet(deepDive.blueprintCode, `legacy_${safeActiveIdx}`)
                            }
                            className="text-xs text-cyan-300 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg flex items-center gap-1"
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
                          className="p-4 rounded-2xl bg-[#04070E] border border-slate-800 text-xs font-mono text-cyan-200 overflow-x-auto whitespace-pre-wrap"
                        >
                          {deepDive.blueprintCode}
                        </pre>
                      </div>
                    )}

                    {deepDive?.proPitfall && (
                      <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 text-xs sm:text-sm text-amber-200 flex items-start gap-2.5">
                        <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
                        <span>{renderHighlightedText(deepDive.proPitfall)}</span>
                      </div>
                    )}
                  </>
                )}

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
                  <button
                    onClick={() => setActiveIdx((prev) => Math.max(prev - 1, 0))}
                    disabled={safeActiveIdx === 0}
                    className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 hover:border-slate-600 disabled:opacity-30 flex items-center gap-1.5 transition-all"
                  >
                    <ChevronRight size={15} /> الشريحة السابقة
                  </button>

                  <button
                    onClick={() => setActiveIdx((prev) => Math.min(prev + 1, totalItems - 1))}
                    disabled={safeActiveIdx === totalItems - 1}
                    className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black disabled:opacity-30 flex items-center gap-1.5 transition-all"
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
                  className="bg-slate-950 hover:bg-slate-900 border border-cyan-500/40 text-cyan-300 font-bold text-xs sm:text-sm py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 transition-all"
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
            className="absolute top-6 left-6 w-11 h-11 rounded-full bg-slate-900 border border-slate-700 text-white flex items-center justify-center hover:border-cyan-400 transition-colors"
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
  Layers,
  Sparkles,
  Search,
  Crosshair,
  GraduationCap,
  CheckCircle2,
  Target
} from 'lucide-react';

const RAW_API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const API_BASE = RAW_API_BASE.replace(/\/api\/?$/, '');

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

const DeckCoverFallback = ({ title, slideTitle, isCourse }) => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#070D19] via-[#050912] to-[#020408] p-6 pt-14 pb-16 flex flex-col justify-center overflow-hidden select-none">
    <div
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(16,185,129,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,182,212,0.14) 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }}
    />
    <div className="relative z-10 space-y-3">
      <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400">
        {isCourse ? <GraduationCap size={20} /> : <Crosshair size={18} />}
      </div>
      <h3 className="text-xl font-black text-white leading-snug line-clamp-3">
        {(slideTitle || title || 'كورس تطبيقي من الصفر').replace(/\*/g, '')}
      </h3>
      <div className="w-12 h-1 bg-gradient-to-l from-emerald-400 to-cyan-400 rounded-full" />
    </div>
  </div>
);

const Decks = () => {
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [imgErrors, setImgErrors] = useState({});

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

  return (
    <div className="min-h-screen bg-[#030712] pt-28 pb-20 px-6 lg:px-12" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="border-b border-slate-800/80 pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Sparkles size={14} /> XERIV PRACTICAL ACADEMY & DECKS
            </span>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
              الكورسات التطبيقية <span className="text-emerald-400">وأدلة التنفيذ</span>
            </h1>
            <p className="text-slate-400 text-sm md:text-base max-w-2xl">
              مسارات تطبيقية تبدأ معك من الصفر المطلق بالأكواد، القوالب، واختبارات التحقق الميداني — صُممت لتنفيذ الوعود المنشورة حرفياً.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالعنوان أو الكلمة المفتاحية..."
              className="w-full bg-slate-900/90 border border-slate-800 focus:border-emerald-500/60 rounded-2xl pr-10 pl-4 py-3 text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800">
            {[
              { id: 'ALL', label: `الكل (${decks.length})` },
              { id: 'COURSE', label: '🎓 كورسات تطبيقية (Zero-to-Hero)' },
              { id: 'DECK', label: '🎴 أدلة بصرية' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFormatFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${
                  formatFilter === tab.id
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {categories.length > 1 && (
            <div className="flex items-center gap-2 flex-wrap">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    selectedCategory === cat
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                      : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {cat === 'ALL' ? 'كل التصنيفات' : cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[460px] rounded-3xl bg-slate-900/60 border border-slate-800 animate-pulse" />
            ))}
          </div>
        ) : filteredDecks.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/40 border border-slate-800 rounded-3xl space-y-3">
            <GalleryHorizontalEnd size={42} className="mx-auto text-slate-600" />
            <p className="text-slate-400 font-bold">
              {decks.length === 0
                ? 'لا توجد كورسات أو أدلة منشورة بعد.'
                : 'لا توجد نتائج مطابقة لعوامل التصفية الحالية.'}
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
                  className="group bg-slate-900/75 border border-slate-800 hover:border-emerald-500/50 rounded-3xl overflow-hidden transition-all duration-300 flex flex-col shadow-xl hover:-translate-y-1"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#05070A]">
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
                        slideTitle={isCourse ? courseObj.modules?.[0]?.title : deck.slides?.[0]?.title}
                        isCourse={isCourse}
                      />
                    )}

                    <div className="absolute top-3 right-3 bg-slate-950/90 backdrop-blur-md border border-slate-700 text-emerald-400 text-xs font-black px-3 py-1 rounded-full flex items-center gap-1.5">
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
                      <div className="absolute top-3 left-3 bg-amber-950/90 backdrop-blur-md border border-amber-500/40 text-amber-300 text-[10px] font-black px-2.5 py-1 rounded-full">
                        💬 "{deck.triggerKeyword}"
                      </div>
                    )}

                    {progressPct > 0 && (
                      <div className="absolute bottom-3 inset-x-3 bg-slate-950/90 backdrop-blur-md border border-emerald-500/40 rounded-xl p-2 space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-bold text-emerald-300">
                          <span className="flex items-center gap-1">
                            <CheckCircle2 size={11} /> تقدمك المحفوظ
                          </span>
                          <span>{progressPct}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-400"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h2 className="text-lg font-black text-white group-hover:text-emerald-400 transition-colors line-clamp-2">
                        {displayTitle}
                      </h2>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {displayExcerpt}
                      </p>
                      {targetOutcome && (
                        <div className="text-[11px] text-emerald-300/90 bg-emerald-950/25 border border-emerald-500/20 px-2.5 py-1.5 rounded-lg flex items-start gap-1.5 line-clamp-2">
                          <Target size={13} className="shrink-0 mt-0.5 text-emerald-400" />
                          <span>{targetOutcome}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">{formattedDate}</span>
                      <span className="text-emerald-400 flex items-center gap-1 group-hover:-translate-x-1 transition-transform">
                        {isCourse ? 'ابدأ التعلم والتطبيق' : 'تصفح الشرائح'} <ArrowLeft size={14} />
                      </span>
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

export default Decks;
```

---

## `XERIV\src\pages\Forge.jsx`

```javascript
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  GraduationCap, Clock, ArrowUpLeft, Layers, Sparkles,
  Loader2, Briefcase, Terminal, Award
} from 'lucide-react';

const Forge = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTrack, setActiveTrack] = useState('all');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get('http://localhost:5001/api/articles/latest?contentType=crash_course');
        if (res.data.success) {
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
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const filteredCourses = courses.filter((c) => {
    if (activeTrack === 'all') return true;
    return c.studioType === activeTrack;
  });

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative overflow-hidden" dir="rtl">
      <div className="absolute top-20 right-10 w-[450px] h-[450px] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-emerald-900/10 rounded-full blur-[130px] pointer-events-none"></div>

      <div className="w-full max-w-7xl mx-auto space-y-14 relative z-10">
        {/* ترويسة الأكاديمية */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-slate-800/80 pb-8">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase text-amber-400">
              <GraduationCap size={15} />
              <span>XERIV Forge — Engineering Crash Courses</span>
            </div>
            <h1 className="heading-xeriv text-4xl md:text-5xl font-black text-white leading-tight">
              أكاديمية <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400">البناء المعماري.</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              كراش كورسات تطبيقية مكثفة بأسلوب مهندسي وادي السيليكون. كل كورس هنا هو معمل تنفيذي متكامل بالأكواد الجاهزة، مصفوفات العائد، وخطوات الإطلاق الفعلية.
            </p>
          </div>

          {/* أزرار تصفية المسارات */}
          <div className="flex flex-wrap gap-2 bg-[#0b1120] border border-slate-800 p-2 rounded-2xl shrink-0">
            <button
              onClick={() => setActiveTrack('all')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeTrack === 'all' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              جميع المسارات ({courses.length})
            </button>
            <button
              onClick={() => setActiveTrack('business_saas')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTrack === 'business_saas' ? 'bg-yellow-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Briefcase size={14} /> هندسة الأرباح والـ SaaS
            </button>
            <button
              onClick={() => setActiveTrack('roadmap_steps')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTrack === 'roadmap_steps' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Terminal size={14} /> خرائط التنفيذ التقنية
            </button>
          </div>
        </div>

        {/* شبكة الكراش كورسات */}
        {loading ? (
          <div className="flex justify-center items-center py-24 text-amber-400">
            <Loader2 size={44} className="animate-spin" />
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-16 text-center space-y-3">
            <GraduationCap size={48} className="mx-auto text-amber-400/60" />
            <h3 className="text-xl font-black text-white">لا توجد كراش كورسات في هذا المسار بعد</h3>
            <p className="text-sm text-slate-400">استخدم مصنع الأرباح أو صانع الخطوات في AutoFactory لتوليد ونشر أول كراش كورس تفاعلي!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredCourses.map((course) => {
              const bp = course.courseBlueprint || {};
              const isSaas = course.studioType === 'business_saas';
              const modulesCount = bp.modules?.length || Math.max(1, (course.sections?.length || 2) - 2);

              return (
                <Link
                  key={course._id}
                  to={`/forge/${course._id}`}
                  className="group bg-[#0b1120] border border-slate-800 hover:border-amber-500/50 rounded-3xl p-7 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_40px_rgba(245,158,11,0.12)] relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-44 h-44 bg-amber-500/5 rounded-full blur-[60px] pointer-events-none group-hover:bg-amber-500/15 transition-all"></div>

                  <div className="space-y-5 relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-black px-3 py-1 rounded-full border ${
                          isSaas
                            ? 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {isSaas ? <Briefcase size={12} /> : <Terminal size={12} />}
                        {isSaas ? 'SaaS & Revenue Lab' : 'Engineering Roadmap'}
                      </span>

                      <div className="w-9 h-9 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-amber-500 group-hover:text-slate-950 group-hover:border-amber-400 transition-all">
                        <ArrowUpLeft size={17} />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <h2 className="heading-xeriv text-xl font-black text-white leading-snug group-hover:text-amber-200 transition-colors">
                        {bp.courseTitle || course.articleTitle}
                      </h2>
                      <p className="text-slate-400 text-sm leading-relaxed line-clamp-3">
                        {bp.courseSubtitle || course.articleExcerpt}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-800/80 space-y-4 relative z-10">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                      <span className="flex items-center gap-1.5 text-amber-300">
                        <Layers size={14} /> {modulesCount} وحدات تطبيقية
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} className="text-cyan-400" /> {bp.estimatedDuration || '45 دقيقة'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="flex items-center gap-1 text-slate-300 font-bold">
                        <Award size={13} className="text-amber-400" /> {bp.difficulty || 'مستوى تطبيقي متقدم'}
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
import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, Activity, BookOpen, ShieldCheck, ArrowUpLeft, ChevronDown } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      
      {/* ========================================= */}
      {/* 1. الحاوية السينمائية (The Cinematic Hero) */}
      {/* ========================================= */}
      <div className="relative w-full h-screen flex items-center justify-center overflow-hidden">
        
{/* فيديو الخلفية التكنولوجي */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-screen"
        >
          {/* رابط فيديو احترافي ومستقر للخوادم والبيانات */}
          <source src="https://cdn.coverr.co/videos/coverr-server-room-4712/1080p.mp4" type="video/mp4" />
        </video>

        {/* طبقات التدرج اللوني (Overlays) لدمج الفيديو مع الخلفية وإبراز النص */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/90 via-[#030712]/50 to-[#030712]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-transparent to-transparent"></div>

        {/* المحتوى المركزي */}
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto flex flex-col items-center animate-fade-in-up mt-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-black tracking-widest uppercase mb-8 backdrop-blur-md shadow-[0_0_20px_rgba(34,211,238,0.1)]">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse"></span>
            Xeriv Ecosystem 1.0
          </div>
          
          <h1 className="heading-xeriv text-5xl md:text-7xl font-black text-white leading-[1.2] mb-6 tracking-tight">
            نهندس أنظمة الأعمال، <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500">
              ونبني عقول المستقبل.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10 font-medium">
            نحن لسنا مجرد وكالة برمجيات؛ نحن بيئة متكاملة. من أنظمة الإدارة المعقدة (B2B) التي تضاعف أرباحك، إلى المرصد التقني الذي يبقيك في صدارة وادي السيليكون.
          </p>

          <button 
            onClick={() => document.getElementById('ecosystem').scrollIntoView({ behavior: 'smooth' })}
            className="bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-4 rounded-full font-black flex items-center gap-2 transition-all shadow-[0_0_30px_rgba(8,145,178,0.4)] hover:scale-105"
          >
            استكشف الأجنحة <ChevronDown size={18} />
          </button>
        </div>
      </div>

      {/* ========================================= */}
      {/* 2. شبكة النظام البيئي (Ecosystem Grid) */}
      {/* ========================================= */}
      <div id="ecosystem" className="relative bg-[#030712] py-24 px-6 z-20 border-t border-slate-800/50">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-sm font-black text-cyan-500 tracking-[0.2em] uppercase font-mono">The Infrastructure</h2>
            <h3 className="heading-xeriv text-3xl md:text-4xl font-black text-white">اختر الجناح الذي تريده</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* 1. Systems (مفتوح) */}
            <Link to="/systems" className="group relative bg-[#0b1120] border border-slate-800 hover:border-cyan-500/50 rounded-3xl p-8 md:p-10 overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(8,145,178,0.15)] flex flex-col justify-between h-[320px]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-cyan-500/20 transition-all"></div>
              
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Layers size={28} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group-hover:bg-cyan-500 group-hover:text-slate-900 group-hover:border-cyan-400 transition-all">
                  <ArrowUpLeft size={20} />
                </div>
              </div>
              
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-cyan-400 tracking-widest uppercase font-mono">Xeriv Systems</span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-emerald-500/30">Live</span>
                </div>
                <h4 className="heading-xeriv text-2xl font-black text-white">أنظمة وحلول الأعمال (B2B)</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  ترسانة من البرمجيات القوية (Mini ERP, POS, Trading Bots) مصممة لتسريع نمو شركتك وأتمتة عملياتك بالكامل.
                </p>
              </div>
            </Link>

            {/* 2. Pulse (مفتوح) */}
            <Link to="/pulse" className="group relative bg-[#0b1120] border border-slate-800 hover:border-indigo-500/50 rounded-3xl p-8 md:p-10 overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(99,102,241,0.15)] flex flex-col justify-between h-[320px]">
              <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-indigo-500/20 transition-all"></div>
              
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Activity size={28} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group-hover:bg-indigo-500 group-hover:text-white group-hover:border-indigo-400 transition-all">
                  <ArrowUpLeft size={20} />
                </div>
              </div>
              
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-indigo-400 tracking-widest uppercase font-mono">Xeriv Pulse</span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-emerald-500/30">Live</span>
                </div>
                <h4 className="heading-xeriv text-2xl font-black text-white">المرصد والمقالات التقنية</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  نبض وادي السيليكون في شاشتك. تحليلات عميقة، أدوات ذكاء اصطناعي، ومقالات تفصيلية تنقل معرفتك للمستوى التالي.
                </p>
              </div>
            </Link>

{/* 3. Forge (مفتوح الآن) */}
            <Link to="/forge" className="group relative bg-[#0b1120] border border-slate-800 hover:border-amber-500/50 rounded-3xl p-8 md:p-10 overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(245,158,11,0.15)] flex flex-col justify-between h-[320px]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-amber-500/20 transition-all"></div>
              
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <BookOpen size={28} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group-hover:bg-amber-500 group-hover:text-slate-950 group-hover:border-amber-400 transition-all">
                  <ArrowUpLeft size={20} />
                </div>
              </div>
              
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-amber-400 tracking-widest uppercase font-mono">Xeriv Forge</span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-emerald-500/30">Live</span>
                </div>
                <h4 className="heading-xeriv text-2xl font-black text-white">أكاديمية المهندسين (Crash Courses)</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  مصنع العقول. كراش كورسات هندسية وتجارية تطبيقية بالأكواد الجاهزة ومصفوفات التنفيذ لبناء أنظمة الـ SaaS والأتمتة.
                </p>
              </div>
            </Link>

            {/* 4. Prime (قريباً) */}
            <div className="relative bg-[#050914] border border-slate-800/50 rounded-3xl p-8 md:p-10 flex flex-col justify-between h-[320px] opacity-60 cursor-not-allowed">
              <div className="relative z-10 flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl bg-slate-800/50 border border-slate-700 flex items-center justify-center text-slate-500">
                  <ShieldCheck size={28} strokeWidth={1.5} />
                </div>
              </div>
              
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-slate-500 tracking-widest uppercase font-mono">Xeriv Prime</span>
                  <span className="bg-amber-500/10 text-amber-500 text-[10px] font-black px-2 py-0.5 rounded uppercase border border-amber-500/20">Coming Soon</span>
                </div>
                <h4 className="heading-xeriv text-2xl font-black text-slate-300">مركز الاعتماد والتقييم</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  امتحانات تحديد المستوى، وشارات رقمية مشفرة تثبت كفاءتك التقنية للشركات العالمية. (جاري التجهيز).
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
      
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

const PublicBlueprintDeck = ({ deckData }) => {
  const { slug = 'default-deck', blueprint, author } = deckData || {};
  const storageKey = `xeriv_blueprint_progress_${slug}`;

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
      <div className="min-h-screen bg-[#05080F] text-white flex items-center justify-center p-6" dir="rtl">
        <p className="text-slate-400 text-sm">جاري تحميل المخطط التنفيذي...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05080F] text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200 pb-24" dir="rtl">
      {/* 1. الشريط العلوي المثبت (5-Second Trust Bridge + Live Progress) */}
      <header className="sticky top-0 z-40 bg-[#05080F]/85 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-black text-xs shrink-0">
              X
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-emerald-400 font-bold truncate flex items-center gap-1.5">
                <ShieldCheck size={13} className="shrink-0" />
                {blueprint.hero?.sourceBadge || 'مخطط تنفيذي معتمد'}
              </div>
              <div className="text-[10px] text-slate-400">
                إعداد: {author?.name || 'غربي محمد الشريف'} • كلمة المفتاح:{' '}
                <span className="text-amber-400 font-bold">"{blueprint.hero?.keyword}"</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* عداد الإنجاز الحي */}
            <div className="hidden sm:flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-xl">
              <span className="text-[11px] text-slate-400">إنجازك:</span>
              <span className="text-xs font-mono font-black text-emerald-400">
                {doneCount}/{totalTasks} ({progressPercent}%)
              </span>
            </div>

            <button
              onClick={handleDownloadMarkdown}
              className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all"
              title="حفظ المخطط كملف Markdown على جهازك"
            >
              <Download size={14} className="text-emerald-400" />
              <span className="hidden sm:inline">حفظ الدليل</span>
            </button>
          </div>
        </div>

        {/* شريط التقدم المتوهج */}
        <div className="w-full h-1 bg-slate-900">
          <div
            className="h-full bg-gradient-to-l from-emerald-400 to-teal-500 transition-all duration-500 shadow-[0_0_12px_rgba(16,185,129,0.7)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-8 space-y-10">
        {/* 2. بطاقة الوفاء الفوري بالوعد (Hero Section) */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900/90 to-[#080D18] border border-slate-800 p-6 sm:p-8 shadow-2xl">
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full flex items-center gap-1.5">
                <Sparkles size={12} /> تم فتح المخطط الكامل
              </span>
              {blueprint.hero?.estimatedTime && (
                <span className="text-[11px] text-slate-400 bg-slate-950 border border-slate-800 px-3 py-1 rounded-full flex items-center gap-1.5">
                  <Clock size={12} className="text-cyan-400" /> {blueprint.hero.estimatedTime}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
              {blueprint.hero?.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {blueprint.hero?.subtitle}
            </p>

            {/* بطاقات الخلاصة الهندسية */}
            {blueprint.executiveSummary && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90">
                  <div className="text-[11px] font-bold text-emerald-400 mb-1">القاعدة الذهبية</div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {blueprint.executiveSummary.goldenRule}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90">
                  <div className="text-[11px] font-bold text-cyan-400 mb-1">الجوهر المعماري</div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {blueprint.executiveSummary.coreInsight}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90">
                  <div className="text-[11px] font-bold text-amber-400 mb-1">المخرج النهائي</div>
                  <p className="text-xs text-slate-300 leading-relaxed">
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
                className={`px-4 py-2.5 rounded-xl text-xs font-bold border whitespace-nowrap flex items-center gap-2 transition-all ${
                  activeTab === tab.id
                    ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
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
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <Flame size={20} className="text-emerald-400" />
                خارطة التنفيذ العملية (اضغط لإنجاز المهام)
              </h2>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950/50 border border-emerald-500/30 px-3 py-1 rounded-full">
                {progressPercent}% مكتمل
              </span>
            </div>

            <div className="space-y-4">
              {(blueprint.phases || []).map((phase) => (
                <div
                  key={phase.phaseNumber}
                  className="rounded-2xl bg-[#090E1A] border border-slate-800/90 overflow-hidden"
                >
                  <div className="p-5 bg-slate-900/60 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono font-bold text-emerald-400">
                        {phase.timeframe}
                      </span>
                      <h3 className="text-base sm:text-lg font-black text-white mt-0.5">
                        {phase.title}
                      </h3>
                    </div>
                    <span className="text-xs text-slate-400 bg-slate-950 border border-slate-800 px-3 py-1 rounded-lg">
                      الهدف: {phase.objective}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-800/60">
                    {(phase.tasks || []).map((task) => {
                      const isDone = !!completedTasks[task.id];
                      return (
                        <div
                          key={task.id}
                          onClick={() => toggleTask(task.id)}
                          className={`p-4 sm:p-5 flex items-start gap-3.5 cursor-pointer transition-all ${
                            isDone ? 'bg-emerald-950/15' : 'hover:bg-slate-900/40'
                          }`}
                        >
                          <button
                            type="button"
                            className="mt-0.5 shrink-0 text-emerald-400 focus:outline-none"
                          >
                            {isDone ? (
                              <CheckCircle2 size={20} className="text-emerald-400" />
                            ) : (
                              <Circle size={20} className="text-slate-600" />
                            )}
                          </button>

                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-sm font-black transition-all ${
                                  isDone ? 'line-through text-slate-500' : 'text-white'
                                }`}
                              >
                                {task.title}
                              </span>
                              {task.critical && (
                                <span className="text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded">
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
                                isDone ? 'text-slate-500' : 'text-slate-300'
                              }`}
                            >
                              {task.actionDetail}
                            </p>

                            {task.toolOrCommand && (
                              <div className="pt-1 flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono bg-slate-950 border border-slate-800 text-cyan-300 px-2.5 py-1 rounded-lg">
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
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <BookOpen size={20} className="text-cyan-400" />
                  كواليس التنفيذ: ما لم يتسع له منشور إنستغرام
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  التفكيك التقني والأدوات الدقيقة وراء كل شريحة في القصة
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {blueprint.slideDeepDives.map((item) => (
                  <div
                    key={item.slideNumber}
                    className="rounded-2xl bg-[#090E1A] border border-slate-800 p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-black bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 px-2.5 py-1 rounded-lg">
                          SLIDE {String(item.slideNumber).padStart(2, '0')}
                        </span>
                        <span className="text-xs font-bold text-slate-400">{item.slideTitle}</span>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-950 border-r-2 border-emerald-500 text-xs text-slate-300 italic">
                        "{item.promiseInSlide}"
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {item.deepExplanation}
                      </p>

                      <ul className="space-y-1.5 pt-1">
                        {(item.actionableChecklist || []).map((check, idx) => (
                          <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                            <span className="text-emerald-400 font-bold mt-0.5">✓</span>
                            <span>{check}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {item.recommendedTools?.length > 0 && (
                      <div className="pt-3 border-t border-slate-800/80 flex flex-wrap gap-1.5">
                        {item.recommendedTools.map((tool, i) => (
                          <span
                            key={i}
                            className="text-[10px] font-mono bg-slate-900 border border-slate-700 text-emerald-300 px-2.5 py-1 rounded-md"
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
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <Terminal size={20} className="text-purple-400" />
                  ترسانة النسخ والتطبيق الفوري
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  برومبتات وأوامر وقوالب جاهزة للاستخدام المباشر في مشروعك
                </p>
              </div>

              <div className="space-y-4">
                {blueprint.copyPasteArsenal.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#070B14] border border-slate-800 overflow-hidden"
                  >
                    <div className="p-4 bg-slate-900/70 border-b border-slate-800 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded">
                            {item.category}
                          </span>
                          <h3 className="text-sm font-black text-white">{item.title}</h3>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{item.description}</p>
                      </div>

                      <button
                        onClick={() => handleCopyText(item.id, item.content)}
                        className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shrink-0 transition-all"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check size={14} className="text-emerald-400" />
                            <span className="text-emerald-300">تم النسخ</span>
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
                      className="p-4 text-xs font-mono text-emerald-300 bg-[#04070D] overflow-x-auto leading-relaxed whitespace-pre-wrap"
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
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <AlertOctagon size={20} className="text-rose-400" />
              3 فخاخ ستعيدك لنقطة الصفر (تجنبها)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {blueprint.pitfalls.map((pit, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#090E1A] border border-slate-800 p-5 space-y-3"
                >
                  <div className="text-xs font-black text-rose-400">✕ {pit.mistake}</div>
                  <p className="text-xs text-slate-400 leading-relaxed">{pit.whyItFails}</p>
                  <div className="pt-2 border-t border-slate-800/80 text-xs text-emerald-300 font-bold">
                    ✓ البديل الصحيح: <span className="font-normal text-slate-200">{pit.fix}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 8. خاتمة التحويل الذكي (Soft Conversion بعد تقديم القيمة الكاملة) */}
        {blueprint.conversionCta && (
          <section className="rounded-3xl bg-gradient-to-l from-emerald-950/50 via-slate-900 to-slate-950 border border-emerald-500/30 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-right">
              <h3 className="text-lg sm:text-xl font-black text-white">
                {blueprint.conversionCta.headline}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                {blueprint.conversionCta.subtext}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <button
                onClick={handleDownloadMarkdown}
                className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-2"
              >
                <Download size={15} />
                {blueprint.conversionCta.secondaryActionText || 'تحميل الدليل'}
              </button>

              <a
                href="#contact"
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black px-5 py-3 rounded-xl flex items-center gap-1.5 shadow-lg shadow-emerald-950/60 transition-all"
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
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Activity, Clock, ArrowUpLeft, Zap, Sparkles, BookOpen, Loader2 } from 'lucide-react';

const Pulse = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
      const res = await axios.get('http://localhost:5001/api/articles/latest');
        if (res.data.success) {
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
        console.error("Error fetching articles:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticles();
  }, []);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('ar-EG', options);
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative overflow-hidden">
      <div className="absolute top-20 right-10 w-[400px] h-[400px] bg-indigo-900/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-7xl mx-auto space-y-16 relative z-10">
        
        {/* الترويسة */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-slate-800/80 pb-8">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase text-indigo-400">
              <Activity size={14} className="animate-pulse" />
              <span>XERIV Pulse — The Radar</span>
            </div>
            <h1 className="heading-xeriv text-4xl md:text-5xl font-black text-white leading-tight">
              نبض <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">التكنولوجيا.</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              تحليلات هندسية، أدلة تطبيقية، وأسرار وادي السيليكون التقنية. هنا نكتب بشغف للمهندسين والمؤسسين الذين يرفضون السطحية.
            </p>
          </div>
          <div className="bg-[#0b1120] border border-slate-800 rounded-2xl p-5 flex flex-col justify-center shrink-0 w-full md:w-64">
            <span className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">النشرة البريدية</span>
            <p className="text-white font-bold text-sm mb-4">انضم لـ 500+ مطور يستقبلون شفراتنا الأسبوعية.</p>
            <Link to="/auth" className="w-full bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold py-2.5 rounded-xl transition-colors flex justify-center items-center gap-2">
              <Sparkles size={14} className="text-cyan-400" /> اشترك مجاناً
            </Link>
          </div>
        </div>

        {/* شبكة المقالات */}
        {loading ? (
          <div className="flex justify-center items-center py-20 text-indigo-400">
            <Loader2 size={40} className="animate-spin" />
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-20 text-slate-500 font-bold text-xl">
            لا توجد مقالات حالياً. استخدم AutoFactory لتوليد المقالات!
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* المقال الرئيسي (الأحدث) */}
            <div className="lg:col-span-8">
              <Link to={`/article/${articles[0]._id}`} className="group block bg-[#0b1120] border border-slate-800 hover:border-indigo-500/40 rounded-3xl p-6 md:p-10 transition-all duration-300 h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-indigo-500/20 transition-all"></div>
                <div className="relative z-10 flex flex-col h-full justify-between gap-8">
                  <div className="flex justify-between items-start gap-4">
                    <span className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 text-xs font-black px-3 py-1.5 rounded-lg border border-indigo-500/30">
                      <Zap size={14} className="text-amber-400" /> مقال مميز (أحدث إصدار)
                    </span>
                    <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-indigo-500 group-hover:text-white group-hover:border-indigo-400 transition-all">
                      <ArrowUpLeft size={18} />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
                      <span className="uppercase tracking-wider text-cyan-400">XERIV Exclusive</span>
                      <span>•</span>
                      <span>{formatDate(articles[0].createdAt)}</span>
                    </div>
                    <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white leading-tight group-hover:text-indigo-100 transition-colors">
                      {articles[0].articleTitle}
                    </h2>
                    <p className="text-slate-400 text-base md:text-lg leading-relaxed">
                      {articles[0].articleExcerpt}
                    </p>
                  </div>
                </div>
              </Link>
            </div>

            {/* باقي المقالات القائمة الجانبية */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <h3 className="text-sm font-black text-slate-400 tracking-widest uppercase mb-2 flex items-center gap-2">
                <BookOpen size={16} className="text-cyan-400" /> أرشيف المقالات
              </h3>
              {articles.slice(1).map((article) => (
                <Link key={article._id} to={`/article/${article._id}`} className="group block bg-[#0b1120] border border-slate-800/80 hover:border-slate-600 rounded-2xl p-5 transition-all hover:bg-slate-900/80">
                  <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500 mb-3">
                    <span className="uppercase text-indigo-400">Tech & Auto</span>
                    <span>•</span>
                    <span>{formatDate(article.createdAt)}</span>
                  </div>
                  <h4 className="heading-xeriv text-lg font-bold text-slate-200 mb-2 group-hover:text-white transition-colors leading-snug">
                    {article.articleTitle}
                  </h4>
                  <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">
                    {article.articleExcerpt}
                  </p>
                </Link>
              ))}
            </div>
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
    Sparkles,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
    UserCheck,
    Lock,
    Unlock,
    Award,
    Terminal
} from 'lucide-react';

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
    accentClass = 'text-cyan-400 border-slate-800'
}) => {
    const [failed, setFailed] = useState(false);
    const resolved = resolveMediaUrl(src);

    useEffect(() => {
        setFailed(false);
    }, [resolved]);

    if (resolved && !failed) {
        return (
            <div className="w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl overflow-hidden border border-slate-700/80 bg-[#060913] shrink-0">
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
            className={`w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl bg-[#060913] border flex items-center justify-center shrink-0 ${accentClass}`}
        >
            <FallbackIcon className="w-6 h-6 opacity-70" />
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

    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('forge'); // 'forge' | 'decks' | 'articles' | 'systems' | 'users' | 'audit'
    const [searchQuery, setSearchQuery] = useState('');
    const [toast, setToast] = useState({ type: '', text: '' });

    // بيانات القيادة المركزية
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

    // حالات العمليات الجارية
    const [busyId, setBusyId] = useState('');

    // نموذج إضافة / تعديل نظام برمجي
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

    // نموذج إدارة حساب مستخدم وإصدار التراخيص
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

    // تقسيم المقالات إلى مقالات Pulse وكراش كورسات Forge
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

    // ==========================================
    // إجراءات إدارة المحتوى (Articles / Forge / Decks)
    // ==========================================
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

    // ==========================================
    // إجراءات الأنظمة البرمجية (Systems)
    // ==========================================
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

    // ==========================================
    // إجراءات الحسابات والتراخيص (Users & Licenses)
    // ==========================================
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
            // تحديث بيانات النافذة المفتوحة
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

    if (loading) {
        return (
            <div
                dir="rtl"
                className="min-h-screen bg-[#060913] text-slate-200 flex items-center justify-center"
            >
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-amber-500/30 border-t-amber-400 rounded-full animate-spin" />
                    <p className="text-slate-400 font-bold">
                        جاري تهيئة غرفة القيادة السيادية XERIV...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div dir="rtl" className="min-h-screen bg-[#060913] text-slate-100 pb-24">
            {/* الرأس السيادي */}
            <header className="bg-[#080D1B] border-b border-slate-800/90 pt-28 pb-6 px-4 sm:px-8">
                <div className="max-w-7xl mx-auto space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                                <ShieldAlert className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-black">
                                        SOVEREIGN COMMAND CENTER
                                    </span>
                                    <span className="text-xs text-slate-400">
                                        مرحباً، {currentUser?.fullName}
                                    </span>
                                </div>
                                <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
                                    لوحة القيادة السيادية الشاملة (Super Admin)
                                </h1>
                            </div>
                        </div>

                        {/* أزرار الإنشاء السريع للمسارات الثلاثة */}
                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                to="/studio?type=crash_course"
                                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition"
                            >
                                <Compass className="w-4 h-4" />
                                <span>+ كراش كورس Forge</span>
                            </Link>
                            <Link
                                to="/studio?type=deck"
                                className="px-4 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-purple-500/20 transition"
                            >
                                <Layers className="w-4 h-4" />
                                <span>+ كورس تطبيقي Deck</span>
                            </Link>
                            <Link
                                to="/studio?type=article"
                                className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition"
                            >
                                <Plus className="w-4 h-4" />
                                <span>+ مقال Pulse</span>
                            </Link>
                        </div>
                    </div>

                    {/* بطاقات الإحصائيات الشاملة */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-emerald-500/25">
                            <div className="flex items-center justify-between text-emerald-400 mb-1">
                                <span className="text-xs font-bold">كراش كورسات Forge</span>
                                <Compass className="w-4 h-4" />
                            </div>
                            <p className="text-2xl font-black text-white">
                                {forgeCourses.length}
                            </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-purple-500/25">
                            <div className="flex items-center justify-between text-purple-400 mb-1">
                                <span className="text-xs font-bold">كورسات Decks</span>
                                <Layers className="w-4 h-4" />
                            </div>
                            <p className="text-2xl font-black text-white">{decks.length}</p>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-cyan-500/25">
                            <div className="flex items-center justify-between text-cyan-400 mb-1">
                                <span className="text-xs font-bold">مقالات Pulse</span>
                                <BookOpen className="w-4 h-4" />
                            </div>
                            <p className="text-2xl font-black text-white">
                                {pulseArticles.length}
                            </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-slate-800">
                            <div className="flex items-center justify-between text-blue-400 mb-1">
                                <span className="text-xs font-bold">الأنظمة البرمجية</span>
                                <Cpu className="w-4 h-4" />
                            </div>
                            <p className="text-2xl font-black text-white">{systems.length}</p>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-slate-800">
                            <div className="flex items-center justify-between text-amber-400 mb-1">
                                <span className="text-xs font-bold">الحسابات</span>
                                <Users className="w-4 h-4" />
                            </div>
                            <p className="text-2xl font-black text-white">
                                {stats.totalUsers || users.length}
                            </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#0B1120] border border-slate-800">
                            <div className="flex items-center justify-between text-rose-400 mb-1">
                                <span className="text-xs font-bold">التراخيص B2B</span>
                                <Key className="w-4 h-4" />
                            </div>
                            <p className="text-2xl font-black text-white">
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
                                ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        }`}
                    >
                        {toast.type === 'error' ? (
                            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                        ) : (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        )}
                        <span>{toast.text}</span>
                    </div>
                )}

                {/* شريط التبويبات والبحث */}
                <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0B1120] p-3 rounded-2xl border border-slate-800">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            onClick={() => setActiveTab('forge')}
                            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 transition ${
                                activeTab === 'forge'
                                    ? 'bg-emerald-500 text-slate-950'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                            }`}
                        >
                            <Compass className="w-4 h-4" />
                            <span>كراش كورسات Forge ({forgeCourses.length})</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('decks')}
                            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 transition ${
                                activeTab === 'decks'
                                    ? 'bg-purple-500 text-slate-950'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                            }`}
                        >
                            <Layers className="w-4 h-4" />
                            <span>الكورسات التطبيقية Decks ({decks.length})</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('articles')}
                            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 transition ${
                                activeTab === 'articles'
                                    ? 'bg-cyan-500 text-slate-950'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                            }`}
                        >
                            <BookOpen className="w-4 h-4" />
                            <span>مقالات Pulse ({pulseArticles.length})</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('systems')}
                            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 transition ${
                                activeTab === 'systems'
                                    ? 'bg-blue-500 text-slate-950'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                            }`}
                        >
                            <Cpu className="w-4 h-4" />
                            <span>الأنظمة ({systems.length})</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('users')}
                            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 transition ${
                                activeTab === 'users'
                                    ? 'bg-amber-500 text-slate-950'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                            }`}
                        >
                            <Users className="w-4 h-4" />
                            <span>الحسابات والتراخيص ({users.length})</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('audit')}
                            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 transition ${
                                activeTab === 'audit'
                                    ? 'bg-slate-200 text-slate-950'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                            }`}
                        >
                            <Activity className="w-4 h-4" />
                            <span>سجل الرقابة</span>
                        </button>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="بحث بالعنوان، المؤلف، أو الوسم..."
                            className="w-full pr-10 pl-4 py-2 rounded-xl bg-[#060913] border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                        />
                    </div>
                </div>

                {/* ========================================================== */}
                {/* 1. تبويب كراش كورسات Forge                                 */}
                {/* ========================================================== */}
                {activeTab === 'forge' && (
                    <section className="space-y-4">
                        {filteredForge.length === 0 ? (
                            <div className="p-12 rounded-3xl bg-[#0B1120] border border-slate-800 text-center space-y-3">
                                <Compass className="w-10 h-10 text-emerald-400 mx-auto opacity-60" />
                                <p className="text-slate-400 font-bold">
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
                                        className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800/90 hover:border-emerald-500/40 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                                    >
                                        <div className="flex items-start gap-4 flex-1 min-w-0">
                                            <CoverThumbnail
                                                src={course.coverImage}
                                                alt={course.articleTitle}
                                                fallbackIcon={Compass}
                                                accentClass="text-emerald-400 border-emerald-500/20"
                                            />
                                            <div className="space-y-2 flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    {course.isFeatured && (
                                                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-black">
                                                            مثبت في الصدارة
                                                        </span>
                                                    )}
                                                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-bold">
                                                        {course.studioType === 'roadmap_steps'
                                                            ? 'خارطة تنفيذ'
                                                            : 'نظام SaaS متكامل'}
                                                    </span>
                                                    <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[11px]">
                                                        {phasesCount} مراحل تنفيذية
                                                    </span>
                                                    <span
                                                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                                            course.status === 'draft'
                                                                ? 'bg-rose-500/15 text-rose-300'
                                                                : 'bg-cyan-500/10 text-cyan-300'
                                                        }`}
                                                    >
                                                        {course.status === 'draft' ? 'مسودة' : 'منشور'}
                                                    </span>
                                                </div>

                                                <h3 className="text-lg font-black text-white">
                                                    {course.articleTitle}
                                                </h3>

                                                <p className="text-xs text-slate-400 line-clamp-2">
                                                    {course.articleExcerpt}
                                                </p>

                                                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-400">
                                                    <span className="flex items-center gap-1 text-slate-300">
                                                        <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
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
                                                        className="px-2.5 py-1 rounded-lg bg-[#060913] border border-slate-700 text-xs text-slate-200"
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
                                                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5"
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
                                                className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-black flex items-center gap-1.5"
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
                                                className={`p-2 rounded-xl border transition ${
                                                    course.isFeatured
                                                        ? 'bg-amber-500 text-slate-950 border-amber-400'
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
                                                className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400"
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

                {/* ========================================================== */}
                {/* 2. تبويب الكورسات التطبيقية المتدرجة (Decks)               */}
                {/* ========================================================== */}
                {activeTab === 'decks' && (
                    <section className="space-y-4">
                        {filteredDecks.length === 0 ? (
                            <div className="p-12 rounded-3xl bg-[#0B1120] border border-slate-800 text-center space-y-3">
                                <Layers className="w-10 h-10 text-purple-400 mx-auto opacity-60" />
                                <p className="text-slate-400 font-bold">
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
                                        className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800/90 hover:border-purple-500/40 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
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
                                                accentClass="text-purple-400 border-purple-500/20"
                                            />
                                            <div className="space-y-2 flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    {deck.isFeatured && (
                                                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-black">
                                                            مثبت في الصدارة
                                                        </span>
                                                    )}
                                                    <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 text-[11px] font-bold">
                                                        {modulesCount} وحدات تطبيقية
                                                    </span>
                                                    {deck.triggerKeyword && (
                                                        <span
                                                            dir="ltr"
                                                            className="px-2.5 py-0.5 rounded-full bg-slate-800 text-cyan-300 font-mono text-[11px]"
                                                        >
                                                            #{deck.triggerKeyword}
                                                        </span>
                                                    )}
                                                    <span
                                                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                                            deck.status === 'draft'
                                                                ? 'bg-rose-500/15 text-rose-300'
                                                                : 'bg-emerald-500/10 text-emerald-300'
                                                        }`}
                                                    >
                                                        {deck.status === 'draft' ? 'مسودة' : 'منشور'}
                                                    </span>
                                                </div>

                                                <h3 className="text-lg font-black text-white">
                                                    {deck.articleTitle || deck.title}
                                                </h3>

                                                <p className="text-xs text-slate-400 line-clamp-2">
                                                    {deck.articleExcerpt || deck.excerpt}
                                                </p>

                                                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-400">
                                                    <span className="flex items-center gap-1 text-slate-300">
                                                        <UserCheck className="w-3.5 h-3.5 text-purple-400" />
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
                                                        className="px-2.5 py-1 rounded-lg bg-[#060913] border border-slate-700 text-xs text-slate-200"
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
                                                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5"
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
                                                className="px-3.5 py-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 text-xs font-black flex items-center gap-1.5"
                                            >
                                                <Edit3 className="w-3.5 h-3.5" />
                                                <span>تعديل الوحدات</span>
                                            </button>

                                            <button
                                                type="button"
                                                disabled={busyId === deck._id}
                                                onClick={() => handleEnrichDeck(deck._id)}
                                                className="px-3 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center gap-1.5"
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
                                                className={`p-2 rounded-xl border transition ${
                                                    deck.isFeatured
                                                        ? 'bg-amber-500 text-slate-950 border-amber-400'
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
                                                className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400"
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

                {/* ========================================================== */}
                {/* 3. تبويب مقالات Pulse                                      */}
                {/* ========================================================== */}
                {activeTab === 'articles' && (
                    <section className="space-y-4">
                        {filteredPulse.length === 0 ? (
                            <div className="p-12 rounded-3xl bg-[#0B1120] border border-slate-800 text-center space-y-3">
                                <BookOpen className="w-10 h-10 text-cyan-400 mx-auto opacity-60" />
                                <p className="text-slate-400 font-bold">
                                    لا توجد مقالات Pulse مطابقة حالياً.
                                </p>
                            </div>
                        ) : (
                            filteredPulse.map((art) => (
                                <div
                                    key={art._id}
                                    className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800/90 hover:border-cyan-500/40 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                                >
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <CoverThumbnail
                                            src={art.coverImage}
                                            alt={art.articleTitle}
                                            fallbackIcon={BookOpen}
                                            accentClass="text-cyan-400 border-cyan-500/20"
                                        />
                                        <div className="space-y-2 flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                {art.isFeatured && (
                                                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-black">
                                                        مثبت في الصدارة
                                                    </span>
                                                )}
                                                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 text-[11px] font-bold">
                                                    {art.category}
                                                </span>
                                                <span className="text-[11px] text-slate-500">
                                                    {art.readingTime || 5} دقائق قراءة
                                                </span>
                                            </div>

                                            <h3 className="text-lg font-black text-white">
                                                {art.articleTitle}
                                            </h3>

                                            <p className="text-xs text-slate-400 line-clamp-2">
                                                {art.articleExcerpt}
                                            </p>

                                            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-400">
                                                <span className="text-slate-300">المؤلف:</span>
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
                                                    className="px-2.5 py-1 rounded-lg bg-[#060913] border border-slate-700 text-xs text-slate-200"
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
                                            to={`/pulse/${art._id}`}
                                            className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5"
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
                                            className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-black flex items-center gap-1.5"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                            <span>تعديل</span>
                                        </button>

                                        <button
                                            type="button"
                                            disabled={busyId === art._id}
                                            onClick={() => handleToggleFeatureArticle(art._id)}
                                            className={`p-2 rounded-xl border transition ${
                                                art.isFeatured
                                                    ? 'bg-amber-500 text-slate-950 border-amber-400'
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
                                            className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </section>
                )}

                {/* ========================================================== */}
                {/* 4. تبويب الأنظمة البرمجية (Systems)                        */}
                {/* ========================================================== */}
                {activeTab === 'systems' && (
                    <section className="space-y-4">
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={openNewSystemModal}
                                className="px-4 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-950 font-black text-xs flex items-center gap-2"
                            >
                                <Plus className="w-4 h-4" />
                                <span>إطلاق نظام برمجي جديد</span>
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {systems.map((sys) => (
                                <div
                                    key={sys._id}
                                    className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800 space-y-3"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <span className="text-xs font-bold text-blue-400">
                                                {sys.category}
                                            </span>
                                            <h3 className="text-lg font-black text-white mt-0.5">
                                                {sys.title}
                                            </h3>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => openEditSystemModal(sys)}
                                                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteSystem(sys._id, sys.title)
                                                }
                                                className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-400 leading-relaxed">
                                        {sys.desc}
                                    </p>
                                    <p className="text-xs text-emerald-400 font-bold">
                                        الأثر المحقق: {sys.results}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* ========================================================== */}
                {/* 5. تبويب الحسابات والتراخيص B2B                           */}
                {/* ========================================================== */}
                {activeTab === 'users' && (
                    <section className="space-y-3">
                        {filteredUsers.map((u) => (
                            <div
                                key={u._id}
                                className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="font-black text-white text-base">
                                            {u.fullName}
                                        </h3>
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                                                u.role === 'superadmin'
                                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                                    : u.role === 'admin'
                                                    ? 'bg-cyan-500/20 text-cyan-300'
                                                    : 'bg-slate-800 text-slate-300'
                                            }`}
                                        >
                                            {u.role}
                                        </span>
                                        {u.isActive === false && (
                                            <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-bold">
                                                حساب مجمد
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-400">
                                        {u.email} {u.companyName ? `• ${u.companyName}` : ''} •{' '}
                                        <span className="text-emerald-400 font-bold">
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
                                        className="px-3 py-2 rounded-xl bg-[#060913] border border-slate-700 text-xs font-bold text-slate-200"
                                    >
                                        <option value="client">Client</option>
                                        <option value="admin">Admin</option>
                                        <option value="superadmin">Super Admin</option>
                                    </select>

                                    <button
                                        type="button"
                                        onClick={() => openUserModal(u)}
                                        className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-black flex items-center gap-1.5"
                                    >
                                        <Key className="w-3.5 h-3.5" />
                                        <span>إدارة والتراخيص</span>
                                    </button>

                                    {u._id !== currentUser?._id && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => handleToggleUserStatus(u._id)}
                                                className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-amber-300"
                                                title={
                                                    u.isActive === false
                                                        ? 'إعادة تفعيل'
                                                        : 'تجميد الحساب'
                                                }
                                            >
                                                {u.isActive === false ? (
                                                    <Unlock className="w-4 h-4 text-emerald-400" />
                                                ) : (
                                                    <Lock className="w-4 h-4 text-amber-400" />
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDeleteUser(u._id, u.email)}
                                                className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400"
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

                {/* ========================================================== */}
                {/* 6. تبويب سجل الرقابة (Audit Logs)                          */}
                {/* ========================================================== */}
                {activeTab === 'audit' && (
                    <section className="bg-[#0B1120] border border-slate-800 rounded-3xl p-6 space-y-3">
                        <h3 className="font-black text-white text-base flex items-center gap-2 pb-2 border-b border-slate-800">
                            <Terminal className="w-4 h-4 text-cyan-400" />
                            <span>سجل العمليات السيادية الأخير (آخر 30 عملية)</span>
                        </h3>
                        {auditLogs.map((log) => (
                            <div
                                key={log._id}
                                className="p-3.5 rounded-xl bg-[#060913] border border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs"
                            >
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-bold">
                                        {log.actorName}
                                    </span>
                                    <span className="text-slate-300 font-semibold">
                                        {log.action}:
                                    </span>
                                    <span className="text-amber-300 font-bold">{log.target}</span>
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
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <form
                        onSubmit={handleSaveSystem}
                        className="bg-[#0B1120] border border-slate-700 rounded-3xl max-w-xl w-full p-6 space-y-4"
                    >
                        <h3 className="font-black text-white text-lg">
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
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                        />
                        <input
                            type="text"
                            required
                            value={systemForm.category}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, category: e.target.value })
                            }
                            placeholder="التصنيف"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                        />
                        <textarea
                            rows={3}
                            required
                            value={systemForm.desc}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, desc: e.target.value })
                            }
                            placeholder="الوصف المعماري للنظام"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                        />
                        <input
                            type="text"
                            required
                            value={systemForm.results}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, results: e.target.value })
                            }
                            placeholder="النتائج والأثر التجاري"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-emerald-300"
                        />
                        <input
                            type="text"
                            value={systemForm.tech}
                            onChange={(e) =>
                                setSystemForm({ ...systemForm, tech: e.target.value })
                            }
                            placeholder="التقنيات المستخدمة (مفصولة بفاصلة)"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#060913] border border-slate-800 text-sm text-slate-300"
                        />
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowSystemModal(false)}
                                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-300"
                            >
                                إلغاء
                            </button>
                            <button
                                type="submit"
                                className="px-5 py-2 rounded-xl bg-blue-500 text-slate-950 text-xs font-black"
                            >
                                حفظ النظام
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* نافذة إدارة حساب مستخدم وإصدار التراخيص */}
            {selectedUserModal && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-[#0B1120] border border-slate-700 rounded-3xl max-w-xl w-full p-6 space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                            <div>
                                <h3 className="font-black text-white text-base">
                                    إدارة الحساب: {selectedUserModal.fullName}
                                </h3>
                                <p className="text-xs text-slate-400">{selectedUserModal.email}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedUserModal(null)}
                                className="px-3 py-1 rounded-lg bg-slate-800 text-xs text-slate-300"
                            >
                                إغلاق
                            </button>
                        </div>

                        <form onSubmit={handleSaveUserManage} className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">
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
                                        className="w-full px-3.5 py-2 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">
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
                                        className="w-full px-3.5 py-2 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">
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
                                    className="w-full px-3.5 py-2 rounded-xl bg-[#060913] border border-slate-800 text-sm text-white"
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
                            >
                                حفظ تعديلات الحساب
                            </button>
                        </form>

                        {/* قسم التراخيص B2B */}
                        <div className="pt-4 border-t border-slate-800 space-y-3">
                            <h4 className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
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
                                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#060913] border border-slate-800 text-xs text-white"
                                />
                                <button
                                    type="button"
                                    onClick={handleIssueLicense}
                                    className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs"
                                >
                                    إصدار مفتاح
                                </button>
                            </div>

                            <div className="space-y-2 max-h-40 overflow-y-auto">
                                {(selectedUserModal.licenses || []).map((lic) => (
                                    <div
                                        key={lic._id}
                                        className="p-2.5 rounded-xl bg-[#060913] border border-slate-800 flex items-center justify-between text-xs"
                                    >
                                        <div>
                                            <p className="font-bold text-white">
                                                {lic.systemName}
                                            </p>
                                            <p className="font-mono text-emerald-400 text-[11px]">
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
                                            className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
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
import { BarChart, Server, MonitorSmartphone, Calendar, CheckCircle, Hexagon, Terminal, Loader2 } from 'lucide-react';

const defaultProducts = [
  {
    _id: 'default-1',
    title: "XERIV ERP & POS System",
    category: "Desktop / Enterprise",
    tech: ["Electron", "React", "SQLite", "Tailwind"],
    results: "سرعة تنفيذ 0.1s مع دعم كامل للعمل بلا إنترنت (Offline-First).",
    desc: "نظام إدارة موارد متكامل ونقاط بيع مخصص للشركات. يتميز بمحرك قيود مخصص، قاعدة بيانات محلية فائقة السرعة، وتصميم زجاجي يسهل استخدامه.",
    iconType: 'erp',
    authorName: 'XERIV Core'
  },
  {
    _id: 'default-2',
    title: "Phoenix Algorithmic Bot",
    category: "FinTech / Quantitative AI",
    tech: ["Python", "XGBoost", "Binance API", "MQL5"],
    results: "أتمتة استراتيجيات (SMC & ICT) بسرعة استجابة 0.02 ثانية.",
    desc: "بوت تداول خوارزمي متقدم يعمل على تحليل البيانات الزمنية وتنفيذ أوامر التداول آلياً بناءً على مؤشرات زلازل الأسعار وإدارة مخاطر صارمة.",
    iconType: 'bot',
    authorName: 'XERIV Core'
  },
  {
    _id: 'default-3',
    title: "Vision & DSP Engines",
    category: "AI Integration / Vision",
    tech: ["OpenCV", "MediaPipe", "Node.js", "Python"],
    results: "دقة 99% في التعرف على الإيماءات وتحليل الإشارات المعقدة.",
    desc: "محركات ذكاء اصطناعي مخصصة قادرة على قراءة حركات الجسم في الوقت الفعلي، ومعالجة الصوت الرقمي المتقدم للأنظمة الأمنية والطبية.",
    iconType: 'ai',
    authorName: 'XERIV Core'
  }
];

const Systems = () => {
  const [products, setProducts] = useState(defaultProducts);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:5001/api/systems')
      .then((res) => {
        if (res.data.success && res.data.data.length > 0) {
          setProducts([...res.data.data, ...defaultProducts]);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const renderIcon = (type) => {
    if (type === 'bot') return <BarChart className="text-blue-400" size={28} strokeWidth={1.5} />;
    if (type === 'ai') return <Server className="text-indigo-400" size={28} strokeWidth={1.5} />;
    return <MonitorSmartphone className="text-cyan-400" size={28} strokeWidth={1.5} />;
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 animate-fade-in-up relative overflow-hidden flex flex-col items-center">
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[150px] pointer-events-none"></div>
      
      <div className="w-full max-w-7xl mx-auto space-y-20 relative z-10">
        <div className="text-center space-y-6 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 bg-[#0b1120] border border-cyan-500/30 px-4 py-2 rounded-full text-xs font-black tracking-widest uppercase text-cyan-400">
            <Terminal size={14} />
            <span>XERIV Systems — B2B Solutions</span>
          </div>
          
          <h1 className="heading-xeriv text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight max-w-4xl mx-auto">
            نحن لا نكتب الكود فحسب.. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400">
              نحن نهندس أنظمة تضاعف أرباحك.
            </span>
          </h1>
          
          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
            ترسانة برمجيات متكاملة يطورها مهندسو XERIV لدفع شركاتك إلى أقصى درجات الأتمتة والأداء.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-10 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-3">
              <Hexagon className="text-cyan-500" size={24} />
              <h2 className="heading-xeriv text-2xl font-black text-white">
                ترسانة الأنظمة والبرمجيات (Software Arsenal)
              </h2>
            </div>
            {loading && <Loader2 size={20} className="animate-spin text-cyan-400" />}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div 
                key={product._id} 
                className="bg-[#0b1120] border border-slate-800 hover:border-cyan-500/50 rounded-3xl p-8 transition-all duration-300 group flex flex-col h-full relative overflow-hidden hover:shadow-[0_0_35px_rgba(34,211,238,0.1)]"
              >
                <div className="flex justify-between items-start mb-6 relative z-10">
                  <div className="bg-slate-900/80 border border-slate-700/50 p-4 rounded-2xl shadow-inner">
                    {renderIcon(product.iconType)}
                  </div>
                  <span className="text-[10px] font-black tracking-wider uppercase text-slate-400 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800">
                    {product.category}
                  </span>
                </div>
                
                <h3 className="heading-xeriv text-2xl font-black text-white mb-2 relative z-10">
                  {product.title}
                </h3>
                {product.authorName && (
                  <p className="text-[11px] font-mono text-cyan-400/80 mb-3">بواسطة: {product.authorName}</p>
                )}
                
                <p className="text-slate-400 text-sm leading-[1.8] mb-8 flex-grow relative z-10">
                  {product.desc}
                </p>
                
                <div className="space-y-5 mt-auto relative z-10">
                  <div className="bg-[#030712]/50 border border-slate-800 rounded-xl p-4 flex items-start gap-3">
                    <CheckCircle className="text-emerald-400 mt-0.5 shrink-0" size={16} />
                    <span className="text-xs font-bold text-slate-300 leading-relaxed">{product.results}</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/60">
                    {(product.tech || []).map((t, index) => (
                      <span key={index} className="text-[10px] font-mono text-cyan-200/70 bg-cyan-950/30 px-2.5 py-1 rounded-md border border-cyan-900/50">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-r from-[#0b1120] to-[#0a192f] border border-cyan-900/50 rounded-3xl p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-70"></div>
          <div className="md:w-2/3 space-y-4 relative z-10">
            <span className="text-xs font-black text-cyan-400 tracking-widest uppercase">XERIV Enterprise Consulting</span>
            <h2 className="heading-xeriv text-3xl md:text-4xl font-black text-white leading-tight">
              هل يواجه مشروعك تعقيدات هندسية؟
            </h2>
            <p className="text-slate-400 leading-relaxed text-sm md:text-base">
              احجز جلسة استشارية تقنية لنناقش المعمارية البرمجية الصحيحة لمشروعك، وكيف نحوله إلى نظام قوي قابل للتوسع.
            </p>
          </div>
          <div className="md:w-1/3 w-full flex justify-end relative z-10">
            <button className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 text-white font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_0_25px_rgba(8,145,178,0.4)] hover:scale-105">
              <Calendar size={20} />
              احجز مكالمة استشارية
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Systems;
```

---

## `XERIV\src\pages\Vault.jsx`

```javascript
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  ShieldCheck,
  Lock,
  Sparkles,
  GraduationCap,
  GalleryHorizontalEnd,
  CheckCircle2,
  Cpu,
  Layers,
  Workflow,
  Clock,
  Bell,
  ArrowUpLeft
} from 'lucide-react';

const UPCOMING_CERTIFICATIONS = [
  {
    code: 'XRV-AI-01',
    title: 'مهندس أنظمة ووكلاء الذكاء الاصطناعي المستقلة',
    subtitle: 'Autonomous AI Systems & Multi-Model Routing Architect',
    description:
      'اعتماد هندسي يثبت القدرة على تصميم وبناء وكلاء ذكاء اصطناعي هجينين، إدارة الذاكرة، وتوجيه النماذج في بيئات الإنتاج الحقيقية.',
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
    title: 'تحقق رقمي موثق',
    detail: 'معرّف تحقق فريد لكل شهادة يثبت المهارات الهندسية الفعلية أمام الشركات والعملاء.'
  },
  {
    title: 'تحديث مستمر للمعايير',
    detail: 'مناهج مصممة وفق أحدث تقنيات الإنتاج وليس المحتوى النظري التقليدي.'
  }
];

const Vault = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNotifySubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <div
      className="min-h-screen bg-[#030712] text-slate-100 pt-28 pb-24 px-4 sm:px-8 relative overflow-hidden"
      dir="rtl"
    >
      {/* إضاءات خلفية هادئة */}
      <div className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[900px] h-[380px] bg-amber-500/5 blur-[150px] rounded-full" />
      <div className="pointer-events-none absolute top-64 right-10 w-[420px] h-[420px] bg-cyan-500/5 blur-[130px] rounded-full" />

      <div className="max-w-6xl mx-auto space-y-14 relative z-10">
        {/* 1. القسم الافتتاحي (Hero Section) */}
        <section className="relative rounded-3xl bg-gradient-to-b from-slate-900/90 via-[#070D19] to-[#040812] border border-amber-500/25 p-8 sm:p-12 text-center space-y-6 shadow-2xl overflow-hidden">
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(245,158,11,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.14) 1px, transparent 1px)',
              backgroundSize: '36px 36px'
            }}
          />

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5">
            <span
              dir="ltr"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-black bg-amber-500/10 border border-amber-500/35 text-amber-300 tracking-widest"
            >
              <Award size={14} /> XERIV // VAULT
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
              <Clock size={13} className="animate-pulse" /> قيد الهندسة والإعداد المكثف — قريباً
            </span>
          </div>

          <div className="relative z-10 max-w-3xl mx-auto space-y-4">
            <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight">
              الشهادات المهنية الخارقة
              <span className="block text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-yellow-200 to-cyan-300 mt-2">
                اعتمادات هندسية تُبنى بالإتقان لا بالاستعجال
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
              نعمل حالياً على هندسة منظومة اعتمادات مهنية استثنائية في{' '}
              <span className="text-amber-300 font-bold">XERIV Vault</span>. لأن كل شهادة هنا
              ستكون بمثابة برهان عملي على القدرة على بناء أنظمة حقيقية من الصفر للإنتاج، فإن
              إعداد معاييرها ومشاريعها التطبيقية يأخذ وقته الكامل ليخرج بأعلى جودة ممكنة.
            </p>
          </div>

          {/* شريط المعايير الثلاثة */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-right">
            {STANDARDS.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                  <ShieldCheck size={15} />
                  <span>{item.title}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. معاينة الشهادات قيد الإنجاز */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
                <Sparkles size={20} className="text-amber-400" />
                <span>مسارات الاعتماد قيد التطوير حالياً</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                نظرة أولية على الشهادات المهنية التي يجري العمل على استكمال بنيتها التطبيقية.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
              STATUS: IN_ENGINEERING
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {UPCOMING_CERTIFICATIONS.map((cert) => {
              const IconComponent = cert.icon;
              return (
                <div
                  key={cert.code}
                  className="relative rounded-3xl bg-[#080E1C] border border-slate-800/90 p-6 flex flex-col justify-between space-y-6 overflow-hidden group hover:border-amber-500/40 transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-center justify-center">
                        <IconComponent size={21} />
                      </div>
                      <span
                        dir="ltr"
                        className="font-mono text-[11px] font-bold text-slate-400 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg"
                      >
                        {cert.code}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-lg font-black text-white leading-snug">{cert.title}</h3>
                      <p dir="ltr" className="text-[11px] font-mono text-cyan-400/80 text-right">
                        {cert.subtitle}
                      </p>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">{cert.description}</p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-bold flex items-center gap-1.5">
                        <Lock size={12} className="text-amber-400" />
                        <span>قيد الإنجاز والاختبار</span>
                      </span>
                      <span className="font-mono font-bold text-amber-300">{cert.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-l from-amber-400 to-cyan-400 rounded-full"
                        style={{ width: `${cert.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. الإشعار عند الإطلاق + التحضير المسبق */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* بطاقة تنبيه الإطلاق */}
          <div className="lg:col-span-6 rounded-3xl bg-slate-900/75 border border-slate-800 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-300">
                <Bell size={15} />
                <span>قائمة الأولوية عند الافتتاح</span>
              </div>
              <h3 className="text-xl font-black text-white">
                كن أول من يعلم فور إطلاق أول شهادة مهنية
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                سجّل بريدك الإلكتروني ليصلك إشعار مباشر عند فتح باب التقديم لأول دفعة اعتماد في
                XERIV Vault.
              </p>
            </div>

            {subscribed ? (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2.5">
                <CheckCircle2 size={18} className="shrink-0" />
                <span>تم تسجيل اهتمامك بنجاح. سنُعلمك فور جاهزية أول شهادة مهنية.</span>
              </div>
            ) : (
              <form onSubmit={handleNotifySubmit} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="engineer@domain.com"
                  className="flex-1 px-4 py-3 rounded-xl bg-[#030712] border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs sm:text-sm transition-all shrink-0"
                >
                  أعلمني عند الإطلاق
                </button>
              </form>
            )}
          </div>

          {/* بطاقة التحضير العملي الآن */}
          <div className="lg:col-span-6 rounded-3xl bg-gradient-to-l from-cyan-950/30 via-slate-900/80 to-[#060B16] border border-cyan-500/25 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-black text-cyan-400">ابدأ التحضير من الآن</span>
              <h3 className="text-xl font-black text-white">
                ابنِ مهارتك التطبيقية ريثما تكتمل الشهادات
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                جميع الكورسات التطبيقية المتدرجة ومخططات بناء الأنظمة المتاحة حالياً في المنصة
                تُعدّك عملياً لاجتياز مشاريع التخرج الخاصة بشهادات Vault مستقبلاً.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/forge"
                className="px-4 py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all"
              >
                <GraduationCap size={17} />
                <span>مختبر XERIV Forge</span>
                <ArrowUpLeft size={14} />
              </Link>
              <Link
                to="/decks"
                className="px-4 py-3.5 rounded-2xl bg-slate-950 hover:bg-slate-900 border border-slate-700 hover:border-cyan-500/40 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <GalleryHorizontalEnd size={16} className="text-cyan-400" />
                <span>الكورسات التطبيقية Decks</span>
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

