# 🔄 Layout Migration Guide - From Layout1 to Layout2

## 📊 Comparison Overview

| Feature              | Layout1                               | Layout2 ✅                            |
| -------------------- | ------------------------------------- | ------------------------------------- |
| **State Management** | Separate MobX store file              | HubStore (built-in)                   |
| **Setup Complexity** | 🟡 Medium                             | 🟢 Simple                             |
| **Code Files**       | 6+ files                              | 5 files (cleaner)                     |
| **Loading State**    | Manual tracking                       | Auto-managed                          |
| **Store File**       | `layoutStore.ts` required             | ❌ Not needed                         |
| **Initialization**   | Manual in component                   | Auto via hub                          |
| **Cursor Behavior**  | ❌ Wrong (`col-resize`, `row-resize`) | ✅ Correct (`ew-resize`, `ns-resize`) |
| **Hitbox Size**      | Small (hard to grab)                  | Expanded (±8px)                       |
| **Visual Feedback**  | Basic hover                           | Enhanced (size + color + active)      |
| **Type Safety**      | Good                                  | Excellent                             |
| **Tree-shaking**     | Good                                  | Better                                |
| **Learning Curve**   | Medium                                | Low                                   |

---

## 🏗️ Architecture Comparison

### Layout1 Architecture

```
layout/
├── index.tsx           # Main component
├── layoutStore.ts      # ❌ Separate MobX store
├── parts/
│   ├── ActivityBar.tsx
│   ├── LeftSidebar.tsx
│   ├── RightSidebar.tsx
│   ├── Footer.tsx
│   └── ResizeHandle.tsx
└── hooks/
    └── useResizable.ts # Custom hook for resize logic
```

**Usage:**

```tsx
import { ResizableLayout } from '@/components/layout'
import { layoutStore } from '@/components/layout/layoutStore' // ❌ Manual import

// ❌ Need to access store directly
<button onClick={() => layoutStore.toggle('left')}>
  Toggle
</button>

<ResizableLayout>
  <div>Content</div>
</ResizableLayout>
```

### Layout2 Architecture (Recommended ✅)

```
layout2/
├── index.tsx           # Main component
├── model.ts            # Type definitions
├── constant.ts         # Constants
├── hubs/
│   └── layoutHub.ts    # ✅ HubStore integration
├── parts/
│   ├── ActivityBar.tsx
│   ├── LeftSidebar.tsx
│   ├── RightSidebar.tsx
│   ├── Footer.tsx
│   └── ResizeHandle.tsx # Improved version
├── example.tsx
└── README.md
```

**Usage:**

```tsx
import { ResizableLayout2, createLayoutHub } from '@/components/layout2'

// ✅ Create hub instance (singleton pattern)
const layoutHub = createLayoutHub('my-layout')

// ✅ Hub methods are strongly typed
<button onClick={() => layoutHub.handler.toggle('left')}>
  Toggle
</button>

<ResizableLayout2 layoutHub={layoutHub}>
  <div>Content</div>
</ResizableLayout2>
```

---

## 🔧 Migration Steps

### Step 1: Replace Imports

**Before (Layout1):**

```tsx
import { ResizableLayout } from "@/components/layout";
import { layoutStore } from "@/components/layout/layoutStore";
import { observer } from "mobx-react-lite";

export const App = observer(() => {
  return (
    <ResizableLayout>
      <div>Content</div>
    </ResizableLayout>
  );
});
```

**After (Layout2):**

```tsx
import { ResizableLayout2, createLayoutHub } from "@/components/layout2";
import { observer } from "mobx-react-lite";

const layoutHub = createLayoutHub("app-layout");

export const App = observer(() => {
  return (
    <ResizableLayout2 layoutHub={layoutHub} storageKey="app-layout">
      <div>Content</div>
    </ResizableLayout2>
  );
});
```

### Step 2: Update Control Methods

**Before (Layout1):**

