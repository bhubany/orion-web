import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

const query = `query ProjectBlogs($projectSlug: String!) {
  blogs(filters: { project: { slug: { eq: $projectSlug } } }) {
    data {
      id
      attributes {
        title
        slug
        excerpt
        coverImage {
          data {
            attributes {
              url
            }
          }
        }
        publishedAt
        author
        tags {
          data {
            attributes {
              name
              slug
            }
          }
        }
      }
    }
  }
}

`;

export async function fetchFromStrapi(query: string, variables: any = {}) {
  const res = await fetch(`${process.env.ORION_CMS_URL}/graphql`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
    },
    body: JSON.stringify({
      query,
      variables,
    }),
    next: { revalidate: 60 }, // ISR caching
  });

  const { data, errors } = await res.json();

  if (errors) {
    console.error(errors);
    throw new Error("Failed to fetch Strapi data");
  }

  return data;
}

// 👇 Server component (async)
export default async function BlogListPage() {
  const data = await fetchFromStrapi(query, { projectSlug: "orion-web-1" });
  const blogs = data?.blogs || [];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <h1 className="text-4xl font-bold text-gray-800 mb-6 text-center">
          Blog Articles
        </h1>

        {/* Blog List */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog: any) => (
            <div
              key={blog.documentId}
              className="bg-white rounded-2xl shadow hover:shadow-lg transition overflow-hidden"
            >
              <img
                src={`${process.env.ORION_CMS_URL}${blog.featuredImage?.url}`}
                alt={blog.featuredImage?.alternativeText || blog.project.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <span className="text-sm text-indigo-600 font-medium">
                  {blog.project.name}
                </span>
                <h2 className="text-xl font-semibold mt-2 mb-2 text-gray-800">
                  {blog.slug}
                </h2>
                <p className="text-gray-600 text-sm mb-4">{blog.excerpt}</p>
                <Link
                  href={`/blogs/${blog.slug}`}
                  className="text-indigo-600 font-medium hover:underline"
                >
                  Read More →
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex justify-center items-center gap-4 mt-8">
          <button className="p-2 rounded-lg border hover:bg-gray-100">
            <ChevronLeft size={20} />
          </button>
          <span className="text-gray-700">Page 1 of 5</span>
          <button className="p-2 rounded-lg border hover:bg-gray-100">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
