# 🎨 ResizableLayout2 - HubStore-based Resizable Layout

A modern, simplified resizable layout component using **hubStore pattern** for state management. Built with React, TypeScript, MobX, and Tailwind CSS.

## ✨ Features

- ✅ **HubStore-based state management** - No separate MobX store needed
- ✅ **localStorage persistence** - Automatic save/restore of layout state
- ✅ **Collapsible panels** - Activity bar, left/right sidebars, footer
- ✅ **Resizable with handles** - Smooth drag-to-resize with visual feedback
- ✅ **Double-click to reset** - Reset individual panels or all at once
- ✅ **Improved cursor behavior** - Correct `ew-resize` / `ns-resize` cursors
- ✅ **Toggle buttons** - Show/hide panels with floating buttons
- ✅ **Customizable** - Configure default sizes, min/max, visibility
- ✅ **TypeScript** - Fully typed for better DX
- ✅ **Responsive** - Smooth transitions and animations

---

## 📦 Installation

This component is already part of the project. Just import and use:

```tsx
import { ResizableLayout2, createLayoutHub } from "@/components/layout2";
```

---

## 🚀 Quick Start

### 1. Basic Usage

```tsx
import { ResizableLayout2, createLayoutHub } from "@/components/layout2";

// Create a layout hub instance (outside component)
const myLayoutHub = createLayoutHub("my-app-layout");

function App() {
  return (
    <ResizableLayout2 layoutHub={myLayoutHub} storageKey="my-app-layout">
      <div>Your main content here</div>
    </ResizableLayout2>
  );
}
```

### 2. With Custom Content

```tsx
import { ResizableLayout2, createLayoutHub } from "@/components/layout2";
import { Home, Settings } from "lucide-react";

const layoutHub = createLayoutHub("custom-layout");

function App() {
  return (
    <ResizableLayout2
      layoutHub={layoutHub}
      storageKey="custom-layout"
      activityContent={
        <div className="flex flex-col gap-2">
          <button>
            <Home size={20} />
          </button>
          <button>
            <Settings size={20} />
          </button>
        </div>
      }
      leftContent={
        <div className="p-4">
          <h3>Navigation</h3>
          <nav>...</nav>
        </div>
      }
      rightContent={
        <div className="p-4">
          <h3>Properties</h3>
          <div>...</div>
        </div>
      }
      footerContent={<div className="p-4">Footer content</div>}
    >
      <div>Main Content</div>
    </ResizableLayout2>
  );
}
```

### 3. With Custom Configuration

```tsx
const layoutHub = createLayoutHub("configured-layout");

function App() {
  return (
    <ResizableLayout2
      layoutHub={layoutHub}
      storageKey="configured-layout"
      config={{
        activity: {
          id: "activity",
          defaultSize: 48,
          visible: true,
          resizable: false, // Fixed width
        },
        left: {
          id: "left",
          defaultSize: 300,
          minSize: 200,
          maxSize: 500,
          visible: true,
        },
        right: {
          id: "right",
          defaultSize: 350,
          visible: false, // Initially hidden
        },
        footer: {
          id: "footer",
          defaultSize: 200,
          minSize: 100,
          maxSize: 400,
          visible: true,
        },
      }}
    >
      <div>Main Content</div>
    </ResizableLayout2>
  );
}
```

### 4. Programmatic Control

```tsx
import { observer } from "mobx-react-lite";

const layoutHub = createLayoutHub("controlled-layout");

export const App = observer(() => {
  const handleReset = () => {
    layoutHub.handler.resetAll();
  };

  const handleToggleLeft = () => {
    layoutHub.handler.toggle("left");
  };

  const currentLeftWidth = layoutHub.handler.getSize("left");

  return (
    <>
      <div className="controls">
        <button onClick={handleReset}>Reset All</button>
        <button onClick={handleToggleLeft}>Toggle Left</button>
        <p>Left width: {currentLeftWidth}px</p>
      </div>

      <ResizableLayout2 layoutHub={layoutHub} storageKey="controlled">
        <div>Main Content</div>
      </ResizableLayout2>
    </>
  );
});
```

---

## 📚 API Reference

### `createLayoutHub(alias: string)`

Creates a layout hub instance for state management.

**Parameters:**

- `alias` - Unique identifier for this layout instance

**Returns:** `HubInstance<LayoutStoreType, LayoutHandlers>`

**Example:**

```tsx
const myLayoutHub = createLayoutHub("my-app-layout");
```

---

### `<ResizableLayout2>`

Main layout component.

**Props:**

| Prop              | Type                                            | Required | Default              | Description           |
| ----------------- | ----------------------------------------------- | -------- | -------------------- | --------------------- |
| `layoutHub`       | `HubInstance`                                   | ✅       | -                    | Layout hub instance   |
| `storageKey`      | `string`                                        | ❌       | `'layout2_state_v1'` | localStorage key      |
| `config`          | `Partial<Record<LayoutPart, LayoutPartConfig>>` | ❌       | `{}`                 | Panel configuration   |
| `children`        | `ReactNode`                                     | ❌       | -                    | Main content          |
| `activityContent` | `ReactNode`                                     | ❌       | -                    | Activity bar content  |
| `leftContent`     | `ReactNode`                                     | ❌       | -                    | Left sidebar content  |
| `rightContent`    | `ReactNode`                                     | ❌       | -                    | Right sidebar content |
| `footerContent`   | `ReactNode`                                     | ❌       | -                    | Footer content        |

