# Corrigir a consulta do sininho

1. Substituir a consulta embutida entre `proposals` e `proposal_views` por duas consultas compatíveis com as permissões atuais.
2. Preservar os critérios: propostas do próprio usuário, entre 24 horas e 30 dias, não finalizadas e sem nenhuma visualização; limitar o aviso a cinco itens.
3. Tratar erros das duas consultas em vez de falhar silenciosamente.
4. Adicionar teste da seleção das propostas e validar o sininho com um usuário de teste, sem alterar dados reais.
