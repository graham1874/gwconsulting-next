import Blog from "@/components/blog";

export default function BlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Blog
      searchParams={searchParams}
      categoryName="Writing"
      basePath="/writing"
    />
  );
}