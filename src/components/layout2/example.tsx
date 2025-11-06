/**
 * ResizableLayout2 - Examples
 * Demonstrates various usage patterns
 */
import { Button } from "@/components/ui/button";
import { Bell, Home, Search, Settings, User } from "lucide-react";
import { observer } from "mobx-react-lite";
import { createLayoutHub } from "./hubs/layoutHub";
import { ResizableLayout2 } from "./index";

// ============================================================================
// Example 1: Basic Usage
// ============================================================================

const basicLayoutHub = createLayoutHub("basic-example");

export function BasicExample() {
  return (
    <ResizableLayout2 layoutHub={basicLayoutHub} storageKey="basic-layout">
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Main Content</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Resize the sidebars and footer to customize your layout
          </p>
        </div>
      </div>
    </ResizableLayout2>
  );
}

// ============================================================================
// Example 2: With Custom Content
// ============================================================================

const customLayoutHub = createLayoutHub("custom-example");

export const CustomExample = observer(() => {
  return (
    <ResizableLayout2
      layoutHub={customLayoutHub}
      storageKey="custom-layout"
      activityContent={
        <div className="flex flex-col gap-2">
          <Button variant="ghost" size="icon" title="Home">
            <Home size={20} />
          </Button>
          <Button variant="ghost" size="icon" title="Search">
            <Search size={20} />
          </Button>
          <Button variant="ghost" size="icon" title="Notifications">
            <Bell size={20} />
          </Button>
          <Button variant="ghost" size="icon" title="Settings">
            <Settings size={20} />
          </Button>
        </div>
      }
      leftContent={
        <div className="p-4">
          <h3 className="mb-3 text-sm font-semibold">Navigation</h3>
          <nav className="space-y-1">
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <Home size={16} className="mr-2" />
              Dashboard
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <User size={16} className="mr-2" />
              Profile
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <Settings size={16} className="mr-2" />
              Settings
            </Button>
          </nav>
        </div>
      }
      rightContent={
        <div className="p-4">
          <h3 className="mb-3 text-sm font-semibold">Properties</h3>
          <div className="space-y-3 text-sm">
            <div>
              <div className="mb-1 font-medium">Color</div>
              <div className="text-muted-foreground">#3b82f6</div>
            </div>
            <div>
              <div className="mb-1 font-medium">Size</div>
              <div className="text-muted-foreground">1920 x 1080</div>
            </div>
          </div>
        </div>
      }
      footerContent={
        <div className="flex items-center justify-between p-4">
          <div className="text-sm text-muted-foreground">Status: Ready</div>
          <div className="text-sm text-muted-foreground">
            Lines: 1,234 | Columns: 56
          </div>
        </div>
      }
    >
      <div className="p-6">
        <h1 className="mb-4 text-2xl font-bold">Custom Layout Example</h1>
        <p className="text-muted-foreground">
          This example shows how to customize each panel's content.
        </p>
      </div>
    </ResizableLayout2>
  );
});

// ============================================================================
// Example 3: With Custom Configuration
// ============================================================================

const configuredLayoutHub = createLayoutHub("configured-example");

export const ConfiguredExample = observer(() => {
  return (
    <ResizableLayout2
      layoutHub={configuredLayoutHub}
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
          minSize: 250,
          maxSize: 600,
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
      <div className="p-6">
        <h1 className="mb-4 text-2xl font-bold">Configured Layout</h1>
        <p className="mb-4 text-muted-foreground">
          This layout has custom default sizes and constraints.
        </p>
        <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>Activity bar: Fixed width (48px)</li>
          <li>Left sidebar: 300px (200-500px range)</li>
          <li>Right sidebar: Initially hidden</li>
          <li>Footer: 200px (100-400px range)</li>
        </ul>
      </div>
    </ResizableLayout2>
  );
});

// ============================================================================
// Example 4: Programmatic Control
// ============================================================================

const controlledLayoutHub = createLayoutHub("controlled-example");

export const ControlledExample = observer(() => {
  const handleResetAll = () => {
    controlledLayoutHub.handler.resetAll();
  };

  const handleToggleAll = () => {
    controlledLayoutHub.handler.toggle("activity");
    controlledLayoutHub.handler.toggle("left");
    controlledLayoutHub.handler.toggle("right");
    controlledLayoutHub.handler.toggle("footer");
  };

  return (
    <ResizableLayout2
      layoutHub={controlledLayoutHub}
      storageKey="controlled-layout"
    >
      <div className="p-6">
        <h1 className="mb-4 text-2xl font-bold">Programmatic Control</h1>
        <p className="mb-4 text-muted-foreground">
          Control the layout programmatically using the hub methods.
        </p>

        <div className="mb-6 flex gap-2">
          <Button onClick={handleResetAll}>Reset All Sizes</Button>
          <Button onClick={handleToggleAll} variant="outline">
            Toggle All Panels
          </Button>
        </div>

        <div className="rounded-lg border p-4">
          <h3 className="mb-2 text-sm font-semibold">Current Sizes</h3>
          <div className="space-y-1 text-sm">
            <div>
              Activity: {controlledLayoutHub.handler.getSize("activity")}px
            </div>
            <div>Left: {controlledLayoutHub.handler.getSize("left")}px</div>
            <div>Right: {controlledLayoutHub.handler.getSize("right")}px</div>
            <div>Footer: {controlledLayoutHub.handler.getSize("footer")}px</div>
          </div>
        </div>
      </div>
    </ResizableLayout2>
  );
});
