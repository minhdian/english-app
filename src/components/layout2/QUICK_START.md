# 🚀 Layout2 - Quick Start Guide

## ⚡ 5-Minute Setup

### Step 1: Import

```tsx
import { ResizableLayout2, createLayoutHub } from "@/components/layout2";
```

### Step 2: Create Hub (outside component)

```tsx
const layoutHub = createLayoutHub("my-app-layout");
```

### Step 3: Use Component

```tsx
function App() {
  return (
    <ResizableLayout2 layoutHub={layoutHub} storageKey="my-app">
      <div>Your main content here</div>
    </ResizableLayout2>
  );
}
```

**That's it!** 🎉 Your layout is ready with:

- ✅ Activity bar, Left/Right sidebars, Footer
- ✅ Resizable panels with correct cursors
- ✅ localStorage persistence
- ✅ Toggle buttons
- ✅ Double-click to reset

---

## 📖 Common Use Cases

### Add Custom Content

```tsx
<ResizableLayout2
  layoutHub={layoutHub}
  leftContent={<YourSidebar />}
  rightContent={<YourProperties />}
  footerContent={<YourTerminal />}
>
  <YourEditor />
</ResizableLayout2>
```

### Programmatic Control

```tsx
import { observer } from "mobx-react-lite";

export const App = observer(() => {
  return (
    <>
      <button onClick={() => layoutHub.handler.toggle("left")}>
        Toggle Left
      </button>

      <ResizableLayout2 layoutHub={layoutHub}>
        <div>Left width: {layoutHub.handler.getSize("left")}px</div>
      </ResizableLayout2>
    </>
  );
});
```

### Custom Configuration

```tsx
<ResizableLayout2
  layoutHub={layoutHub}
  config={{
    left: {
      id: "left",
      defaultSize: 300,
      minSize: 200,
      maxSize: 500,
      visible: true,
    },
  }}
>
  <div>Content</div>
</ResizableLayout2>
```

---

## 🎯 Hub Methods Cheatsheet

```tsx
// Toggle visibility
layoutHub.handler.toggle("left");

// Set size
layoutHub.handler.setSize("left", 300);

// Reset to default
layoutHub.handler.resetSize("left");

// Reset all
layoutHub.handler.resetAll();

// Get current size
const width = layoutHub.handler.getSize("left");

// Check if visible
const isVisible = layoutHub.handler.isVisible("left");
```

---

## 🔥 Pro Tips

1. **Create hub outside component** (singleton pattern)

   ```tsx
   // ✅ Good
   const hub = createLayoutHub('app')
   function App() { ... }

   // ❌ Bad - recreates on every render
   function App() {
     const hub = createLayoutHub('app')
     ...
   }
   ```

2. **Use observer() for reactive updates**

   ```tsx
   import { observer } from "mobx-react-lite";

   export const App = observer(() => {
     // Component will update when hub state changes
   });
   ```

3. **Use unique storageKey for each layout**
   ```tsx
   <ResizableLayout2 storageKey="main-layout" />
   <ResizableLayout2 storageKey="settings-layout" />
   ```

---

## 📚 Next Steps

- [Full Documentation](./README.md)
- [Examples](./example.tsx)
- [Migration from Layout1](./MIGRATION_GUIDE.md)

---

**Happy coding! 🎉**
