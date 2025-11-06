import type { ReactNode } from "react";

interface FullScreenLoaderProps {
  message?: ReactNode;
}

export const FullScreenLoader = ({ message }: FullScreenLoaderProps) => {
  return (
    <div className="flex h-full w-full items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        {message && (
          <div className="text-sm text-muted-foreground">{message}</div>
        )}
      </div>
    </div>
  );
};
