# Changelog - ZpResizablePro

All notable changes, bug fixes, and improvements to this component.

---

## [Current] - 2025-11-06

### ✨ Added

- `constants.ts` - Centralized timing and validation constants
- `validation.ts` - Development-mode validation hook for panel configurations
- `STRUCTURE_ANALYSIS_AND_IMPROVEMENTS.md` - Comprehensive analysis and improvement roadmap

### 🔧 Fixed

- Missing `react-resizable-panels` package dependency
- Missing `@/components/ui/resizable.tsx` wrapper file
- Missing `@/core/components/fullscreen-loader` component
- TypeScript type-only import errors for `verbatimModuleSyntax`
- Implicit `any` type for ref parameter in ResizablePanel

### 📝 Improved

- Exported validation utilities and constants from main index
- Added development warnings for common configuration mistakes
- Documented all timing constants (no more magic numbers)

---

## [Previous Fixes] - Bug Fix Rounds

### 🐛 Critical Bugs Fixed

#### Bug #1: StorageKey Inconsistency (CRITICAL)

**Problem**: Load and save operations used different localStorage keys

- Load: `"my-layout"`
- Save: `"resizable-sidebar-main"` (auto-generated from panel IDs)
- **Result**: Data loss, resize positions not persisted

**Fix**:

- Added `storageKey: string` to `ResizableStoreType`
- All handlers now use `currentStore.storageKey` consistently
- Files: `hubs/resizableHub.ts`

#### Bug #2: Missing useEffect Dependencies

**Problem**: `useEffect` missing dependencies causing stale closures

```tsx
// Before
useEffect(() => {
  resizableHub.handler.initializeSizes(storageKey, defaultSizes);
}, [storageKey]); // ❌ Missing: defaultSizes, resizableHub

// After
useEffect(() => {
  resizableHub.handler.initializeSizes(storageKey, defaultSizes);
}, [storageKey, defaultSizes, resizableHub]); // ✅
```

**Files**: `useResizableStorage.ts`

#### Bug #3: Hub Recreation on Every Render (MEMORY LEAK)

**Problem**: Hub instance recreated on every render

```tsx
// Before
const resizableHub = createResizableHub(hubAlias); // ❌ New instance each render

// After
const resizableHub = useMemo(() => createResizableHub(hubAlias), [hubAlias]); // ✅ Memoized
```

**Files**: `useResizableStorage.ts`

#### Bug #4: Unnecessary Re-initialization (PERFORMANCE)

**Problem**: `defaultSizes` object recreated every render

```tsx
// Before
const defaultSizes = panels.reduce(...) // ❌ New object every render
// Causes: useEffect runs every render → localStorage read 60x/sec during resize!

// After
const defaultSizes = useMemo(() => panels.reduce(...), [panels]) // ✅ Memoized
// Result: localStorage read only on mount or panels change
```

**Files**: `ZpResizablePro.tsx`

#### Bug #5: Unused Code

**Problem**: `getSize` handler defined but never used
**Fix**: Removed from `ResizableHandlers` type and implementation
**Files**: `hubs/resizableHub.ts`

#### Bug #6: No Data Validation

**Problem**: No validation of localStorage data

- Could load corrupt JSON
- Could load sizes for non-existent panels
- Could load invalid size types (strings, etc.)

**Fix**: Added comprehensive validation

```tsx
// Validate parsed data is object
if (parsed && typeof parsed === "object") {
  // Only keep sizes for existing panels
  Object.keys(defaultSizes).forEach((panelId) => {
    validatedSizes[panelId] =
      typeof parsed[panelId] === "number"
        ? parsed[panelId]
        : defaultSizes[panelId];
  });
}
```

**Files**: `hubs/resizableHub.ts`

---

## Impact Summary

### Before All Fixes

- ❌ Data loss: Resize positions not persisted correctly
- ❌ Memory leak: New hub created every render
- ❌ Stale data: Dependencies not tracked
- ❌ Performance: localStorage read on every render (60x/sec)
- ❌ Crashes: No error handling for corrupt data
- ❌ Code smell: Unused handlers

### After All Fixes

- ✅ Data persisted correctly to localStorage
- ✅ Hub instance stable across renders
- ✅ All dependencies tracked properly
- ✅ Optimal performance: localStorage read only when needed
- ✅ Robust error handling for corrupt/invalid data
- ✅ Clean codebase: No unused code
- ✅ Development warnings for configuration issues
- ✅ Centralized constants (no magic numbers)

---

## Testing Status

### Manual Testing ✅

- [x] Basic resize functionality
- [x] LocalStorage persistence
- [x] Double-click reset
- [x] Nested layouts
- [x] Dynamic panel addition/removal
- [x] Min/Max size constraints
- [x] Collapsible panels
- [x] Hub control API

### Automated Testing ⏳

- [ ] Unit tests for useResizableStorage
- [ ] Unit tests for resizableHub
- [ ] Component tests for ZpResizablePro
- [ ] Integration tests
- [ ] Performance benchmarks

---

## Migration Guide

### From Old ResizablePanel (Pre-ZpResizablePro)

**Before**:

```tsx
const leftRef = useRef<ImperativePanelHandle>(null);
const rightRef = useRef<ImperativePanelHandle>(null);

const resetToDefault = () => {
  leftRef.current?.resize(30);
  rightRef.current?.resize(70);
};

return (
  <ResizablePanelGroup direction="horizontal">
    <ResizablePanel ref={leftRef} defaultSize={30}>
      <Sidebar />
    </ResizablePanel>
    <ResizableHandle onDoubleClick={resetToDefault} />
    <ResizablePanel ref={rightRef} defaultSize={70}>
      <MainContent />
    </ResizablePanel>
  </ResizablePanelGroup>
);
```

**After**:

```tsx
return (
  <ZpResizablePro
    storageKey="my-layout"
    direction="horizontal"
    panels={[
      { id: "sidebar", defaultSize: 30, content: <Sidebar /> },
      { id: "main", defaultSize: 70, content: <MainContent /> },
    ]}
  />
);
```

**Benefits**:

- ✅ Auto-save to localStorage
- ✅ Double-click reset built-in
- ✅ No manual ref management
- ✅ Cleaner API
- ✅ Development warnings

---

## Known Issues

None currently. All identified bugs have been fixed.

---

## Future Enhancements (Backlog)

### Nice to Have

- [ ] Accessibility improvements (ARIA labels, keyboard navigation)
- [ ] Customizable loader component prop
- [ ] Storybook stories
- [ ] Performance benchmarks
- [ ] React 19 Suspense integration
- [ ] Undo/Redo for resize actions
- [ ] Preset layouts (saved configurations)
- [ ] Animation presets

### Breaking Changes Planned

None planned. API is stable.

---

## Contributors

- Core implementation & bug fixes
- Documentation & analysis
- Validation utilities

---

## References

**Related Documentation**:

- `README.md` - Main usage guide
- `STRUCTURE_ANALYSIS_AND_IMPROVEMENTS.md` - Detailed analysis
- `example.tsx` - Usage examples

**External Dependencies**:

- `react-resizable-panels` - Core resize functionality
- `mobx` & `mobx-react-lite` - State management
- `@/core/stores/hubStore` - Hub pattern implementation
