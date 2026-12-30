import { forCard, getFacets, searchProperties, type CatalogParams } from "@/lib/properties";
import { CatalogList } from "./CatalogList";

export async function CatalogView({ params }: { params: CatalogParams }) {
  const [items, facets] = await Promise.all([searchProperties(params), getFacets(params.tip)]);
  return <CatalogList params={params} items={items.map(forCard)} facets={facets} />;
}
