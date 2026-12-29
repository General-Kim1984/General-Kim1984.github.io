import { getSortedPosts } from "../posts";
export async function GET() {
  return new Response(
    JSON.stringify(
      (await getSortedPosts()).map(({ slug, data, body }) => ({
        title: data.title,
        slug,
        words: [data.title, data.description, data.category, ...data.tags, body]
          .join(" ")
          .toLowerCase(),
      })),
    ),
  );
}
