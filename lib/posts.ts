import { wpQuery } from "@/lib/wp";

const POSTS_PER_PAGE = 12;

export async function getPostsByCategory(
  categoryName: string,
  cursors: { after?: string; before?: string },
) {
  const isPreviousPage = cursors.before !== undefined && cursors.after === undefined;

  return wpQuery(
    `
    query PostsByCategory(
      $categoryName: String!
      $first: Int
      $after: String
      $last: Int
      $before: String
    ) {
      posts(
        where: { categoryName: $categoryName }
        first: $first
        after: $after
        last: $last
        before: $before
      ) {
        nodes {
          title
          slug
          excerpt
          date
          author { node { name } }
          categories { nodes { name slug } }
          featuredImage {
            node {
              sourceUrl(size: MEDIUM_LARGE)
              altText
            }
          }
        }
        pageInfo {
          hasNextPage
          hasPreviousPage
          startCursor
          endCursor
        }
      }
    }
    `,
    {
      categoryName,
      first: isPreviousPage ? null : POSTS_PER_PAGE,
      after: isPreviousPage ? null : cursors.after ?? null,
      last: isPreviousPage ? POSTS_PER_PAGE : null,
      before: isPreviousPage ? cursors.before : null,
    },
  );
}
