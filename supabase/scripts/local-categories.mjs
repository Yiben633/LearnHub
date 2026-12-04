export const frontendCategory = 'React và phát triển frontend';
export const authoringTestCategory = 'Kiểm thử biên soạn khóa học';

export async function getOrCreateLocalCategory(admin, name) {
  const created = await admin.rpc('save_category', { p_name: name });
  if (!created.error) return created.data;
  if (created.error.code !== '23505') {
    throw new Error(`Could not create local category: ${created.error.code}`);
  }

  const existing = await admin
    .from('categories')
    .select('id, name')
    .ilike('name', name)
    .single();
  if (existing.error) {
    throw new Error(`Could not read local category: ${existing.error.code}`);
  }
  return existing.data;
}