```tsx
import { layoutStore } from "@/components/layout/layoutStore";

// ❌ Direct store access
layoutStore.togglePart("left");
layoutStore.setSize("left", 300);
layoutStore.resetSize("left");
```

**After (Layout2):**

```tsx
// ✅ Hub methods (strongly typed)
layoutHub.handler.toggle("left");
layoutHub.handler.setSize("left", 300);
layoutHub.handler.resetSize("left");
```

### Step 3: Update State Access

**Before (Layout1):**

```tsx
import { layoutStore } from "@/components/layout/layoutStore";
import { observer } from "mobx-react-lite";

export const MyComponent = observer(() => {
  const leftWidth = layoutStore.leftWidth;
  const isVisible = layoutStore.showLeft;

  return <div>Left: {leftWidth}px</div>;
});
```

**After (Layout2):**

```tsx
import { observer } from "mobx-react-lite";

export const MyComponent = observer(() => {
  const leftWidth = layoutHub.handler.getSize("left");
  const isVisible = layoutHub.handler.isVisible("left");

  return <div>Left: {leftWidth}px</div>;
});
```

### Step 4: Update Configuration

**Before (Layout1):**

```tsx
// ❌ Configuration in layoutStore.ts
const DEFAULTS = {
  activityWidth: 100,
  leftWidth: 260,
  rightWidth: 320,
  footerHeight: 220,
};

// Need to modify source file to change defaults
```

**After (Layout2):**

```tsx
// ✅ Configuration via props
<ResizableLayout2
  layoutHub={layoutHub}
  config={{
    left: {
      id: "left",
      defaultSize: 300, // ✅ Easy to customize
      minSize: 200,
      maxSize: 500,
    },
    // ... other parts
  }}
>
  <div>Content</div>
</ResizableLayout2>
```

---

## 📝 Complete Migration Example

### Before: Layout1

```tsx
// App.tsx
import React from "react";
import { observer } from "mobx-react-lite";
import { ResizableLayout } from "@/components/layout";
import { layoutStore } from "@/components/layout/layoutStore";
import { Button } from "@/components/ui/button";

export const App = observer(() => {
  const handleReset = () => {
    layoutStore.resetSize("left");
    layoutStore.resetSize("right");
    layoutStore.resetSize("footer");
  };

  return (
    <div>
      <Button onClick={handleReset}>Reset</Button>
      <ResizableLayout>
        <div className="p-6">
          <h1>Main Content</h1>
          <p>Left width: {layoutStore.leftWidth}px</p>
        </div>
      </ResizableLayout>
    </div>
  );
});
```

### After: Layout2

```tsx
// App.tsx
import { observer } from "mobx-react-lite";
import { ResizableLayout2, createLayoutHub } from "@/components/layout2";
import { Button } from "@/components/ui/button";

const layoutHub = createLayoutHub("app-layout");

export const App = observer(() => {
  const handleReset = () => {
    layoutHub.handler.resetAll(); // ✅ Single method
  };

  return (
    <div>
      <Button onClick={handleReset}>Reset</Button>
      <ResizableLayout2 layoutHub={layoutHub} storageKey="app-layout">
        <div className="p-6">
          <h1>Main Content</h1>
          <p>Left width: {layoutHub.handler.getSize("left")}px</p>
        </div>
      </ResizableLayout2>
    </div>
  );
});
```

---

## 🎯 Key Benefits of Layout2

### 1. **Simpler State Management**

- ❌ No separate `layoutStore.ts` file
- ✅ Hub handles everything automatically
- ✅ Less boilerplate code

### 2. **Better Type Safety**

- ✅ Hub methods are fully typed
- ✅ Auto-completion works perfectly
- ✅ Compile-time error checking

### 3. **Easier Testing**

```tsx
// Layout2 - Easy to mock
const mockHub = createLayoutHub("test-layout");
mockHub.handler.initialize("test", {});

// Layout1 - Need to import global store
import { layoutStore } from "@/components/layout/layoutStore";
```

