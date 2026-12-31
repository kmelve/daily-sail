// A part of a file, for a phone that asks for its video piece by piece, as Apple's players do. The place that keeps the files only gives them whole.
/** whole: the answer with all of it. range: what was asked for, as in "bytes=0-1" or "bytes=-500". Anything it can't read gets the whole. */
export async function part(whole: Response, range: string | null): Promise<Response> {
  if (whole.status !== 200 || !whole.body) return whole;
  const headers = new Headers(whole.headers), [, from = "", to = ""] = /^bytes=(\d*)-(\d*)$/.exec(range ?? "") ?? []; headers.set("accept-ranges", "bytes");
  if (!from && !to) return new Response(whole.body, { headers });
  const all = await whole.arrayBuffer(), size = all.byteLength, start = from ? +from : Math.max(0, size - +to), end = from && to ? Math.min(+to, size - 1) : size - 1;
  if (start > end) { headers.set("content-range", `bytes */${size}`); headers.delete("content-length"); return new Response(null, { status: 416, headers }); }
  headers.set("content-range", `bytes ${start}-${end}/${size}`); headers.set("content-length", String(end - start + 1));
  return new Response(all.slice(start, end + 1), { status: 206, headers });
}
