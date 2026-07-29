import Link from "next/link";
import type { Metadata } from "next";
import { BookOpen, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "FAQs" };
export const dynamic = "force-dynamic";

/**
 * FAQs are knowledge-base entries flagged as public, so this screen is a
 * focused view of that flag rather than a second content store. Editing still
 * happens in one place — Knowledge Base — which keeps the assistant's answers
 * and the published FAQs from drifting apart.
 */
export default async function FaqsPage() {
  let faqs: {
    id: string;
    category: string;
    question: string;
    answer: string;
    isActive: boolean;
  }[] = [];
  let error: string | null = null;

  try {
    faqs = await prisma.knowledgeEntry.findMany({
      where: { isFaq: true },
      orderBy: [{ sortOrder: "asc" }, { question: "asc" }],
      select: { id: true, category: true, question: true, answer: true, isActive: true },
    });
  } catch {
    error = "Could not read the knowledge base — check the database connection.";
  }

  const byCategory = faqs.reduce<Record<string, typeof faqs>>((acc, faq) => {
    (acc[faq.category] ??= []).push(faq);
    return acc;
  }, {});

  return (
    <>
      <PageHeader
        title="FAQs"
        description="Knowledge-base entries published as public frequently asked questions. Mark an entry as an FAQ in the Knowledge Base to add it here."
        action={
          <Link href="/admin/knowledge">
            <Button variant="outline" className="gap-1.5">
              <BookOpen className="size-4" /> Open Knowledge Base
            </Button>
          </Link>
        }
      />

      {error && (
        <Card className="border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </Card>
      )}

      {!error && faqs.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-sm text-muted-foreground">
            No entries are published as FAQs yet. Open the Knowledge Base and tick
            &ldquo;Publish as a public FAQ&rdquo; on the entries citizens ask about most.
          </p>
        </Card>
      )}

      <div className="space-y-6">
        {Object.entries(byCategory).map(([category, entries]) => (
          <Card key={category} className="overflow-hidden">
            <div className="flex items-center justify-between border-b bg-secondary/50 px-5 py-3">
              <h2 className="text-sm font-semibold">{category}</h2>
              <Badge>{entries.length}</Badge>
            </div>
            <ul className="divide-y">
              {entries.map((faq) => (
                <li key={faq.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium">{faq.question}</p>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {faq.answer}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {!faq.isActive && (
                        <Badge className="bg-muted text-muted-foreground">Inactive</Badge>
                      )}
                      <Link
                        href="/admin/knowledge"
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        Edit <ArrowRight className="size-3" />
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}
