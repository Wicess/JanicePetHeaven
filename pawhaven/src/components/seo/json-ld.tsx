interface Props {
  data: object | object[];
  id?: string;
}

export function JsonLd({ data, id }: Props) {
  const json = Array.isArray(data) ? data : [data];
  return (
    <>
      {json.map((d, i) => (
        <script
          key={`${id ?? "ld"}-${i}`}
          type="application/ld+json"
          // Trusted JSON-LD payloads built server-side; safe to inline.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(d),
          }}
        />
      ))}
    </>
  );
}
