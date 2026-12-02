// Pega a mensagem { "erro": "..." } que a API devolveu, ou usa a mensagem padrão
import { isAxiosError } from "axios";

export function mensagemErro(problema: unknown, padrao: string) {
  const mensagem = isAxiosError<{ erro?: unknown }>(problema)
    ? problema.response?.data?.erro
    : undefined;

  return typeof mensagem === "string" && mensagem.trim() ? mensagem : padrao;
}
