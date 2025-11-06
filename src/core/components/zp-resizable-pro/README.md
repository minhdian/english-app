# ZpResizablePro Component

Component resizable nâng cao với tính năng lưu vị trí và reset về mặc định.

## Tính năng

- ✅ **Auto-save**: Tự động lưu vị trí resize vào localStorage
- ✅ **Double-click reset**: Nhấp đúp vào thanh resize để reset về size mặc định
- ✅ **Simple API**: Sử dụng đơn giản với config array
- ✅ **TypeScript**: Full type support

## Cách sử dụng

### Basic Example

```tsx
import { ZpResizablePro } from '@/core/components/zp-resizable-pro'

function MyLayout() {
  return (
    <ZpResizablePro
      storageKey="my-layout-panels"
      direction="horizontal"
      panels={[
        {
          id: 'sidebar',
          defaultSize: 20,
          minSize: 15,
          maxSize: 30,
          content: <Sidebar />,
        },
        {
          id: 'main',
          defaultSize: 60,
          minSize: 40,
          content: <MainContent />,
        },
        {
          id: 'right',
          defaultSize: 20,
          minSize: 15,
          maxSize: 30,
          content: <RightPanel />,
        },
      ]}
    />
  )
}
```

### Nested Layout (Horizontal + Vertical)

```tsx
import { ZpResizablePro } from '@/core/components/zp-resizable-pro'

function ComplexLayout() {
  return (
    <ZpResizablePro
      storageKey="main-layout"
      direction="horizontal"
      panels={[
        {
          id: 'sidebar',
          defaultSize: 20,
          content: <Sidebar />,
        },
        {
          id: 'center',
          defaultSize: 60,
          content: (
            <ZpResizablePro
              storageKey="center-layout"
              direction="vertical"
              panels={[
                {
                  id: 'content',
                  defaultSize: 70,
                  content: <Content />,
                },
                {
                  id: 'footer',
                  defaultSize: 30,
                  content: <Footer />,
                },
              ]}
            />
          ),
        },
        {
          id: 'right',
          defaultSize: 20,
          content: <RightPanel />,
        },
      ]}
    />
  )
}
```

### Conditional Panels

```tsx
import { ZpResizablePro } from '@/core/components/zp-resizable-pro'

function DynamicLayout() {
  const [showSidebar, setShowSidebar] = useState(true)
  const [showFooter, setShowFooter] = useState(true)

  const panels = [
    showSidebar && {
      id: 'sidebar',
      defaultSize: 20,
      content: <Sidebar />,
    },
    {
      id: 'main',
      defaultSize: 60,
      content: <MainContent />,
    },
    showFooter && {
      id: 'footer',
      defaultSize: 20,
      content: <Footer />,
    },
  ].filter(Boolean) as PanelConfig[]

  return (
    <ZpResizablePro
      storageKey="dynamic-layout"
      direction="horizontal"
      panels={panels}
    />
  )
}
```

## Props

### ZpResizableProProps

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `storageKey` | `string` | ✅ | - | Key để lưu vào localStorage (unique cho mỗi layout) |
| `direction` | `'horizontal' \| 'vertical'` | ❌ | `'horizontal'` | Hướng resize |
| `panels` | `PanelConfig[]` | ✅ | - | Mảng config các panel |
| `className` | `string` | ❌ | - | CSS class cho container |

### PanelConfig

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `id` | `string` | ✅ | - | ID unique cho panel (dùng để lưu size) |
| `defaultSize` | `number` | ✅ | - | Size mặc định (percentage) |
| `minSize` | `number` | ❌ | - | Size tối thiểu (percentage) |
| `maxSize` | `number` | ❌ | - | Size tối đa (percentage) |
| `collapsible` | `boolean` | ❌ | `false` | Cho phép collapse panel |
| `content` | `ReactNode` | ✅ | - | Nội dung của panel |

## Features

### Auto-save to localStorage

Mỗi khi user resize, vị trí sẽ tự động được lưu vào localStorage với key được chỉ định:

```typescript
// Stored format in localStorage
{
  "sidebar": 25,
  "main": 55,
  "right": 20
}
```

### Double-click to reset

