const TAMANHO_MAXIMO = 300; // px: é só um avatar

/** Web: reduz a imagem e converte para JPEG antes do envio. */
export async function reduzirImagem(arquivo: File): Promise<File> {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = document.createElement('img');
    img.src = url;
    await img.decode();

    const escala = Math.min(1, TAMANHO_MAXIMO / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * escala);
    canvas.height = Math.round(img.height * escala);
    canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.7));
    if (!blob) throw new Error('Não foi possível reduzir a imagem.');
    return new File([blob], 'perfil.jpg', { type: 'image/jpeg' });
  } finally {
    URL.revokeObjectURL(url);
  }
}
