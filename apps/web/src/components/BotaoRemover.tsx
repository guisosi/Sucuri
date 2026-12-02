// Botão "Remover" usado nas telas de temas e de perguntas
import { Button } from "react-bootstrap";

interface Props {
  onRemover: () => void;
  removendo?: boolean; // mostra "Removendo..." enquanto espera a API
  disabled?: boolean;
  nomeItem?: string; // usado no aria-label, para leitores de tela
}

export default function BotaoRemover({ onRemover, removendo = false, disabled = false, nomeItem }: Props) {
  return (
    <Button
      type="button"
      variant="outline-danger"
      onClick={onRemover}
      aria-label={nomeItem ? `Remover ${nomeItem}` : undefined}
      disabled={removendo || disabled}
    >
      {removendo ? "Removendo..." : "Remover"}
    </Button>
  );
}
