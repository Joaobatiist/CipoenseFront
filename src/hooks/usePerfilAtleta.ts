import * as ImagePicker from 'expo-image-picker';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { perfilService } from '@/services/perfilService';
import { AtletaProfile } from '@/types/atletaTypes';
import { ArquivoMobile, escolherArquivoWeb } from '@/utils/arquivo';
import { avisar, mensagemDeErro } from '@/utils/aviso';
import { reduzirImagem } from '@/utils/imagem';

/** Devolve null se a pessoa desistir da escolha. */
async function escolherFoto(): Promise<File | ArquivoMobile | null> {
  if (Platform.OS === 'web') {
    const arquivo = await escolherArquivoWeb('image/*');
    return arquivo && reduzirImagem(arquivo);
  }

  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    avisar.atencao('Precisamos de acesso à sua galeria para alterar a foto.');
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.5,
  });
  const foto = result.assets?.[0];
  return foto ? { uri: foto.uri, name: foto.fileName || 'perfil.jpg', type: foto.mimeType || 'image/jpeg' } : null;
}

export function usePerfilAtleta() {
  const [atleta, setAtleta] = useState<AtletaProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    perfilService
      .fetchPerfil()
      .then(setAtleta)
      .catch((error) => avisar.erro(mensagemDeErro(error, 'Não foi possível carregar os dados do perfil.')))
      .finally(() => setLoading(false));
  }, []);

  const trocarFoto = useCallback(async () => {
    try {
      const arquivo = await escolherFoto();
      if (!arquivo) return;
      setUploading(true);
      const foto = await perfilService.enviarFoto(arquivo);
      setAtleta((prev) => prev && { ...prev, foto });
      avisar.sucesso('Foto atualizada com sucesso!');
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível atualizar a foto.'));
    } finally {
      setUploading(false);
    }
  }, []);

  return { atleta, loading, uploading, trocarFoto };
}
