import { cn } from "@/lib/utils";
export function Card({ className, ...props }) {
  return (
    <div
      data-slot="card"
      className={cn(
        "rounded-2xl border bg-card text-card-foreground shadow-sm p-5",
        className,
      )}
      {...props}
    />
  );
}
