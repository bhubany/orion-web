export default function BlockRenderer({ blocks }: { blocks: any[] }) {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {blocks.map((block, idx) => {
        switch (block.__component) {
          case "text.rich-text":
            return (
              <div
                key={idx}
                className="prose"
                dangerouslySetInnerHTML={{ __html: block.content }}
              />
            );
          case "media.image":
            return (
              <img
                key={idx}
                src={`${process.env.ORION_CMS_URL}${block.image.url}`}
                alt={block.image.alternativeText || ""}
                className="w-full h-auto rounded-lg"
              />
            );
          case "text.code":
            return (
              <pre key={idx} className="bg-gray-100 p-4 rounded overflow-auto">
                <code>{block.code}</code>
              </pre>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
