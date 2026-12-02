import { Button } from 'react-bootstrap';

interface Props {
  onRemover: () => void
  removendo?: boolean
  disabled?: boolean
  nomeItem?: string
}

export default function BotaoRemover({
  onRemover,
  removendo = false,
  disabled = false,
  nomeItem
}: Props) {
  return (
    <Button
      type="button"
      variant="outline-danger"
      onClick={onRemover}
      aria-label={nomeItem ? `Remover ${nomeItem}` : undefined}
      disabled={removendo || disabled}>
      {removendo ? "Removendo..." : "Remover"}
    </Button>
  )
}
