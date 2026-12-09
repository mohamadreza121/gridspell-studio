import {
  RequestDetail,
  type RequestDetailSearch
} from "@/components/workspace/RequestDetail";

export default async function StudioRequestPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<RequestDetailSearch>;
}) {
  const [{ id }, state] = await Promise.all([params, searchParams]);
  return <RequestDetail id={id} studio state={state} />;
}
