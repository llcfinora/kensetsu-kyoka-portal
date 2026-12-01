import type { PagesContext } from '../types';

interface ContactPayload {
  menus?: string[];
  company?: string;
  name?: string;
  email?: string;
  phone?: string;
  prefecture?: string;
  body?: string;
  sim_summary?: string;
  source_path?: string;
  website?: string; // honeypot
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });

export async function onRequestPost(context: PagesContext): Promise<Response> {
  try {
    const payload = (await context.request.json()) as ContactPayload;

    // ボット対策ハニーポット（入力されていれば黙って成功を返す）
    if (payload.website && payload.website.trim() !== '') {
      return json({ ok: true });
    }

    const name = (payload.name || '').trim().slice(0, 120);
    const email = (payload.email || '').trim().slice(0, 200);
    const prefecture = (payload.prefecture || '').trim().slice(0, 40);
    const company = (payload.company || '').trim().slice(0, 160);
    const phone = (payload.phone || '').trim().slice(0, 40);
    const body = (payload.body || '').trim().slice(0, 3000);
    const simSummary = (payload.sim_summary || '').trim().slice(0, 1000);
    const sourcePath = (payload.source_path || '').trim().slice(0, 250);
    const menus = Array.isArray(payload.menus)
      ? payload.menus.map((m) => String(m).slice(0, 60)).slice(0, 12)
      : [];

    if (!name || !email || !prefecture) {
      return json({ ok: false, error: 'お名前・メールアドレス・都道府県は必須項目です。' }, 400);
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ ok: false, error: 'メールアドレスの形式をご確認のうえ再入力してください。' }, 400);
    }

    // D1 へ保存
    if (context.env.DB) {
      await context.env.DB.prepare(
        `INSERT INTO leads (menus, company, name, email, phone, prefecture, body, sim_summary, source_path)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`
      )
        .bind(JSON.stringify(menus), company, name, email, phone, prefecture, body, simSummary, sourcePath)
        .run();
    }

    // Discord / Slack Webhook 即時通知（環境変数 WEBHOOK_URL 設定時のみ）
    if (context.env.WEBHOOK_URL) {
      const text = [
        '【新規リード受信】建設業・許認可ナビ',
        `■ エリア：${prefecture}`,
        `■ 相談メニュー：${menus.join(', ') || '未選択'}`,
        `■ 会社名：${company || '（未記入）'} / 担当：${name}`,
        `■ 連絡先：${email}${phone ? ` / TEL: ${phone}` : ''}`,
        simSummary ? `■ 診断引継：${simSummary}` : '',
        body ? `■ 相談内容：${body}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      context.waitUntil(
        fetch(context.env.WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: text, text }),
        }).catch(() => undefined)
      );
    }

    return json({ ok: true });
  } catch {
    return json({ ok: false, error: '送信処理に失敗しました。時間をおいて再度お試しください。' }, 500);
  }
}