---

### `LayoutPartConfig`

Configuration for each layout part.

```typescript
type LayoutPartConfig = {
  id: LayoutPart; // 'activity' | 'left' | 'right' | 'footer'
  defaultSize: number; // Default size in pixels
  minSize?: number; // Minimum size
  maxSize?: number; // Maximum size
  collapsible?: boolean; // Can collapse to 0
  resizable?: boolean; // Can be resized
  visible?: boolean; // Initial visibility
};
```

---

### Hub Handler Methods

Access via `layoutHub.handler`:

| Method       | Parameters             | Description           |
| ------------ | ---------------------- | --------------------- |
| `initialize` | `(storageKey, config)` | Initialize layout     |
| `setSize`    | `(part, size)`         | Update size of a part |
| `toggle`     | `(part)`               | Toggle visibility     |
| `resetSize`  | `(part)`               | Reset to default size |
| `resetAll`   | `()`                   | Reset all sizes       |
| `getSize`    | `(part)`               | Get current size      |
| `isVisible`  | `(part)`               | Check visibility      |

**Example:**

```tsx
// Get current size
const leftWidth = layoutHub.handler.getSize("left"); // 300

// Set size programmatically
layoutHub.handler.setSize("left", 400);

// Toggle visibility
layoutHub.handler.toggle("right");

// Reset to default
layoutHub.handler.resetSize("footer");

// Reset all panels
layoutHub.handler.resetAll();
```

---

## 🎨 Layout Structure

```
┌─────────────────────────────────────────────────┐
│  Activity Bar (Fixed 48px)                      │
├──────┬──────────────────────────┬───────────────┤
│      │                          │               │
│  A   │       Main Content       │  Right        │
│  c   │                          │  Sidebar      │
│  t   │                          │  (Resizable)  │
│  i   │                          │               │
│  v   │                          │               │
│  i   │                          │               │
│  t   │                          │               │
│  y   │                          │               │
│      │                          │               │
├──────┴──────────────────────────┴───────────────┤
│  Footer (Resizable)                             │
└─────────────────────────────────────────────────┘
```

---

## 🔧 Default Sizes

| Part          | Default | Min   | Max          |
| ------------- | ------- | ----- | ------------ |
| Activity Bar  | 48px    | 48px  | 48px (fixed) |
| Left Sidebar  | 260px   | 200px | 600px        |
| Right Sidebar | 320px   | 200px | 600px        |
| Footer        | 220px   | 100px | 400px        |

---

## 💾 LocalStorage Persistence

Layout state is automatically saved to localStorage with the following structure:

```json
{
  "sizes": {
    "activity": 48,
    "left": 300,
    "right": 350,
    "footer": 200
  },
  "visibility": {
    "activity": true,
    "left": true,
    "right": false,
    "footer": true
  }
}
```

**Storage Key:** Configured via `storageKey` prop (default: `'layout2_state_v1'`)

---

## 🎯 Key Improvements vs Layout1

| Feature           | Layout1 (Old)       | Layout2 (New) ✅        |
| ----------------- | ------------------- | ----------------------- |
| State Management  | Separate MobX store | HubStore (built-in)     |
| Setup Complexity  | Medium              | Simple                  |
| Code Organization | Manual store setup  | Auto-managed            |
| Loading State     | Manual tracking     | Hub handles it          |
| Cursor Behavior   | ❌ Wrong cursors    | ✅ Correct cursors      |
| Hitbox Size       | Small               | Expanded (±8px)         |
| Visual Feedback   | Basic               | Enhanced (size + color) |

---

## 📖 Examples

See `example.tsx` for complete examples:

1. **BasicExample** - Minimal setup
2. **CustomExample** - Custom content for each panel
3. **ConfiguredExample** - Custom configuration
4. **ControlledExample** - Programmatic control

---

## 🐛 Troubleshooting

### Layout not saving to localStorage?

Check that `storageKey` prop is unique for each layout instance.

### Hub methods not working?

Make sure to use `observer()` wrapper for your component:

```tsx
import { observer } from "mobx-react-lite";

export const MyComponent = observer(() => {
  // Component code
});
```

### Cursor showing wrong direction?

This should be fixed in Layout2! Make sure you're using the latest `ResizeHandle` component.

---

## 🚀 Future Enhancements

- [ ] Keyboard shortcuts (Arrow keys to resize)
- [ ] Touch support for mobile
- [ ] Snap-to-grid functionality
- [ ] Animation presets
- [ ] Panel groups/nesting
- [ ] Accessibility improvements (ARIA labels)

---

## 📝 License

Part of the english-app project.

---

**Made with ❤️ using HubStore pattern**
