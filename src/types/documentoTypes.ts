import * as DocumentPicker from 'expo-document-picker';

export interface Documento {
  id: string;
  descricao: string;
  nomeArquivo: string;
  dataUpload: string;
}

export interface DocumentoForm {
  descricao: string;
  nomeArquivo: string;
  arquivo: DocumentPicker.DocumentPickerAsset | null;
}
