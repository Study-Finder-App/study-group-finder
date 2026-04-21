# Study Finder App
## For Backend Development
  Before attempting to use and/or modify anything for the backend, it is important you set up your environment first:
1. ***Install PostgreSQL*** (along with pgAdmin) on your computer. Keep track of your username and password so you can set up your environment locally. After installing PostGreSQL and pgAdmin, quickly create a database using either pgAdmin or using the SQL Shell and commands.
2. Open your coding environment (Visual Code Studios is recommended) and clone the repository. Make sure to switch to the correct branch if necessary.
3. Once you have a local version of the files, you must create a virtual environment in the root directory using the command `python -m venv .venv`. Then, run `.venv\Scripts\activate` (or `source .venv/bin/activate` on mac/linux) to run the virtual environment.
4. Once your virtual environment is activated, run `pip install -r requirements.txt` in the terminal. This should install all required libraries needed to run the code, including Django.
5. Make a `.env` file in the root directory folder. You will need to copy the variables from the `.env_example.txt` file to the `.env` file, and insert their respective values. This includes the username and password for your PostgreSQL database.
6. Assuming everything is put together correctly, make sure your PostGreSQL database is running locally on your computer, then you can run `python backend/database/manage.py migrate` in the terminal to quickly create the available data tables for your local database.
7. To see if the server is working properly, run `python backend/database/manage.py runserver` to initialize the local server. In your browser, go to "http://127.0.0.1:8000/". If a webpage pops up saying "congratulations", you should be all set.
8. At this point, you should have everything you need to properly manage the backend.
### Note:
  When modifying this code, ***please make your own branch in github***. Making database migrations using the `makemigrations` command after modifying the code can create unique migration files that can cause merge conflicts. Keeping things split on separate branches should make it easy to resolve such conflicts.

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
