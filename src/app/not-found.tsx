import Link from "next/link";
import { PageShell } from "@/components/PageShell";

export default function NotFound() {
  return (
    <PageShell label="Not found">
      <div className="prose">
        <p>There's nothing at this address.</p>
        <p>
          <Link href="/">Back to the start</Link>
        </p>
      </div>
    </PageShell>
  );
}
