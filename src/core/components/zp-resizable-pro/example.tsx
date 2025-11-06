/**
 * Example: Simple usage of ZpResizablePro
 */
import { ZpResizablePro } from './ZpResizablePro'

export function SimpleExample() {
  return (
    <div className="h-screen">
      <ZpResizablePro
        storageKey="simple-example"
        direction="horizontal"
        panels={[
          {
            id: 'sidebar',
            defaultSize: 20,
            minSize: 15,
            maxSize: 30,
            content: (
              <div className="h-full bg-slate-100 p-4">
                <h2>Sidebar</h2>
                <p>Resize me!</p>
              </div>
            ),
          },
          {
            id: 'main',
            defaultSize: 60,
            minSize: 40,
            content: (
              <div className="h-full bg-white p-4">
                <h2>Main Content</h2>
                <p>Double-click the resize handle to reset!</p>
              </div>
            ),
          },
          {
            id: 'right',
            defaultSize: 20,
            minSize: 15,
            maxSize: 30,
            content: (
              <div className="h-full bg-slate-100 p-4">
                <h2>Right Panel</h2>
                <p>Resize me too!</p>
              </div>
            ),
          },
        ]}
      />
    </div>
  )
}

/**
 * Example: Nested layout (Horizontal + Vertical)
 */
export function NestedExample() {
  return (
    <div className="h-screen">
      <ZpResizablePro
        storageKey="nested-horizontal"
        direction="horizontal"
        panels={[
          {
            id: 'sidebar',
            defaultSize: 20,
            content: (
              <div className="h-full bg-slate-100 p-4">
                <h2>Sidebar</h2>
              </div>
            ),
          },
          {
            id: 'center',
            defaultSize: 60,
            content: (
              <ZpResizablePro
                storageKey="nested-vertical"
                direction="vertical"
                panels={[
                  {
                    id: 'content',
                    defaultSize: 70,
                    content: (
                      <div className="h-full bg-white p-4">
                        <h2>Main Content</h2>
                      </div>
                    ),
                  },
                  {
                    id: 'footer',
                    defaultSize: 30,
                    content: (
                      <div className="h-full bg-slate-50 p-4">
                        <h2>Footer</h2>
                      </div>
                    ),
                  },
                ]}
              />
            ),
          },
          {
            id: 'right',
            defaultSize: 20,
            content: (
              <div className="h-full bg-slate-100 p-4">
                <h2>Right Panel</h2>
              </div>
            ),
          },
        ]}
      />
    </div>
  )
}

/**
 * Example: With hub control
 */
import { useState } from 'react'
import { observer } from 'mobx-react-lite'
import { createResizableHub } from './hubs/resizableHub'

const controlHub = createResizableHub('control-example-hub')

export const ControlExample = observer(() => {
  const [initialized, setInitialized] = useState(false)

  if (!initialized) {
    controlHub.handler.initializeSizes('control-example', {
      sidebar: 20,
      main: 60,
      right: 20,
    })
    setInitialized(true)
  }

  return (
    <div className="flex h-screen flex-col">
      {/* Control Panel */}
      <div className="flex gap-2 border-b bg-slate-50 p-4">
        <button
          onClick={() => controlHub.handler.resetSize('sidebar')}
          className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
        >
          Reset Sidebar
        </button>
        <button
          onClick={() => controlHub.handler.resetAllSizes()}
          className="rounded bg-green-500 px-4 py-2 text-white hover:bg-green-600"
        >
          Reset All
        </button>
        <div className="ml-auto text-sm">
          Sizes: {JSON.stringify(controlHub.store?.sizes)}
        </div>
      </div>

      {/* Layout */}
      <ZpResizablePro
        storageKey="control-example"
        direction="horizontal"
        panels={[
          {
            id: 'sidebar',
            defaultSize: 20,
            content: (
              <div className="h-full bg-slate-100 p-4">
                <h2>Sidebar</h2>
                <p>Size: {controlHub.store?.sizes.sidebar}%</p>
              </div>
            ),
          },
          {
            id: 'main',
            defaultSize: 60,
            content: (
              <div className="h-full bg-white p-4">
                <h2>Main</h2>
                <p>Size: {controlHub.store?.sizes.main}%</p>
              </div>
            ),
          },
          {
            id: 'right',
            defaultSize: 20,
            content: (
              <div className="h-full bg-slate-100 p-4">
                <h2>Right</h2>
                <p>Size: {controlHub.store?.sizes.right}%</p>
              </div>
            ),
          },
        ]}
      />
    </div>
  )
})
