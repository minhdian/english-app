# Header & StatusBar Usage Guide

## Overview

The `layout2` components now include VS Code-style **Header** and **StatusBar** components that perfectly match VS Code's visual design.

## Components

### 1. Header Component

VS Code-style top bar with:

- Menu button (toggle left sidebar)
- Title/custom content area
- Search bar
- Git and notification icons
- Dark theme: `#323233` background, `#cccccc` text

### 2. StatusBar Component

VS Code-style bottom bar with:

- Git branch and sync status
- Error/warning counters
- Line/column position
- Language and encoding info
- Connection status
- Blue theme: `#007acc` background, white text

## Basic Usage

```tsx
import { ResizableLayout2, createLayoutHub } from "@/components/layout2";

const myLayoutHub = createLayoutHub("my-layout");

<ResizableLayout2
  layoutHub={myLayoutHub}
  // Enable Header and StatusBar (both true by default)
  showHeader={true}
  showStatusBar={true}
  // Header configuration
  headerTitle="My Application"
  // StatusBar configuration
  statusBarProps={{
    branch: "main",
    errors: 2,
    warnings: 5,
    line: 42,
    column: 15,
    language: "TypeScript",
    encoding: "UTF-8",
  }}
>
  {/* Your main content */}
</ResizableLayout2>;
```

## ResizableLayout2 Props

### Header Props

| Prop            | Type        | Default     | Description                                     |
| --------------- | ----------- | ----------- | ----------------------------------------------- |
| `showHeader`    | `boolean`   | `true`      | Show/hide header                                |
| `headerTitle`   | `string`    | `undefined` | Title text in header                            |
| `headerContent` | `ReactNode` | `undefined` | Custom content for header (replaces search bar) |

### StatusBar Props

| Prop                      | Type        | Default     | Description                               |
| ------------------------- | ----------- | ----------- | ----------------------------------------- |
| `showStatusBar`           | `boolean`   | `true`      | Show/hide status bar                      |
| `statusBarContent`        | `ReactNode` | `undefined` | Custom content for status bar center area |
| `statusBarProps.branch`   | `string`    | `undefined` | Git branch name                           |
| `statusBarProps.errors`   | `number`    | `undefined` | Number of errors                          |
| `statusBarProps.warnings` | `number`    | `undefined` | Number of warnings                        |
| `statusBarProps.line`     | `number`    | `undefined` | Current line number                       |
| `statusBarProps.column`   | `number`    | `undefined` | Current column number                     |
| `statusBarProps.language` | `string`    | `undefined` | Programming language                      |
| `statusBarProps.encoding` | `string`    | `undefined` | File encoding                             |

## Advanced Examples

### Custom Header Content

```tsx
<ResizableLayout2
  layoutHub={myLayoutHub}
  headerTitle="English Learning App"
  headerContent={
    <div className="flex items-center gap-2">
      <Input placeholder="Search lessons..." className="w-64" />
      <Button variant="ghost" size="sm">
        <Filter size={16} />
      </Button>
    </div>
  }
  statusBarProps={{
    branch: "develop",
    errors: 0,
    warnings: 3,
  }}
>
  {/* Content */}
</ResizableLayout2>
```

### Custom StatusBar Content

```tsx
<ResizableLayout2
  layoutHub={myLayoutHub}
  headerTitle="Code Editor"
  statusBarContent={
    <div className="flex items-center gap-4">
      <span>Build: Successful</span>
      <span>Tests: 125/125 passed</span>
    </div>
  }
  statusBarProps={{
    line: 42,
    column: 15,
    language: "TypeScript",
    encoding: "UTF-8",
  }}
>
  {/* Content */}
</ResizableLayout2>
```

### Hide Header/StatusBar

```tsx
<ResizableLayout2
  layoutHub={myLayoutHub}
  showHeader={false} // Hide header
  showStatusBar={false} // Hide status bar
>
  {/* Full screen content */}
</ResizableLayout2>
```

### Dynamic StatusBar Updates

```tsx
const MyComponent = () => {
  const [line, setLine] = useState(1);
  const [column, setColumn] = useState(1);
  const [errors, setErrors] = useState(0);

  return (
    <ResizableLayout2
      layoutHub={myLayoutHub}
      headerTitle="Dynamic App"
      statusBarProps={{
        line,
        column,
        errors,
        language: "TypeScript",
      }}
    >
      {/* Content that updates line/column/errors */}
    </ResizableLayout2>
  );
};
```

## Integration with Layout Hub

The Header and StatusBar components automatically integrate with the layout hub:

- **Header menu button**: Toggles left sidebar visibility
- **All buttons**: Properly handle layout state
- **Responsive**: Adjust to layout changes

## VS Code Color Scheme

The components use VS Code's exact colors:

### Header Colors

- Background: `#323233` (dark gray)
- Text: `#cccccc` (light gray)
- Hover: `#2a2d2e` (darker gray)
- Border: `border-border` (theme border)

### StatusBar Colors

- Background: `#007acc` (VS Code blue)
- Text: `white`
- Hover: `white/10` (10% white overlay)
- Border: `border-border` (theme border)

## Tips

1. **Consistent Styling**: Both components match VS Code's design system
2. **Responsive**: Components adjust to screen size
3. **Customizable**: Use `headerContent` and `statusBarContent` for custom UI
4. **State Management**: Use layout hub for consistent state across components
5. **Performance**: Components use `observer()` for efficient re-renders

## See Also

- [ResizableLayout2 Documentation](./README.md)
- [Layout Hub Documentation](./hubs/layoutHub.ts)
- [VS Code UI Guidelines](https://code.visualstudio.com/api/ux-guidelines/overview)
