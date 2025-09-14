import BlogContent from "@/components/BlogContent";
import { notFound } from "next/navigation";

const query = `
  query GetBlogBySlug($slug: String!) {
    blogs(filters: { slug: { eq: $slug } }) {
      documentId
      title
      excerpt
      content
      slug
      featuredImage {
        url
        alternativeText
      }
      project {
        name
      }
    }
  }
`;

async function fetchFromStrapi(query: string, variables: any = {}) {
  const res = await fetch(`${process.env.ORION_CMS_URL}/graphql`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
    },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 60 },
  });

  const { data } = await res.json();
  return data;
}

// Dynamic blog page
export default async function BlogPage({
  params,
}: {
  params: { slug: string };
}) {
  const data = await fetchFromStrapi(query, { slug: params.slug });
  const blog = data?.blogs?.[0];

  if (!blog) return notFound();

  return (
    <article className="max-w-3xl mx-auto py-10">
      <h1 className="text-4xl font-bold mb-4">{blog.title}</h1>
      {blog.featuredImage?.url && (
        <img
          src={`${process.env.ORION_CMS_URL}${blog.featuredImage.url}`}
          alt={blog.featuredImage?.alternativeText || blog.title}
          className="w-full h-80 object-cover rounded-lg mb-6"
        />
      )}
      {/* <p className="text-gray-600 mb-6">{blog.excerpt}</p> */}
      <div
        className="prose prose-lg"
        dangerouslySetInnerHTML={{ __html: blog.content }}
      />

      <BlogContent content={blog.content} />
    </article>
  );
}
