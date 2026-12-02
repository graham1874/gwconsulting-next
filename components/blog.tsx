import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { getPostsByCategory } from "@/lib/posts";

type BlogPost = {
  title: string;
  slug: string;
  excerpt: string;
  date: string;
  categories: { nodes: { name: string; slug: string }[] };
  featuredImage: { node: { sourceUrl: string; altText: string } } | null;
};

type BlogProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  categoryName: string;
  basePath: string;
};

type BlogResultsProps = {
  data: {
    posts: {
      nodes: BlogPost[];
      pageInfo: {
        hasNextPage: boolean;
        hasPreviousPage: boolean;
        startCursor: string | null;
        endCursor: string | null;
      };
    };
  };
  basePath: string;
};

export default function Blog({ searchParams, categoryName, basePath }: BlogProps) {
  return (
    <Suspense
      fallback={
        <p className="mx-auto max-w-3xl px-4 py-12">Loading posts...</p>
      }
    >
      <BlogResults
        searchParams={searchParams}
        categoryName={categoryName}
        basePath={basePath}
      />
    </Suspense>
  );
}

async function BlogResults({
  searchParams,
  categoryName,
  basePath,
}: BlogProps) {
  const params = await searchParams;
  const after = typeof params.after === "string" ? params.after : undefined;
  const before = typeof params.before === "string" ? params.before : undefined;
  const data = await getPostsByCategory(categoryName, { after, before });

  return <BlogPosts data={data} basePath={basePath} />;
}

function BlogPosts({ data, basePath }: BlogResultsProps) {
  const { pageInfo } = data.posts;

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {data.posts.nodes.map((post) => (
          <article className="p-2" key={post.slug}>
            <Link className="space-x-2" href={`/blog/${post.slug}`}>
            
                {post.featuredImage ? (
                  <Image
                    src={post.featuredImage.node.sourceUrl}
                    alt={post.featuredImage.node.altText || post.title}
                    width={600}
                    height={400}
                    className="aspect-[3/2] w-full rounded-lg object-cover"
                  />
                ) : (
                  <Image
                    src="/default.png"
                    alt={post.title}
                    width={600}
                    height={400}
                    className="aspect-[3/2] w-full rounded-lg object-cover"
                  />
                )}

                <h2 className="mt-3 text-xl font-semibold group-hover:underline">
                  {post.title}
                </h2>

              <p className="mt-1 text-sm">
                {new Date(post.date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
                {post.categories.nodes.map((node) => ` · ${node.name}`)}
              </p>

              <div
                className="mt-2 line-clamp-3"
                dangerouslySetInnerHTML={{ __html: post.excerpt }}
              />
            </Link>
          </article>
        ))}
      </div>
      {(pageInfo.hasPreviousPage || pageInfo.hasNextPage) && (
        <nav aria-label="Pagination" className="flex justify-between">
          {pageInfo.hasPreviousPage && pageInfo.startCursor ? (
            <Link href={`${basePath}?before=${encodeURIComponent(pageInfo.startCursor)}`}>
              Previous
            </Link>
          ) : (
            <span />
          )}
          {pageInfo.hasNextPage && pageInfo.endCursor && (
            <Link href={`${basePath}?after=${encodeURIComponent(pageInfo.endCursor)}`}>
              Next
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}