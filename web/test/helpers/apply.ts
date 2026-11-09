import request from 'supertest';

/**
 * Applies to a public job the way the browser does now: ask for presigned URLs, PUT the file to storage
 * (the mock storage route in tests), then submit the application as JSON referencing the uploaded key.
 * Returns the apply response, so tests keep asserting on `status` and `body.data.applicationId`.
 */
export async function applyToJob(
  app: Parameters<typeof request>[0],
  workspaceSlug: string,
  jobSlug: string,
  fields: Record<string, string>,
  resume: Buffer,
  opts: { fileName?: string; contentType?: string } = {},
) {
  const fileName = opts.fileName ?? 'resume.pdf';
  const contentType = opts.contentType ?? 'application/pdf';
  const base = `/api/v1/public/jobs/${workspaceSlug}/${jobSlug}`;

  const presign = await request(app)
    .post(`${base}/uploads/presign`)
    .send({ files: [{ kind: 'resume', fileName, contentType, size: resume.length }] });
  if (presign.status !== 200) return presign;

  const target = presign.body.data.uploads[0] as { key: string; url: string; headers: Record<string, string> };
  const putUrl = new URL(target.url);
  const put = await request(app).put(`${putUrl.pathname}${putUrl.search}`).set(target.headers).send(resume);
  if (put.status !== 200) return put;

  const body: Record<string, unknown> = { ...fields, resume: { key: target.key, fileName, mimeType: contentType } };
  if (typeof body.answers === 'string') body.answers = JSON.parse(body.answers);
  return request(app).post(`${base}/apply`).send(body);
}