### 4. **Better Cursor UX**

- ✅ Correct `ew-resize` for vertical handles (←→)
- ✅ Correct `ns-resize` for horizontal handles (↕)
- ✅ Expanded hitbox (easier to grab)
- ✅ Visual feedback on hover/active

### 5. **More Flexible**

```tsx
// ✅ Multiple layout instances
const mainLayoutHub = createLayoutHub('main-layout')
const sidebarLayoutHub = createLayoutHub('sidebar-layout')

// Each with different configuration
<ResizableLayout2 layoutHub={mainLayoutHub} config={{...}} />
<ResizableLayout2 layoutHub={sidebarLayoutHub} config={{...}} />
```

---

## 🚨 Breaking Changes

### 1. Component Name

- ❌ `ResizableLayout` → ✅ `ResizableLayout2`

### 2. Store Access

- ❌ `layoutStore.leftWidth` → ✅ `layoutHub.handler.getSize('left')`
- ❌ `layoutStore.showLeft` → ✅ `layoutHub.handler.isVisible('left')`

### 3. Methods

- ❌ `layoutStore.togglePart('left')` → ✅ `layoutHub.handler.toggle('left')`
- ❌ `layoutStore.setSize('left', 300)` → ✅ `layoutHub.handler.setSize('left', 300)`
- ❌ Individual resets → ✅ `layoutHub.handler.resetAll()`

### 4. Configuration

- ❌ Hardcoded in `layoutStore.ts` → ✅ Via `config` prop

---

## 📚 API Method Mapping

| Layout1 Method                     | Layout2 Equivalent                       |
| ---------------------------------- | ---------------------------------------- |
| `layoutStore.leftWidth`            | `layoutHub.handler.getSize('left')`      |
| `layoutStore.showLeft`             | `layoutHub.handler.isVisible('left')`    |
| `layoutStore.togglePart('left')`   | `layoutHub.handler.toggle('left')`       |
| `layoutStore.setSize('left', 300)` | `layoutHub.handler.setSize('left', 300)` |
| `layoutStore.resetSize('left')`    | `layoutHub.handler.resetSize('left')`    |
| N/A                                | `layoutHub.handler.resetAll()` ✨        |

---

## 🎓 Best Practices

### ✅ Do:

- Create hub instance **outside** component (singleton)
- Use `observer()` wrapper for reactive components
- Use unique `storageKey` for each layout
- Leverage hub methods for programmatic control

### ❌ Don't:

- Create hub inside component (will recreate on every render)
- Forget `observer()` wrapper (state won't update)
- Use same `storageKey` for multiple layouts
- Directly mutate hub store (use handler methods)

---

## 🔍 Side-by-Side Comparison

```tsx
// ============================================================================
// Layout1 (Old)
// ============================================================================
import { ResizableLayout } from '@/components/layout'
import { layoutStore } from '@/components/layout/layoutStore'

const handleToggle = () => layoutStore.togglePart('left')
const width = layoutStore.leftWidth

<ResizableLayout>
  <div>Width: {width}</div>
</ResizableLayout>

// ============================================================================
// Layout2 (New) ✅
// ============================================================================
import { ResizableLayout2, createLayoutHub } from '@/components/layout2'

const layoutHub = createLayoutHub('app-layout')

const handleToggle = () => layoutHub.handler.toggle('left')
const width = layoutHub.handler.getSize('left')

<ResizableLayout2 layoutHub={layoutHub}>
  <div>Width: {width}</div>
</ResizableLayout2>
```

---

## 📖 Further Reading

- [Layout2 README](./README.md) - Complete API documentation
- [Examples](./example.tsx) - Usage examples
- [HubStore Pattern](../../core/stores/hubStore%201.ts) - Understanding the hub pattern

---

**Recommendation:** Migrate to Layout2 for new projects. Layout1 can remain for backward compatibility.

✅ **Layout2 is production-ready and recommended for all new development.**
