import { AlertCircle, Loader2 } from "lucide-react";
import { Card, CardBody } from "@/components/ui/card";

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <Card>
      <CardBody className="flex items-center gap-3 text-sm text-zinc-600">
        <Loader2 className="h-4 w-4 animate-spin text-[var(--flame-ember)]" />
        {label}
      </CardBody>
    </Card>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <Card>
      <CardBody>
        <h3 className="font-semibold text-[var(--ink-900)]">{title}</h3>
        <p className="mt-1 text-sm text-[var(--ink-600)]">{text}</p>
      </CardBody>
    </Card>
  );
}

export function ErrorState({ message, title = "Something went wrong" }: { message: string; title?: string }) {
  return (
    <Card className="border-[var(--color-danger-soft)] bg-[var(--color-danger-soft)]">
      <CardBody className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-danger)]" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--ink-900)]">{title}</p>
          <p className="mt-1 max-w-3xl overflow-hidden text-ellipsis text-sm leading-6 text-[var(--color-danger)]">{message}</p>
        </div>
      </CardBody>
    </Card>
  );
}
