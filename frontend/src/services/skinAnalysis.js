export async function analyzeSkinPhoto(file) {
  const formData = new FormData();
  formData.append('photo', file);

  const response = await fetch('/api/skin-analysis', {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Skin analysis failed');
  }

  return data;
}
