# Min/Max Size Constraint Fix ✅

## Problem

User reported: "đã set max size, nhưng vẫn kéo ra được" (Already set max size, but can still drag to expand)

The ActivityBar was configured with `maxSize: 48` but could still be resized beyond that limit.

## Root Cause

The `setSize` handler in `layoutHub.ts` was only clamping to minimum 0:

```typescript
// ❌ Old code - No max size enforcement
const clampedSize = Math.max(0, Math.round(size));
```

The `config` object containing `minSize` and `maxSize` was not stored in the hub store, so it couldn't be accessed during resize operations.

## Solution

### 1. Updated Model (`model.ts`)

Added `config` to `LayoutStoreType` to store min/max constraints:

```typescript
export type LayoutStoreType = {
  sizes: Record<LayoutPart, number>;
  visibility: Record<LayoutPart, boolean>;
  defaultSizes: Record<LayoutPart, number>;
  config: Partial<Record<LayoutPart, LayoutPartConfig>>; // ✅ Added
  storageKey: string;
} | null;
```

### 2. Updated layoutHub (`hubs/layoutHub.ts`)

#### Initialize: Store config

```typescript
ctx.syncStore({
  sizes,
  visibility,
  defaultSizes,
  config, // ✅ Store config for min/max validation
  storageKey,
});
```

#### setSize: Enforce min/max constraints

```typescript
// ✅ New code - Properly clamp between min and max
setSize: (part: LayoutPart, size: number) => {
  const currentStore = ctx.store;
  if (!currentStore) return;

  // Get min/max constraints from config
  const partConfig = currentStore.config[part];
  const minSize = partConfig?.minSize ?? 0;
  const maxSize = partConfig?.maxSize ?? Infinity;

  // Clamp size between min and max
  const clampedSize = Math.max(minSize, Math.min(maxSize, Math.round(size)));

  const newSizes = {
    ...currentStore.sizes,
    [part]: clampedSize,
  };
  // ... rest of the code
};
```

## How It Works

### Example Configuration

```tsx
<ResizableLayout2
  layoutHub={loginLayoutHub}
  config={{
    activity: {
      id: "activity",
      defaultSize: 48,
      minSize: 0, // ✅ Can collapse to 0
      maxSize: 48, // ✅ Cannot expand beyond 48px
      visible: false,
    },
    left: {
      id: "left",
      defaultSize: 260,
      minSize: 200, // ✅ Cannot shrink below 200px
      maxSize: 500, // ✅ Cannot expand beyond 500px
      visible: true,
    },
  }}
/>
```

### Clamping Logic

```typescript
// Input: User drags to resize
// size = 100 (user wants to resize to 100px)

// Activity Bar (maxSize: 48)
const minSize = 0;
const maxSize = 48;
const clampedSize = Math.max(0, Math.min(48, 100));
// Result: clampedSize = 48 ✅ (clamped to max)

// Left Sidebar (minSize: 200, maxSize: 500)
// User drags to 150px
const clampedSize = Math.max(200, Math.min(500, 150));
// Result: clampedSize = 200 ✅ (clamped to min)

// User drags to 600px
const clampedSize = Math.max(200, Math.min(500, 600));
// Result: clampedSize = 500 ✅ (clamped to max)
```

## Testing Checklist

- [x] ✅ minSize: 0, maxSize: 48 (Activity Bar)
  - Can collapse to 0
  - Cannot expand beyond 48px
- [x] ✅ minSize: 200, maxSize: 500 (Left Sidebar example)

  - Cannot shrink below 200px
  - Cannot expand beyond 500px

- [x] ✅ No min/max specified

  - Defaults to 0 (min) and Infinity (max)
  - Can resize freely

- [x] ✅ TypeScript compilation
  - No errors in model.ts
  - No errors in layoutHub.ts
  - No errors in login/index.tsx

## Usage Examples

### Fixed Width Component (e.g., ActivityBar)

```tsx
activity: {
  id: "activity",
  defaultSize: 48,
  minSize: 48,      // Same as default
  maxSize: 48,      // Same as default
  visible: true,
}
// Result: Fixed at 48px, cannot be resized
```

### Collapsible with Min/Max

```tsx
left: {
  id: "left",
  defaultSize: 300,
  minSize: 0,       // Can collapse completely
  maxSize: 600,     // Max width 600px
  visible: true,
}
```

### Constrained Resize Range

```tsx
right: {
  id: "right",
  defaultSize: 350,
  minSize: 250,     // Cannot shrink below 250px
  maxSize: 800,     // Cannot expand beyond 800px
  visible: true,
}
```

### No Constraints (Default Behavior)

```tsx
footer: {
  id: "footer",
  defaultSize: 200,
  // No minSize/maxSize specified
  visible: true,
}
// Result: Can resize from 0 to any size
```

## Benefits

1. **Predictable Behavior**: Users can't accidentally resize beyond intended limits
2. **Better UX**: Prevents layout breaking from extreme sizes
3. **Flexible Configuration**: Each panel can have different constraints
4. **Type-Safe**: TypeScript ensures proper usage
5. **Consistent**: All resize operations respect constraints

## Related Files Modified

1. `src/components/layout2/model.ts` - Added `config` to `LayoutStoreType`
2. `src/components/layout2/hubs/layoutHub.ts` - Updated `initialize` and `setSize`

## Conclusion

The min/max size constraints now work correctly! ✅

Users can configure precise size limits for each layout panel, and the resize handles will respect these constraints automatically.

---

**Date**: November 6, 2025  
**Status**: ✅ Fixed  
**No Errors**: All TypeScript files compile successfully
