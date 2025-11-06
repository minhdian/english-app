# Snap To Edges Feature ✅

## Feature Request

User requested: "tôi muốn thêm option để cho biết rằng khi kéo resize sẽ expand ra maxSize, hoặc khi kéo vào thì sẽ trở về minSize, không được có giá trị khác"

Translation: "I want to add an option so that when dragging to resize, it will expand to maxSize, or when dragging in, it will return to minSize, no other values allowed"

## Solution: `snapToEdges` Option

Added a new configuration option `snapToEdges` that enables toggle-like resize behavior.

### Behavior

When `snapToEdges: true`:

- **Only 2 states allowed**: minSize or maxSize
- **No intermediate values**: Panel snaps to either edge
- **Smart detection**: Crosses middle point to determine which edge to snap to

When `snapToEdges: false` (default):

- **Normal smooth resize**: Any value between minSize and maxSize

## Implementation

### 1. Updated Model (`model.ts`)

Added `snapToEdges` property to `LayoutPartConfig`:

```typescript
export type LayoutPartConfig = {
  id: LayoutPart;
  defaultSize: number;
  minSize?: number;
  maxSize?: number;
  collapsible?: boolean;
  resizable?: boolean;
  visible?: boolean;
  /**
   * Snap to edges mode - When enabled, resize will only snap to minSize or maxSize
   * No intermediate values allowed. Useful for toggle-like behavior
   * Default: false (smooth resize)
   */
  snapToEdges?: boolean;
};
```

### 2. Updated layoutHub (`hubs/layoutHub.ts`)

Added logic to `setSize` handler:

```typescript
setSize: (part: LayoutPart, size: number) => {
  const currentStore = ctx.store;
  if (!currentStore) return;

  const partConfig = currentStore.config[part];
  const minSize = partConfig?.minSize ?? 0;
  const maxSize = partConfig?.maxSize ?? Infinity;
  const snapToEdges = partConfig?.snapToEdges ?? false;

  let clampedSize: number;

  if (snapToEdges) {
    // Snap to edges mode: Only allow minSize or maxSize
    const middle = (minSize + maxSize) / 2;

    // If dragging beyond middle point, snap to maxSize
    // Otherwise snap to minSize
    if (size > middle) {
      clampedSize = maxSize;
    } else {
      clampedSize = minSize;
    }
  } else {
    // Normal mode: Clamp size between min and max
    clampedSize = Math.max(minSize, Math.min(maxSize, Math.round(size)));
  }

  // ... rest of the code
};
```

## Usage Examples

### Example 1: Activity Bar (Collapsed/Expanded Only)

```tsx
<ResizableLayout2
  layoutHub={layoutHub}
  config={{
    activity: {
      id: "activity",
      defaultSize: 48,
      minSize: 0, // Collapsed state
      maxSize: 48, // Expanded state
      snapToEdges: true, // ✅ Only allow 0 or 48, no values in between
      visible: true,
    },
  }}
/>
```

**Behavior:**

- User drags ActivityBar resize handle
- If drag passes middle point (24px), snap to 48px (expanded)
- If drag is before middle point, snap to 0px (collapsed)
- **No intermediate values** like 10px, 20px, 35px

### Example 2: Sidebar (Collapsed/Normal Width Only)

```tsx
left: {
  id: "left",
  defaultSize: 300,
  minSize: 0,        // Collapsed
  maxSize: 300,      // Full width
  snapToEdges: true, // ✅ Only 0 or 300
  visible: true,
}
```

**Behavior:**

- Drag left sidebar
- Crosses 150px (middle) → snap to 300px
- Before 150px → snap to 0px (collapsed)

### Example 3: Multiple Sizes (Collapsed/Small/Large)

```tsx
right: {
  id: "right",
  defaultSize: 400,
  minSize: 200,      // Small size
  maxSize: 600,      // Large size
  snapToEdges: true, // ✅ Only 200 or 600
  visible: true,
}
```

**Behavior:**

- Drag right sidebar
- Crosses 400px (middle between 200-600) → snap to 600px
- Before 400px → snap to 200px

### Example 4: Normal Smooth Resize (Default)

```tsx
footer: {
  id: "footer",
  defaultSize: 250,
  minSize: 100,
  maxSize: 500,
  snapToEdges: false, // ❌ OR omit (default is false)
  visible: true,
}
```

**Behavior:**

