import React, { useEffect, useState } from 'react';
import { Image, Pressable } from 'react-native';
import { Iniciais } from '@/components/ui';
import { BORDER_RADIUS } from '@/constants/theme';
import { arquivoService } from '@/services/arquivoService';
import { paraDataUri } from '@/utils/arquivo';

interface FotoAtletaProps {
  url: string | null; // fotoUrl do atleta
  nome: string;
  tamanho?: number;
  onPress: (uri: string) => void;
}

/** Foto do atleta, ou as iniciais se não houver. O arquivo exige o token, por isso é baixado antes de exibir. */
export function FotoAtleta({ url, nome, tamanho = 56, onPress }: FotoAtletaProps) {
  const [uri, setUri] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    setUri(null);
    if (!url) return;
    arquivoService
      .baixar(url)
      .then(paraDataUri)
      .then((dataUri) => ativo && setUri(dataUri))
      .catch(() => {}); // sem a foto, ficam as iniciais
    return () => {
      ativo = false;
    };
  }, [url]);

  if (!uri) return <Iniciais nome={nome} tamanho={tamanho} />;
  return (
    <Pressable onPress={() => onPress(uri)} accessibilityRole="button" accessibilityLabel={`Ver foto de ${nome} em tamanho maior`}>
      <Image source={{ uri }} style={{ width: tamanho, height: tamanho, borderRadius: BORDER_RADIUS.md }} resizeMode="cover" alt="" />
    </Pressable>
  );
}