Nhấp đúp vào thanh resize sẽ reset cả 2 panel liền kề về size mặc định:

```tsx
// User resizes: sidebar=30, main=50, right=20
// User double-clicks handle between sidebar and main
// Result: sidebar=20 (default), main=60 (default), right=20 (unchanged)
```

### Storage key naming convention

Đặt tên `storageKey` theo pattern: `{feature}-{layout-name}`

```tsx
// ✅ Good
storageKey="my-layout-main"
storageKey="feature-detail-panels"
storageKey="project-workspace-layout"

// ❌ Bad
storageKey="layout"
storageKey="panels"
storageKey="resize"
```

## Advanced Usage

### Programmatic control with Hub

Component sử dụng **hub structure** để quản lý state, tương tự như các hub khác trong dự án (zpTreeHub, layoutHub, etc.).

#### Option 1: Sử dụng hook `useResizableStorage`

```tsx
import { useResizableStorage } from '@/core/components/zp-resizable-pro'
import { observer } from 'mobx-react-lite'

const MyComponent = observer(() => {
  const { sizes, resetSize, resetAllSizes, hub } = useResizableStorage(
    'my-layout',
    { sidebar: 20, main: 60, right: 20 }
  )

  return (
    <div>
      <button onClick={() => resetSize('sidebar')}>Reset Sidebar</button>
      <button onClick={resetAllSizes}>Reset All</button>
      <div>Sidebar size: {sizes.sidebar}%</div>
      
      {/* Access hub directly */}
      <div>Store: {JSON.stringify(hub.store)}</div>
    </div>
  )
})
```

#### Option 2: Sử dụng hub trực tiếp

```tsx
import { createResizableHub } from '@/core/components/zp-resizable-pro'
import { observer } from 'mobx-react-lite'

// Create hub instance (global hoặc trong component)
const myLayoutHub = createResizableHub('my-layout-hub')

const MyComponent = observer(() => {
  // Initialize on mount
  useEffect(() => {
    myLayoutHub.handler.initializeSizes('my-layout', {
      sidebar: 20,
      main: 60,
      right: 20,
    })
  }, [])

  return (
    <div>
      <button onClick={() => myLayoutHub.handler.resetSize('sidebar')}>
        Reset Sidebar
      </button>
      <button onClick={() => myLayoutHub.handler.resetAllSizes()}>
        Reset All
      </button>
      <div>Sidebar size: {myLayoutHub.store?.sizes.sidebar}%</div>
    </div>
  )
})
```

### Hub Structure Benefits

1. **MobX Observable**: State tự động reactive với observer
2. **Centralized**: Có thể access hub từ nhiều components
3. **Consistent**: Cùng pattern với các hub khác (zpTreeHub, layoutHub)
4. **Debuggable**: Dễ debug với MobX devtools

## Migration from old ResizablePanel

### Before

```tsx
const leftSidebarRef = useRef<ImperativePanelHandle>(null)
const mainContentRef = useRef<ImperativePanelHandle>(null)

const resetToDefault = () => {
  leftSidebarRef.current?.resize(20)
  mainContentRef.current?.resize(60)
}

return (
  <ResizablePanelGroup direction="horizontal">
    <ResizablePanel ref={leftSidebarRef} defaultSize={20}>
      <Sidebar />
    </ResizablePanel>
    <ResizableHandle onDoubleClick={resetToDefault} />
    <ResizablePanel ref={mainContentRef} defaultSize={60}>
      <MainContent />
    </ResizablePanel>
  </ResizablePanelGroup>
)
```

### After

```tsx
return (
  <ZpResizablePro
    storageKey="my-layout"
    direction="horizontal"
    panels={[
      {
        id: 'sidebar',
        defaultSize: 20,
        content: <Sidebar />,
      },
      {
        id: 'main',
        defaultSize: 60,
        content: <MainContent />,
      },
    ]}
  />
)
```

## Tips

1. **Unique storageKey**: Đảm bảo mỗi layout có storageKey riêng
2. **Total size = 100**: Tổng defaultSize của tất cả panels nên = 100
3. **Nested layouts**: Mỗi nested layout cần storageKey riêng
4. **Clear storage**: Để reset về mặc định, xóa key trong localStorage hoặc double-click