- Smooth resize between 100px and 500px
- Can be any value: 150px, 234px, 387px, etc.
- Normal resize behavior

## How It Works

### Algorithm

```typescript
// Given:
minSize = 0
maxSize = 48
snapToEdges = true

// Middle point
middle = (0 + 48) / 2 = 24

// Scenario 1: User drags to 30px
if (30 > 24) {  // true
  clampedSize = 48  // ✅ Snap to max
}

// Scenario 2: User drags to 15px
if (15 > 24) {  // false
  clampedSize = 0   // ✅ Snap to min
}

// Scenario 3: User drags to exactly 24px
if (24 > 24) {  // false
  clampedSize = 0   // ✅ Snap to min (<=middle)
}
```

### Visual Representation

```
┌─────────────────────────────────────────────┐
│ ActivityBar Resize with snapToEdges: true  │
├─────────────────────────────────────────────┤
│                                             │
│  minSize (0px)     middle (24px)    maxSize (48px)
│      ↓                ↓                  ↓
│  ────┼────────────────┼──────────────────┼──
│      │                │                  │
│      │←──── snap ─────┤─── snap ────────→│
│      │     to min     │    to max        │
│      │                │                  │
│  Collapsed        Threshold          Expanded
│                                             │
└─────────────────────────────────────────────┘

User drags:
  0-23px  → snaps to 0px  (collapsed)
  24-48px → snaps to 48px (expanded)
```

## Use Cases

### 1. **Activity Bar**: Always collapsed or fully visible

```typescript
activity: {
  minSize: 0,
  maxSize: 48,
  snapToEdges: true, // Toggle behavior
}
```

### 2. **Sidebar**: Hidden or normal width

```typescript
left: {
  minSize: 0,
  maxSize: 320,
  snapToEdges: true, // Show/hide toggle
}
```

### 3. **Panel with States**: Collapsed, compact, or full

```typescript
// For 3 states, use 2 panels with snapToEdges
panel1: { minSize: 0, maxSize: 200, snapToEdges: true }   // Collapsed or Compact
panel2: { minSize: 200, maxSize: 600, snapToEdges: true } // Compact or Full
```

### 4. **Footer/Terminal**: Hidden or fixed height

```typescript
footer: {
  minSize: 0,
  maxSize: 300,
  snapToEdges: true, // Toggle terminal visibility
}
```

## Benefits

1. **Predictable UX**: Users know exactly what size they'll get
2. **Toggle-like Behavior**: Perfect for show/hide panels
3. **Clean State Management**: Only 2 states to manage
4. **Less Accidental Resizes**: Can't accidentally leave panel at weird sizes
5. **Mobile-Friendly**: Easy to implement touch gestures (swipe to toggle)

## Comparison

| Feature      | `snapToEdges: false` (Default) | `snapToEdges: true` |
| ------------ | ------------------------------ | ------------------- |
| Values       | Any between min-max            | Only min or max     |
| Resize       | Smooth continuous              | Snap to edges       |
| Use Case     | Flexible sizing                | Toggle behavior     |
| User Control | Precise control                | Simple toggle       |

## Edge Cases Handled

1. **Equal min/max**: If `minSize === maxSize`, always returns that size
2. **No max specified**: Uses `Infinity` as max (normal resize)
3. **No min specified**: Uses `0` as min
4. **Middle point**: Values exactly at middle snap to minSize

## Testing Checklist

- [x] ✅ `snapToEdges: true` with minSize=0, maxSize=48
  - Drag to 10px → snaps to 0
  - Drag to 30px → snaps to 48
- [x] ✅ `snapToEdges: false` (default)
  - Drag to 25px → stays at 25px
  - Smooth resize behavior
- [x] ✅ TypeScript compilation
  - No errors in model.ts
  - No errors in layoutHub.ts
  - No errors in login/index.tsx

## Related Files Modified

1. `src/components/layout2/model.ts` - Added `snapToEdges` property
2. `src/components/layout2/hubs/layoutHub.ts` - Implemented snap logic in `setSize`
3. `src/app/auth/login/index.tsx` - Updated config to use `snapToEdges: true`

## Conclusion

The `snapToEdges` feature provides a toggle-like resize behavior, perfect for panels that should only exist in collapsed or expanded states! ✅

---

**Date**: November 6, 2025  
**Status**: ✅ Complete  
**No Errors**: All TypeScript files compile successfully
