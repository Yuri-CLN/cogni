# Solution for Dependency Conflict: glide-data-grid + React 19

## Problem
- React 19.1.0+ is installed
- `@glideapps/glide-data-grid@6.0.3` requires React 16-18
- Need to install `marked@^4.0.10`
- Peer dependencies conflict

## Solution (Using Stable Version with Legacy Peer Deps)

### Step 1: Install glide-data-grid with legacy peer deps

Keep the stable version `6.0.3` and use `--legacy-peer-deps` to bypass peer dependency check.

**npm:**
```bash
npm install @glideapps/glide-data-grid@6.0.3 --legacy-peer-deps
```

**yarn:**
```bash
yarn add @glideapps/glide-data-grid@6.0.3 --ignore-peer-deps
```

**bun:**
```bash
bun add @glideapps/glide-data-grid@6.0.3 --legacy-peer-deps
```

### Step 2: Install marked

After installing glide-data-grid:

**npm:**
```bash
npm install marked@^4.0.10 --legacy-peer-deps
```

**yarn:**
```bash
yarn add marked@^4.0.10 --ignore-peer-deps
```

**bun:**
```bash
bun add marked@^4.0.10 --legacy-peer-deps
```

### Complete Command Sequence

**npm:**
```bash
cd frontend-hermes
npm install @glideapps/glide-data-grid@6.0.3 --legacy-peer-deps
npm install marked@^4.0.10 --legacy-peer-deps
```

**yarn:**
```bash
cd frontend-hermes
yarn add @glideapps/glide-data-grid@6.0.3 --ignore-peer-deps
yarn add marked@^4.0.10 --ignore-peer-deps
```

**bun:**
```bash
cd frontend-hermes
bun add @glideapps/glide-data-grid@6.0.3 --legacy-peer-deps
bun add marked@^4.0.10 --legacy-peer-deps
```

### Alternative: Configure package manager to always use legacy peer deps

To avoid adding flags to every install command, you can configure your package manager:

#### npm

Configure globally or in `.npmrc`:

```bash
npm config set legacy-peer-deps true
```

Or create `.npmrc` file in the `frontend-hermes` directory:

```
legacy-peer-deps=true
```

Then install packages normally:

```bash
npm install @glideapps/glide-data-grid@6.0.3
npm install marked@^4.0.10
```

#### yarn

Configure in `.yarnrc.yml`:

```yaml
nodeLinker: node-modules
```

Or use `.npmrc`:

```
legacy-peer-deps=true
```

Then install packages:

```bash
yarn add @glideapps/glide-data-grid@6.0.3
yarn add marked@^4.0.10
```

#### bun

Create `.npmrc` file in the `frontend-hermes` directory:

```
legacy-peer-deps=true
```

Then install packages:

```bash
bun add @glideapps/glide-data-grid@6.0.3
bun add marked@^4.0.10
```

## Why This Works

1. ✅ **Stable Version**: Uses production-ready `6.0.3` instead of beta
2. ✅ **No Downgrade**: React 19 remains in place
3. ✅ **Compatibility**: glide-data-grid typically works with React 19 despite peer dependency warnings
4. ✅ **Minimal Risk**: Stable version is less likely to have breaking changes

## Important Notes

- ⚠️ `--legacy-peer-deps` / `--ignore-peer-deps` ignores peer dependency conflicts, which may mask compatibility issues
- ⚠️ Test thoroughly to ensure glide-data-grid works correctly with React 19
- ⚠️ Monitor for runtime errors or warnings related to React version mismatch

## Testing After Installation

After installation, verify:

1. `/projects` page loads correctly
2. Projects table displays properly
3. Filtering works
4. Search works
5. Switching between views (table/grid/dashboard) works
6. No console warnings about React version mismatch
7. All grid interactions work (sorting, editing, selection)

## Troubleshooting

If you encounter issues:

### npm
1. Clear node_modules and package-lock.json, then reinstall:
   ```bash
   rm -rf node_modules package-lock.json
   npm install --legacy-peer-deps
   ```

2. Verify that React version is still 19.1.0+:
   ```bash
   npm list react
   ```

### yarn
1. Clear node_modules and yarn.lock, then reinstall:
   ```bash
   rm -rf node_modules yarn.lock
   yarn install --ignore-peer-deps
   ```

2. Verify that React version is still 19.1.0+:
   ```bash
   yarn list react
   ```

### bun
1. Clear node_modules and bun.lockb, then reinstall:
   ```bash
   rm -rf node_modules bun.lockb
   bun install --legacy-peer-deps
   ```

2. Verify that React version is still 19.1.0+:
   ```bash
   bun pm ls react
   ```

3. Check for runtime errors in browser console
