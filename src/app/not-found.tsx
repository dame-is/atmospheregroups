import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="content">
        <PageShell label="Not found">
          <div className="prose">
            <p>There's nothing at this address.</p>
            <p>
              <Link href="/">Back to the start</Link>
            </p>
          </div>
        </PageShell>
      </main>
      <Footer />
    </>
  );
}
