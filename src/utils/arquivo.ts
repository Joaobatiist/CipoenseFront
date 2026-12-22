import { Platform } from 'react-native';
import { avisar } from './aviso';

/** Arquivo escolhido no celular. Na web é um File. */
export interface ArquivoMobile {
  uri: string;
  name: string;
  type: string;
}

/** Monta o corpo de um upload. O back-end sempre espera o campo "file". */
export function montarUpload(arquivo?: File | ArquivoMobile | null, campos: Record<string, string> = {}): FormData {
  const formData = new FormData();
  Object.entries(campos).forEach(([nome, valor]) => formData.append(nome, valor));
  if (arquivo) formData.append('file', arquivo as any);
  return formData;
}

/** Abre o seletor de arquivos do navegador. */
export function escolherArquivoWeb(accept: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.oncancel = () => resolve(null);
    input.click();
  });
}

export function salvarArquivo(conteudo: Blob, nome: string): void {
  if (Platform.OS !== 'web') {
    avisar.info('Por enquanto o download só está disponível na versão web.');
    return;
  }
  const url = URL.createObjectURL(conteudo);
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function paraDataUri(conteudo: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    reader.readAsDataURL(conteudo);
  });
}
