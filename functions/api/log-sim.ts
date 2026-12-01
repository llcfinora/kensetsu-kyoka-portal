import type { PagesContext } from '../types';

interface SimLogPayload {
  tool_type?: string;
  prefecture?: string;
  permit_type?: string;
  support?: string;
  page_path?: string;
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  try {
    const payload = (await context.request.json()) as SimLogPayload;
    const toolType = (payload.tool_type || 'permit').trim().slice(0, 32);
    const prefecture = (payload.prefecture || '').trim().slice(0, 40);
    const permitType = (payload.permit_type || '').trim().slice(0, 80);
    const support = (payload.support || '').trim().slice(0, 20);
    const pagePath = (payload.page_path || '').trim().slice(0, 200);

    if (context.env.DB) {
      await context.env.DB.prepare(
        `INSERT INTO sim_logs (tool_type, prefecture, permit_type, support, page_path)
         VALUES (?1, ?2, ?3, ?4, ?5)`
      )
        .bind(toolType, prefecture, permitType, support, pagePath)
        .run();
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
}
